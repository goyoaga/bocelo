import { Excalidraw, MainMenu } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import { technicalLibrary } from '../library/technical';
import { useMemo } from 'react';

export function Editor() {
  const lang = navigator.language.startsWith('es') ? 'es-ES' : 'en';
  const initialData = useMemo(() => ({ libraryItems: technicalLibrary(lang === 'es-ES') }), [lang]);
  return (
    <main className="editor" aria-label="Drawvoco">
      <Excalidraw initialData={initialData} langCode={lang} validateEmbeddable={() => false} UIOptions={{ tools: { image: true }, canvasActions: { loadScene: true, saveToActiveFile: true, toggleTheme: true, export: { saveFileToDisk: true } } }}>
        <MainMenu>
          <MainMenu.DefaultItems.LoadScene />
          <MainMenu.DefaultItems.SaveToActiveFile />
          <MainMenu.DefaultItems.Export />
          <MainMenu.DefaultItems.SaveAsImage />
          <MainMenu.DefaultItems.Help />
          <MainMenu.DefaultItems.ClearCanvas />
          <MainMenu.DefaultItems.ToggleTheme />
          <MainMenu.DefaultItems.ChangeCanvasBackground />
        </MainMenu>
      </Excalidraw>
      <span className="signature">Drawvoco · by bytehive lab</span>
    </main>
  );
}
