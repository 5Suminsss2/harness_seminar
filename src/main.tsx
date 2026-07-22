import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Root } from './Root';
import './styles/global.css';
import './components/ui/ui.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('root element를 찾을 수 없습니다.');

createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter>
      <Root />
    </BrowserRouter>
  </StrictMode>,
);
