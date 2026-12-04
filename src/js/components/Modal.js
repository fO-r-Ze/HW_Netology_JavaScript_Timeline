export default class Modal {
  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'modal';
    this.el.hidden = true;
    this.el.innerHTML = `
      <div class="modal__overlay"></div>
      <div class="modal__dialog" role="dialog" aria-modal="true">
        <button type="button" class="modal__close" aria-label="Закрыть">×</button>
        <div class="modal__body"></div>
      </div>
    `;
    document.body.appendChild(this.el);

    this.body = this.el.querySelector('.modal__body');
    this.closeBtn = this.el.querySelector('.modal__close');
    this.overlay = this.el.querySelector('.modal__overlay');

    this._onKey = (e) => {
      if (e.key === 'Escape' && !this.el.hidden) this.hide();
    };
    this.closeBtn.addEventListener('click', () => this.hide());
    this.overlay.addEventListener('click', () => this.hide());
    document.addEventListener('keydown', this._onKey);
  }

  setContent(node) {
    this.body.replaceChildren(node);
  }

  show() {
    this.el.hidden = false;
  }

  hide() {
    this.el.hidden = true;
  }
}