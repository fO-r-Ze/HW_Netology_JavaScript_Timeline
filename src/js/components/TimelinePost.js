export default class TimelinePost {
  constructor({ type, text, coordinates, blobUrl }) {
    this.data = { type, text, coordinates, blobUrl };
    this.el = this._render();
  }

  _render() {
    const el = document.createElement('article');
    el.className = `post post--${this.data.type}`;

    const { latitude, longitude } = this.data.coordinates;
    const coordsStr = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

    let body = '';
    if (this.data.type === 'text') {
      body = `<p class="post__text">${this._escape(this.data.text || '')}</p>`;
    } else if (this.data.type === 'audio') {
      body = `<audio class="post__media" src="${this.data.blobUrl}" controls preload="metadata"></audio>`;
    } else if (this.data.type === 'video') {
      body = `<video class="post__media" src="${this.data.blobUrl}" controls preload="metadata"></video>`;
    }

    el.innerHTML = `
      <div class="post__body">${body}</div>
      <footer class="post__footer">
        <span class="post__coords">${coordsStr}</span>
      </footer>
    `;
    return el;
  }

  _escape(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
}