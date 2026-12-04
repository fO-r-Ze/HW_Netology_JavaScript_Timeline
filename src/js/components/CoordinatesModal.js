import Modal from './Modal';
import parseCoordinates from '../utils/coordinates';
import { getUnlockInstructions } from '../utils/permissions';

export default class CoordinatesModal {
  constructor() {
    this.modal = new Modal();
    this._resolve = null;
    this._build();
  }

  _build() {
    const form = document.createElement('form');
    form.className = 'coords-form';
    form.innerHTML = `
      <div class="coords-form__banner" data-banner hidden>
        <p class="permission-blocked__intro" data-banner-intro></p>
        <button
          type="button"
          class="permission-blocked__toggle"
          data-banner-toggle
          aria-expanded="false"
        >
          Как разблокировать?
        </button>
        <div class="permission-blocked__steps" data-banner-steps hidden>
          <ol class="permission-blocked__list" data-banner-list></ol>
        </div>
      </div>

      <h3 class="coords-form__title">Не удалось получить координаты</h3>
      <p class="coords-form__hint">
        Укажите координаты вручную: <code>широта, долгота</code>
      </p>
      <input
        type="text"
        name="coords"
        class="coords-form__input"
        placeholder="51.50851, -0.12572"
        autocomplete="off"
        required
      />
      <div class="coords-form__error" hidden></div>

      <div class="coords-form__actions">
        <button type="button" class="btn btn--secondary" data-retry hidden>
          Попробовать снова
        </button>
        <button type="submit" class="btn btn--primary">OK</button>
        <button type="button" class="btn btn--secondary" data-cancel>Отмена</button>
      </div>
    `;

    this.form = form;
    this.input = form.querySelector('input[name="coords"]');
    this.errorEl = form.querySelector('.coords-form__error');
    this.retryBtn = form.querySelector('[data-retry]');

    this.banner = form.querySelector('[data-banner]');
    this.bannerIntro = form.querySelector('[data-banner-intro]');
    this.bannerToggle = form.querySelector('[data-banner-toggle]');
    this.bannerSteps = form.querySelector('[data-banner-steps]');
    this.bannerList = form.querySelector('[data-banner-list]');

    this.bannerToggle.addEventListener('click', () => {
      const isOpen = !this.bannerSteps.hidden;
      this.bannerSteps.hidden = isOpen;
      this.bannerToggle.setAttribute('aria-expanded', String(!isOpen));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        const value = parseCoordinates(this.input.value);
        this._finish({ type: 'coords', value });
      } catch (err) {
        this.errorEl.hidden = false;
        this.errorEl.textContent = err.message;
        this.input.classList.add('is-invalid');
      }
    });

    this.input.addEventListener('input', () => {
      this.input.classList.remove('is-invalid');
      this.errorEl.hidden = true;
    });

    form.querySelector('[data-cancel]').addEventListener('click', () => {
      this._finish({ type: 'cancel' });
    });

    this.retryBtn.addEventListener('click', () => {
      this._finish({ type: 'retry' });
    });

    this.modal.setContent(form);
  }

  _finish(action) {
    this.modal.hide();
    const r = this._resolve;
    this._resolve = null;
    if (r) r(action);
  }

  /**
   * @param {{permissionDenied?: boolean}} options
   * @returns {Promise<
   *   {type:'coords', value:{latitude:number,longitude:number}} |
   *   {type:'cancel'} |
   *   {type:'retry'}
   * >}
   */
  ask({ permissionDenied = false } = {}) {
    return new Promise((resolve) => {
      this._resolve = resolve;
      this.input.value = '';
      this.input.classList.remove('is-invalid');
      this.errorEl.hidden = true;

      if (permissionDenied) {
        const { intro, steps } = getUnlockInstructions('geolocation', 'denied');

        this.banner.hidden = false;
        this.bannerIntro.textContent = intro;

        this.bannerList.replaceChildren(
          ...steps.map((s) => {
            const li = document.createElement('li');
            li.textContent = s;
            return li;
          }),
        );

        this.bannerToggle.hidden = steps.length === 0;
        this.bannerToggle.setAttribute('aria-expanded', 'false');
        this.bannerSteps.hidden = true;

        this.retryBtn.hidden = false;
      } else {
        this.banner.hidden = true;
        this.bannerIntro.textContent = '';
        this.bannerList.replaceChildren();
        this.bannerSteps.hidden = true;
        this.retryBtn.hidden = true;
      }

      this.modal.show();
      this.input.focus();
    });
  }
}