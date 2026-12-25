import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import '@fontsource-variable/fredoka/index.css';
import '@fontsource-variable/jost/index.css';
import './estilos/base.css';
import './estilos/nucleo.css';
import './estilos/inicio.css';
import './estilos/paginas.css';
import './estilos/oficina.css';
import './estilos/mundo.css';
import './estilos/guias.css';
import { App } from './App';
import { ligarAplicativo } from './app/aplicativo';

ligarAplicativo();

createRoot(document.getElementById('root')!).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <App />
  </BrowserRouter>,
);
