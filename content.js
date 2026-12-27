(() => {
  const nativePlay = HTMLMediaElement.prototype.play;
  const allowedVideos = new WeakSet();
  let lastUserGesture = 0;

  const markGesture = (e) => {
    if (e.isTrusted) {
      lastUserGesture = Date.now();
    }
  };

  // Track real clicks/taps and keyboard toggles (Space / K / Enter)
  window.addEventListener("pointerdown", markGesture, true);
  window.addEventListener("keydown", (e) => {
    if (e.isTrusted && [" ", "k", "K", "Enter"].includes(e.key)) {
      lastUserGesture = Date.now();
    }
  }, true);

  // Override .play() to block scroll-triggered autoplay
  HTMLMediaElement.prototype.play = function (...args) {
    const isRecentGesture = Date.now() - lastUserGesture < 600;

    if (isRecentGesture || allowedVideos.has(this)) {
      allowedVideos.add(this);
      return nativePlay.apply(this, args);
    }

    this.pause();
    return Promise.resolve();
  };

  // Enforce paused state if a video bypasses .play() via the autoplay attribute
  document.addEventListener("play", (e) => {
    const video = e.target;
    if (!(video instanceof HTMLVideoElement)) return;

    const isRecentGesture = Date.now() - lastUserGesture < 600;
    if (!isRecentGesture && !allowedVideos.has(video)) {
      video.pause();
    } else {
      allowedVideos.add(video);
    }
  }, true);

  // Strip the autoplay attribute from newly injected video tags
  const stripAutoplay = (video) => {
    if (!(video instanceof HTMLVideoElement)) return;
    const hadAutoplay = video.autoplay || video.hasAttribute("autoplay");
    video.autoplay = false;
    video.removeAttribute("autoplay");
    if (hadAutoplay && !video.paused) {
      video.pause();
    }
  };

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node instanceof HTMLVideoElement) {
          stripAutoplay(node);
        } else if (node.querySelectorAll) {
          node.querySelectorAll("video").forEach(stripAutoplay);
        }
      }
    }
  });

  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
