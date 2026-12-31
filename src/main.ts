import './styles.css';
import './layout.css';
import './effects.css';
import { FIRST_TIME_AT_EACH_OPENING } from './game/first-time';
import { startEmpty } from './game/local-store';
import { MosaicApp } from './ui/app';
import { keepBottomRoom, runsInstalled } from './ui/bottom-room';
import { developerRemembered } from './ui/developer-view';
import { markIosApp } from './ui/ios-app';
import { keepOwnVersion } from './ui/own-version';
import { APP_VERSION } from './ui/updates';
import { keepUpright } from './ui/upright';

keepBottomRoom();
markIosApp();
keepUpright();
if (FIRST_TIME_AT_EACH_OPENING && runsInstalled() && !developerRemembered()) startEmpty();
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
