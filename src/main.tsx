import { createRoot } from 'react-dom/client';
import './styles.css';

// Set the asset base before loading the editor module.
Object.assign(window, { EXCALIDRAW_ASSET_PATH: new URL(import.meta.env.BASE_URL, location.origin).href });
const root = document.getElementById('root');
if (!root) throw new Error('Missing application root');
const app = createRoot(root);
import('./app/Editor').then(({ Editor }) => app.render(<Editor />)).catch(() => {
  app.render(<p role="alert">No se pudo cargar Drawvoco. Recarga la página.</p>);
});
