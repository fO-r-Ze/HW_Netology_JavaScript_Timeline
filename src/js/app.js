import '../css/style.css';
import Timeline from './components/Timeline';
import PostForm from './components/PostForm';
import CoordinatesModal from './components/CoordinatesModal';
import getCurrentPosition from './utils/geolocation';
import {
  isPermissionDeniedError,
  warnIfPermissionAlreadyGranted,
} from './utils/permissions';

class App {
  constructor() {
    this.timeline = new Timeline(document.querySelector('#timeline'));
    this.coordsModal = new CoordinatesModal();

    this.mediaUrls = new Set();
    window.addEventListener('beforeunload', () => {
      this.mediaUrls.forEach((url) => URL.revokeObjectURL(url));
      this.mediaUrls.clear();
    });

    this.form = new PostForm({
      onSubmit: (payload) => this._handleSubmit(payload),
      onError: (err) => {
        // eslint-disable-next-line no-alert
        window.alert(err.message || String(err));
      },
    });

    document.querySelector('#form-host').append(this.form.el);

    // Для целей тестирования: если разрешения уже выданы — подскажем,
    // как их сбросить. Срабатывает в фоне, результат не нужен.
    warnIfPermissionAlreadyGranted(['geolocation', 'microphone', 'camera']);
  }

  async _handleSubmit({ type, text, blob }) {
    const coordinates = await this._resolveCoordinates();
    if (!coordinates) return;

    let blobUrl = null;
    if (blob) {
      blobUrl = URL.createObjectURL(blob);
      this.mediaUrls.add(blobUrl);
    }

    this.timeline.add({ type, text, coordinates, blobUrl });
  }

  /**
   * Пытается получить геолокацию. При ошибке открывает модалку.
   * Если пользователь выбрал «Попробовать снова» — рекурсивно пробует ещё раз.
   *
   * Рекурсия вместо `while (true)` намеренно:
   *  - обходит `no-await-in-loop`, `no-constant-condition`, `no-continue`;
   *  - глубина рекурсии ограничена числом кликов «Попробовать снова»
   *    (реалистично — единицы), переполнение стека невозможно.
   */
  async _resolveCoordinates() {
    try {
      return await getCurrentPosition();
    } catch (err) {
      const denied = isPermissionDeniedError(err);
      const answer = await this.coordsModal.ask({ permissionDenied: denied });

      if (answer.type === 'cancel') return null;
      if (answer.type === 'coords') return answer.value;

      // answer.type === 'retry'
      return this._resolveCoordinates();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // eslint-disable-next-line no-new
  new App();
});