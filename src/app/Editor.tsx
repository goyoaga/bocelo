import { Excalidraw, MainMenu, exportToBlob } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import { technicalLibrary } from '../library/technical';
import { readLocal, writeLocal } from '../storage/local';
import { useEffect, useRef, useState } from 'react';
import type { ComponentProps } from 'react';

type Props = ComponentProps<typeof Excalidraw>;
type Change = NonNullable<Props['onChange']>;
type Library = Parameters<NonNullable<Props['onLibraryChange']>>[0];
type Scene = {
  elements: Parameters<Change>[0];
  files: Parameters<Change>[2];
  appState: Pick<Parameters<Change>[1], 'theme' | 'viewBackgroundColor' | 'scrollX' | 'scrollY' | 'zoom'>;
};
type Initial = { elements?: Scene['elements']; files?: Scene['files']; appState?: Scene['appState']; libraryItems: Library };

export function Editor() {
  const spanish = navigator.language.startsWith('es');
  const lang = spanish ? 'es-ES' : 'en';
  const [initial, setInitial] = useState<Initial>();
  const [warning, setWarning] = useState('');
  const [exporting, setExporting] = useState(false);
  const scene = useRef<Scene | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const writable = useRef(true);
  const pending = useRef(false);
  const saveError = () => setWarning(spanish ? 'No se pudo guardar localmente. Descarga una copia.' : 'Local save failed. Download a copy.');

  useEffect(() => {
    let active = true;
    const defaults = technicalLibrary(spanish);
    Promise.all([readLocal<Scene>('scene'), readLocal<Library>('library')])
      .then(([saved, library]) => {
        if (!active) return;
        const builtInIds = new Set(defaults.map(item => item.id));
        const merged = [...defaults, ...(library ?? []).filter(item => !builtInIds.has(item.id))];
        setInitial({ ...saved, libraryItems: merged });
      })
      .catch(() => {
        if (!active) return;
        // Never overwrite potentially recoverable data after a failed read.
        writable.current = false;
        saveError();
        setInitial({ libraryItems: defaults });
      });
    return () => { active = false; };
  }, [spanish]);

  function flush() {
    if (timer.current !== null) { clearTimeout(timer.current); timer.current = null; }
    if (scene.current && writable.current && pending.current) {
      pending.current = false;
      void writeLocal('scene', scene.current).catch(() => { pending.current = true; saveError(); });
    }
  }

  useEffect(() => {
    const onHidden = () => { if (document.visibilityState === 'hidden') flush(); };
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, []);

  const onChange: Change = (elements, appState, files) => {
    scene.current = { elements, files, appState: {
      theme: appState.theme, viewBackgroundColor: appState.viewBackgroundColor,
      scrollX: appState.scrollX, scrollY: appState.scrollY, zoom: appState.zoom
    } };
    if (!writable.current) return;
    pending.current = true;
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = setTimeout(flush, 500);
  };

  const onLibraryChange: NonNullable<Props['onLibraryChange']> = (items) => {
    if (writable.current) void writeLocal('library', items).catch(saveError);
  };

  async function downloadPNG() {
    const current = scene.current;
    if (!current || !current.elements.some(element => !element.isDeleted)) {
      setWarning(spanish ? 'Dibuja algo antes de descargar.' : 'Draw something before downloading.');
      return;
    }
    setExporting(true);
    try {
      const blob = await exportToBlob({
        elements: current.elements.filter(element => !element.isDeleted),
        files: current.files,
        appState: { ...current.appState, exportBackground: true }
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'drawvoco-' + new Date().toISOString().slice(0, 10) + '.png';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setWarning(spanish ? 'No se pudo exportar la imagen.' : 'Image export failed.');
    } finally { setExporting(false); }
  }

  if (!initial) return <p role="status">{spanish ? 'Abriendo Drawvoco…' : 'Opening Drawvoco…'}</p>;
  return (
    <main className="editor" aria-label="Drawvoco">
      <header className="drawvoco-header">
        <div className="drawvoco-brand"><img src={`${import.meta.env.BASE_URL}drawvoco.svg`} alt="" width="26" height="28"/><strong>drawvoco</strong></div>
        <span className="drawvoco-local">{spanish ? "Pizarra local" : "Local whiteboard"}</span>
        <button className="quick-export" type="button" disabled={exporting} onClick={downloadPNG}>{spanish ? "Descargar PNG" : "Download PNG"}</button>
      </header>
      <div className="drawvoco-canvas">
      <Excalidraw initialData={initial} onChange={onChange} onLibraryChange={onLibraryChange}
        langCode={lang} aiEnabled={false} validateEmbeddable={() => false}
        UIOptions={{ tools: { image: true }, canvasActions: { loadScene: true, saveToActiveFile: true, toggleTheme: true, export: { saveFileToDisk: true } } }}>
        <MainMenu>
          <MainMenu.DefaultItems.LoadScene />
          <MainMenu.DefaultItems.SaveToActiveFile />
          <MainMenu.DefaultItems.Export />
          <MainMenu.DefaultItems.SaveAsImage />

          <MainMenu.DefaultItems.ClearCanvas />
          <MainMenu.DefaultItems.ToggleTheme />
          <MainMenu.DefaultItems.ChangeCanvasBackground />
        </MainMenu>
      </Excalidraw>
      </div>
      {warning && <div role="alert" className="local-warning">{warning} <button type="button" onClick={() => setWarning('')} aria-label={spanish ? 'Cerrar aviso' : 'Dismiss warning'}>×</button></div>}
      <span className="signature">by bytehive lab · <a href={`${import.meta.env.BASE_URL}THIRD_PARTY_NOTICES.txt`} target="_blank" rel="noopener noreferrer">{spanish ? "Licencias" : "Licenses"}</a></span>
    </main>
  );
}
