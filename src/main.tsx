import { Gate } from './components/Gate';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<Gate>
      <App />
    </Gate>);
