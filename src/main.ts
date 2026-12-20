import './styles.css';
import './layout.css';
import './effects.css';
import { MosaicApp } from './ui/app';
import { keepBottomRoom } from './ui/bottom-room';
import { dropOldMusic } from './ui/updates';

keepBottomRoom();
const app = new MosaicApp();

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void dropOldMusic();
    navigator.serviceWorker.register('./sw.js').catch(() => {
      app.markOfflineUnavailable();
    });
  });
}
