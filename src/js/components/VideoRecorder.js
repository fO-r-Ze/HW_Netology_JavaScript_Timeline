export default class VideoRecorder {
  static isSupported() {
    return Boolean(navigator.mediaDevices && window.MediaRecorder);
  }

  async start(previewEl) {
    this.stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
    this.chunks = [];
    this.recorder = new MediaRecorder(this.stream);
    this.recorder.addEventListener('dataavailable', (e) => {
      if (e.data.size > 0) this.chunks.push(e.data);
    });
    this.recorder.start();

    const video = previewEl;

    if (video) {
        video.srcObject = this.stream;
        video.muted = true;
        video.hidden = false;
        try {
          await video.play();
        } catch (_) {
          /* autoplay может быть заблокирован */
        }
      }
    }

  stop() {
    return new Promise((resolve) => {
      this.recorder.addEventListener('stop', () => {
        const blob = new Blob(this.chunks, { type: 'video/webm' });
        this._cleanup();
        resolve(blob);
      });
      this.recorder.stop();
    });
  }

  cancel() {
    try {
      this.recorder.stop();
    } catch (_) {
      /* ignore */
    }
    this._cleanup();
  }

  _cleanup() {
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
  }
}