/* Beginner's animated step-by-step guide, replay dock, and Stage 1 board coach for 立ち退きません！ */
const WakeariGuide = (() => {
  'use strict';

  const SEEN_KEY = 'wakeari-guide-seen-v1';
  const COACH_KEY = 'wakeari-stage1-coach-v1';
  const W = 20, H = 12, ENTRY = 5 * W, OFFICE = 5 * W + (W - 2);

  let seen = false;
  let coachDismissed = false;
  try {
    seen = localStorage.getItem(SEEN_KEY) === '1';
    coachDismissed = localStorage.getItem(COACH_KEY) === 'dismissed';
  } catch {}

  function saveSeen() {
    seen = true;
    try { localStorage.setItem(SEEN_KEY, '1'); } catch {}
  }

  function saveCoachDismissed(val) {
    coachDismissed = !!val;
    try {
      if (coachDismissed) localStorage.setItem(COACH_KEY, 'dismissed');
      else localStorage.removeItem(COACH_KEY);
    } catch {}
  }

  function clickSfx() {
    if (typeof WakeariAudio !== 'undefined' && WakeariAudio.playSfx) {
      WakeariAudio.playSfx('ui_click');
    }
  }

  const STEPS = [
    {
      tabLabel: '1. ルール',
      title: '地下のわけあり荘を守り抜こう！',
      caption: '左の入口から来る業者を、右の管理室に着く前（作業ゲージ100%前）に全員撃退しよう',
      visual: () => `
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor">
            <span class="gv-walker is-marching"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.textContent='👷'"></span>
          </div>
          <div class="gv-tile floor">
            <img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'">
            <span class="gv-pop">-20</span>
          </div>
          <div class="gv-tile room"><img src="assets/characters/pakuzo.png" alt="" onerror="this.textContent='🍖'"></div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
        <div class="gv-meter" aria-hidden="true">
          <span>管理室の作業</span>
          <span class="gv-meter-bar"><i></i></span>
          <span>100%で敗北</span>
        </div>
      `,
      points: [
        '左端の<strong>入口（🚪）</strong>から侵入する立ち退き業者を、右端の<strong>管理室（📜）</strong>に到達・占拠される前に全員撃退すれば防衛成功です。',
        '業者が管理室に到着して作業が進み、画面上部の「<strong>管理室の作業</strong>」ゲージが<strong>100%</strong>になると敗北になります。',
        '各ステージは「<strong>構築フェーズ（掘削・配置）</strong>」と「<strong>侵攻フェーズ（自動戦闘）</strong>」の2段階で進みます（全15話）。'
      ],
      tip: '最初は管理費150からスタート！ 業者を撃退したり防衛に成功すると管理費が増えます。'
    },
    {
      tabLabel: '2. 掘る',
      title: 'ステップ①：「掘る」を選んで道をつなぐ',
      caption: '「掘る」タブ →「1マス掘る」を選び、床に隣接する茶色の壁をタップして通路を開通！',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab is-picked">⛏ 掘る</span>
            <span class="gv-tab">🏠 住まい</span>
            <span class="gv-tab">🪤 罠</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/icons/icon_dig.png" alt="" onerror="this.style.display='none'">1マス掘る (-5)</span>
        </div>
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile wall is-dig-anim is-green"><span class="gv-hand">👆</span></div>
          <div class="gv-tile wall is-dig-anim"></div>
          <div class="gv-tile bedrock" title="岩盤"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
      `,
      points: [
        '右の道具箱で「<strong>掘る</strong>」タブ →「<strong>1マス掘る</strong>（管理費5）」を選び、床や入口・管理室に隣接する壁をタップします。',
        '<strong>入口から管理室まで通路がつながっていないと、侵攻を開始できません。</strong>',
        '灰色の<strong>硬い岩盤</strong>やマップ外周のフチは掘れません（岩盤破壊は第6話で解放）。間違えたら「<strong>埋め戻す</strong>（+5）」で戻せます。'
      ],
      tip: 'まずは岩盤を避けながら、入口から管理室まで1本の道をつないでみましょう！'
    },
    {
      tabLabel: '3. 住まい',
      title: 'ステップ②：「住まい」を選んで住人を配置',
      caption: '「住まい」タブから住人を選び、緑枠が出る3×3空き床の「左上マス」をタップ！',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab">⛏ 掘る</span>
            <span class="gv-tab is-picked">🏠 住まい</span>
            <span class="gv-tab">🪤 罠</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/characters/pakuzo.png" alt="" onerror="this.style.display='none'">パクゾー (3×3)</span>
        </div>
        <div class="gv-row" aria-hidden="true">
          <div class="gv-grid gv-grid-3x3">
            <div class="gv-tile floor is-room-anim is-green"><span class="gv-hand">👆</span></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"><img src="assets/characters/pakuzo.png" alt="" onerror="this.textContent='🍖'"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
          </div>
          <div class="gv-tool"><img src="assets/characters/bibirine.png" alt="" onerror="this.style.display='none'">ビビリーヌ (20)</div>
        </div>
      `,
      points: [
        '「<strong>住まい</strong>」タブで住人を選び、必要な広さがある空き床の<strong>左上マス</strong>をタップすると部屋ごと入居できます（初期マップに3×3空き床が3か所あります）。',
        '第1話の仲間：近接攻撃の<strong>パクゾー</strong>（3×3・費用25／3回噛むと3秒昼寝）と、警報で味方を強化する<strong>ビビリーヌ</strong>（3×3・費用20）。第2話では5×4の<strong>ドスンガ</strong>も解放！',
        '構築中は<strong>盤面の住人（部屋）をクリックして別の空き床をクリック</strong>（または「引っ越し」）すれば無料で自由に移動できます。「<strong>退去</strong>」は入居費用を全額返還します。'
      ],
      tip: '緑色の枠が出れば配置OK！ 黄色は広さや管理費不足、赤色は障害物ありのサインです。'
    },
    {
      tabLabel: '4. 罠',
      title: 'ステップ③：「罠」を選んで通路に設置',
      caption: '「罠」タブからトゲ罠・騒音装置を選び、掘った通常の通路マスをタップ！',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab">⛏ 掘る</span>
            <span class="gv-tab">🏠 住まい</span>
            <span class="gv-tab is-picked">🪤 罠</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/traps/trap_spike.png" alt="" onerror="this.style.display='none'">トゲ罠 (15)</span>
          <span class="gv-tool"><img src="assets/traps/trap_noise.png" alt="" onerror="this.style.display='none'">騒音装置 (15)</span>
        </div>
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor"><span class="gv-walker is-marching"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.textContent='👷'"></span></div>
          <div class="gv-tile floor is-green">
            <img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'">
            <span class="gv-hand">👆</span>
          </div>
          <div class="gv-tile floor">
            <img src="assets/traps/trap_noise.png" alt="" onerror="this.textContent='🔔'">
            <span class="gv-pop">-5</span>
          </div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
      `,
      points: [
        '「<strong>罠</strong>」タブから設備を選び、住人の部屋・入口・管理室ではない<strong>通常の空き床（通路）</strong>をタップして設置します。',
        '<strong>トゲ罠</strong>（15）は踏んだ敵に20ダメージ、<strong>騒音装置</strong>（15）は範囲ダメージ5＋周囲のドスンガを起こします（第4話以降で新たな罠も解放）。',
        '構築中は<strong>盤面の罠をクリックして別の空き床をクリック</strong>すれば無料で移動できます。「<strong>設備撤去</strong>」で未使用の設備を外せば、<strong>購入費用が全額戻ります</strong>。'
      ],
      tip: 'まずは業者が必ず通る通路に「トゲ罠」を1つ置くだけでも大きく削れますよ！'
    },
    {
      tabLabel: '5. 敵対策',
      title: '予想進路と敵の特性を見て迎え撃とう！',
      caption: '「予想進路 ON」で業者のルートを水色で確認。敵のタイプに合わせて配置を工夫しよう',
      visual: () => `
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor is-route"></div>
          <div class="gv-tile floor is-route"><img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'"></div>
          <div class="gv-tile floor is-route"></div>
          <div class="gv-tile room"><img src="assets/characters/bibirine.png" alt="" onerror="this.textContent='🐰'"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
        <div class="gv-enemy-cards" aria-hidden="true">
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.style.display='none'"><div><strong>ヨシダ(1話〜)</strong><br>右折優先で進行</div></div>
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_gen.png" alt="" onerror="this.style.display='none'"><div><strong>ゲン(3話〜)</strong><br>トゲ・穴を回避</div></div>
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_gonda.png" alt="" onerror="this.style.display='none'"><div><strong>権田(7話〜)</strong><br>設備を破壊する</div></div>
        </div>
      `,
      points: [
        '道具箱の「<strong>予想進路 ON/OFF</strong>」（罠を選ぶと自動ON）で、業者が通りやすいルートが水色で表示されます。',
        '住人の<strong>索敵範囲（黄色）</strong>や罠を予想進路に重ねると、効率よくダメージを与えられます。',
        'ステージが進むと、罠を見抜く<strong>ゲン</strong>や設備を壊す<strong>権田</strong>などが登場します。右下の「<strong>次の立ち退き業者</strong>」予報を確認して備えましょう。'
      ],
      tip: '一本道だけでなく少し遠回りに掘ると、住人や罠が攻撃する時間を稼げます！'
    },
    {
      tabLabel: '6. 戦闘',
      title: '準備ができたら立ち退き業者を迎え撃とう！',
      caption: '下の「立ち退き業者を迎える」で戦闘開始！ 敗北しても配置を直して何度でも再挑戦可能',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <span class="gv-start-btn" style="position:relative">📣 立ち退き業者を迎える<span class="gv-hand">👆</span></span>
        </div>
        <div class="gv-row" aria-hidden="true">
          <span class="gv-tool"><img src="assets/icons/icon_pause.png" alt="" onerror="this.style.display='none'">一時停止</span>
          <span class="gv-tool">▶ ×1</span>
          <span class="gv-tool">▶▶ ×2</span>
          <span class="gv-tool" style="position:relative"><img src="assets/icons/icon_money.png" alt="" onerror="this.style.display='none'">忘れ物回収<span class="gv-pop is-gold">+10</span></span>
        </div>
      `,
      points: [
        '<strong>住人1人以上</strong>＆<strong>入口〜管理室の通路開通</strong>ができたら、画面下の「<strong>📣 立ち退き業者を迎える</strong>」ボタンで防衛開始です！',
        '戦闘中は住人と罠が自動で動きます。マップ上部のボタンで<strong>一時停止</strong>や速度切替（<strong>×1 / ×2</strong>）が使えます。',
        '負けても結果画面の「<strong>配置を変更して再挑戦</strong>」で侵攻直前からやり直せます。右上の「<strong>📖 遊び方</strong>」からいつでもこのガイドを開けます！'
      ],
      tip: '準備はOK！ まずはステージ1の盤面で「掘る → 住まい → 罠」を試してみましょう！'
    }
  ];

  let currentStep = 0;
  let lastSyncInfo = null;
  let previousFocus = null;
  let dockEl = null;
  let overlayEl = null;
  let coachEl = null;
  let lastCoachSignature = '';

  function ensureDock() {
    if (dockEl || typeof document === 'undefined' || !document.body) return;
    dockEl = document.createElement('div');
    dockEl.id = 'guideDock';
    dockEl.innerHTML = `<button id="guideOpenBtn" type="button" aria-label="遊び方ガイドを開く" title="遊び方ガイドを開く">📖 遊び方</button>`;
    document.body.append(dockEl);
    const btn = dockEl.querySelector('#guideOpenBtn');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      clickSfx();
      open(0, { fromButton: true });
    });
  }

  function ensureCoach() {
    if (coachEl || typeof document === 'undefined' || !document.body) return;
    coachEl = document.createElement('aside');
    coachEl.id = 'stage1Coach';
    coachEl.setAttribute('aria-label', 'ステージ1 操作ガイド');
    coachEl.hidden = true;
    coachEl.innerHTML = `
      <img class="coach-moguru" src="assets/hero/character_moguru(1).png" alt="" onerror="this.style.display='none'">
      <div class="coach-copy">
        <span class="coach-step" id="coachStepLabel"></span>
        <span class="coach-text" id="coachText"></span>
      </div>
      <div class="coach-actions">
        <button type="button" class="coach-mini-btn" id="coachGuideBtn">📖 詳しく</button>
        <button type="button" class="coach-mini-btn" id="coachCloseBtn" aria-label="ナビを閉じる">✕</button>
      </div>
    `;
    document.body.append(coachEl);

    coachEl.querySelector('#coachGuideBtn').addEventListener('click', () => {
      clickSfx();
      open(0, { fromButton: true });
    });
    coachEl.querySelector('#coachCloseBtn').addEventListener('click', () => {
      clickSfx();
      saveCoachDismissed(true);
      clearHighlights();
      coachEl.hidden = true;
    });
  }

  function ensureOverlay() {
    if (overlayEl || typeof document === 'undefined' || !document.body) return;
    overlayEl = document.createElement('div');
    overlayEl.id = 'guideOverlay';
    overlayEl.setAttribute('role', 'dialog');
    overlayEl.setAttribute('aria-modal', 'true');
    overlayEl.setAttribute('aria-labelledby', 'guideStepTitle');
    overlayEl.hidden = true;
    overlayEl.innerHTML = `
      <div class="guide-card" id="guideCard">
        <header class="guide-head">
          <div class="guide-head-left">
            <h2 class="guide-head-title">📖 わけあり荘 遊び方ガイド</h2>
            <span class="guide-step-count" id="guideStepCount">1 / ${STEPS.length}</span>
          </div>
          <button type="button" class="guide-close-top" id="guideCloseTop" aria-label="ガイドを途中で閉じる">✕ 閉じる</button>
        </header>
        <nav class="guide-step-nav" id="guideStepNav" aria-label="ガイドのステップ"></nav>
        <div class="guide-body" id="guideBody">
          <h3 class="guide-step-title" id="guideStepTitle"></h3>
          <div class="guide-visual" id="guideVisual"></div>
          <ul class="guide-points" id="guidePoints"></ul>
          <div class="guide-moguru-tip">
            <img src="assets/hero/character_moguru(1).png" alt="大家・モグル" onerror="this.style.display='none'">
            <span id="guideTipText"></span>
          </div>
        </div>
        <footer class="guide-foot">
          <button type="button" class="guide-btn" id="guidePrevBtn">← 前へ</button>
          <div class="guide-foot-right">
            <button type="button" class="guide-btn is-ghost" id="guideSkipBtn">途中で閉じる</button>
            <button type="button" class="guide-btn is-primary" id="guideNextBtn">次へ →</button>
          </div>
        </footer>
      </div>
    `;
    document.body.append(overlayEl);

    const nav = overlayEl.querySelector('#guideStepNav');
    nav.innerHTML = STEPS.map((st, idx) =>
      `<button type="button" class="guide-step-tab" data-guide-step="${idx}">${st.tabLabel}</button>`
    ).join('');

    nav.addEventListener('click', (e) => {
      const b = e.target.closest('[data-guide-step]');
      if (!b) return;
      clickSfx();
      setStep(Number(b.dataset.guideStep));
    });

    overlayEl.querySelector('#guideCloseTop').addEventListener('click', () => {
      clickSfx();
      close(true);
    });
    overlayEl.querySelector('#guideSkipBtn').addEventListener('click', () => {
      clickSfx();
      close(true);
    });
    overlayEl.querySelector('#guidePrevBtn').addEventListener('click', () => {
      if (currentStep <= 0) return;
      clickSfx();
      setStep(currentStep - 1);
    });
    overlayEl.querySelector('#guideNextBtn').addEventListener('click', () => {
      clickSfx();
      if (currentStep >= STEPS.length - 1) {
        close(true);
      } else {
        setStep(currentStep + 1);
      }
    });
    overlayEl.addEventListener('click', (e) => {
      if (e.target === overlayEl) {
        clickSfx();
        close(true);
      }
    });
    document.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close(true);
      } else if (e.key === 'ArrowRight') {
        if (currentStep < STEPS.length - 1) setStep(currentStep + 1);
      } else if (e.key === 'ArrowLeft') {
        if (currentStep > 0) setStep(currentStep - 1);
      }
    });
  }

  function renderStep() {
    if (!overlayEl) return;
    const step = STEPS[currentStep];
    overlayEl.querySelector('#guideStepCount').textContent = `${currentStep + 1} / ${STEPS.length}`;
    overlayEl.querySelector('#guideStepTitle').textContent = step.title;
    overlayEl.querySelector('#guideVisual').innerHTML = `${step.visual()}<div class="gv-caption">${step.caption}</div>`;
    overlayEl.querySelector('#guidePoints').innerHTML = step.points.map((p) => `<li>${p}</li>`).join('');
    overlayEl.querySelector('#guideTipText').textContent = `モグル：「${step.tip}」`;

    const tabs = overlayEl.querySelectorAll('.guide-step-tab');
    tabs.forEach((btn, i) => {
      const active = i === currentStep;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'step' : 'false');
    });

    const prevBtn = overlayEl.querySelector('#guidePrevBtn');
    const skipBtn = overlayEl.querySelector('#guideSkipBtn');
    const nextBtn = overlayEl.querySelector('#guideNextBtn');
    prevBtn.disabled = currentStep === 0;
    const isLast = currentStep === STEPS.length - 1;
    skipBtn.hidden = isLast;
    nextBtn.textContent = isLast ? 'さあ、始めよう！' : '次へ →';

    const bodyEl = overlayEl.querySelector('#guideBody');
    if (bodyEl) bodyEl.scrollTop = 0;
  }

  function setStep(idx) {
    currentStep = Math.max(0, Math.min(STEPS.length - 1, Number(idx) || 0));
    renderStep();
  }

  function isOpen() {
    return !!overlayEl && !overlayEl.hidden;
  }

  function open(stepIndex = 0) {
    ensureDock();
    ensureCoach();
    ensureOverlay();
    if (!overlayEl) return;
    previousFocus = document.activeElement;
    setStep(stepIndex);
    overlayEl.hidden = false;
    clearHighlights();
    if (coachEl) coachEl.hidden = true;
    const nextBtn = overlayEl.querySelector('#guideNextBtn');
    nextBtn?.focus?.();
  }

  function close(markSeen = true) {
    if (markSeen) saveSeen();
    if (overlayEl) overlayEl.hidden = true;
    if (previousFocus && typeof previousFocus.focus === 'function') {
      try { previousFocus.focus(); } catch {}
    }
    previousFocus = null;
    if (lastSyncInfo) syncLive(lastSyncInfo);
  }

  function maybeAutoOpenFirst() {
    if (seen || isOpen()) return false;
    open(0);
    return true;
  }

  // --- Stage 1 Non-Blocking Live Coach Logic ---
  const isWalk = (t) => t === 'floor' || t === 'entry' || t === 'office';
  function near(p) {
    const x = p % W, y = Math.floor(p / W), out = [];
    if (y > 0) out.push(p - W);
    if (x < W - 1) out.push(p + 1);
    if (y < H - 1) out.push(p + W);
    if (x > 0) out.push(p - 1);
    return out;
  }

  function findNextDigTile(tiles) {
    if (!Array.isArray(tiles) || tiles.length !== W * H) return null;
    const distArr = new Int32Array(W * H).fill(1e9);
    const prev = new Int32Array(W * H).fill(-1);
    const dq = [ENTRY];
    distArr[ENTRY] = 0;
    while (dq.length) {
      const p = dq.shift();
      if (p === OFFICE) break;
      for (const n of near(p)) {
        const t = tiles[n];
        const nx = n % W, ny = Math.floor(n / W);
        const diggable = t === 'wall' && nx > 0 && nx < W - 1 && ny > 0 && ny < H - 1;
        if (!isWalk(t) && !diggable) continue;
        const w = isWalk(t) ? 0 : 1;
        if (distArr[p] + w < distArr[n]) {
          distArr[n] = distArr[p] + w;
          prev[n] = p;
          if (w === 0) dq.unshift(n);
          else dq.push(n);
        }
      }
    }
    if (prev[OFFICE] === -1) return null;
    const path = [];
    for (let cur = OFFICE; cur !== -1; cur = prev[cur]) path.unshift(cur);
    return path.find((p) => tiles[p] === 'wall') ?? null;
  }

  function findResidentSpot(tiles, rooms, equip) {
    if (!Array.isArray(tiles)) return null;
    const roomByCell = new Map();
    if (Array.isArray(rooms)) {
      for (const r of rooms) {
        for (const c of r.cells || []) roomByCell.set(c, r);
      }
    }
    const candidates = [[3, 2], [9, 7], [14, 2]];
    for (let y = 1; y <= H - 4; y++) {
      for (let x = 1; x <= W - 4; x++) {
        if (!candidates.some(([cx, cy]) => cx === x && cy === y)) candidates.push([x, y]);
      }
    }
    for (const [x, y] of candidates) {
      const topLeft = y * W + x;
      const firstRoom = roomByCell.get(topLeft) || null;
      const exactFreeRoom = firstRoom && firstRoom.cells?.length === 9 && firstRoom.cells[0] === topLeft;
      let ok = true;
      for (let dy = 0; dy < 3 && ok; dy++) {
        for (let dx = 0; dx < 3; dx++) {
          const p = (y + dy) * W + (x + dx);
          const cellRoom = roomByCell.get(p) || null;
          if (tiles[p] !== 'floor' || (equip && equip[p]) || (cellRoom && !(exactFreeRoom && cellRoom === firstRoom))) {
            ok = false;
            break;
          }
        }
      }
      if (ok) return topLeft;
    }
    return null;
  }

  function findTrapSpot(tiles, rooms, units, equip) {
    if (!Array.isArray(tiles)) return null;
    const q = [ENTRY];
    const seenSet = new Set([ENTRY]);
    const prev = new Map();
    let found = false;
    for (let i = 0; i < q.length; i++) {
      const p = q[i];
      if (p === OFFICE) { found = true; break; }
      for (const n of near(p)) {
        if (!seenSet.has(n) && isWalk(tiles[n])) {
          seenSet.add(n);
          prev.set(n, p);
          q.push(n);
        }
      }
    }
    if (!found) return null;
    const path = [];
    for (let cur = OFFICE; cur != null; cur = prev.get(cur)) path.unshift(cur);
    const roomCells = new Set();
    if (Array.isArray(rooms) && rooms.length) {
      for (const r of rooms) for (const c of r.cells || []) roomCells.add(c);
    } else {
      for (const u of units || []) {
        const ux = u.pos % W, uy = Math.floor(u.pos / W);
        for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) roomCells.add((uy + dy) * W + (ux + dx));
      }
    }
    const floors = path.filter((p) => tiles[p] === 'floor' && !equip?.[p] && !roomCells.has(p));
    return floors[Math.floor(floors.length / 2)] ?? floors[0] ?? null;
  }

  function clearHighlights() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    document.querySelectorAll('.guide-focus-target').forEach((el) => el.classList.remove('guide-focus-target'));
    document.querySelectorAll('#map .tile.guide-tile-focus').forEach((el) => el.classList.remove('guide-tile-focus'));
    document.querySelectorAll('#map .tile .guide-tile-pin').forEach((el) => el.remove());
  }

  function applyFocusSelector(sel) {
    const el = document.querySelector?.(sel);
    if (el) el.classList.add('guide-focus-target');
  }

  function applyTileHighlight(pos) {
    if (pos == null) return;
    const mapEl = document.getElementById?.('map');
    const tile = mapEl?.children?.[pos];
    if (!tile) return;
    tile.classList.add('guide-tile-focus');
    if (document.createElement && !tile.querySelector?.('.guide-tile-pin')) {
      const pin = document.createElement('span');
      pin.className = 'guide-tile-pin';
      pin.setAttribute('aria-hidden', 'true');
      pin.textContent = '👆';
      tile.append(pin);
    }
  }

  function syncLive(info) {
    lastSyncInfo = info;
    ensureDock();
    ensureCoach();
    clearHighlights();

    const activeStage1 =
      !!info &&
      info.sessionActive &&
      info.wave === 0 &&
      info.phase === 'build' &&
      !info.storyOpen &&
      !info.modalOpen &&
      !isOpen() &&
      !coachDismissed;

    if (!activeStage1) {
      if (coachEl) coachEl.hidden = true;
      return;
    }

    let stepBadge = '';
    let text = '';
    let targetSelector = null;
    let targetTile = null;

    if (!info.connected) {
      stepBadge = 'ステージ1手順 1 / 4（通路を掘る）';
      if (info.activeTab !== 'dig') {
        text = '右の「⛏ 掘る」タブを選んで、地下の壁を掘ろう！';
        targetSelector = '#tabs button[data-tab="dig"]';
      } else if (info.mode !== 'dig') {
        text = '「1マス掘る（-5）」を選んで壁をタップしよう！';
        targetSelector = '#tools button[data-mode="dig"]';
      } else {
        targetTile = findNextDigTile(info.tiles);
        text = '光っている壁をタップ！ 入口から管理室まで道をつなごう';
      }
    } else if (!info.units || info.units.length === 0) {
      stepBadge = 'ステージ1手順 2 / 4（住人を配置）';
      if (info.activeTab !== 'home') {
        text = '道がつながった！ 次は「🏠 住まい」タブを押そう';
        targetSelector = '#tabs button[data-tab="home"]';
      } else if (info.mode !== 'pak' && info.mode !== 'bibi') {
        text = '「パクゾー（-25）」か「ビビリーヌ（-20）」を選ぼう！';
        targetSelector = '#tools button[data-mode="pak"]';
      } else {
        targetTile = findResidentSpot(info.tiles, info.rooms, info.equip);
        text = '光っている3×3空き床の「左上マス」をタップして配置！';
      }
    } else if ((!info.equip || Object.keys(info.equip).length === 0) && info.money >= 15) {
      stepBadge = 'ステージ1手順 3 / 4（罠を仕掛ける）';
      if (info.activeTab !== 'trap') {
        text = '住人が入居したよ！ 「🪤 罠」タブを押して設備を選ぼう';
        targetSelector = '#tabs button[data-tab="trap"]';
      } else if (info.mode !== 'spike' && info.mode !== 'noise') {
        text = '「トゲ罠（-15）」か「騒音装置（-15）」を選ぼう！';
        targetSelector = '#tools button[data-mode="spike"]';
      } else {
        targetTile = findTrapSpot(info.tiles, info.rooms, info.units, info.equip);
        text = '光っている通路マスをタップして罠を仕掛けよう！';
      }
    } else {
      stepBadge = 'ステージ1手順 4 / 4（防衛スタート）';
      text = '準備OK！ 下の「📣 立ち退き業者を迎える」で戦闘開始！';
      targetSelector = '#start';
    }

    if (coachEl) {
      coachEl.hidden = false;
      const sig = `${stepBadge}|${text}`;
      if (sig !== lastCoachSignature) {
        lastCoachSignature = sig;
        const badgeEl = coachEl.querySelector('#coachStepLabel');
        const textEl = coachEl.querySelector('#coachText');
        if (badgeEl) badgeEl.textContent = stepBadge;
        if (textEl) textEl.textContent = text;
      }
    }

    if (targetSelector) applyFocusSelector(targetSelector);
    if (targetTile != null) applyTileHighlight(targetTile);
  }

  if (typeof document !== 'undefined') {
    const init = () => {
      ensureDock();
      ensureCoach();
      ensureOverlay();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
  }

  return {
    open,
    close,
    isOpen,
    setStep,
    hasSeen: () => seen,
    maybeAutoOpenFirst,
    syncLive,
    getState: () => ({
      open: isOpen(),
      step: currentStep,
      totalSteps: STEPS.length,
      seen,
      coachDismissed,
      coachVisible: !!coachEl && !coachEl.hidden
    }),
    STEPS
  };
})();
