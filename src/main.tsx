import React from 'react';import{createRoot}from'react-dom/client';import raw from '../public/content/v0.1.json';import{loadCatalog}from './content/catalog';import App from './ui/App';import './ui/styles.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><App catalog={loadCatalog(raw)}/></React.StrictMode>);

if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register(new URL('sw.js',location.href)).catch(()=>{}));
