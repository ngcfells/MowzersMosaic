import './styles.css';
import './layout.css';
import './effects.css';
import { MosaicApp } from './ui/app';
import { keepBottomRoom } from './ui/bottom-room';

keepBottomRoom();
const app = new MosaicApp();

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      app.markOfflineUnavailable();
    });
  });
}
