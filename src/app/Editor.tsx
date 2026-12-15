import { Excalidraw, MainMenu } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';

export function Editor() {
  const lang = navigator.language.startsWith('es') ? 'es-ES' : 'en';
  return (
    <main className="editor" aria-label="Drawvoco">
      <Excalidraw langCode={lang} validateEmbeddable={() => false} UIOptions={{ tools: { image: true }, canvasActions: { loadScene: true, saveToActiveFile: true, toggleTheme: true, export: { saveFileToDisk: true } } }}>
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
