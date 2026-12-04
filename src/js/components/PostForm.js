import AudioRecorder from './AudioRecorder';
import VideoRecorder from './VideoRecorder';
import PermissionBlockedModal from './PermissionBlockedModal';
import { isPermissionDeniedError } from '../utils/permissions';

export default class PostForm {
  constructor({ onSubmit, onError }) {
    this.onSubmit = onSubmit;
    this.onError = onError;

    this.mode = 'text';
    this.recorder = null;
    this.timerId = null;
    this.seconds = 0;

    this.permissionModal = new PermissionBlockedModal();

    this._build();
  }

  _build() {
    const form = document.createElement('form');
    form.className = 'post-form';
    form.innerHTML = `
      <div class="post-form__row">
        <input
          type="text"
          name="text"
          class="post-form__input"
          placeholder="Что у вас нового?"
          autocomplete="off"
        />
        <div class="post-form__controls" data-controls>
          <button type="button" class="icon-btn" data-action="audio" title="Записать аудио">🎤</button>
          <button type="button" class="icon-btn" data-action="video" title="Записать видео">📷</button>
        </div>
        <div class="post-form__controls post-form__controls--recording" data-recording hidden>
          <button type="button" class="icon-btn icon-btn--ok" data-action="ok" title="Готово">✔</button>
          <span class="post-form__timer" data-timer>00:00</span>
          <button type="button" class="icon-btn icon-btn--cancel" data-action="cancel" title="Отмена">✖</button>
        </div>
      </div>
      <video class="post-form__preview" data-preview muted playsinline hidden></video>
    `;

    this.el = form;
    this.input = form.querySelector('.post-form__input');
    this.controls = form.querySelector('[data-controls]');
    this.recording = form.querySelector('[data-recording]');
    this.timerEl = form.querySelector('[data-timer]');
    this.previewEl = form.querySelector('[data-preview]');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      this._submitText();
    });

    form
      .querySelector('[data-action="audio"]')
      .addEventListener('click', () => this._start('audio'));
    form
      .querySelector('[data-action="video"]')
      .addEventListener('click', () => this._start('video'));
    form
      .querySelector('[data-action="ok"]')
      .addEventListener('click', () => this._finish());
    form
      .querySelector('[data-action="cancel"]')
      .addEventListener('click', () => this._cancel());
  }

  async _submitText() {
    const text = this.input.value.trim();
    if (!text) return;
    try {
      await this.onSubmit({ type: 'text', text });
      this.input.value = '';
    } catch (err) {
      this.onError(err);
    }
  }

  async _start(mode) {
    this.mode = mode;
    const permissionName = mode === 'audio' ? 'microphone' : 'camera';

    const supported =
      mode === 'audio' ? AudioRecorder.isSupported() : VideoRecorder.isSupported();
    if (!supported) {
      await this.permissionModal.ask(permissionName, 'unsupported');
      return;
    }

    await this._tryStartRecording(mode, permissionName);
  }

  /**
   * Пытается начать запись. При отказе в разрешении показывает модалку;
   * если пользователь нажал «Попробовать снова» — рекурсивно пробует ещё раз.
   */
  async _tryStartRecording(mode, permissionName) {
    try {
      if (mode === 'audio') {
        this.recorder = new AudioRecorder();
        await this.recorder.start();
      } else {
        this.recorder = new VideoRecorder();
        this.previewEl.hidden = false;
        await this.recorder.start(this.previewEl);
      }
      this._enterRecordingUI();
    } catch (err) {
      this.recorder = null;
      this.previewEl.hidden = true;
      this.previewEl.srcObject = null;

      if (!isPermissionDeniedError(err)) {
        this.onError(err);
        return;
      }

      const answer = await this.permissionModal.ask(permissionName, 'denied');
      if (answer === 'retry') {
        await this._tryStartRecording(mode, permissionName);
      }
    }
  }

  async _finish() {
    if (!this.recorder) return;
    this._stopTimer();
    const blob = await this.recorder.stop();
    this.recorder = null;
    this._exitRecordingUI();

    try {
      await this.onSubmit({ type: this.mode, blob });
    } catch (err) {
      this.onError(err);
    }
  }

  _cancel() {
    if (!this.recorder) return;
    this._stopTimer();
    this.recorder.cancel();
    this.recorder = null;
    this._exitRecordingUI();
  }

  _enterRecordingUI() {
    this.controls.hidden = true;
    this.recording.hidden = false;
    this.input.disabled = true;
    this.seconds = 0;
    this._renderTimer();
    this.timerId = setInterval(() => {
      this.seconds += 1;
      this._renderTimer();
    }, 1000);
  }

  _exitRecordingUI() {
    this.controls.hidden = false;
    this.recording.hidden = true;
    this.input.disabled = false;
    this.previewEl.hidden = true;
    this.previewEl.srcObject = null;
  }

  _renderTimer() {
    const s = String(this.seconds % 60).padStart(2, '0');
    const m = String(Math.floor(this.seconds / 60)).padStart(2, '0');
    this.timerEl.textContent = `${m}:${s}`;
  }

  _stopTimer() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}