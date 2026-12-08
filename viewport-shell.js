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
  const rotateNotice = document.getElementById('rotateNotice');
  const rotateDismissBtn = document.getElementById('rotateDismissBtn');
  const helpModal = document.getElementById('fullscreenHelpModal');
  const helpCloseBtn = document.getElementById('fullscreenHelpClose');
  const shellToast = document.getElementById('shellToast');

  let currentScreen = 'title';
  let currentScale = 1;
  let portraitDismissed = false;
  let rafId = 0;
  let toastTimer = 0;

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

  function isStandaloneApp() {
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

  function isCompactOrTouchDevice(vw, vh) {
    try {
      if (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches) {
        return true;
      }
    } catch {
      // ignore
    }
    return Math.min(vw, vh) <= 820;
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
    fsBtn.classList.toggle('is-fullscreen', active);
    fsBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    fsBtn.setAttribute(
      'aria-label',
      active ? '全画面表示を解除 (EXIT FULLSCREEN)' : '全画面表示にする (FULLSCREEN)'
    );
    if (fsLabel) {
      fsLabel.textContent = active ? 'EXIT FULLSCREEN' : 'FULLSCREEN';
    }
  }

  function updatePortraitNotice(vw, vh) {
    if (!rotateNotice) return;
    const isPortrait = vh > vw;
    if (!isPortrait) {
      portraitDismissed = false;
      rotateNotice.hidden = true;
      return;
    }
    const shouldShow = isCompactOrTouchDevice(vw, vh) && !portraitDismissed;
    rotateNotice.hidden = !shouldShow;
  }

  function computeAndApplyLayout() {
    if (!viewport || !fit || !frame) return;

    const { width: vw, height: vh } = getViewportSize();
    const safe = getSafeInsets();
    const availW = Math.max(1, vw - safe.left - safe.right);
    const availH = Math.max(1, vh - safe.top - safe.bottom);

    const naturalScale = Math.max(MIN_SCALE, Math.min(availW / DESIGN_WIDTH, availH / DESIGN_HEIGHT));
    const naturalTopMargin = (availH - DESIGN_HEIGHT * naturalScale) / 2;

    // On gameplay/story screens, reserve top space only when the natural letterbox
    // cannot cleanly fit the top-right fullscreen button above the HUD without overlap.
    let extraTop = 0;
    if (currentScreen !== 'title' && fsBtn && !fsBtn.hidden) {
      const btnRect = fsBtn.getBoundingClientRect();
      const btnBottomRel = btnRect.bottom > 0 ? btnRect.bottom - safe.top : 62;
      const neededTop = btnBottomRel + 6;
      if (naturalTopMargin < neededTop) {
        extraTop = Math.ceil(neededTop);
      }
    }

    const usableH = Math.max(1, availH - extraTop);
    const scale = Math.max(MIN_SCALE, Math.min(availW / DESIGN_WIDTH, usableH / DESIGN_HEIGHT));
    currentScale = scale;

    root.style.setProperty('--shell-extra-top', `${extraTop}px`);
    root.style.setProperty('--game-scale', String(scale));
    fit.style.width = `${(DESIGN_WIDTH * scale).toFixed(3)}px`;
    fit.style.height = `${(DESIGN_HEIGHT * scale).toFixed(3)}px`;

    updatePortraitNotice(vw, vh);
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

    if (!ok && !isFullscreen()) {
      if (isStandaloneApp()) {
        showToast('すでにホーム画面アプリとして全画面表示中です。');
      } else if (isIosDevice()) {
        openHelpModal();
      } else {
        showToast('このブラウザー環境では全画面表示を利用できません。通常表示のままプレイできます。');
      }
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

  if (fsBtn) {
    fsBtn.addEventListener('click', () => {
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

  // Mount game.html directly into the unified scaled frame (no double-iframe overhead)
  if (frame && (!frame.getAttribute('src') || frame.getAttribute('src') === 'about:blank')) {
    frame.src = buildFrameSrc();
  }

  updateFullscreenButton();
  computeAndApplyLayout();

  window.WakeariViewport = {
    DESIGN_WIDTH,
    DESIGN_HEIGHT,
    layout: computeAndApplyLayout,
    toggleFullscreen,
    isFullscreen,
    getScale: () => currentScale,
    getScreen: () => currentScreen
  };
})();
