import TimelinePost from './TimelinePost';

export default class Timeline {
  constructor(root) {
    this.root = root;
  }

  add(post) {
    const postEl = new TimelinePost(post).el;
    this.root.prepend(postEl);
  }
}