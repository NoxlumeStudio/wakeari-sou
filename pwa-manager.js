(() => {
  'use strict';

  const APP_ID = 'wakeari-sou';
  const SAVE_KEYS = [
    'wakeari-game-autosave-v1',
    'wakeari-story-unlocked-v1',
    'wakeari-audio-prefs-v1',
    'wakeari-guide-seen-v1',
    'wakeari-stage1-coach-v1'
  ];

  const root = document.documentElement;
  const frame = document.getElementById('game-frame');
  const installBtn = document.getElementById('installBtn');
  const installHelpModal = document.getElementById('installHelpModal');
  const installHelpTitle = document.getElementById('installHelpTitle');
  const installHelpIntro = document.getElementById('installHelpIntro');
  const installHelpSteps = document.getElementById('installHelpSteps');
  const installHelpClose = document.getElementById('installHelpClose');

  const updateBanner = document.getElementById('pwaUpdateBanner');
  const updateApplyBtn = document.getElementById('pwaUpdateApplyBtn');
  const updateLaterBtn = document.getElementById('pwaUpdateLaterBtn');
  const offlineBadge = document.getElementById('offlineBadge');

  const saveTransferBtn = document.getElementById('saveTransferBtn');
  const saveModal = document.getElementById('saveTransferModal');
  const saveModalClose = document.getElementById('saveModalClose');
  const saveExportArea = document.getElementById('saveExportArea');
  const saveCopyBtn = document.getElementById('saveCopyBtn');
  const saveDownloadBtn = document.getElementById('saveDownloadBtn');
  const saveImportArea = document.getElementById('saveImportArea');
  const saveImportFile = document.getElementById('saveImportFile');
  const saveImportBtn = document.getElementById('saveImportBtn');
  const saveTransferStatus = document.getElementById('saveTransferStatus');

  let deferredPrompt = null;
  let swReg = null;
  let waitingWorker = null;
  let activeVersion = null;
  let updateDismissedVersion = null;
  let reloadingForUpdate = false;
  let lastUpdateCheckAt = 0;

  function showToast(msg) {
    if (window.WakeariViewport && typeof window.WakeariViewport.showToast === 'function') {
      window.WakeariViewport.showToast(msg);
      return;
    }
    const el = document.getElementById('shellToast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    window.setTimeout(() => {
      el.hidden = true;
    }, 3600);
  }

  function isStandalonePwa() {
    if (window.WakeariViewport && typeof window.WakeariViewport.isStandalonePwa === 'function') {
      return window.WakeariViewport.isStandalonePwa();
    }
    try {
      if (window.navigator && window.navigator.standalone === true) return true;
      if (typeof window.matchMedia === 'function') {
        if (window.matchMedia('(display-mode: standalone)').matches) return true;
        if (window.matchMedia('(display-mode: fullscreen)').matches) return true;
      }
    } catch {
      // ignore
    }
    return false;
  }

  function isIosDevice() {
    const ua = navigator.userAgent || '';
    const platform = navigator.platform || '';
    return /iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function isAndroidDevice() {
    return /Android/i.test(navigator.userAgent || '');
  }

  function currentScreen() {
    return (window.WakeariViewport && window.WakeariViewport.getScreen?.()) || root.dataset.screen || 'title';
  }

  // --- Install UI ---
  function syncInstallUi() {
    const installed = isStandalonePwa();
    root.dataset.pwa = installed ? 'true' : 'false';
    if (installBtn) {
      installBtn.hidden = installed;
    }
  }

  function openInstallGuide() {
    if (!installHelpModal || !installHelpTitle || !installHelpIntro || !installHelpSteps) return;
    if (isIosDevice()) {
      installHelpTitle.textContent = 'iPhone / iPad でアプリとして追加';
      installHelpIntro.textContent =
        'Safariの「ホーム画面に追加」からインストールすると、アドレスバーなしの横画面アプリとして起動できます。';
      installHelpSteps.innerHTML =
        '<li>Safariの画面下部（または上部）の「共有」ボタンをタップ</li>' +
        '<li>メニューから「ホーム画面に追加」を選択</li>' +
        '<li>ホーム画面の「わけあり荘」アイコンから起動</li>';
    } else if (isAndroidDevice()) {
      installHelpTitle.textContent = 'Android でアプリとしてインストール';
      installHelpIntro.textContent =
        'ブラウザーのメニューからホーム画面に追加すると、アプリとして全画面・横画面で快適に遊べます。';
      installHelpSteps.innerHTML =
        '<li>Chromeなどの右上メニュー（⋮）をタップ</li>' +
        '<li>「アプリをインストール」または「ホーム画面に追加」を選択</li>' +
        '<li>ホーム画面の「わけあり荘」アイコンから起動</li>';
    } else {
      installHelpTitle.textContent = 'アプリとしてインストールする方法';
      installHelpIntro.textContent =
        '対応ブラウザー（Chrome / Edge など）では、アドレスバーのアイコンやメニューからアプリとして追加できます。通常のブラウザーのままでも全機能プレイ可能です。';
      installHelpSteps.innerHTML =
        '<li>Chrome / Edge のアドレスバー右端にあるインストールアイコンをクリック</li>' +
        '<li>またはブラウザーメニューから「アプリをインストール」「ホーム画面に追加」を選択</li>' +
        '<li>非対応ブラウザーでも通常どおりそのまま遊べます</li>';
    }
    installHelpModal.hidden = false;
    installHelpClose?.focus();
  }

  function closeInstallGuide() {
    if (!installHelpModal) return;
    installHelpModal.hidden = true;
    installBtn?.focus();
  }

  async function handleInstallClick() {
    if (isStandalonePwa()) {
      syncInstallUi();
      return;
    }
    if (deferredPrompt) {
      try {
        const promptEvent = deferredPrompt;
        deferredPrompt = null;
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice && choice.outcome === 'accepted') {
          showToast('アプリをインストールしています…');
        }
      } catch {
        openInstallGuide();
      }
      return;
    }
    openInstallGuide();
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    syncInstallUi();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    root.dataset.pwa = 'true';
    if (installBtn) installBtn.hidden = true;
    showToast('ホーム画面に「わけあり荘」を追加しました！');
  });

  if (installBtn) {
    installBtn.addEventListener('click', handleInstallClick);
  }
  if (installHelpClose) {
    installHelpClose.addEventListener('click', closeInstallGuide);
  }
  if (installHelpModal) {
    installHelpModal.addEventListener('click', (event) => {
      if (event.target === installHelpModal) closeInstallGuide();
    });
  }

  // --- Offline Status ---
  function syncOfflineBadge() {
    if (!offlineBadge) return;
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    offlineBadge.hidden = !isOffline;
    root.dataset.offline = isOffline ? 'true' : 'false';
  }

  window.addEventListener('offline', () => {
    syncOfflineBadge();
  });

  window.addEventListener('online', () => {
    syncOfflineBadge();
    checkForUpdates(true);
  });

  // --- Safe Auto-Update Lifecycle ---
  function showUpdateBannerIfSafe() {
    if (!updateBanner || !waitingWorker) return;
    // Never interrupt gameplay or story playback; present banner only on Title Screen
    if (currentScreen() !== 'title') {
      updateBanner.hidden = true;
      return;
    }
    if (updateDismissedVersion && updateDismissedVersion === activeVersion) {
      return;
    }
    updateBanner.hidden = false;
  }

  function hideUpdateBanner() {
    if (updateBanner) updateBanner.hidden = true;
  }

  function flushGameAutosave() {
    try {
      if (frame && frame.contentWindow) {
        const origin = window.location.origin && window.location.origin !== 'null' ? window.location.origin : '*';
        frame.contentWindow.postMessage({ type: 'wakeari-flush-save' }, origin);
      }
    } catch {
      // ignore cross-context errors
    }
  }

  function applyPendingUpdate() {
    if (!waitingWorker) {
      hideUpdateBanner();
      return;
    }
    flushGameAutosave();
    if (updateApplyBtn) {
      updateApplyBtn.disabled = true;
      updateApplyBtn.textContent = '更新を適用中…';
    }
    window.setTimeout(() => {
      try {
        waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      } catch {
        window.location.reload();
      }
    }, 90);
  }

  function attachInstallingListener(worker) {
    if (!worker) return;
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed' && navigator.serviceWorker.controller) {
        waitingWorker = worker;
        updateDismissedVersion = null;
        showUpdateBannerIfSafe();
      } else if (worker.state === 'activated' && !navigator.serviceWorker.controller) {
        scheduleMediaPrefetch();
      }
    });
  }

  function queryActiveSwStatus() {
    return new Promise((resolve) => {
      const ctrl = navigator.serviceWorker && navigator.serviceWorker.controller;
      if (!ctrl) {
        resolve(null);
        return;
      }
      const ch = new MessageChannel();
      const timer = window.setTimeout(() => resolve(null), 1500);
      ch.port1.onmessage = (e) => {
        window.clearTimeout(timer);
        if (e.data && e.data.version) activeVersion = e.data.version;
        resolve(e.data || null);
      };
      try {
        ctrl.postMessage({ type: 'GET_STATUS' }, [ch.port2]);
      } catch {
        window.clearTimeout(timer);
        resolve(null);
      }
    });
  }

  function scheduleMediaPrefetch() {
    window.setTimeout(() => {
      if (navigator.onLine === false) return;
      const ctrl = navigator.serviceWorker && navigator.serviceWorker.controller;
      if (ctrl) {
        try {
          ctrl.postMessage({ type: 'PREFETCH_MEDIA' });
        } catch {
          // ignore
        }
      }
    }, 2200);
  }

  async function checkForUpdates(force = false) {
    if (!swReg || navigator.onLine === false) return false;
    const now = Date.now();
    if (!force && now - lastUpdateCheckAt < 60000) return false;
    lastUpdateCheckAt = now;

    try {
      const res = await fetch('./pwa-version.json', { cache: 'no-store' });
      if (res && res.ok) {
        const info = await res.json();
        if (info && info.appId === APP_ID && info.version) {
          if (!activeVersion) await queryActiveSwStatus();
          if (activeVersion && info.version !== activeVersion) {
            await swReg.update();
            return true;
          }
        }
      }
    } catch {
      // Offline or transient network error: keep playing existing version safely
    }

    try {
      await swReg.update();
    } catch {
      // ignore update errors offline
    }
    return false;
  }

  async function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      return;
    }

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloadingForUpdate) return;
      // Only reload automatically if we explicitly accepted a waiting update
      if (waitingWorker) {
        reloadingForUpdate = true;
        window.location.reload();
      }
    });

    navigator.serviceWorker.addEventListener('message', (event) => {
      const data = event.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'WAK_PWA_MEDIA_READY' && data.cached >= data.total && data.total > 0) {
        const key = `wakeari-offline-toast-${data.version}`;
        try {
          if (!sessionStorage.getItem(key)) {
            sessionStorage.setItem(key, '1');
            if (currentScreen() === 'title') {
              showToast('オフラインプレイの準備ができました。');
            }
          }
        } catch {
          // ignore
        }
      }
    });

    try {
      swReg = await navigator.serviceWorker.register('./sw.js', {
        scope: './',
        updateViaCache: 'none'
      });

      if (swReg.waiting && navigator.serviceWorker.controller) {
        waitingWorker = swReg.waiting;
        showUpdateBannerIfSafe();
      }
      if (swReg.installing) {
        attachInstallingListener(swReg.installing);
      }
      swReg.addEventListener('updatefound', () => {
        attachInstallingListener(swReg.installing);
      });

      await queryActiveSwStatus();
      scheduleMediaPrefetch();
      // Gentle initial update check after startup settles
      window.setTimeout(() => checkForUpdates(false), 4000);
    } catch {
      // Service Worker registration unavailable (e.g. private browsing restrictions): game still plays normally
    }
  }

  if (updateApplyBtn) {
    updateApplyBtn.addEventListener('click', applyPendingUpdate);
  }
  if (updateLaterBtn) {
    updateLaterBtn.addEventListener('click', () => {
      updateDismissedVersion = activeVersion || 'pending';
      hideUpdateBanner();
    });
  }

  // React to screen transitions from game.html so waiting updates appear safely on Title Screen
  window.addEventListener('message', (event) => {
    if (event.origin && window.location.origin && event.origin !== 'null' && event.origin !== window.location.origin) {
      return;
    }
    const data = event.data;
    if (!data || data.type !== 'wakeari-screen-state') return;
    if (data.screen === 'title') {
      if (waitingWorker) {
        showUpdateBannerIfSafe();
      } else {
        checkForUpdates(false);
      }
    } else {
      hideUpdateBanner();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      syncInstallUi();
      syncOfflineBadge();
      checkForUpdates(false);
    }
  });

  // --- Save Data Export / Import (Protects saves across iOS Safari <-> Home Screen PWA & device changes) ---
  function readAllSaves() {
    const data = {};
    for (const key of SAVE_KEYS) {
      try {
        const val = localStorage.getItem(key);
        if (val !== null) data[key] = val;
      } catch {
        // ignore storage errors
      }
    }
    return {
      appId: APP_ID,
      formatVersion: 1,
      exportedAt: new Date().toISOString(),
      data
    };
  }

  function validateBackupObject(parsed) {
    if (!parsed || typeof parsed !== 'object') return 'バックアップ形式が正しくありません。';
    if (parsed.appId !== APP_ID || parsed.formatVersion !== 1 || !parsed.data || typeof parsed.data !== 'object') {
      return '「わけあり荘」のセーブデータ形式ではありません。';
    }
    const keys = Object.keys(parsed.data).filter((k) => SAVE_KEYS.includes(k));
    if (keys.length === 0) {
      return '復元できるセーブデータが含まれていません。';
    }
    // Validate autosave payload if present so corrupted data never overwrites a working save
    if (typeof parsed.data['wakeari-game-autosave-v1'] === 'string') {
      try {
        const inner = JSON.parse(parsed.data['wakeari-game-autosave-v1']);
        if (!inner || inner.version !== 1 || !inner.state || !Array.isArray(inner.state.tiles) || inner.state.tiles.length !== 240) {
          return 'ゲーム進行データの内容が破損しているため復元を中止しました。';
        }
      } catch {
        return 'ゲーム進行データのJSON解析に失敗しました。';
      }
    }
    if (typeof parsed.data['wakeari-story-unlocked-v1'] === 'string') {
      try {
        const st = JSON.parse(parsed.data['wakeari-story-unlocked-v1']);
        if (!st || typeof st !== 'object') return '物語解放データの形式が不正です。';
      } catch {
        return '物語解放データの解析に失敗しました。';
      }
    }
    return null;
  }

  function setSaveStatus(text, isError = false) {
    if (!saveTransferStatus) return;
    saveTransferStatus.textContent = text;
    saveTransferStatus.classList.toggle('is-error', isError);
    saveTransferStatus.hidden = !text;
  }

  function openSaveModal() {
    if (!saveModal) return;
    flushGameAutosave();
    window.setTimeout(() => {
      const payload = readAllSaves();
      const json = JSON.stringify(payload, null, 2);
      if (saveExportArea) saveExportArea.value = json;
      if (saveImportArea) saveImportArea.value = '';
      setSaveStatus('');
      saveModal.hidden = false;
      saveModalClose?.focus();
    }, 60);
  }

  function closeSaveModal() {
    if (!saveModal) return;
    saveModal.hidden = true;
    saveTransferBtn?.focus();
  }

  function importSaveText(rawText) {
    const trimmed = (rawText || '').trim();
    if (!trimmed) {
      setSaveStatus('復元したいバックアップデータ（JSON）を貼り付けるかファイルを選択してください。', true);
      return false;
    }
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      setSaveStatus('JSONの形式が正しくありません。全文をコピーして貼り付けてください。', true);
      return false;
    }
    const err = validateBackupObject(parsed);
    if (err) {
      setSaveStatus(err, true);
      return false;
    }
    try {
      for (const key of SAVE_KEYS) {
        if (typeof parsed.data[key] === 'string') {
          localStorage.setItem(key, parsed.data[key]);
        }
      }
    } catch {
      setSaveStatus('端末の保存領域への書き込みに失敗しました。空き容量や設定をご確認ください。', true);
      return false;
    }

    setSaveStatus('セーブデータを復元しました！ゲーム画面に反映します…', false);
    window.setTimeout(() => {
      closeSaveModal();
      if (frame && frame.contentWindow) {
        frame.contentWindow.location.reload();
      }
      showToast('セーブデータを復元しました。');
    }, 500);
    return true;
  }

  if (saveTransferBtn) {
    saveTransferBtn.addEventListener('click', openSaveModal);
  }
  if (saveModalClose) {
    saveModalClose.addEventListener('click', closeSaveModal);
  }
  if (saveModal) {
    saveModal.addEventListener('click', (event) => {
      if (event.target === saveModal) closeSaveModal();
    });
  }
  if (saveCopyBtn) {
    saveCopyBtn.addEventListener('click', async () => {
      const text = saveExportArea ? saveExportArea.value : JSON.stringify(readAllSaves());
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else if (saveExportArea) {
          saveExportArea.select();
          document.execCommand('copy');
        }
        setSaveStatus('バックアップデータをクリップボードにコピーしました。', false);
      } catch {
        setSaveStatus('コピーに失敗しました。テキスト欄を全選択してコピーしてください。', true);
      }
    });
  }
  if (saveDownloadBtn) {
    saveDownloadBtn.addEventListener('click', () => {
      const text = saveExportArea ? saveExportArea.value : JSON.stringify(readAllSaves(), null, 2);
      const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `wakeari-sou-save-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setSaveStatus('セーブデータファイル（JSON）を保存しました。', false);
    });
  }
  if (saveImportFile) {
    saveImportFile.addEventListener('change', () => {
      const file = saveImportFile.files && saveImportFile.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (saveImportArea) saveImportArea.value = String(reader.result || '');
        setSaveStatus('ファイルを読み込みました。「セーブデータを復元」を押して反映してください。', false);
      };
      reader.onerror = () => {
        setSaveStatus('ファイルの読み込みに失敗しました。', true);
      };
      reader.readAsText(file);
    });
  }
  if (saveImportBtn) {
    saveImportBtn.addEventListener('click', () => {
      importSaveText(saveImportArea ? saveImportArea.value : '');
    });
  }

  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (installHelpModal && !installHelpModal.hidden) closeInstallGuide();
    if (saveModal && !saveModal.hidden) closeSaveModal();
  });

  // Initialize
  syncInstallUi();
  syncOfflineBadge();
  registerServiceWorker();

  window.WakeariPWA = {
    APP_ID,
    SAVE_KEYS,
    isStandalonePwa,
    checkForUpdates,
    applyPendingUpdate,
    getActiveVersion: () => activeVersion,
    hasPendingUpdate: () => Boolean(waitingWorker),
    exportSaves: readAllSaves,
    importSaveText
  };
})();
