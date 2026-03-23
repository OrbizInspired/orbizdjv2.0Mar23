import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { StoreProvider } from './StoreContext';

// Initialize PWA elements for Camera support in web
defineCustomElements(window);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </React.StrictMode>,
);
