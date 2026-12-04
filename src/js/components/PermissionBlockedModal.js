import Modal from './Modal';
import { getUnlockInstructions } from '../utils/permissions';

export default class PermissionBlockedModal {
  constructor() {
    this.modal = new Modal();
    this._resolve = null;
    this._build();
  }

  _build() {
    const box = document.createElement('div');
    box.className = 'permission-blocked';
    box.innerHTML = `
      <p class="permission-blocked__intro" data-intro></p>

      <button
        type="button"
        class="permission-blocked__toggle"
        data-toggle
        aria-expanded="false"
        aria-controls="permission-blocked-steps"
      >
        Как разблокировать?
      </button>

      <div
        class="permission-blocked__steps"
        id="permission-blocked-steps"
        data-steps
        hidden
      >
        <ol class="permission-blocked__list" data-list></ol>
      </div>

      <div class="permission-blocked__actions">
        <button type="button" class="btn btn--primary" data-retry>Попробовать снова</button>
        <button type="button" class="btn btn--secondary" data-cancel>Отмена</button>
      </div>
    `;

    this.introEl = box.querySelector('[data-intro]');
    this.toggleBtn = box.querySelector('[data-toggle]');
    this.stepsEl = box.querySelector('[data-steps]');
    this.listEl = box.querySelector('[data-list]');

    this.toggleBtn.addEventListener('click', () => {
      const isOpen = !this.stepsEl.hidden;
      this.stepsEl.hidden = isOpen;
      this.toggleBtn.setAttribute('aria-expanded', String(!isOpen));
    });

    box.querySelector('[data-retry]').addEventListener('click', () => this._finish('retry'));
    box.querySelector('[data-cancel]').addEventListener('click', () => this._finish('cancel'));

    this.modal.setContent(box);
  }

  _finish(action) {
    this.modal.hide();
    const r = this._resolve;
    this._resolve = null;
    if (r) r(action);
  }

  /**
   * @param {string} name   — 'geolocation' | 'microphone' | 'camera'
   * @param {'denied'|'unsupported'} reason
   * @returns {Promise<'retry'|'cancel'>}
   */
  ask(name, reason = 'denied') {
    const { intro, steps } = getUnlockInstructions(name, reason);

    this.introEl.textContent = intro;

    this.listEl.replaceChildren(
      ...steps.map((s) => {
        const li = document.createElement('li');
        li.textContent = s;
        return li;
      }),
    );

    if (steps.length === 0) {
      // Случай «не поддерживается» — нечего раскрывать
      this.toggleBtn.hidden = true;
      this.stepsEl.hidden = true;
      this.toggleBtn.setAttribute('aria-expanded', 'false');
    } else {
      this.toggleBtn.hidden = false;
      this.toggleBtn.setAttribute('aria-expanded', 'false');
      this.stepsEl.hidden = true;
    }

    return new Promise((resolve) => {
      this._resolve = resolve;
      this.modal.show();
    });
  }
}