(() => {
  'use strict';

  const DESIGN_WIDTH = 1890;
  const DESIGN_HEIGHT = 1027;
  const MIN_SCALE = 0.1;

  const root = document.documentElement;
  const viewport = document.getElementById('game-viewport');
  const fit = document.getElementById('game-fit');
  const frame = document.getElementById('game-frame');
  const safeProbe = document.getElementById('safe-area-probe');
  const fsBtn = document.getElementById('fullscreenBtn');
  const fsLabel = fsBtn ? fsBtn.querySelector('.fs-label') : null;
  const fsRecommendNote = document.getElementById('fsRecommendNote');
  const rotateNotice = document.getElementById('rotateNotice');
  const rotateTitle = rotateNotice ? rotateNotice.querySelector('.rotate-title') : null;
  const rotateDesc = rotateNotice ? rotateNotice.querySelector('.rotate-desc') : null;
  const rotateDismissBtn = document.getElementById('rotateDismissBtn');
  const helpModal = document.getElementById('fullscreenHelpModal');
  const helpCloseBtn = document.getElementById('fullscreenHelpClose');
  const shellToast = document.getElementById('shellToast');

  let currentScreen = 'title';
  let currentScale = 1;
  let portraitDismissed = false;
  let rafId = 0;
  let toastTimer = 0;
  let orientationLockAttemptedOnGesture = false;

  root.dataset.screen = currentScreen;

  function buildFrameSrc() {
    const query = window.location.search || '';
    const hash = window.location.hash || '';
    return `game.html${query}${hash}`;
  }

  function getViewportSize() {
    const vv = window.visualViewport;
    if (vv && vv.width > 0 && vv.height > 0) {
      return { width: vv.width, height: vv.height };
    }
    return {
      width: root.clientWidth || window.innerWidth || DESIGN_WIDTH,
      height: root.clientHeight || window.innerHeight || DESIGN_HEIGHT
    };
  }

  function getSafeInsets() {
    if (!safeProbe || typeof window.getComputedStyle !== 'function') {
      return { top: 0, right: 0, bottom: 0, left: 0 };
    }
    const cs = window.getComputedStyle(safeProbe);
    return {
      top: parseFloat(cs.paddingTop) || 0,
      right: parseFloat(cs.paddingRight) || 0,
      bottom: parseFloat(cs.paddingBottom) || 0,
      left: parseFloat(cs.paddingLeft) || 0
    };
  }

  function getFullscreenElement() {
    return (
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement ||
      null
    );
  }

  function isFullscreen() {
    return Boolean(getFullscreenElement());
  }

  function isStandalonePwa() {
    try {
      if (window.navigator && window.navigator.standalone === true) return true;
      if (typeof window.matchMedia === 'function') {
        if (window.matchMedia('(display-mode: standalone)').matches) return true;
        if (window.matchMedia('(display-mode: fullscreen)').matches) return true;
      }
    } catch {
      // ignore matchMedia errors
    }
    return false;
  }

  function isIosDevice() {
    const ua = navigator.userAgent || '';
    const platform = navigator.platform || '';
    return /iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function getDeviceClass(vw, vh) {
    const ua = navigator.userAgent || '';
    const isIpad = /iPad/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isIpad) return 'tablet';

    const coarse = (() => {
      try {
        return typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
      } catch {
        return false;
      }
    })();

    const minDim = Math.min(vw, vh);
    if (/iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua)) return 'phone';
    if (coarse && minDim <= 560) return 'phone';
    if (coarse || /Android/i.test(ua)) return 'tablet';
    return 'desktop';
  }

  function isCompactOrTouchDevice(vw, vh) {
    const cls = getDeviceClass(vw, vh);
    if (cls === 'phone' || cls === 'tablet') return true;
    return Math.min(vw, vh) <= 820;
  }

  function syncEnvironmentFlags(vw, vh) {
    const standalone = isStandalonePwa();
    const device = getDeviceClass(vw, vh);
    root.dataset.pwa = standalone ? 'true' : 'false';
    root.dataset.standalone = standalone ? 'true' : 'false';
    root.dataset.device = device;
    return { standalone, device };
  }

  function tryLockLandscape() {
    try {
      if (
        typeof screen !== 'undefined' &&
        screen.orientation &&
        typeof screen.orientation.lock === 'function'
      ) {
        const res = screen.orientation.lock('landscape');
        if (res && typeof res.catch === 'function') {
          res.catch(() => {
            // Silently ignore on unsupported platforms (e.g., iOS Safari or non-fullscreen desktop)
          });
        }
      }
    } catch {
      // ignore orientation lock errors
    }
  }

  function showToast(text) {
    if (!shellToast) return;
    shellToast.textContent = text;
    shellToast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      shellToast.hidden = true;
    }, 3600);
  }

  function openHelpModal() {
    if (!helpModal) return;
    helpModal.hidden = false;
    helpCloseBtn?.focus();
  }

  function closeHelpModal() {
    if (!helpModal) return;
    helpModal.hidden = true;
    fsBtn?.focus();
  }

  function updateFullscreenButton() {
    if (!fsBtn) return;
    const active = isFullscreen();
    const standalone = isStandalonePwa();
    root.dataset.fullscreen = active ? 'true' : 'false';
    root.dataset.standalone = standalone ? 'true' : 'false';
    root.dataset.pwa = standalone ? 'true' : 'false';
    fsBtn.classList.toggle('is-fullscreen', active);
    fsBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    const tip = active ? '全画面表示を解除 (EXIT FULLSCREEN)' : '全画面表示にする (FULLSCREEN)';
    fsBtn.setAttribute('aria-label', tip);
    fsBtn.setAttribute('title', tip);
    if (fsLabel) {
      fsLabel.textContent = active ? 'EXIT FULLSCREEN' : 'FULLSCREEN';
    }
  }

  function updatePortraitNotice(vw, vh, env) {
    if (!rotateNotice) return;
    const isPortrait = vh > vw;
    if (!isPortrait) {
      portraitDismissed = false;
      rotateNotice.hidden = true;
      return;
    }
    if (rotateTitle && rotateDesc) {
      if (env.standalone && env.device === 'phone') {
        rotateTitle.textContent = '端末を横向きにしてください';
        rotateDesc.textContent = 'アプリ版は横画面でのプレイを標準としています。端末を横向きにすると画面いっぱいに表示されます。';
      } else {
        rotateTitle.textContent = '横画面でのプレイをおすすめします';
        rotateDesc.textContent = '端末を横向きにすると地下マップが画面いっぱいに表示されます。';
      }
    }
    const shouldShow = isCompactOrTouchDevice(vw, vh) && !portraitDismissed;
    rotateNotice.hidden = !shouldShow;
  }

  function computeAndApplyLayout() {
    if (!viewport || !fit || !frame) return;

    const { width: vw, height: vh } = getViewportSize();
    const env = syncEnvironmentFlags(vw, vh);
    const safe = getSafeInsets();
    const availW = Math.max(1, vw - safe.left - safe.right);
    const availH = Math.max(1, vh - safe.top - safe.bottom);

    // Always maximize the logical 1890x1027 canvas to 100% of available safe-area space
    // without shrinking the game viewport during gameplay.
    const scale = Math.max(MIN_SCALE, Math.min(availW / DESIGN_WIDTH, availH / DESIGN_HEIGHT));
    currentScale = scale;

    root.style.setProperty('--game-scale', String(scale));
    fit.style.width = `${(DESIGN_WIDTH * scale).toFixed(3)}px`;
    fit.style.height = `${(DESIGN_HEIGHT * scale).toFixed(3)}px`;

    updatePortraitNotice(vw, vh, env);
  }

  function scheduleLayout() {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      computeAndApplyLayout();
    });
  }

  async function requestFullscreenSafe() {
    const target = document.documentElement;
    if (!target) return false;

    if (typeof target.requestFullscreen === 'function') {
      try {
        await target.requestFullscreen({ navigationUI: 'hide' });
        return true;
      } catch (err) {
        if (err && err.name === 'TypeError') {
          try {
            await target.requestFullscreen();
            return true;
          } catch {
            return false;
          }
        }
        return false;
      }
    }

    const legacyReq =
      target.webkitRequestFullscreen ||
      target.mozRequestFullScreen ||
      target.msRequestFullscreen;
    if (typeof legacyReq === 'function') {
      try {
        const result = legacyReq.call(target);
        if (result && typeof result.then === 'function') await result;
        return true;
      } catch {
        return false;
      }
    }

    return false;
  }

  async function exitFullscreenSafe() {
    const exitFn =
      document.exitFullscreen ||
      document.webkitExitFullscreen ||
      document.mozCancelFullScreen ||
      document.msExitFullscreen;
    if (typeof exitFn !== 'function') return false;
    try {
      const result = exitFn.call(document);
      if (result && typeof result.then === 'function') await result;
      return true;
    } catch {
      return false;
    }
  }

  async function toggleFullscreen() {
    if (isFullscreen()) {
      await exitFullscreenSafe();
      updateFullscreenButton();
      scheduleLayout();
      return;
    }

    const ok = await requestFullscreenSafe();
    updateFullscreenButton();
    scheduleLayout();

    if (ok || isFullscreen()) {
      const { width: vw, height: vh } = getViewportSize();
      if (getDeviceClass(vw, vh) === 'phone') {
        tryLockLandscape();
      }
      return;
    }

    if (isStandalonePwa()) {
      showToast('すでにホーム画面アプリとして全画面表示中です。');
    } else if (isIosDevice()) {
      openHelpModal();
    } else {
      showToast('このブラウザー環境では全画面表示を利用できません。通常表示のままプレイできます。');
    }
  }

  function handleFullscreenChange() {
    updateFullscreenButton();
    scheduleLayout();
    window.setTimeout(scheduleLayout, 120);
  }

  function handleFullscreenError() {
    updateFullscreenButton();
    scheduleLayout();
    if (!isFullscreen()) {
      showToast('全画面表示に切り替えられませんでした。通常表示のままプレイできます。');
    }
  }

  function handleOrientationChange() {
    scheduleLayout();
    window.setTimeout(scheduleLayout, 120);
    window.setTimeout(scheduleLayout, 360);
  }

  function handleScreenMessage(event) {
    if (event.origin && window.location.origin && event.origin !== 'null' && event.origin !== window.location.origin) {
      return;
    }
    const data = event.data;
    if (!data || data.type !== 'wakeari-screen-state') return;
    const next = data.screen === 'title' || data.screen === 'story' ? data.screen : 'game';
    if (next !== currentScreen) {
      currentScreen = next;
      root.dataset.screen = currentScreen;
      scheduleLayout();
    }
  }

  // Prevent unintended iOS pinch-zoom on the outer shell while preserving normal taps & modal scrolling
  document.addEventListener(
    'gesturestart',
    (event) => {
      event.preventDefault();
    },
    { passive: false }
  );

  // Smartphone PWA: attempt landscape lock gently on startup and once on first gesture
  function initMobilePwaOrientation() {
    const { width: vw, height: vh } = getViewportSize();
    const env = syncEnvironmentFlags(vw, vh);
    if (env.standalone && env.device === 'phone') {
      tryLockLandscape();
      const onFirstGesture = () => {
        if (orientationLockAttemptedOnGesture) return;
        orientationLockAttemptedOnGesture = true;
        tryLockLandscape();
        window.removeEventListener('pointerdown', onFirstGesture, true);
      };
      window.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
    }
  }

  if (fsBtn) {
    fsBtn.addEventListener('click', () => {
      toggleFullscreen();
    });
  }
  if (fsRecommendNote) {
    fsRecommendNote.addEventListener('click', () => {
      toggleFullscreen();
    });
  }

  if (rotateDismissBtn) {
    rotateDismissBtn.addEventListener('click', () => {
      portraitDismissed = true;
      if (rotateNotice) rotateNotice.hidden = true;
    });
  }

  if (helpCloseBtn) {
    helpCloseBtn.addEventListener('click', closeHelpModal);
  }
  if (helpModal) {
    helpModal.addEventListener('click', (event) => {
      if (event.target === helpModal) closeHelpModal();
    });
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && helpModal && !helpModal.hidden) {
      closeHelpModal();
    }
  });

  window.addEventListener('message', handleScreenMessage);
  window.addEventListener('resize', scheduleLayout, { passive: true });
  window.addEventListener('orientationchange', handleOrientationChange, { passive: true });
  window.addEventListener('pageshow', scheduleLayout, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) scheduleLayout();
  });

  if (typeof window.matchMedia === 'function') {
    ['(display-mode: standalone)', '(display-mode: fullscreen)'].forEach((q) => {
      try {
        const mq = window.matchMedia(q);
        if (typeof mq.addEventListener === 'function') {
          mq.addEventListener('change', () => {
            updateFullscreenButton();
            scheduleLayout();
          });
        }
      } catch {
        // ignore
      }
    });
  }

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', scheduleLayout, { passive: true });
    window.visualViewport.addEventListener('scroll', scheduleLayout, { passive: true });
  }

  ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'].forEach((ev) => {
    document.addEventListener(ev, handleFullscreenChange);
  });
  ['fullscreenerror', 'webkitfullscreenerror'].forEach((ev) => {
    document.addEventListener(ev, handleFullscreenError);
  });

  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(scheduleLayout);
    ro.observe(root);
    if (viewport) ro.observe(viewport);
  }

  // Mount game.html directly into the unified scaled frame
  if (frame && (!frame.getAttribute('src') || frame.getAttribute('src') === 'about:blank')) {
    frame.src = buildFrameSrc();
  }

  updateFullscreenButton();
  computeAndApplyLayout();
  initMobilePwaOrientation();

  window.WakeariViewport = {
    DESIGN_WIDTH,
    DESIGN_HEIGHT,
    layout: computeAndApplyLayout,
    toggleFullscreen,
    isFullscreen,
    isStandalonePwa,
    showToast,
    getDeviceClass: () => {
      const { width, height } = getViewportSize();
      return getDeviceClass(width, height);
    },
    getScale: () => currentScale,
    getScreen: () => currentScreen
  };
})();
