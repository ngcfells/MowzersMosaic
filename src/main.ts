import './styles.css';
import './layout.css';
import './effects.css';
import { MosaicApp } from './ui/app';
import { keepBottomRoom } from './ui/bottom-room';
import { markIosApp } from './ui/ios-app';
import { keepOwnVersion } from './ui/own-version';
import { APP_VERSION } from './ui/updates';
import { keepUpright } from './ui/upright';

keepBottomRoom();
markIosApp();
keepUpright();
const app = new MosaicApp();

if (import.meta.env.PROD) {
  const kept = keepOwnVersion(APP_VERSION);
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      // The worker saves the version that is noted.
      void kept.then(() => navigator.serviceWorker.register('./sw.js')).catch(() => {
        app.markOfflineUnavailable();
      });
    });
  }
}
