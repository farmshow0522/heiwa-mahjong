/* ===================== UI + Interactive Controller ===================== */
const HUMAN = 0;
const NAMES = ['당신', '시오리', '료', '카에데'];
const WIND_KANJI = { 27: '東', 28: '南', 29: '西', 30: '北' };
let game = null;
let busy = false;

/* ---------- tile rendering ---------- */
const KANJI_NUM = ['一','二','三','四','五','六','七','八','九'];

// Pin (筒): circles. 1-pin is an ornate target; 5-pin has a red center.
const PIN_POS = {
  1: [[50,68,'one']],
  2: [[34,38],[66,98]],
  3: [[28,28],[50,68],[72,108]],
  4: [[30,38],[70,38],[30,98],[70,98]],
  5: [[30,32],[70,32],[50,68,'red'],[30,104],[70,104]],
  6: [[28,28],[72,28],[28,68],[72,68],[28,108],[72,108]],
  7: [[50,22],[28,64],[50,64],[72,64],[28,108],[50,108],[72,108]],
  8: [[28,28],[50,28],[72,28],[28,68],[72,68],[28,108],[50,108],[72,108]],
  9: [[24,28],[50,28],[76,28],[24,68],[50,68],[76,68],[24,108],[50,108],[76,108]]
};
function pinDot(x,y,kind){
  if (kind === 'one') {
    // ornate target: blue/red/cream/blue concentric
    return `<circle cx="${x}" cy="${y}" r="24" fill="#1f4a7a" stroke="#0f2a4a" stroke-width="1.4"/>
            <circle cx="${x}" cy="${y}" r="18" fill="#c84545"/>
            <circle cx="${x}" cy="${y}" r="12" fill="#f3e6c8"/>
            <circle cx="${x}" cy="${y}" r="6"  fill="#1f4a7a"/>
            <circle cx="${x-2}" cy="${y-2}" r="2" fill="#fff" opacity=".6"/>`;
  }
  const fill   = kind === 'red' ? '#c54040' : '#2a6aaa';
  const stroke = kind === 'red' ? '#7a2020' : '#1a4a7a';
  return `<circle cx="${x}" cy="${y}" r="10" fill="${fill}" stroke="${stroke}" stroke-width="1"/>
          <circle cx="${x-2}" cy="${y-2}" r="3" fill="#fff" opacity=".55"/>`;
}
function pinSVG(n){
  const items = PIN_POS[n].map(p => pinDot(p[0], p[1], p[2])).join('');
  return `<svg viewBox="0 0 100 136" class="tile-svg" preserveAspectRatio="xMidYMid meet">${items}</svg>`;
}

// Sou (索): bamboo sticks (1-sou = bird).
const SOU_POS = {
  2: [[34,68],[66,68]],
  3: [[50,26],[34,102],[66,102]],
  4: [[30,38],[70,38],[30,98],[70,98]],
  5: [[28,32],[72,32],[50,68],[28,104],[72,104]],
  6: [[30,28],[70,28],[30,68],[70,68],[30,108],[70,108]],
  7: [[50,20,'red'],[28,60],[50,60],[72,60],[28,108],[50,108],[72,108]],
  8: [[30,24],[50,24],[70,24],[30,68],[70,68],[30,114],[50,114],[70,114]],
  9: [[24,26],[50,26],[76,26],[24,68],[50,68],[76,68],[24,112],[50,112],[76,112]]
};
function souStick(x,y,kind){
  const isRed = kind === 'red';
  const fill = isRed ? '#c84545' : '#3a8a4a';
  const dark = isRed ? '#7a1f1f' : '#1f5f2f';
  return `<g transform="translate(${x},${y})">
    <rect x="-4.5" y="-13" width="9" height="26" rx="2.2" fill="${fill}" stroke="${dark}" stroke-width="0.8"/>
    <line x1="-4.5" y1="-4" x2="4.5" y2="-4" stroke="${dark}" stroke-width="1.4"/>
    <line x1="-4.5" y1="5"  x2="4.5" y2="5"  stroke="${dark}" stroke-width="1.4"/>
    <line x1="-1" y1="-11" x2="-1" y2="-7" stroke="#fff" stroke-width="0.8" opacity=".45"/>
  </g>`;
}
function souBird(){
  // Stylized green peacock-style bird with red comb (riichi tradition).
  return `
    <!-- tail plumes -->
    <path d="M30,72 Q14,62 18,42 Q24,52 32,68 Z" fill="#3a8a4a" stroke="#1f5f2f" stroke-width="0.9"/>
    <path d="M28,80 Q10,80 8,68 Q24,72 32,78 Z" fill="#3a8a4a" stroke="#1f5f2f" stroke-width="0.9"/>
    <path d="M30,86 Q14,96 16,110 Q24,98 34,88 Z" fill="#3a8a4a" stroke="#1f5f2f" stroke-width="0.9"/>
    <!-- body -->
    <ellipse cx="55" cy="64" rx="20" ry="15" fill="#3a8a4a" stroke="#1f5f2f" stroke-width="1.4"/>
    <!-- wing arc -->
    <path d="M40,60 Q53,72 70,62" stroke="#1f5f2f" stroke-width="1.4" fill="none"/>
    <!-- head -->
    <circle cx="72" cy="44" r="10" fill="#3a8a4a" stroke="#1f5f2f" stroke-width="1.4"/>
    <!-- red comb -->
    <path d="M70,32 Q67,27 72,28 Q76,29 74,34 Z" fill="#c54040" stroke="#7a2020" stroke-width="0.5"/>
    <!-- beak -->
    <polygon points="82,44 91,42 82,48" fill="#e8c060" stroke="#9a7a30" stroke-width="0.5"/>
    <!-- eye -->
    <circle cx="74" cy="42" r="2" fill="#000"/>
    <circle cx="74.4" cy="41.5" r="0.6" fill="#fff"/>
    <!-- legs + feet -->
    <line x1="50" y1="78" x2="48" y2="88" stroke="#5a3520" stroke-width="2"/>
    <line x1="60" y1="78" x2="58" y2="88" stroke="#5a3520" stroke-width="2"/>
    <path d="M42,90 L48,88 L52,90 M52,90 L58,88 L62,90" stroke="#5a3520" stroke-width="1.4" fill="none"/>`;
}
function souSVG(n){
  if (n === 1) return `<svg viewBox="0 0 100 136" class="tile-svg" preserveAspectRatio="xMidYMid meet">${souBird()}</svg>`;
  const items = SOU_POS[n].map(p => souStick(p[0], p[1], p[2])).join('');
  return `<svg viewBox="0 0 100 136" class="tile-svg" preserveAspectRatio="xMidYMid meet">${items}</svg>`;
}

function tileInfo(t) {
  if (t < 27) {
    const n = (t % 9) + 1;
    const suit = t < 9 ? 'm' : t < 18 ? 'p' : 's';
    return { kind: 'num', n, suit };
  }
  return { kind: 'honor', h: t };
}
function tileEl(t, opts = {}) {
  const d = document.createElement('div');
  d.className = 'tile';
  if (opts.small) d.classList.add('small');
  if (opts.mini) d.classList.add('mini');
  if (opts.back) { d.classList.add('back'); return d; }
  const inf = tileInfo(t);
  if (inf.kind === 'num') {
    if (inf.suit === 'm') {
      d.classList.add('s-m');
      if (inf.n === 5) d.classList.add('five');
      d.innerHTML = `<span class="num">${KANJI_NUM[inf.n - 1]}</span><span class="suit">萬</span>`;
    } else if (inf.suit === 'p') {
      d.classList.add('s-p');
      d.innerHTML = pinSVG(inf.n);
    } else {
      d.classList.add('s-s');
      d.innerHTML = souSVG(inf.n);
    }
  } else {
    d.classList.add('honor');
    const map = { 27: ['wind', '東'], 28: ['wind', '南'], 29: ['wind', '西'], 30: ['wind', '北'],
      31: ['haku', '　'], 32: ['hatsu', '發'], 33: ['chun', '中'] };
    const [cls, ch] = map[inf.h];
    d.classList.add(cls);
    d.innerHTML = `<span class="big">${ch}</span>`;
  }
  return d;
}

/* ---------- render ---------- */
function render() {
  if (!game) return;
  renderCenter();
  renderRivers();
  for (let s = 0; s < 4; s++) renderSeat(s);
  renderPlates();
  renderActions();
}

function renderRivers() {
  for (let s = 0; s < 4; s++) {
    const cont = document.getElementById('river-' + s);
    if (!cont) continue;
    cont.innerHTML = '';
    const p = game.players[s];
    const river = document.createElement('div');
    river.className = 'river';
    const lastIdx = p.discards.length - 1;
    for (let di = 0; di < p.discards.length; di++) {
      const d = p.discards[di];
      const te = tileEl(d.tile, { small: true });
      if (d.called) te.classList.add('called');
      if (d.riichi) te.classList.add('rii');
      if (d.tsumogiri) te.classList.add('tsumogiri');
      if (di === lastIdx && game.lastDiscarder === s && !game.handOver) te.classList.add('latest');
      river.appendChild(te);
    }
    cont.appendChild(river);
  }
}

function renderCenter() {
  const c = document.getElementById('center');
  const doraHTML = game.doraIndicators.map(ind => tileEl(ind, { mini: true }).outerHTML).join('');
  c.innerHTML = `
    <div class="round-display">
      <span class="round-kanji">${WIND_KANJI[game.roundWind]}</span><span class="round-num">${game.kyoku}</span><span class="round-suffix">국</span>
    </div>
    <div class="round-sub">${game.honba}본장 · 친 P${game.dealer + 1}</div>
    <div class="dora-section">
      <span class="dora-label">도라</span>
      <div class="dora-row">${doraHTML}</div>
    </div>
    <div class="wallcount"><b>${GAME.liveWallCount(game)}</b>남음</div>
    ${game.riichiSticks ? `<div class="sticks">리치봉 ${game.riichiSticks}</div>` : ''}`;
}

function seatPos(s) {
  // returns where nameplate sits within the seat cell
  return s;
}

function renderSeat(s) {
  const cell = document.getElementById('seat-' + s);
  cell.innerHTML = '';
  const p = game.players[s];
  const inner = document.createElement('div');
  inner.className = 'seat-inner';

  // melds
  const melds = document.createElement('div');
  melds.className = 'melds';
  for (const m of p.melds) {
    const mEl = document.createElement('div'); mEl.className = 'meld';
    if (m.type === 'ankan') {
      mEl.appendChild(tileEl(0, { small: true, back: true }));
      mEl.appendChild(tileEl(m.tiles[0], { small: true }));
      mEl.appendChild(tileEl(m.tiles[0], { small: true }));
      mEl.appendChild(tileEl(0, { small: true, back: true }));
    } else {
      m.tiles.forEach((t, i) => {
        const te = tileEl(t, { small: true });
        if (i === 0 && m.from != null) te.classList.add('rot');
        mEl.appendChild(te);
      });
    }
    melds.appendChild(mEl);
  }

  // hand
  const handwrap = document.createElement('div');
  handwrap.className = 'handwrap';
  if (s === HUMAN) {
    const hand = buildHumanHand(p);
    if (p.melds.length) handwrap.appendChild(melds);
    handwrap.appendChild(hand);
  } else {
    const hand = document.createElement('div'); hand.className = 'hand';
    const n = p.hand.length;
    for (let i = 0; i < n; i++) hand.appendChild(tileEl(0, { small: true, back: true }));
    if (p.melds.length) handwrap.appendChild(melds);
    handwrap.appendChild(hand);
  }

  inner.appendChild(handwrap);
  cell.appendChild(inner);
}

function renderPlates() {
  const area = document.getElementById('plate-area');
  if (!area) return;
  area.innerHTML = '';
  for (let s = 0; s < 4; s++) {
    const p = game.players[s];
    const plate = document.createElement('div');
    plate.className = 'plate p-' + s;
    if (game.turn === s && !game.handOver) plate.classList.add('turn-glow');
    const isDealer = p.isDealer;
    plate.innerHTML =
      `<span class="wind-badge ${isDealer ? 'dealer' : ''}">${WIND_KANJI[p.seatWind]}</span>` +
      `<span class="pinfo">` +
        `<span class="pname">${NAMES[s]}${p.riichi ? '<span class="riichi-tag">리치</span>' : ''}</span>` +
        `<span class="pscore">${game.scores[s].toLocaleString()}</span>` +
      `</span>`;
    area.appendChild(plate);
  }
}

function buildHumanHand(p) {
  const hand = document.createElement('div');
  hand.className = 'hand human';
  // separate drawn tile
  const tiles = p.hand.slice();
  let drawn = -1;
  if (p.drawnTile >= 0) {
    const idx = tiles.lastIndexOf(p.drawnTile);
    if (idx >= 0) { drawn = tiles[idx]; tiles.splice(idx, 1); }
  }
  const myTurn = game.turn === HUMAN && game.uiPhase === 'turn' && !game.handOver;
  const playable = myTurn ? legalHumanDiscards() : null;
  const mk = (t, isDrawn) => {
    const te = tileEl(t);
    if (isDrawn) te.classList.add('drawn');
    if (myTurn) {
      if (!playable || playable.has(t)) { te.classList.add('playable'); te.onclick = () => humanDiscard(t); }
      else te.classList.add('dimmed');
    }
    return te;
  };
  tiles.forEach(t => hand.appendChild(mk(t, false)));
  if (drawn >= 0) {
    const gap = document.createElement('div'); gap.className = 'draw-gap'; hand.appendChild(gap);
    hand.appendChild(mk(drawn, true));
  }
  return hand;
}

/* tiles the human may legally discard this turn (riichi restricts to tenpai-keeping) */
function legalHumanDiscards() {
  const p = game.players[HUMAN];
  if (p.riichi) {
    // locked: only the just-drawn tile (unless it can kan), tsumogiri
    const s = new Set();
    if (p.drawnTile >= 0) s.add(p.drawnTile);
    return s;
  }
  if (game.riichiPending) {
    const s = new Set();
    const c = GAME.concealedCounts(p);
    for (let t = 0; t < 34; t++) if (c[t] > 0) { c[t]--; if (calcShanten(c, p.melds.length) === 0) s.add(t); c[t]++; }
    return s;
  }
  return null; // all allowed
}

/* ---------- action bar ---------- */
function renderActions() {
  const bar = document.getElementById('actionbar');
  const hint = document.getElementById('hint');
  bar.innerHTML = ''; hint.textContent = '';
  if (game.handOver) return;
  const p = game.players[HUMAN];

  if (game.uiPhase === 'turn' && game.turn === HUMAN) {
    const o = humanTurnOptions(p);
    if (game.riichiPending) {
      hint.textContent = '리치 선언: 텐파이를 유지하는 패를 버리세요';
      addBtn(bar, '취소', 'skip small', () => { game.riichiPending = false; render(); });
      return;
    }
    if (o.canTsumo) addBtn(bar, '쯔모', 'win', () => humanTsumo());
    if (o.canRiichi) addBtn(bar, '리치', '', () => { game.riichiPending = true; render(); });
    for (const k of o.kans) addBtn(bar, '깡 ' + tileLabelShort(k.t), 'small', () => humanKan(k));
    hint.textContent = o.canTsumo ? '쯔모 가능! 또는 버릴 패를 탭하세요'
      : (o.canRiichi ? '버릴 패를 탭하거나 리치를 선언하세요' : '버릴 패를 탭하세요');
    return;
  }

  if (game.uiPhase === 'reaction' && game.await) {
    const a = game.await;
    if (a.kind === 'ron') {
      hint.textContent = `론 가능: ${tileLabelShort(game.reactCtx.tile)}`;
      addBtn(bar, '론', 'win', () => humanRon());
      addBtn(bar, '패스', 'skip', () => humanPassRon());
    } else if (a.kind === 'ponkan') {
      hint.textContent = `${tileLabelShort(game.reactCtx.tile)} — 콜 하시겠습니까?`;
      if (a.r.pon) addBtn(bar, '폰', '', () => humanPon());
      if (a.r.kan) addBtn(bar, '깡', '', () => humanDaiminkan());
      addBtn(bar, '패스', 'skip', () => humanPassPonKan());
    } else if (a.kind === 'chi') {
      hint.textContent = `${tileLabelShort(game.reactCtx.tile)} — 치 하시겠습니까?`;
      a.chis.forEach((seq, i) => addBtn(bar, '치 ' + seq.map(tileLabelShort).join(''), 'small', () => humanChi(i)));
      addBtn(bar, '패스', 'skip', () => humanPassChi());
    }
  }
}
function addBtn(bar, label, cls, fn) {
  const b = document.createElement('button');
  b.className = 'btn ' + cls; b.textContent = label; b.onclick = fn; bar.appendChild(b);
}
function tileLabelShort(t) {
  if (t < 27) { const n = (t % 9) + 1; return n + (t < 9 ? 'm' : t < 18 ? 'p' : 's'); }
  return { 27: '東', 28: '南', 29: '西', 30: '北', 31: '白', 32: '發', 33: '中' }[t];
}

/* ---------- human turn options ---------- */
function humanTurnOptions(p) {
  const o = { canTsumo: false, canRiichi: false, kans: [], tsumoRes: null };
  if (p.drawnTile >= 0 || game.players[HUMAN].hand.length % 3 === 2) {
    const res = GAME.evalWin(game, p, HUMAN, p.drawnTile, true);
    if (res) { o.canTsumo = true; o.tsumoRes = res; }
  }
  // riichi
  if (p.menzen && !p.riichi && GAME.liveWallCount(game) >= 4 && game.scores[HUMAN] >= 1000) {
    const c = GAME.concealedCounts(p);
    for (let t = 0; t < 34; t++) if (c[t] > 0) { c[t]--; if (calcShanten(c, p.melds.length) === 0) { o.canRiichi = true; } c[t]++; if (o.canRiichi) break; }
  }
  // kan options (ankan / kakan)
  const c = GAME.concealedCounts(p);
  if (!p.riichi) {
    for (let t = 0; t < 34; t++) if (c[t] === 4) o.kans.push({ type: 'ankan', t });
    for (const m of p.melds) if (m.type === 'pon' && c[m.tiles[0]] >= 1) o.kans.push({ type: 'kakan', t: m.tiles[0] });
  }
  return o;
}

/* ===================== flow control ===================== */
function startMatch() {
  game = GAME.newGame({ humanSeat: HUMAN });
  game.scores = [25000, 25000, 25000, 25000];
  document.getElementById('home-btn').style.display = 'block';
  startHand();
}
function startHand() {
  GAME.startKyoku(game);
  game.handOver = false; game.uiPhase = null; game.riichiPending = false;
  game.reactCtx = null; game.await = null;
  document.getElementById('title').style.display = 'none';
  removeOverlay();
  render();
  setTimeout(() => beginTurn(game.dealer), 350);
}

function beginTurn(seat) {
  game.turn = seat; game.phase = 'draw';
  doDraw(seat);
}

function doDraw(seat) {
  if (GAME.liveWallCount(game) === 0) { endExhaustive(); return; }
  const p = game.players[seat];
  p.tempFuriten = false; // cleared at own draw
  GAME.drawForTurn(game, false);
  game.phase = 'discard';
  if (seat === HUMAN) {
    game.uiPhase = 'turn';
    // ippatsu expires after this draw (for self) — keep for tsumo eval first, then clear
    render();
    // clear ippatsu after offering tsumo chance
    queueClearIppatsu(seat);
    return;
  }
  aiTurn(seat);
}
function queueClearIppatsu(seat) {
  // self ippatsu only valid on this immediate draw; clear after action handled
  // handled inside win-eval timing; simplest: clear on discard
}

function aiTurn(seat) {
  const p = game.players[seat];
  const res = GAME.evalWin(game, p, seat, p.drawnTile, true);
  if (res) { p.ippatsu = false; execTsumo(seat, res); return; }
  p.ippatsu = false;
  // riichi
  if (!p.riichi && p.menzen && GAME.liveWallCount(game) >= 4 && game.scores[seat] >= 1000) {
    const c = GAME.concealedCounts(p);
    let rt = -1;
    for (let t = 0; t < 34; t++) if (c[t] > 0) { c[t]--; if (calcShanten(c, p.melds.length) === 0) rt = t; c[t]++; if (rt >= 0) break; }
    if (rt >= 0) {
      p.riichi = true; p.ippatsu = true;
      p.doubleRiichi = p.firstTurnOk && !game.anyCallMade;
      game.riichiSticks++; game.scores[seat] -= 1000;
      doDiscard(seat, rt, true); return;
    }
  }
  const dt = GAME.aiBestDiscard(game, p);
  doDiscard(seat, dt, false);
}

function humanDiscard(t) {
  const p = game.players[HUMAN];
  p.ippatsu = false;
  if (game.riichiPending) {
    p.riichi = true; p.ippatsu = true;
    p.doubleRiichi = p.firstTurnOk && !game.anyCallMade;
    game.riichiSticks++; game.scores[HUMAN] -= 1000;
    game.riichiPending = false;
    doDiscard(HUMAN, t, true);
  } else {
    doDiscard(HUMAN, t, false);
  }
}

function doDiscard(seat, tile, riichiDeclared) {
  const p = game.players[seat];
  G.removeFromHandPublic(p, tile);
  const isRiichiTile = riichiDeclared && p.riichiTileIdx === -1;
  p.discards.push({ tile, tsumogiri: tile === p.drawnTile, called: false, riichi: isRiichiTile });
  if (isRiichiTile) p.riichiTileIdx = p.discards.length - 1;
  // permanent furiten if any of own waits already in own discards
  const waits = GAME.winningTiles(game, p);
  if (waits.some(w => p.discards.some(d => d.tile === w))) {
    if (p.riichi) p.riichiFuriten = true; else p.tempFuriten = true;
  }
  p.firstTurnOk = false;
  p.drawnTile = -1;
  game.lastDiscarder = seat;
  game.uiPhase = null;
  render();
  const delay = seat === HUMAN ? 120 : 480;
  setTimeout(() => resolveReactions(seat, tile), delay);
}

/* ---------- reactions ---------- */
function resolveReactions(discarder, tile) {
  const order = [1, 2, 3].map(k => (discarder + k) % 4);
  const reacts = {};
  for (const s of order) reacts[s] = reactionsFor(game, s, tile, discarder);
  game.reactCtx = { discarder, tile, order, reacts, phase: 'ron', idx: 0 };
  processReactions();
}
function processReactions() {
  const ctx = game.reactCtx;
  // RON
  if (ctx.phase === 'ron') {
    while (ctx.idx < ctx.order.length) {
      const s = ctx.order[ctx.idx];
      const r = ctx.reacts[s];
      if (r.ron) {
        if (s === HUMAN) { game.await = { kind: 'ron', seat: s, res: r.ron }; game.uiPhase = 'reaction'; render(); return; }
        const dec = aiDecideCall(game, s, ctx.tile, r);
        if (dec && dec.type === 'ron') { execRon(s, r.ron, ctx.discarder, ctx.tile); return; }
        const pp = game.players[s]; pp.tempFuriten = true; if (pp.riichi) pp.riichiFuriten = true;
      }
      ctx.idx++;
    }
    ctx.phase = 'pon'; ctx.idx = 0;
  }
  // PON / KAN
  if (ctx.phase === 'pon') {
    while (ctx.idx < ctx.order.length) {
      const s = ctx.order[ctx.idx];
      const r = ctx.reacts[s];
      if (r.pon || r.kan) {
        if (s === HUMAN) { game.await = { kind: 'ponkan', seat: s, r }; game.uiPhase = 'reaction'; render(); return; }
        const dec = aiDecideCall(game, s, ctx.tile, r);
        if (dec && (dec.type === 'pon' || dec.type === 'kan')) { execCall(s, dec, ctx.discarder, ctx.tile); return; }
      }
      ctx.idx++;
    }
    ctx.phase = 'chi'; ctx.idx = 0;
  }
  // CHI (left neighbour only = order[0])
  if (ctx.phase === 'chi') {
    const s = ctx.order[0];
    const r = ctx.reacts[s];
    if (r.chis.length && s === HUMAN) { game.await = { kind: 'chi', seat: s, chis: r.chis }; game.uiPhase = 'reaction'; render(); return; }
    // AI does not chi
  }
  passToNext(ctx.discarder);
}
function passToNext(discarder) {
  game.players[discarder].ippatsu = false;
  game.reactCtx = null; game.await = null;
  const next = (discarder + 1) % 4;
  game.turn = next; game.phase = 'draw';
  render();
  setTimeout(() => doDraw(next), next === HUMAN ? 200 : 420);
}

/* ---------- human reaction handlers ---------- */
function humanRon() { const a = game.await; execRon(HUMAN, a.res, game.reactCtx.discarder, game.reactCtx.tile); }
function humanPassRon() {
  const p = game.players[HUMAN]; p.tempFuriten = true; if (p.riichi) p.riichiFuriten = true;
  game.await = null; game.reactCtx.idx++; processReactions();
}
function humanPon() { execCall(HUMAN, { type: 'pon' }, game.reactCtx.discarder, game.reactCtx.tile); }
function humanDaiminkan() { execCall(HUMAN, { type: 'kan' }, game.reactCtx.discarder, game.reactCtx.tile); }
function humanPassPonKan() { game.await = null; game.reactCtx.idx++; processReactions(); }
function humanChi(i) { const seq = game.await.chis[i]; execCall(HUMAN, { type: 'chi', tiles: seq }, game.reactCtx.discarder, game.reactCtx.tile); }
function humanPassChi() { game.await = null; passToNext(game.reactCtx.discarder); }

/* ---------- execute calls ---------- */
function execCall(seat, dec, discarder, tile) {
  game.await = null; game.reactCtx = null;
  applyCall(game, seat, dec, tile, discarder); // sets turn=seat, phase=discard; kan draws rinshan
  game.uiPhase = null;
  render();
  if (seat === HUMAN) {
    game.uiPhase = 'turn';
    render();
  } else {
    // AI must discard now (rinshan tsumo check for kan)
    setTimeout(() => {
      const p = game.players[seat];
      if (dec.type === 'kan') {
        const res = GAME.evalWin(game, p, seat, p.drawnTile, true);
        if (res) { execTsumo(seat, res); return; }
      }
      const dt = GAME.aiBestDiscard(game, p);
      doDiscard(seat, dt, false);
    }, 460);
  }
}

/* ---------- human kan (ankan / kakan) ---------- */
function humanKan(k) {
  const p = game.players[HUMAN];
  game.anyCallMade = true;
  for (const pl of game.players) pl.ippatsu = false;
  if (k.type === 'ankan') {
    G.removeFromHandPublic(p, k.t); G.removeFromHandPublic(p, k.t); G.removeFromHandPublic(p, k.t); G.removeFromHandPublic(p, k.t);
    p.melds.push({ type: 'ankan', tiles: [k.t, k.t, k.t, k.t] });
  } else { // kakan
    const m = p.melds.find(mm => mm.type === 'pon' && mm.tiles[0] === k.t);
    m.type = 'kakan'; m.tiles = [k.t, k.t, k.t, k.t];
    G.removeFromHandPublic(p, k.t);
  }
  revealKanDora(game);
  p.drawnTile = GAME.drawForTurn(game, true);
  game.phase = 'discard'; game.uiPhase = 'turn';
  render();
}

/* ---------- win resolution ---------- */
function humanTsumo() {
  const p = game.players[HUMAN];
  const res = GAME.evalWin(game, p, HUMAN, p.drawnTile, true);
  if (res) execTsumo(HUMAN, res);
}
function execTsumo(seat, res) {
  payWin(game, seat, res, true, -1);
  game.handOver = true;
  game.result = { type: 'tsumo', winner: seat, res, dealerKeeps: game.players[seat].isDealer };
  render();
  showResult();
}
function execRon(winner, res, discarder, tile) {
  game.await = null; game.reactCtx = null;
  payWin(game, winner, res, false, discarder);
  game.handOver = true;
  game.result = { type: 'ron', winner, from: discarder, res, dealerKeeps: game.players[winner].isDealer };
  render();
  showResult();
}
function endExhaustive() {
  const r = exhaustiveDraw(game, false);
  game.handOver = true;
  game.result = r;
  render();
  showResult();
}

/* ---------- result overlay ---------- */
function removeOverlay() { const o = document.querySelector('.overlay'); if (o) o.remove(); }
function showResult() {
  removeOverlay();
  const r = game.result;
  const ov = document.createElement('div'); ov.className = 'overlay';
  const panel = document.createElement('div'); panel.className = 'panel';
  const before = game._scoresBefore || [25000, 25000, 25000, 25000];

  if (r.type === 'draw') {
    panel.innerHTML = `<h2>유국</h2><div class="who">유국 · 텐파이 정산</div>`;
    const dl = document.createElement('div'); dl.className = 'deltas';
    for (let s = 0; s < 4; s++) {
      const tag = r.tenpai[s] ? '텐파이' : '노텐';
      dl.innerHTML += `<span>${NAMES[s]} ${tag} <b class="${game.scores[s] - before[s] >= 0 ? 'plus' : 'minus'}">${fmtDelta(game.scores[s] - before[s])}</b></span>`;
    }
    panel.appendChild(dl);
  } else {
    const res = r.res;
    const winName = NAMES[r.winner];
    const title = r.type === 'tsumo' ? '쯔모' : '론';
    panel.innerHTML = `<h2>${title}</h2><div class="who">${winName}${r.type === 'ron' ? ` ← ${NAMES[r.from]}` : ''} · ${WIND_KANJI[game.players[r.winner].seatWind] || ''}자리</div>`;
    // winning tiles row
    const wt = document.createElement('div'); wt.className = 'win-tiles';
    const wp = game.players[r.winner];
    const handTiles = wp.hand.slice().sort((a, b) => a - b);
    handTiles.forEach(t => wt.appendChild(tileEl(t, { small: true })));
    wp.melds.forEach(m => m.tiles.forEach(t => wt.appendChild(tileEl(t, { small: true }))));
    panel.appendChild(wt);
    // yaku list
    const yl = document.createElement('div'); yl.className = 'yaku-list';
    for (const y of res.yaku) yl.innerHTML += `<div class="yaku-row"><span>${y.name}</span><span class="h">${y.yakuman ? '役満' : y.han + '판'}</span></div>`;
    panel.appendChild(yl);
    const sb = document.createElement('div'); sb.className = 'score-big';
    const total = sumPayments(res.payments, r.winner, r.type === 'tsumo');
    sb.innerHTML = `${total.toLocaleString()}点${res.limitName ? `<span class="limit">${res.fu ? res.han + '판 ' + res.fu + '符' : ''} ${res.limitName}</span>` : `<span class="limit">${res.han}판 ${res.fu}符</span>`}`;
    panel.appendChild(sb);
  }
  const dl2 = document.createElement('div'); dl2.className = 'deltas';
  for (let s = 0; s < 4; s++) dl2.innerHTML += `<span>${NAMES[s]} ${game.scores[s].toLocaleString()}</span>`;
  panel.appendChild(dl2);

  const btn = document.createElement('button'); btn.className = 'btn';
  const willEnd = (game.kyoku >= 4 && !r.dealerKeeps) || game.scores.some(s => s < 0);
  btn.textContent = willEnd ? '최종 결과' : '다음 국';
  btn.onclick = () => { advanceKyoku(game, r.dealerKeeps); if (game.finished) showMatchEnd(); else startHand(); };
  panel.appendChild(btn);
  ov.appendChild(panel); document.getElementById('app').appendChild(ov);
}
function fmtDelta(n) { return (n > 0 ? '+' : '') + n.toLocaleString(); }
function sumPayments(pay, winner, isTsumo) {
  let t = 0;
  if (pay.fromDiscarder) t += pay.fromDiscarder;
  if (pay.fromEach) t += pay.fromEach * 3;
  if (pay.fromDealer) t += pay.fromDealer;
  if (pay.fromNonDealer) t += pay.fromNonDealer * 2;
  return t;
}

function showMatchEnd() {
  removeOverlay();
  const ov = document.createElement('div'); ov.className = 'overlay';
  const panel = document.createElement('div'); panel.className = 'panel';
  const order = [0, 1, 2, 3].sort((a, b) => game.scores[b] - game.scores[a]);
  let rows = '';
  order.forEach((s, i) => {
    const medal = ['🥇', '🥈', '🥉', ''][i];
    rows += `<div class="yaku-row"><span>${medal} ${i + 1}위 · ${NAMES[s]}</span><span class="h">${game.scores[s].toLocaleString()}</span></div>`;
  });
  const place = order.indexOf(HUMAN) + 1;
  panel.innerHTML = `<h2>대국 종료</h2><div class="who">동풍전 종료 · 당신은 ${place}위</div><div class="yaku-list">${rows}</div>`;
  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;justify-content:center;margin-top:8px;flex-wrap:wrap';
  const btn = document.createElement('button'); btn.className = 'btn'; btn.textContent = '다시 대국';
  btn.onclick = () => startMatch();
  const menuBtn = document.createElement('button'); menuBtn.className = 'btn skip'; menuBtn.textContent = '메인 메뉴';
  menuBtn.onclick = () => exitToHome();
  btnRow.appendChild(btn); btnRow.appendChild(menuBtn);
  panel.appendChild(btnRow);
  ov.appendChild(panel); document.getElementById('app').appendChild(ov);
}

/* store scores before each hand for delta display + assign aka dora seats */
const _origStartKyoku = GAME.startKyoku;
GAME.startKyoku = function (G2) {
  G2._scoresBefore = G2.scores.slice();
  const r = _origStartKyoku(G2);
  // Assign each red 5 (5m=4, 5p=13, 5s=22) to a seat that holds the tile initially.
  // If no seat holds it (all in wall/dead), the aka stays unassigned (-1) and won't be credited.
  G2.aka = {};
  for (const t of [4, 13, 22]) {
    const cands = [];
    for (let s = 0; s < 4; s++) if (G2.players[s].hand.includes(t)) cands.push(s);
    G2.aka[t] = cands.length ? cands[Math.floor(Math.random() * cands.length)] : -1;
  }
  return r;
};

document.getElementById('startBtn').onclick = startMatch;

/* ---- 메인화면 디자인 테마 선택 (4안 토글) ---- */
const TITLE_THEMES = ['plum', 'moon', 'garden', 'pearl'];
let currentTheme = 'plum';
try { currentTheme = localStorage.getItem('titleTheme') || 'plum'; } catch(e) {}
function applyTheme(t) {
  if (TITLE_THEMES.indexOf(t) < 0) t = 'plum';
  currentTheme = t;
  const title = document.getElementById('title');
  TITLE_THEMES.forEach(th => title.classList.remove('theme-' + th));
  title.classList.add('theme-' + t);
  document.querySelectorAll('.theme-pick').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.theme === t);
  });
  try { localStorage.setItem('titleTheme', t); } catch(e) {}
}
document.querySelectorAll('.theme-pick').forEach(btn => {
  btn.onclick = () => applyTheme(btn.dataset.theme);
});
applyTheme(currentTheme);

/* =====================================================================
   나니키루 (Nanikiru) — discard puzzle mode
   ===================================================================== */
const nanikiState = { problem: null, answered: false, correct: 0, total: 0 };

function startNanikiru() {
  document.getElementById('title').style.display = 'none';
  document.getElementById('nanikiru-screen').classList.add('active');
  document.getElementById('naniki-correct').textContent = nanikiState.correct;
  document.getElementById('naniki-total').textContent = nanikiState.total;
  nextNanikiProblem();
}
function exitNanikiru() {
  document.getElementById('nanikiru-screen').classList.remove('active');
  document.getElementById('title').style.display = 'flex';
}

// Shuffle a fresh wall (4 of each 34 tile types).
function shuffleWall() {
  const wall = [];
  for (let i = 0; i < 34; i++) for (let k = 0; k < 4; k++) wall.push(i);
  for (let i = wall.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [wall[i], wall[j]] = [wall[j], wall[i]];
  }
  return wall;
}

// For each unique tile in a 14-tile hand, evaluate the resulting 13-tile shape:
// shanten and ukeire (count of tile copies in the wall that advance the shape).
function evaluateAllDiscards(hand14) {
  const uniq = [...new Set(hand14)].sort((a, b) => a - b);
  const results = [];
  for (const t of uniq) {
    const idx = hand14.indexOf(t);
    const newHand = hand14.slice(0, idx).concat(hand14.slice(idx + 1));
    const counts = E.toCounts(newHand);
    const shanten = E.calcShanten(counts, 0);
    const ukeireTiles = [];
    let total = 0;
    for (let tt = 0; tt < 34; tt++) {
      if (counts[tt] >= 4) continue;
      counts[tt]++;
      const sh2 = E.calcShanten(counts, 0);
      counts[tt]--;
      if (sh2 < shanten) {
        const avail = 4 - counts[tt]; // copies not in hand13 (also not the discard)
        ukeireTiles.push({ tile: tt, count: avail });
        total += avail;
      }
    }
    results.push({ tile: t, shanten, ukeire: total, ukeireTiles });
  }
  results.sort((a, b) => a.shanten - b.shanten || b.ukeire - a.ukeire);
  return results;
}

// Generate a problem: 14-tile hand with shanten 0..2 and a discernibly best discard.
function generateNanikiru() {
  for (let attempt = 0; attempt < 800; attempt++) {
    const wall = shuffleWall();
    const hand = wall.slice(0, 14).sort((a, b) => a - b);
    const counts = E.toCounts(hand);
    const sh = E.calcShanten(counts, 0);
    if (sh < 0 || sh > 2) continue; // we want tenpai / 1-shanten / 2-shanten
    const evals = evaluateAllDiscards(hand);
    const best = evals[0];
    if (evals.length < 2) continue;
    const second = evals.find(e => e.tile !== best.tile);
    if (!second) continue;
    // Interesting only if the best is clearly better than the second best:
    //  - lower shanten, OR same shanten with at least 2-tile ukeire advantage
    const gap = best.shanten < second.shanten
      ? 100
      : (best.ukeire - second.ukeire);
    if (gap < 2) continue;
    const dora = wall[14];
    return { hand, dora, evals, shanten: best.shanten };
  }
  return null;
}

function nextNanikiProblem() {
  const p = generateNanikiru();
  const prompt = document.getElementById('naniki-prompt');
  if (!p) { prompt.textContent = '문제 생성에 실패했습니다. 다시 시도해주세요.'; return; }
  nanikiState.problem = p;
  nanikiState.answered = false;
  // dora
  const doraEl = document.getElementById('naniki-dora');
  doraEl.innerHTML = '';
  doraEl.appendChild(tileEl(p.dora, { small: true }));
  // round label
  document.getElementById('naniki-round').textContent = '나니키루 · ' + ['바로 화료 직전', '화료까지 1걸음', '화료까지 2걸음'][p.shanten];
  // hand
  const handEl = document.getElementById('naniki-hand');
  handEl.innerHTML = '';
  // last tile rendered with a gap & "just drawn" feel
  for (let i = 0; i < p.hand.length; i++) {
    const t = p.hand[i];
    const te = tileEl(t);
    if (i === p.hand.length - 1) te.classList.add('drawn-mark');
    te.onclick = () => answerNaniki(t, i);
    handEl.appendChild(te);
  }
  prompt.textContent = `어떤 패를 버리시겠습니까?  (${['바로 화료 직전(텐파이)', '화료까지 1걸음', '화료까지 2걸음'][p.shanten]})`;
  document.getElementById('naniki-result').className = 'naniki-result';
  document.getElementById('naniki-result').innerHTML = '';
  document.getElementById('naniki-next').classList.remove('show');
}

function answerNaniki(tile, handIdx) {
  if (nanikiState.answered) return;
  nanikiState.answered = true;
  const p = nanikiState.problem;
  const userEval = p.evals.find(e => e.tile === tile);
  const bestEval = p.evals[0];
  const isCorrect = (userEval.shanten === bestEval.shanten) && (userEval.ukeire === bestEval.ukeire);
  nanikiState.total++;
  if (isCorrect) nanikiState.correct++;
  document.getElementById('naniki-correct').textContent = nanikiState.correct;
  document.getElementById('naniki-total').textContent = nanikiState.total;
  // disable clicks + highlight best & user
  const tiles = document.querySelectorAll('#naniki-hand .tile');
  tiles.forEach(el => { el.onclick = null; el.style.cursor = 'default'; });
  // best discard: first occurrence in hand
  const bestIdx = p.hand.indexOf(bestEval.tile);
  if (bestIdx >= 0) tiles[bestIdx].classList.add('is-best');
  if (!isCorrect) tiles[handIdx].classList.add('is-user-wrong');
  // result panel
  const res = document.getElementById('naniki-result');
  res.className = 'naniki-result show ' + (isCorrect ? 'correct' : 'wrong');
  res.innerHTML = buildResultHTML(p, userEval, bestEval, isCorrect);
  document.getElementById('naniki-next').classList.add('show');
}

function buildResultHTML(p, userEval, bestEval, isCorrect) {
  const userTileHTML = tileEl(userEval.tile).outerHTML;
  const bestTileHTML = tileEl(bestEval.tile).outerHTML;
  const ukeireHTML = bestEval.ukeireTiles
    .sort((a, b) => a.tile - b.tile)
    .map(u => `<span class="ukeire-pack">${tileEl(u.tile, { mini: true }).outerHTML}<b>${u.count}</b></span>`)
    .join('');
  const stepLabel = sh => sh < 0 ? '화료' : (sh === 0 ? '바로 화료 직전(텐파이)' : `화료까지 ${sh}걸음`);
  const userColor = isCorrect ? '#5fd38a' : '#ff7a6e';
  return `
    <h3>${isCorrect ? '🎯 정답이에요!' : '✗ 더 좋은 선택이 있어요'}</h3>
    <div class="naniki-row"><span class="label">정답</span>${bestTileHTML}
      <span>${stepLabel(bestEval.shanten)} · 도움 되는 패 <b style="color:#5fd38a">${bestEval.ukeire}장</b></span></div>
    <div class="naniki-row"><span class="label">당신의 선택</span>${userTileHTML}
      <span>${stepLabel(userEval.shanten)} · 도움 되는 패 <b style="color:${userColor}">${userEval.ukeire}장</b></span></div>
    <div class="naniki-row"><span class="label">받을 패</span>
      <div class="naniki-tiles-row">${ukeireHTML || '<i style="color:var(--dim)">없음</i>'}</div></div>
    <div class="naniki-explain">${buildExplain(p, userEval, bestEval)}</div>
  `;
}
function tileLabel(t) {
  if (t < 9) return (t + 1) + '만';
  if (t < 18) return (t - 8) + '통';
  if (t < 27) return (t - 17) + '삭';
  return ['동', '남', '서', '북', '백', '발', '중'][t - 27];
}
function buildExplain(p, userEval, bestEval) {
  const bestName = tileLabel(bestEval.tile);
  const userName = tileLabel(userEval.tile);
  let head;
  if (userEval.tile === bestEval.tile) {
    head = '완벽한 선택이에요! 👏';
  } else if (userEval.shanten > bestEval.shanten) {
    const steps = userEval.shanten - bestEval.shanten;
    head = `${userName}을(를) 버리면 화료에서 ${steps}걸음 더 멀어져요. ${bestName}을(를) 버리면 화료에 더 가까워집니다.`;
  } else {
    const diff = bestEval.ukeire - userEval.ukeire;
    head = `${userName}와 ${bestName} 둘 다 같은 거리이지만, ${bestName}을(를) 버리면 받을 수 있는 패가 ${diff}장 더 많아요. 마작에선 "받을 수 있는 패가 더 많은 모양"이 항상 유리합니다.`;
  }
  const reason = whyBestDiscard(p.hand, bestEval.tile);
  return head + (reason ? ' ' + reason : '');
}
function whyBestDiscard(hand14, tile) {
  const counts = E.toCounts(hand14);
  // 자패
  if (tile >= 27) {
    if (counts[tile] === 1) return '자패(동남서북·백발중)는 같은 패 2장 이상 있어야 가치가 있어요. 1장만 있으면 외톨이라 짝을 만들기 어렵습니다.';
    if (counts[tile] === 2) return '자패 한 쌍이지만, 더 좋은 모양을 다른 곳에서 만들 수 있을 때는 과감히 버려도 됩니다.';
  }
  // 수패 외톨이
  if (tile < 27 && counts[tile] === 1) {
    const start = tile < 9 ? 0 : tile < 18 ? 9 : 18;
    let neighbors = 0;
    for (let d = -2; d <= 2; d++) {
      if (d === 0) continue;
      const t2 = tile + d;
      if (t2 < start || t2 >= start + 9) continue;
      if (counts[t2] > 0) neighbors++;
    }
    if (neighbors === 0) return '주변에 연결할 같은 종류 패가 없는 "고립된" 패예요. 짝이나 연속을 만들기 어려우니 먼저 버리는 게 효율적입니다.';
    const num = (tile % 9) + 1;
    if (num === 1 || num === 9) return '1이나 9 같은 끝 수패는 연결 방향이 한쪽뿐이라 외톨이일 때 가치가 낮습니다.';
  }
  return '';
}

// Wire up menu buttons
document.getElementById('nanikiruBtn').onclick = startNanikiru;
document.getElementById('naniki-next').onclick = nextNanikiProblem;
document.getElementById('naniki-back').onclick = exitNanikiru;

/* =====================================================================
   초보자 퀴즈 (Beginner Quiz)
   ===================================================================== */
const quizState = { category: null, problem: null, answered: false, qNum: 0, total: 5, correct: 0 };

function startQuiz() {
  document.getElementById('title').style.display = 'none';
  document.getElementById('quiz-screen').classList.add('active');
  showQuizMenu();
}
function exitQuiz() {
  document.getElementById('quiz-screen').classList.remove('active');
  document.getElementById('title').style.display = 'flex';
}
function showQuizMenu() {
  document.getElementById('quiz-menu').style.display = 'flex';
  document.getElementById('quiz-play').style.display = 'none';
}
function startQuizCategory(cat) {
  quizState.category = cat;
  quizState.qNum = 0;
  quizState.correct = 0;
  document.getElementById('quiz-menu').style.display = 'none';
  document.getElementById('quiz-play').style.display = 'flex';
  document.getElementById('quiz-next').textContent = '다음 문제';
  document.getElementById('quiz-next').onclick = nextQuizQuestion;
  nextQuizQuestion();
}
function nextQuizQuestion() {
  if (quizState.qNum >= quizState.total) { showQuizSummary(); return; }
  quizState.qNum++;
  quizState.answered = false;
  let q;
  switch (quizState.category) {
    case 'shapes': q = genShapeQ(); break;
    case 'melds':  q = genMeldQ();  break;
    case 'wins':   q = genWinQ();   break;
    case 'han':    q = genHanQ();   break;
    case 'score':  q = genScoreQ(); break;
  }
  if (!q) { q = { prompt: '문제 생성 실패', tiles: [], options: [{label:'다음', value:null, hint:''}], correctValue: null, explain: '잠시 후 다시 시도해주세요.' }; }
  quizState.problem = q;
  renderQuizQ(q);
}
function shuffleArr(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

/* ---- 카테고리 1: 두 장 모양 (짝/양쪽/사이/끝) ---- */
function genShapeQ() {
  const types = ['toitsu', 'ryanmen', 'kanchan', 'penchan'];
  const ans = types[Math.floor(Math.random() * 4)];
  let tiles;
  if (ans === 'toitsu') {
    const t = Math.floor(Math.random() * 34);
    tiles = [t, t];
  } else {
    const suitBase = Math.floor(Math.random() * 3) * 9;
    if (ans === 'ryanmen') {
      const n = 1 + Math.floor(Math.random() * 6); // 2-3 ... 7-8
      tiles = [suitBase + n, suitBase + n + 1];
    } else if (ans === 'kanchan') {
      const n = Math.floor(Math.random() * 7); // 1-3 ... 7-9
      tiles = [suitBase + n, suitBase + n + 2];
    } else {
      tiles = (Math.random() < 0.5) ? [suitBase, suitBase + 1] : [suitBase + 7, suitBase + 8];
    }
  }
  const labels = {
    toitsu:  { label: '짝',          hint: '같은 패 2장' },
    ryanmen: { label: '양쪽 대기',    hint: '연속 2장 · 양 끝 OK' },
    kanchan: { label: '사이 대기',    hint: '1칸 띈 2장 · 사이만' },
    penchan: { label: '끝 대기',      hint: '1-2 / 8-9 · 한쪽만' },
  };
  const options = shuffleArr(types.map(t => ({ ...labels[t], value: t })));
  return { prompt: '이 두 장은 어떤 모양인가요?', tiles, options, correctValue: ans, explain: explainShape(ans, tiles) };
}
function explainShape(type, tiles) {
  if (type === 'toitsu') {
    if (tiles[0] >= 27) return `같은 자패 2장은 짝이에요. 1장 더 받으면 같은 패 3장 한 묶음으로 발전해요. 자패는 짝/같은 셋으로만 쓸 수 있고 연속 셋은 안 됩니다.`;
    return `같은 ${tileLabel(tiles[0])} 2장은 짝입니다. 머리(페어)로 두거나, 1장 더 받아 같은 셋으로 발전시킬 수 있어요.`;
  }
  if (type === 'ryanmen') return `${tileLabel(tiles[0])}-${tileLabel(tiles[1])}는 연속된 2장이라 양쪽 어느 쪽이든 받으면 연속 셋이 돼요. 받을 패가 최대 8장이라 마작에서 가장 강한 대기 모양입니다.`;
  if (type === 'kanchan') {
    const mid = tiles[0] + 1;
    return `${tileLabel(tiles[0])}와 ${tileLabel(tiles[1])} 사이의 ${tileLabel(mid)} 한 종류만 받으면 연속 셋이 돼요. 받을 패가 4장으로 양쪽 대기보다 약합니다.`;
  }
  const need = ((tiles[0] % 9) === 0) ? tiles[1] + 1 : tiles[0] - 1;
  return `${tileLabel(tiles[0])}-${tileLabel(tiles[1])}는 끝이라서 한 방향만 가능해요. ${tileLabel(need)} 1종류 4장만 받을 수 있어 가장 약한 대기입니다.`;
}

/* ---- 카테고리 2: 세 장 묶음 (슌쯔/커쯔/미완성) ---- */
function genMeldQ() {
  const types = ['shuntsu', 'koutsu', 'partial'];
  const ans = types[Math.floor(Math.random() * 3)];
  let tiles;
  if (ans === 'koutsu') {
    const t = Math.floor(Math.random() * 34);
    tiles = [t, t, t];
  } else if (ans === 'shuntsu') {
    const suitBase = Math.floor(Math.random() * 3) * 9;
    const n = Math.floor(Math.random() * 7);
    tiles = [suitBase + n, suitBase + n + 1, suitBase + n + 2];
  } else {
    // not a meld: 2 consecutive + 1 far-away
    const suitBase = Math.floor(Math.random() * 3) * 9;
    const n = Math.floor(Math.random() * 5);
    let extra = suitBase + n + 4;
    if (extra > suitBase + 8) extra = suitBase + n - 3;
    if (extra < suitBase || extra > suitBase + 8) extra = (suitBase + 9 + Math.floor(Math.random() * 9)) % 27;
    tiles = [suitBase + n, suitBase + n + 1, extra].sort((a, b) => a - b);
  }
  const labels = {
    shuntsu: { label: '슌쯔(順子)',  hint: '같은 종류 연속 3장' },
    koutsu:  { label: '커쯔(刻子)',  hint: '같은 패 3장' },
    partial: { label: '묶음 아님',    hint: '아직 완성된 모양이 아님' },
  };
  const options = shuffleArr(['shuntsu','koutsu','partial'].map(t => ({ ...labels[t], value: t })));
  return {
    prompt: '이 세 장은 묶음(슌쯔/커쯔)인가요?',
    tiles, options, correctValue: ans,
    explain: explainMeld(ans, tiles),
    contextEl: buildMeldGuide(),
  };
}
function buildMeldGuide() {
  const box = document.createElement('div');
  box.className = 'meld-guide';
  const intro = document.createElement('div');
  intro.className = 'mg-intro';
  intro.innerHTML = '마작의 묶음(셋)은 단 두 종류입니다:';
  box.appendChild(intro);
  // 슌쯔 line
  const l1 = document.createElement('div'); l1.className = 'mg-line';
  const lbl1 = document.createElement('span'); lbl1.className = 'mg-label'; lbl1.innerHTML = '<b>슌쯔</b> 같은 종류 연속 3장';
  l1.appendChild(lbl1);
  l1.appendChild(tileEl(10)); l1.appendChild(tileEl(11)); l1.appendChild(tileEl(12));
  box.appendChild(l1);
  // 커쯔 line
  const l2 = document.createElement('div'); l2.className = 'mg-line';
  const lbl2 = document.createElement('span'); lbl2.className = 'mg-label'; lbl2.innerHTML = '<b>커쯔</b> 같은 패 3장';
  l2.appendChild(lbl2);
  l2.appendChild(tileEl(26)); l2.appendChild(tileEl(26)); l2.appendChild(tileEl(26));
  box.appendChild(l2);
  return box;
}
function explainMeld(type, tiles) {
  if (type === 'shuntsu')
    return `${tileLabel(tiles[0])}-${tileLabel(tiles[1])}-${tileLabel(tiles[2])}는 같은 종류 연속 3장이라 <b>슌쯔(順子)</b>입니다. 마작 묶음은 슌쯔와 커쯔 두 종류뿐이에요.`;
  if (type === 'koutsu')
    return `같은 패가 3장이면 <b>커쯔(刻子)</b>입니다. 자패도 커쯔가 될 수 있고, 펑(다른 사람의 패로 만들기)으로도 만들 수 있어요.`;
  return `이 3장은 묶음이 아닙니다. 묶음은 <b>슌쯔(같은 종류 연속 3장)</b> 또는 <b>커쯔(같은 패 3장)</b>만 인정돼요. 어느 쪽도 아니면 모양을 더 다듬어야 합니다.`;
}

/* ---- Category 3: 14-tile win form (○/×) ---- */
function genWinQ() {
  const isWin = Math.random() < 0.5;
  if (isWin) {
    const tiles = buildWinningHand();
    return {
      prompt: '이 14장은 화료된 형태인가요?', tiles,
      options: shuffleArr([
        { label: '⭕ 화료입니다',     value: true,  hint: '묶음 4개 + 머리 1개 완성' },
        { label: '❌ 아직 아니에요',  value: false, hint: '뭔가 부족함' },
      ]),
      correctValue: true,
      explain: `4개의 묶음(슌쯔 또는 커쯔) + 1개의 머리(짝) = 14장으로 화료(완성) 형태입니다. 이 모양에 "역"(점수가 되는 조건)이 있으면 점수를 받아요.`,
    };
  }
  for (let i = 0; i < 80; i++) {
    const w = shuffleWall();
    const hand = w.slice(0, 14).sort((a, b) => a - b);
    if (!E.canWin(E.toCounts(hand), 0)) {
      const sh = E.calcShanten(E.toCounts(hand), 0);
      const stepText = sh === 0 ? '바로 화료 직전(텐파이)에서 1장 부족' : `화료까지 ${sh + 1}걸음 남았어요`;
      return {
        prompt: '이 14장은 화료된 형태인가요?', tiles: hand,
        options: shuffleArr([
          { label: '⭕ 화료입니다',     value: true,  hint: '묶음 4개 + 머리 1개 완성' },
          { label: '❌ 아직 아니에요',  value: false, hint: '뭔가 부족함' },
        ]),
        correctValue: false,
        explain: `아직 묶음 4개 + 머리 1개 모양이 완성되지 않았어요. (${stepText}) 묶음(슌쯔·커쯔)과 머리(짝)를 차근차근 만들어야 합니다.`,
      };
    }
  }
  return genWinQ();
}
function buildWinningHand() {
  for (let attempt = 0; attempt < 100; attempt++) {
    const tiles = [];
    const counts = new Array(34).fill(0);
    let ok = true;
    for (let i = 0; i < 4 && ok; i++) {
      if (Math.random() < 0.55) {
        const suitBase = Math.floor(Math.random() * 3) * 9;
        const n = Math.floor(Math.random() * 7);
        for (let d = 0; d < 3; d++) {
          counts[suitBase + n + d]++;
          if (counts[suitBase + n + d] > 4) { ok = false; break; }
          tiles.push(suitBase + n + d);
        }
      } else {
        const t = Math.floor(Math.random() * 34);
        counts[t] += 3;
        if (counts[t] > 4) { ok = false; }
        else tiles.push(t, t, t);
      }
    }
    if (!ok) continue;
    const pair = Math.floor(Math.random() * 34);
    counts[pair] += 2;
    if (counts[pair] > 4) continue;
    tiles.push(pair, pair);
    const sorted = tiles.slice().sort((a, b) => a - b);
    if (sorted.length === 14 && E.canWin(E.toCounts(sorted), 0)) return sorted;
  }
  // fallback simple known winning hand
  return [0,1,2, 3,4,5, 6,7,8, 9,9,9, 10,10];
}

/* ---- 카테고리 4: 판수 계산 ---- */
function genHanQ() {
  const SEAT_KR = ['동','남','서','북'];
  for (let attempt = 0; attempt < 500; attempt++) {
    const hand14 = buildWinningHand();
    const winTile = hand14[Math.floor(Math.random() * 14)];
    const isTsumo = Math.random() < 0.5;
    const isRiichi = Math.random() < 0.6;
    const isIppatsu = isRiichi && Math.random() < 0.22;
    const seatWind = 27 + Math.floor(Math.random() * 4);
    const roundWind = 27; // 동 라운드로 단순화
    const isDealer = (seatWind === 27);
    const doraInd = Math.floor(Math.random() * 34);
    // 우라도라(뒷도라): 리치 화료 시에만 공개·계산
    const uraInd = Math.floor(Math.random() * 34);

    const ctx = {
      concealed: E.toCounts(hand14),
      melds: [],
      winTile, isTsumo, isRiichi,
      isDoubleRiichi: false, isIppatsu,
      seatWind, roundWind, isDealer,
      doraIndicators: [doraInd],
      uraIndicators: isRiichi ? [uraInd] : [],
      isHaitei: false, isHoutei: false, isRinshan: false,
      isChankan: false, isTenho: false, isChiho: false,
      akaCount: 0,
    };
    const r = scoreHand(ctx);
    if (!r || !r.yaku || r.han === 0) continue;     // 야쿠 없음 = 화료 불가
    if (r.isYakuman) continue;                      // 역만은 별도 학습용
    if (r.han > 8) continue;                        // 너무 큰 판수 제외 (학습용)

    // 옵션: 정답 포함 연속 4개 (1 이상)
    let start = r.han - 1 - Math.floor(Math.random() * 2);
    if (start < 1) start = 1;
    if (start + 3 > 13) start = 10;
    const options = [];
    for (let i = 0; i < 4; i++) options.push({ label: (start + i) + '판', value: start + i });

    // 컨텍스트 박스 HTML
    const doraIndHTML = tileEl(doraInd, { small: true }).outerHTML;
    const uraIndHTML  = tileEl(uraInd, { small: true }).outerHTML;
    const ctxHTML = `
      <div class="ctx-line"><b>${isTsumo ? '쯔모' : '론'} 화료</b>${isRiichi ? ' · 리치 선언' : ''}${isIppatsu ? ' · 일발' : ''}</div>
      <div class="ctx-line">자풍 <b>${SEAT_KR[seatWind - 27]}</b> · 장풍 <b>동</b> ${isDealer ? '(친)' : '(자식)'}</div>
      <div class="ctx-line">도라 표시: <span class="ctx-dora">${doraIndHTML}</span> <small style="color:var(--dim)">(다음 패가 도라)</small></div>
      ${isRiichi ? `<div class="ctx-line">뒷도라 표시: <span class="ctx-dora">${uraIndHTML}</span> <small style="color:var(--dim)">(리치 화료 시 추가 공개)</small></div>` : ''}
    `;

    return {
      prompt: '이 화료의 판수는 얼마인가요?',
      context: ctxHTML,
      tiles: hand14,
      options,
      correctValue: r.han,
      explain: buildHanExplain(r.yaku, r.han),
    };
  }
  return null;
}
function buildHanExplain(yakuList, totalHan) {
  const lines = yakuList.map(y =>
    `<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid rgba(255,255,255,.07)">
      <span>${y.name}</span><b style="color:var(--gold-soft)">${y.yakuman ? '역만' : y.han + '판'}</b>
    </div>`
  ).join('');
  return `
    <div style="margin-bottom:6px"><b>이 화료에 들어간 역(점수가 되는 조건):</b></div>
    <div style="background:rgba(0,0,0,.18);padding:6px 10px;border-radius:6px">${lines}</div>
    <div style="margin-top:10px;font-size:1.05em;font-weight:700">합계 = ${totalHan}판</div>
    <p style="margin-top:6px;opacity:.85">리치(1판)·일발(1판)·멘젠쯔모(1판)·도라는 모두 판수에 추가됩니다.
    핀후·탕야오 같은 패 모양 야쿠도 자동으로 들어가요.</p>
  `;
}

/* ---- render / answer ---- */
function renderQuizQ(q) {
  document.getElementById('quiz-progress').textContent = `문제 ${quizState.qNum} / ${quizState.total}`;
  document.getElementById('quiz-score').textContent = `정답 ${quizState.correct}`;
  document.getElementById('quiz-prompt').textContent = q.prompt;
  const ctxEl = document.getElementById('quiz-context');
  ctxEl.innerHTML = '';
  ctxEl.classList.remove('show');
  if (q.contextEl) {
    ctxEl.appendChild(q.contextEl);
    ctxEl.classList.add('show');
  } else if (q.context) {
    ctxEl.innerHTML = q.context;
    ctxEl.classList.add('show');
  }
  const tilesEl = document.getElementById('quiz-tiles');
  tilesEl.innerHTML = '';
  for (const t of q.tiles) tilesEl.appendChild(tileEl(t));
  const optEl = document.getElementById('quiz-options');
  optEl.innerHTML = '';
  q.options.forEach(opt => {
    const b = document.createElement('button');
    b.className = 'btn quiz-opt';
    b.innerHTML = `<span class="opt-label">${opt.label}</span>${opt.hint ? `<span class="opt-hint">${opt.hint}</span>` : ''}`;
    b.onclick = () => answerQuiz(opt.value, b);
    optEl.appendChild(b);
  });
  document.getElementById('quiz-result').className = 'quiz-result';
  document.getElementById('quiz-result').innerHTML = '';
  document.getElementById('quiz-next').classList.remove('show');
}
function answerQuiz(value, btn) {
  if (quizState.answered) return;
  quizState.answered = true;
  const q = quizState.problem;
  const correct = value === q.correctValue;
  if (correct) quizState.correct++;
  document.querySelectorAll('.quiz-opt').forEach(b => { b.onclick = null; b.style.cursor = 'default'; b.style.opacity = '0.55'; });
  btn.style.opacity = '1';
  if (correct) btn.classList.add('is-correct');
  else {
    btn.classList.add('is-wrong');
    // also highlight the correct option
    document.querySelectorAll('.quiz-opt').forEach((b, i) => {
      if (q.options[i].value === q.correctValue) { b.classList.add('is-correct'); b.style.opacity = '1'; }
    });
  }
  document.getElementById('quiz-score').textContent = `정답 ${quizState.correct}`;
  const res = document.getElementById('quiz-result');
  res.className = 'quiz-result show ' + (correct ? 'correct' : 'wrong');
  res.innerHTML = `<h3>${correct ? '🎯 정답!' : '✗ 아쉬워요'}</h3><p>${q.explain}</p>`;
  document.getElementById('quiz-next').classList.add('show');
}
function showQuizSummary() {
  const pct = Math.round(quizState.correct / quizState.total * 100);
  document.getElementById('quiz-prompt').textContent = '🎓 학습 끝!';
  document.getElementById('quiz-tiles').innerHTML = '';
  document.getElementById('quiz-options').innerHTML = '';
  const res = document.getElementById('quiz-result');
  res.className = 'quiz-result show';
  const msg = pct >= 80 ? '훌륭해요! 마작 기본기를 잘 이해하고 있어요. 😎'
            : pct >= 50 ? '좋아요! 한 번 더 풀어 보면 확실히 익혀집니다.'
            :             '괜찮아요, 마작은 처음엔 어려워요. 다시 풀어 보면서 익숙해져 봐요.';
  res.innerHTML = `<h3>${quizState.correct} / ${quizState.total} 정답 (${pct}%)</h3><p>${msg}</p>`;
  const nextBtn = document.getElementById('quiz-next');
  nextBtn.textContent = '다시 풀기';
  nextBtn.classList.add('show');
  nextBtn.onclick = () => startQuizCategory(quizState.category);
}

document.getElementById('quizBtn').onclick = startQuiz;
document.getElementById('quiz-next').onclick = nextQuizQuestion;
document.getElementById('quiz-back').onclick = showQuizMenu;
document.getElementById('quiz-menu-back').onclick = exitQuiz;
document.querySelectorAll('#quiz-menu [data-cat]').forEach(b => {
  b.onclick = () => startQuizCategory(b.dataset.cat);
});

/* =====================================================================
   점수 계산 / 점수표
   ===================================================================== */
// 마작 점수 계산
//   기본점수 = fu × 2^(han + 2), 단 상한 적용
//   친 론    = 기본 × 6 (디스카더에게서)
//   친 쯔모  = 기본 × 2 × 3명 (각 자식에게서)
//   자 론    = 기본 × 4 (디스카더에게서)
//   자 쯔모  = 기본 × 2 (친에게서) + 기본 × 1 × 2명 (다른 자식에게서)
// 각 지불은 100점 단위로 올림.
function calcPayments(han, fu, isDealer, isTsumo) {
  const base = basePoints(han, fu);
  const ceil = n => Math.ceil(n / 100) * 100;
  if (isDealer && isTsumo) {
    const pay = ceil(base * 2);
    return { each: pay, total: pay * 3, label: `${pay} all` };
  }
  if (isDealer && !isTsumo) {
    const pay = ceil(base * 6);
    return { discarder: pay, total: pay, label: `${pay.toLocaleString()}` };
  }
  if (!isDealer && isTsumo) {
    const dealer = ceil(base * 2);
    const other  = ceil(base);
    return { dealer, other, total: dealer + other * 2, label: `${other.toLocaleString()} / ${dealer.toLocaleString()}` };
  }
  // 자 론
  const pay = ceil(base * 4);
  return { discarder: pay, total: pay, label: `${pay.toLocaleString()}` };
}

// 점수표 데이터: 부수별 × 판수별 셀
const SCORE_TABLE_FU = [20, 25, 30, 40, 50, 60, 70];
const SCORE_TABLE_HAN = [
  { label: '1판', han: 1, kind: 'normal' },
  { label: '2판', han: 2, kind: 'normal' },
  { label: '3판', han: 3, kind: 'normal' },
  { label: '4판', han: 4, kind: 'normal' },
  { label: '만관 (5판)',  han: 5,  kind: 'mangan' },
  { label: '하네만 (6-7판)',  han: 6,  kind: 'haneman' },
  { label: '배만 (8-10판)',  han: 8,  kind: 'baiman' },
  { label: '삼배만 (11-12판)', han: 11, kind: 'sanbaiman' },
  { label: '역만 (13판+)',  han: 13, kind: 'yakuman' },
];
// 부수 적용 규칙: 20부는 자 쯔모/핀후 쯔모에만, 25부는 치또이쯔에만 적용. 표시는 모두 보여주되 안 쓰는 셀은 -로.
function scoreCellApplicable(fu, han, isDealer, isTsumo) {
  // 단순 규칙: 20부 셀은 쯔모만 (핀후 쯔모 한정), 25부 셀은 다 OK (치또이쯔 론은 25부)
  // 사용자 편의를 위해 점수 계산은 모두 표시
  return true;
}
function renderScoreTable(role, win) {
  const isDealer = role === 'dealer';
  const isTsumo  = win === 'tsumo';
  const t = document.getElementById('score-table');
  let html = '<thead><tr><th>부수</th>';
  for (const h of SCORE_TABLE_HAN) html += `<th>${h.label}</th>`;
  html += '</tr></thead><tbody>';
  for (const fu of SCORE_TABLE_FU) {
    html += `<tr><td class="row-label">${fu}부</td>`;
    for (const h of SCORE_TABLE_HAN) {
      const p = calcPayments(h.han, fu, isDealer, isTsumo);
      const cls = h.kind === 'normal' ? '' : h.kind;
      // 상한 도달했는지 (만관 이상)
      const isLimitReached = h.han >= 5 || (h.han === 4 && fu >= 40) || (h.han === 3 && fu >= 70);
      html += `<td class="${cls}">${p.label}</td>`;
    }
    html += '</tr>';
  }
  html += '</tbody>';
  t.innerHTML = html;
  // 모드별 보조 설명
  const note = document.getElementById('score-note');
  const modeText = `${isDealer ? '친' : '자'} · ${isTsumo ? '쯔모' : '론'}`;
  if (isTsumo) {
    if (isDealer) note.innerHTML = `<b>${modeText}</b> — 각 자식이 1/3씩 지불. "X all" = 자식 1명당 X점`;
    else note.innerHTML = `<b>${modeText}</b> — "X / Y" 형식: 자식 1명당 X점, 친은 Y점 지불`;
  } else {
    note.innerHTML = `<b>${modeText}</b> — 패를 버린 사람이 표시된 점수를 단독 지불`;
  }
}
function startScoreTable() {
  document.getElementById('title').style.display = 'none';
  document.getElementById('score-screen').classList.add('active');
  // 초기값: 자·론
  document.querySelectorAll('.score-mode-btn').forEach(b => b.classList.remove('active'));
  const init = document.querySelector('.score-mode-btn[data-role="nondealer"][data-win="ron"]');
  if (init) init.classList.add('active');
  renderScoreTable('nondealer', 'ron');
  renderGlossary();
}
function exitScoreTable() {
  document.getElementById('score-screen').classList.remove('active');
  document.getElementById('title').style.display = 'flex';
}
document.getElementById('scoreBtn').onclick = startScoreTable;
document.getElementById('score-back').onclick = exitScoreTable;
document.querySelectorAll('.score-mode-btn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.score-mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderScoreTable(btn.dataset.role, btn.dataset.win);
  };
});

/* =====================================================================
   마작 용어 사전 (패 그림 포함)
   ===================================================================== */
// 패 마커: 0~33은 실제 패, -1=작은 갭, -2=뒷면, -3=흐린 패 (대기 자리)
// "→" 화살표는 'arrow', "또는" 은 'or' 문자열로 직접 표기
const GLOSSARY_DATA = [
  { title: '🀄 패의 종류', open: true, items: [
    { term: '수패(数牌)', desc: '숫자가 있는 패. <b>만</b>(1만~9만), <b>통</b>(1통~9통), <b>삭</b>(1삭~9삭)의 3종.',
      tiles: [0,4,8, -1, 9,13,17, -1, 18,22,26] },
    { term: '자패(字牌)', desc: '글자 패. 풍패(동남서북) + 삼원패(백·발·중)의 7종. 숫자 없음.',
      tiles: [27,28,29,30, -1, 31,32,33] },
    { term: '풍패(風牌)', desc: '동(東)·남(南)·서(西)·북(北) 네 종류.',
      tiles: [27,28,29,30] },
    { term: '삼원패(三元牌)', desc: '백(白)·발(發)·중(中) 세 종류. 야쿠하이 1판.',
      tiles: [31,32,33] },
    { term: '요구패(幺九牌)', desc: '각 수패의 1·9 + 모든 자패. 챤타·국사무쌍 등에서 쓰임.',
      tiles: [0,8, -1, 9,17, -1, 18,26, -1, 27,28,29,30,31,32,33] },
    { term: '노두패(老頭牌)', desc: '각 수패의 1과 9만. 자패는 제외.',
      tiles: [0,8, -1, 9,17, -1, 18,26] },
    { term: '중장패(中張牌)', desc: '수패의 2~8. 가운데 숫자. 탕야오는 이 패만으로 화료.',
      tiles: [1,2,3,4,5,6,7] },
    { term: '빨간 5 (적도라)', desc: '만·통·삭의 5에 빨간 색 1장씩 섞임. 손에 1장당 +1판.',
      tiles: [4,13,22] },
  ]},
  { title: '🧩 손의 구성 단위', open: false, items: [
    { term: '머리(짝·対子)', desc: '같은 패 2장. 한 손에 정확히 1개. <b>대두</b>라고도 함.',
      tiles: [13,13] },
    { term: '연속 셋(슌즈)', desc: '같은 종류 연속 3장. 예: 2-3-4통. 자패로는 못 만듦.',
      tiles: [10,11,12] },
    { term: '같은 셋(코우즈)', desc: '같은 패 3장. 예: 9-9-9삭, 동-동-동.',
      tiles: [26,26,26] },
    { term: '깡(槓子)', desc: '같은 패 4장. 깡 선언으로 셋 자리에 깔리고 영상패 1장을 가져옴.',
      tiles: [4,4,4,4] },
    { term: '안코(暗刻)', desc: '콜 없이 자기 손 안에서 자연스럽게 모인 같은 셋. 산암각·사암각 조건.',
      tiles: [22,22,22] },
    { term: '명코(明刻)', desc: '펑(타인의 패)으로 만든 같은 셋. 한 장이 옆으로 뉘여져 표시됨.',
      tiles: [11,11,11] },
    { term: '안깡(暗槓)', desc: '자기 손에서 만든 깡. 양쪽 끝 패가 뒤집어진 모양. 멘젠 유지.',
      tiles: [-2, 13, 13, -2] },
    { term: '대명깡(大明槓)', desc: '상대가 버린 패로 만든 깡. 4장 모두 보임.',
      tiles: [4,4,4,4] },
    { term: '가깡(加槓)', desc: '이미 펑한 셋에 같은 패 4번째를 추가. 창깡 가능 시점.',
      tiles: [11,11,11,11] },
    { term: '화료 형태', desc: '4셋 + 1머리. 가장 기본적인 손의 모양.',
      tiles: [0,1,2, -1, 9,10,11, -1, 18,19,20, -1, 22,23,24, -1, 13,13] },
  ]},
  { title: '🎯 액션 (게임 중 행동)', open: false, items: [
    { term: '쯔모(自摸)', desc: '자기 차례에 산(山)에서 패 1장 가져오는 것. 뒷면으로 가져와 자기만 봄.',
      tiles: [-2] },
    { term: '쯔모 화료', desc: '방금 쯔모한 패로 손 완성. 멘젠 쯔모면 1판 추가.',
      tiles: [0,1,2, -1, 9,10,11, -1, 18,19,20, -1, 22,23,24, -1, 13,13] },
    { term: '론(榮和)', desc: '다른 사람이 방금 버린 패로 화료. 그 사람이 점수 전액 지불.',
      tiles: [] },
    { term: '치', desc: '왼쪽 옆 사람이 버린 패로 연속 셋(슌즈) 완성. 옆 사람만 대상.',
      tiles: [10,11,12] },
    { term: '펑 (퐁)', desc: '누가 버렸든 같은 패로 같은 셋 완성. 가장 흔한 콜.',
      tiles: [11,11,11] },
    { term: '깡 선언', desc: '안깡/가깡/대명깡 중 어느 형태든 깡을 만들 때 선언. 깡 후 영상패를 가져오고 깡도라가 1장 더 열림.',
      tiles: [4,4,4,4] },
  ]},
  { title: '🎴 손의 상태', open: false, items: [
    { term: '멘젠(門前)', desc: '콜(펑/치/대명깡)을 하나도 안 한 상태. 일부 역(핀후·이페이코·치또이쯔 등)은 멘젠 한정.',
      tiles: [] },
    { term: '콜 / 후로(副露)', desc: '펑/치/대명깡으로 상대 패를 가져온 상태. 안깡은 콜로 치지 않음(멘젠 유지).',
      tiles: [] },
    { term: '텐파이(聴牌)', desc: '화료까지 1장만 부족한 상태. 아래 예시는 마지막 패만 오면 완성. <b>흐린 자리</b>가 대기 위치.',
      tiles: [0,1,2, -1, 9,10,11, -1, 18,19,20, -1, 22,22, -1, 23,24, -3] },
    { term: '노텐', desc: '텐파이가 아닌 상태. 유국 시 점수 차감.', tiles: [] },
    { term: '화료(和了)', desc: '손 완성, 점수 인정. 쯔모 또는 론으로 발생.',
      tiles: [0,1,2, -1, 9,10,11, -1, 18,19,20, -1, 22,23,24, -1, 13,13] },
    { term: '후리텐(振り聴)', desc: '자기가 이미 버린 적 있는 패와 같은 화료패가 있으면 론 불가. 쯔모로만 화료 가능.', tiles: [] },
    { term: '리치(立直)', desc: '멘젠 텐파이 시 선언. 1000점 봉을 강에 내림. 화료 시 1판 + 우라도라 인정. 그 후 손패 변경 불가(쯔모 외).', tiles: [] },
    { term: '더블 리치', desc: '첫 한 바퀴 안에 리치 선언 (콜이 없는 상태). 2판.', tiles: [] },
    { term: '일발(一発)', desc: '리치 선언 후 다음 한 바퀴 안에 화료. 1판 추가. 사이에 콜이 끼면 무효.', tiles: [] },
  ]},
  { title: '📍 대기 종류 (텐파이 모양)', open: false, items: [
    { term: '양쪽 대기 (양면)', desc: '양쪽 끝 어느 쪽이라도 대기. 예: 2-3통 → 1통 또는 4통. 핀후 조건의 하나.',
      tiles: [10, 11, 'arrow', 9, 'or', 12] },
    { term: '사이 대기 (감장)', desc: '사이 한 장 대기. 예: 2-4통 → 3통. 부수 +2.',
      tiles: [10, 12, 'arrow', 11] },
    { term: '끝 대기 (변장)', desc: '1-2 → 3, 또는 8-9 → 7만 가능한 끝쪽 대기. 부수 +2.',
      tiles: [9, 10, 'arrow', 11] },
    { term: '머리 대기 (단기)', desc: '이미 4셋이 모이고 머리 한 장만 대기. 부수 +2.',
      tiles: [22, 'arrow', 22] },
    { term: '쌍펑 대기 (섹펑)', desc: '두 짝 중 어느 한쪽이 같은 셋으로 완성되는 대기. 예: 1만 짝 + 1통 짝.',
      tiles: [0,0, -1, 9,9, 'arrow', 0, 'or', 9] },
  ]},
  { title: '💯 점수 단위', open: false, items: [
    { term: '판(翻·한)', desc: '역(야쿠)의 점수 단위. 1~13판. 판이 많을수록 점수 폭증.', tiles: [] },
    { term: '부(符)', desc: '손 모양의 세부 점수 단위. 20~110부. 같은 셋·머리·대기·쯔모 등에서 가산.', tiles: [] },
    { term: '만관(満貫)', desc: '5판 이상 또는 4판 40부 이상 시 도달하는 점수 상한. 자 8000, 친 12000.', tiles: [] },
    { term: '하네만(跳満)', desc: '6~7판. 자 12000, 친 18000.', tiles: [] },
    { term: '배만(倍満)', desc: '8~10판. 자 16000, 친 24000.', tiles: [] },
    { term: '삼배만(三倍満)', desc: '11~12판. 자 24000, 친 36000.', tiles: [] },
    { term: '역만(役満)', desc: '13판 또는 야쿠만 역(국사무쌍·사암각 등). 자 32000, 친 48000.', tiles: [] },
  ]},
  { title: '🪑 자리 · 장 · 국', open: false, items: [
    { term: '친(親·딜러)', desc: '동 자리의 사람. 점수가 자의 1.5배. 친이 화료하면 친 유지(연장).',
      tiles: [27] },
    { term: '자(子)', desc: '친 외 3명. 일반 점수.',
      tiles: [28,29,30] },
    { term: '자풍(自風)', desc: '자기 자리의 풍. 한 국마다 동→남→서→북 순으로 돌아감.',
      tiles: [27,28,29,30] },
    { term: '장풍(場風)', desc: '현재 라운드의 풍. 동풍전이면 항상 동. 자풍과 같으면 그 풍패 셋이 2판이 됨.',
      tiles: [27] },
    { term: '동풍전(東風戦)', desc: '동 1국부터 동 4국까지의 짧은 게임 (이 게임이 이 형식).',
      tiles: [27,27,27,27] },
    { term: '반장전(半荘戦)', desc: '동·남 모두 합쳐 8국까지의 보통 길이.',
      tiles: [27,27,27,27, -1, 28,28,28,28] },
    { term: '본장(本場)', desc: '친 연장 또는 유국 시 쌓이는 단위. 1본장당 화료 점수 +300점 (쯔모면 한 명당 +100).', tiles: [] },
    { term: '공탁(供託)', desc: '리치 시 낸 1000점 봉이 쌓인 점수. 다음 화료자가 가져감.', tiles: [] },
  ]},
  { title: '🎁 도라 · 산 · 강', open: false, items: [
    { term: '도라 표시패', desc: '산 끝에 보이는 패. 그 <b>다음 패</b>가 실제 도라. 예: 표시패가 1만이면 도라는 2만.',
      tiles: [0, 'arrow', 1] },
    { term: '도라(ドラ)', desc: '보너스 패. 손에 1장당 +1판. 그러나 도라만 있으면 화료 불가(다른 역 필수).',
      tiles: [1] },
    { term: '우라도라(裏ドラ)', desc: '리치한 사람만 인정되는 추가 도라. 도라 표시패 아래쪽 패.',
      tiles: [-2, 'arrow', 1] },
    { term: '깡도라', desc: '깡 선언 시 추가로 열리는 도라 표시패.',
      tiles: [4, 'arrow', 5] },
    { term: '강(河)', desc: '버린 패가 쌓이는 곳 (각 자기 앞). 6장씩 4줄(최대 24장).',
      tiles: [3, 12, 19, 25, 27, 31] },
    { term: '산(山·왈)', desc: '패가 쌓인 더미. 양 끝에서 가져옴.',
      tiles: [-2, -2, -2, -2, -2] },
    { term: '영상패(嶺上牌)', desc: '깡 시 보충으로 가져오는 산 끝의 패. 4장만 있음.',
      tiles: [-2, -2, -2, -2] },
    { term: '유국(流局)', desc: '누구도 화료 못 하고 산이 다 끝남. 텐파이/노텐 사이에 점수 이동(텐파이료).', tiles: [] },
  ]},
  { title: '⭐ 자주 나오는 역 (간단 설명)', open: false, items: [
    { term: '핀후(平和)', desc: '1판. <b>멘젠 + 4셋 모두 슌즈 + 머리는 야쿠하이 아님 + 양쪽 대기로 화료</b>. "조용한 손"의 기본 역.',
      tiles: [0,1,2, -1, 9,10,11, -1, 18,19,20, -1, 22,23,24, -1, 13,13] },
    { term: '핀후 쯔모', desc: '핀후 + 멘젠 쯔모(둘 다 1판). 부수는 <b>20부 고정</b>으로 점수 단순.',
      tiles: [0,1,2, -1, 9,10,11, -1, 18,19,20, -1, 22,23,24, -1, 13,13] },
    { term: '핀후 론', desc: '핀후 + 론. 부수는 <b>30부 고정</b>으로 계산.',
      tiles: [0,1,2, -1, 9,10,11, -1, 18,19,20, -1, 22,23,24, -1, 13,13] },
    { term: '탕야오(断幺九)', desc: '1판. 1·9·자패 없는 모든 손 (2~8 수패만). 가장 자주 나오는 역.',
      tiles: [1,2,3, -1, 10,11,12, -1, 19,20,21, -1, 22,23,24, -1, 13,13] },
    { term: '야쿠하이(役牌)', desc: '1판. 삼원/장풍/자풍의 같은 셋. 한 손에 여러 개면 1판씩 누적. 아래는 中 코우즈.',
      tiles: [33,33,33, -1, 0,1,2, -1, 9,10,11, -1, 18,19,20, -1, 22,22] },
    { term: '이페이코(一盃口)', desc: '1판. 같은 모양 슌즈 2개 (예: 234만 + 234만). 멘젠 한정.',
      tiles: [1,2,3, -1, 1,2,3, -1, 10,11,12, -1, 19,20,21, -1, 13,13] },
    { term: '토이토이(対々和)', desc: '2판. 모든 4셋이 같은 셋(코우즈/깡).',
      tiles: [1,1,1, -1, 13,13,13, -1, 25,25,25, -1, 29,29,29, -1, 17,17] },
    { term: '치또이쯔(七対子)', desc: '2판. 7개의 짝으로 화료. 멘젠 한정, 부수 25 고정.',
      tiles: [0,0, -1, 4,4, -1, 8,8, -1, 13,13, -1, 18,18, -1, 22,22, -1, 33,33] },
    { term: '혼일색(混一色)', desc: '3판(콜 시 2판). 한 종류 수패 + 자패.',
      tiles: [0,1,2, -1, 3,4,5, -1, 6,7,8, -1, 27,27,27, -1, 33,33] },
    { term: '청일색(清一色)', desc: '6판(콜 시 5판). 한 종류 수패만 (자패 없음).',
      tiles: [0,1,2, -1, 3,4,5, -1, 6,7,8, -1, 0,1,2, -1, 4,4] },
  ]},
];

function renderGlossary() {
  const cont = document.getElementById('glossary-sections');
  if (!cont) return;
  cont.innerHTML = '';
  for (const cat of GLOSSARY_DATA) {
    const details = document.createElement('details');
    details.className = 'gl-section';
    if (cat.open) details.setAttribute('open', '');
    const summary = document.createElement('summary');
    summary.textContent = cat.title;
    details.appendChild(summary);
    const dl = document.createElement('dl');
    dl.className = 'gl-list';
    for (const it of cat.items) {
      const dt = document.createElement('dt');
      dt.textContent = it.term;
      dl.appendChild(dt);
      const dd = document.createElement('dd');
      dd.innerHTML = it.desc; // desc allows <b> markup
      if (it.tiles && it.tiles.length) {
        dd.appendChild(buildTilesRow(it.tiles));
      }
      dl.appendChild(dd);
    }
    details.appendChild(dl);
    cont.appendChild(details);
  }
}
function buildTilesRow(arr) {
  const row = document.createElement('div');
  row.className = 'gl-tiles';
  for (const t of arr) {
    if (t === -1) {
      const gap = document.createElement('span'); gap.className = 'gl-gap'; row.appendChild(gap);
    } else if (t === -2) {
      row.appendChild(tileEl(0, { small: true, back: true }));
    } else if (t === -3) {
      const el = tileEl(0, { small: true, back: true });
      el.classList.add('dimmed');
      row.appendChild(el);
    } else if (t === 'arrow') {
      const a = document.createElement('span'); a.className = 'gl-arrow'; a.textContent = '→'; row.appendChild(a);
    } else if (t === 'or') {
      const o = document.createElement('span'); o.className = 'gl-or'; o.textContent = '또는'; row.appendChild(o);
    } else if (typeof t === 'number' && t >= 0 && t <= 33) {
      row.appendChild(tileEl(t, { small: true }));
    }
  }
  return row;
}

/* =====================================================================
   역(役) 표
   ===================================================================== */
// 패 인덱스: 0-8=1m-9m, 9-17=1p-9p, 18-26=1s-9s, 27-30=동남서북, 31-33=백발중
const YAKU_DATA = {
  oneHan: [
    { name: '리치(立直)', han: 1, cond: '리치 선언 후 화료. 멘젠 한정. 1000점 봉을 강에 놓음.',
      example: [0,1,2, 9,10,11, 18,19,20, 22,22, 23,24,25] },
    { name: '일발(一発)', han: 1, cond: '리치 선언 후 한 바퀴 안에 화료. 사이에 콜이 끼면 무효.',
      example: [0,1,2, 9,10,11, 18,19,20, 22,22, 23,24,25] },
    { name: '멘젠 쯔모', han: 1, cond: '콜(펑/치/대명깡) 없이 멘젠 상태에서 쯔모로 화료.',
      example: [0,1,2, 9,10,11, 18,19,20, 22,22, 23,24,25] },
    { name: '핀후(平和)', han: 1, cond: '멘젠 + 모두 연속 셋 + 머리는 야쿠하이 아님 + 양쪽 대기로 화료.',
      example: [0,1,2, 9,10,11, 18,19,20, 22,23,24, 13,13] },
    { name: '탕야오(断幺九)', han: 1, cond: '1·9·자패가 하나도 없음. 모든 패가 2~8 (中張패).',
      example: [1,2,3, 10,11,12, 19,20,21, 22,23,24, 13,13] },
    { name: '이페이코(一盃口)', han: 1, cond: '같은 모양의 연속 셋이 2조. 멘젠 한정.',
      example: [1,2,3, 1,2,3, 10,11,12, 19,20,21, 13,13] },
    { name: '야쿠하이(役牌)', han: 1, cond: '삼원패(白·發·中) / 장풍 / 자풍의 같은 셋. 각 1판씩 누적.',
      example: [33,33,33, 0,1,2, 9,10,11, 18,19,20, 22,22] },
    { name: '챤타', han: '2/1', cond: '모든 셋과 머리에 1·9·자패가 포함. 멘젠 2판, 콜시 1판.',
      example: [0,1,2, 17,17,17, 26,26,26, 27,27,27, 31,31] },
    { name: '해저로월(海底)', han: 1, cond: '왈(山) 마지막 패로 쯔모 화료.',
      example: [0,1,2, 9,10,11, 18,19,20, 22,22, 23,24,25] },
    { name: '하저로어(河底)', han: 1, cond: '마지막 강 패로 론 화료.',
      example: [0,1,2, 9,10,11, 18,19,20, 22,22, 23,24,25] },
    { name: '영상개화(嶺上)', han: 1, cond: '깡 직후 영상패로 쯔모 화료.',
      example: [0,1,2, 9,10,11, 18,19,20, 22,22, 23,24,25] },
    { name: '창깡(搶槓)', han: 1, cond: '상대가 가깡할 때 그 패로 론.',
      example: [0,1,2, 9,10,11, 18,19,20, 22,22, 23,24,25] },
  ],
  twoHan: [
    { name: '더블 리치', han: 2, cond: '첫 한 바퀴 안에 리치 선언(콜이 없는 상태). 멘젠 한정.',
      example: [0,1,2, 9,10,11, 18,19,20, 22,22, 23,24,25] },
    { name: '치또이쯔(七対子)', han: 2, cond: '7개의 짝으로 화료. 멘젠 한정, 부수 25 고정.',
      example: [0,0, 4,4, 8,8, 13,13, 18,18, 22,22, 33,33] },
    { name: '산색동순(三色同順)', han: '2/1', cond: '같은 숫자의 연속 셋이 만·통·삭에 각 1개. 멘젠 2판, 콜시 1판.',
      example: [1,2,3, 10,11,12, 19,20,21, 4,5,6, 28,28] },
    { name: '산색동각(三色同刻)', han: 2, cond: '같은 숫자의 같은 셋이 만·통·삭에 각 1개.',
      example: [1,1,1, 10,10,10, 19,19,19, 4,5,6, 28,28] },
    { name: '일기통관(一気通貫)', han: '2/1', cond: '한 종류로 1-2-3 + 4-5-6 + 7-8-9. 멘젠 2판, 콜시 1판.',
      example: [0,1,2, 3,4,5, 6,7,8, 22,23,24, 13,13] },
    { name: '토이토이(対々和)', han: 2, cond: '모든 셋이 같은 셋(코우즈 또는 깡).',
      example: [1,1,1, 13,13,13, 25,25,25, 29,29,29, 17,17] },
    { name: '산암각(三暗刻)', han: 2, cond: '안코(콜 없이 만든 같은 셋) 3개.',
      example: [1,1,1, 13,13,13, 25,25,25, 0,1,2, 17,17] },
    { name: '삼깡자(三槓子)', han: 2, cond: '깡 3개 (안깡·명깡 무관).',
      example: [1,1,1, 13,13,13, 25,25,25, 0,1,2, 17,17] },
    { name: '소삼원(小三元)', han: 2, cond: '삼원패 중 2개는 같은 셋 + 1개는 머리. 야쿠하이 2판 더해 실질 4판.',
      example: [31,31,31, 32,32,32, 33,33, 1,2,3, 10,11,12] },
    { name: '혼노두(混老頭)', han: 2, cond: '모든 패가 1·9·자패만 (中張패 없음).',
      example: [0,0,0, 8,8,8, 17,17,17, 28,28,28, 31,31] },
  ],
  threeHan: [
    { name: '혼일색(混一色)', han: '3/2', cond: '한 종류 수패 + 자패만. 멘젠 3판, 콜시 2판.',
      example: [0,1,2, 3,4,5, 6,7,8, 27,27,27, 33,33] },
    { name: '준챤타(純全帯公九)', han: '3/2', cond: '챤타에서 자패 빼고 1·9 + 연속 셋만. 멘젠 3판, 콜시 2판.',
      example: [0,1,2, 6,7,8, 9,10,11, 17,17,17, 26,26] },
    { name: '료페이코(二盃口)', han: 3, cond: '같은 모양 연속 셋이 두 그룹. 멘젠 한정.',
      example: [1,2,3, 1,2,3, 14,15,16, 14,15,16, 22,22] },
  ],
  sixHan: [
    { name: '청일색(清一色)', han: '6/5', cond: '한 종류 수패만 (자패 없음). 멘젠 6판, 콜시 5판.',
      example: [0,1,2, 3,4,5, 6,7,8, 0,1,2, 4,4] },
  ],
  yakuman: [
    { name: '국사무쌍(国士無双)', han: '역만', cond: '1·9·자패 13종 모두 + 그 중 한 패 더. 멘젠 한정.',
      example: [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33, 0] },
    { name: '사암각(四暗刻)', han: '역만', cond: '안코 4개. 멘젠 한정.',
      example: [1,1,1, 13,13,13, 25,25,25, 29,29,29, 4,4] },
    { name: '대삼원(大三元)', han: '역만', cond: '백·발·중 모두 같은 셋.',
      example: [31,31,31, 32,32,32, 33,33,33, 0,1,2, 17,17] },
    { name: '자일색(字一色)', han: '역만', cond: '모든 패가 자패.',
      example: [27,27,27, 28,28,28, 29,29,29, 30,30,30, 33,33] },
    { name: '녹일색(緑一色)', han: '역만', cond: '발 + 2·3·4·6·8삭만 (모두 녹색).',
      example: [19,20,21, 23,23,23, 25,25,25, 32,32,32, 21,21] },
    { name: '청노두(清老頭)', han: '역만', cond: '모든 패가 1·9 수패만.',
      example: [0,0,0, 8,8,8, 9,9,9, 17,17,17, 18,18] },
    { name: '소사희(小四喜)', han: '역만', cond: '4풍패 중 3개는 같은 셋 + 1개는 머리.',
      example: [27,27,27, 28,28,28, 29,29,29, 30,30, 1,2,3] },
    { name: '대사희(大四喜)', han: '역만 더블', cond: '4풍패 모두 같은 셋.',
      example: [27,27,27, 28,28,28, 29,29,29, 30,30,30, 0,0] },
    { name: '구련보등(九蓮宝燈)', han: '역만', cond: '한 종류로 1112345678999 + 한 패 더. 멘젠 한정.',
      example: [0,0,0, 1,2,3, 4,5,6, 7, 8,8,8, 4] },
    { name: '사깡자(四槓子)', han: '역만', cond: '깡 4개.',
      example: [1,1,1, 13,13,13, 25,25,25, 29,29,29, 4,4] },
    { name: '천화(天和)', han: '역만', cond: '친의 배패 직후 화료 (콜 전).',
      example: [0,1,2, 9,10,11, 18,19,20, 22,22, 23,24,25] },
    { name: '지화(地和)', han: '역만', cond: '자식의 첫 차례 쯔모로 화료 (콜 없는 상태).',
      example: [0,1,2, 9,10,11, 18,19,20, 22,22, 23,24,25] },
  ],
  local: [
    { id: 'inho', name: '인호(人和)', han: '만관~역만', cond: '자식이 첫 차례 전 다른 사람의 패로 론. 그룹별 점수 다름.',
      example: [0,1,2, 9,10,11, 18,19,20, 22,22, 23,24,25] },
    { id: 'sanrenko', name: '산렌코우(三連刻)', han: 2, cond: '같은 종류 수패의 연속된 같은 셋 3개 (예: 2-3-4통 코우즈).',
      example: [1,1,1, 2,2,2, 3,3,3, 22,23,24, 28,28] },
    { id: 'daisharin', name: '대차륜(大車輪)', han: '역만', cond: '핀즈만 2-2-3-3-4-4-5-5-6-6-7-7-8-8 (멘젠 한정).',
      example: [10,10, 11,11, 12,12, 13,13, 14,14, 15,15, 16,16] },
    { id: 'surenko', name: '사렌코우(四連刻)', han: '역만', cond: '같은 종류 수패의 연속된 같은 셋 4개.',
      example: [1,1,1, 2,2,2, 3,3,3, 4,4,4, 8,8] },
    { id: 'daichisei', name: '대칠성(大七星)', han: '역만 더블', cond: '치또이쯔 + 모두 자패.',
      example: [27,27, 28,28, 29,29, 30,30, 31,31, 32,32, 33,33] },
    { id: 'paaren', name: '팔련보등(八連宝燈)', han: '역만', cond: '구련보등이지만 9패 대기로 화료.',
      example: [0,0,0, 1,2,3, 4,5,6, 7, 8,8,8, 8] },
    { id: 'sansyoku_doko_jun', name: '대삼원 + 자일색', han: '역만 더블', cond: '대삼원과 자일색을 동시에 만족 (이중 역만).',
      example: [31,31,31, 32,32,32, 33,33,33, 27,27,27, 28,28] },
    { id: 'shousuushii_jun', name: '소사희 + 자일색', han: '역만 더블', cond: '소사희와 자일색을 동시에 만족.',
      example: [27,27,27, 28,28,28, 29,29,29, 31,31,31, 30,30] },
  ],
};

let localYakuState = {};
let customYakuList = [];
try { localYakuState = JSON.parse(localStorage.getItem('localYaku') || '{}'); } catch(e) { localYakuState = {}; }
try { customYakuList = JSON.parse(localStorage.getItem('customYaku') || '[]'); } catch(e) { customYakuList = []; }
function saveLocalYakuState() {
  try { localStorage.setItem('localYaku', JSON.stringify(localYakuState)); } catch(e) {}
}
function saveCustomYaku() {
  try { localStorage.setItem('customYaku', JSON.stringify(customYakuList)); } catch(e) {}
}
function escapeHTML(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

function startYakuScreen() {
  document.getElementById('title').style.display = 'none';
  document.getElementById('yaku-screen').classList.add('active');
  renderYakuTable();
}
function exitYakuScreen() {
  document.getElementById('yaku-screen').classList.remove('active');
  document.getElementById('title').style.display = 'flex';
}
function renderYakuTable() {
  const cont = document.getElementById('yaku-content');
  cont.innerHTML = '';
  const groups = [
    { title: '1판 역',         data: YAKU_DATA.oneHan,   cls: 'one' },
    { title: '2판 역',         data: YAKU_DATA.twoHan,   cls: 'two' },
    { title: '3판 역',         data: YAKU_DATA.threeHan, cls: 'three' },
    { title: '6판 역',         data: YAKU_DATA.sixHan,   cls: 'six' },
    { title: '역만 (13판)',     data: YAKU_DATA.yakuman,  cls: 'yakuman' },
  ];
  const fmtHan = h => (typeof h === 'string') ? h : (h + '판');
  function tilesHTML(arr) {
    if (!arr || !arr.length) return '';
    let s = '<div class="yk-example">';
    for (const t of arr) {
      const el = tileEl(t, { small: true });
      el.classList.add('mini');
      s += el.outerHTML;
    }
    s += '</div>';
    return s;
  }
  for (const g of groups) {
    const div = document.createElement('div');
    div.className = 'yaku-group';
    let html = `<h3 class="yg-h ${g.cls}">${g.title}</h3>`;
    for (const y of g.data) {
      html += `<div class="yaku-row">
        <div class="yk-head">
          <span class="yk-name">${y.name}</span>
          <span class="yk-han">${fmtHan(y.han)}</span>
        </div>
        <div class="yk-cond">${y.cond}</div>
        ${tilesHTML(y.example)}
      </div>`;
    }
    div.innerHTML = html;
    cont.appendChild(div);
  }
  // 로컬 역 + 커스텀 역
  const ld = document.createElement('div');
  ld.className = 'yaku-group local';
  let lh = `<h3 class="yg-h local">로컬 역 (지역별 변종)</h3>
    <p class="local-intro">그룹/지역마다 적용 여부가 다른 비표준 역. 토글로 ON/OFF 가능.<br>
    <small>※ 현재 게임 점수 계산은 표준 일본 룰만 적용. 토글 상태는 저장되어 향후 게임에 반영될 예정입니다.</small></p>`;
  for (const y of YAKU_DATA.local) {
    const on = localYakuState[y.id] === true;
    lh += `<div class="yaku-row local">
      <div class="yk-head">
        <label class="yk-toggle"><input type="checkbox" data-yaku-id="${y.id}" ${on ? 'checked' : ''}><span class="yk-slider"></span></label>
        <span class="yk-name">${y.name}</span>
        <span class="yk-han">${fmtHan(y.han)}</span>
      </div>
      <div class="yk-cond">${y.cond}</div>
      ${tilesHTML(y.example)}
    </div>`;
  }
  // 사용자 정의 역
  if (customYakuList.length > 0) {
    lh += `<h4 class="yg-subh">내가 만든 역</h4>`;
    for (const y of customYakuList) {
      const on = localYakuState[y.id] === true;
      lh += `<div class="yaku-row local custom">
        <div class="yk-head">
          <label class="yk-toggle"><input type="checkbox" data-yaku-id="${y.id}" ${on ? 'checked' : ''}><span class="yk-slider"></span></label>
          <span class="yk-name">${escapeHTML(y.name)} <small class="custom-tag">커스텀</small></span>
          <span class="yk-han">${fmtHan(y.han)}</span>
          <button class="yk-delete" data-cy-id="${y.id}" title="삭제">×</button>
        </div>
        <div class="yk-cond">${escapeHTML(y.cond)}</div>
        ${tilesHTML(y.example)}
      </div>`;
    }
  }
  // 추가 폼
  lh += `<div class="custom-yaku-form">
    <h4>+ 나만의 로컬역 추가</h4>
    <div class="cyf-row">
      <label>이름</label>
      <input type="text" id="cy-name" maxlength="30" placeholder="예: 통일대만관">
    </div>
    <div class="cyf-row">
      <label>판수</label>
      <select id="cy-han">
        <option value="1">1판</option>
        <option value="2" selected>2판</option>
        <option value="3">3판</option>
        <option value="6">6판</option>
        <option value="만관">만관</option>
        <option value="하네만">하네만</option>
        <option value="배만">배만</option>
        <option value="역만">역만</option>
        <option value="역만 더블">역만 더블</option>
      </select>
    </div>
    <div class="cyf-row">
      <label>조건</label>
      <textarea id="cy-cond" maxlength="200" placeholder="이 역의 조건을 설명해주세요"></textarea>
    </div>
    <div class="cyf-row tiles-row">
      <div class="cy-header">
        <span class="cy-counter">예시 패 (선택) — <b id="cy-count">0</b> / 14</span>
        <button type="button" class="cy-clear-btn" id="cy-clear">전체 삭제</button>
      </div>
      <div class="cy-selected" id="cy-selected"></div>
      <div class="cy-palette" id="cy-palette"></div>
    </div>
    <button class="btn small" id="cy-add">추가</button>
  </div>`;
  ld.innerHTML = lh;
  cont.appendChild(ld);
  // 이벤트 바인딩
  document.querySelectorAll('.yk-toggle input').forEach(inp => {
    inp.onchange = () => { localYakuState[inp.dataset.yakuId] = inp.checked; saveLocalYakuState(); };
  });
  document.querySelectorAll('.yk-delete').forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.cyId;
      const yaku = customYakuList.find(y => y.id === id);
      const name = yaku ? yaku.name : '이 역';
      showConfirmDialog(
        '커스텀 역 삭제',
        `"${name}"을(를) 삭제할까요? 되돌릴 수 없습니다.`,
        () => {
          customYakuList = customYakuList.filter(y => y.id !== id);
          delete localYakuState[id];
          saveCustomYaku(); saveLocalYakuState();
          renderYakuTable();
        }
      );
    };
  });
  const addBtn = document.getElementById('cy-add');
  if (addBtn) addBtn.onclick = addCustomYaku;
  // 패 팔레트 + 선택 패 초기화
  renderCyPalette();
  renderCySelected();
  const clearBtn = document.getElementById('cy-clear');
  if (clearBtn) clearBtn.onclick = () => { currentCustomTiles = []; renderCySelected(); };
}
let currentCustomTiles = [];
function renderCyPalette() {
  const palette = document.getElementById('cy-palette');
  if (!palette) return;
  palette.innerHTML = '';
  // 4 그룹: 만/통/삭/자
  const groups = [
    { range: [0, 9] },    // 1m~9m
    { range: [9, 18] },   // 1p~9p
    { range: [18, 27] },  // 1s~9s
    { range: [27, 34] },  // 동남서북백발중
  ];
  for (const g of groups) {
    const grp = document.createElement('div');
    grp.className = 'cy-pal-group';
    for (let i = g.range[0]; i < g.range[1]; i++) {
      const el = tileEl(i, { small: true });
      el.classList.add('cy-pal-tile');
      el.dataset.tileIdx = i;
      el.onclick = () => {
        if (currentCustomTiles.length >= 14) {
          alert('최대 14장까지 선택 가능합니다');
          return;
        }
        // 4장 제한 검사
        const cnt = currentCustomTiles.filter(t => t === i).length;
        if (cnt >= 4) {
          alert('같은 패는 최대 4장까지');
          return;
        }
        currentCustomTiles.push(i);
        currentCustomTiles.sort((a, b) => a - b);
        renderCySelected();
      };
      grp.appendChild(el);
    }
    palette.appendChild(grp);
  }
}
function renderCySelected() {
  const sel = document.getElementById('cy-selected');
  const cntEl = document.getElementById('cy-count');
  if (!sel) return;
  if (cntEl) cntEl.textContent = currentCustomTiles.length;
  if (currentCustomTiles.length === 0) {
    sel.innerHTML = '<span class="cy-empty">아래 팔레트에서 패를 클릭하면 추가됩니다</span>';
    return;
  }
  sel.innerHTML = '';
  currentCustomTiles.forEach((t, idx) => {
    const el = tileEl(t, { small: true });
    el.classList.add('cy-sel-tile');
    el.onclick = () => {
      currentCustomTiles.splice(idx, 1);
      renderCySelected();
    };
    sel.appendChild(el);
  });
}
function addCustomYaku() {
  const nameEl = document.getElementById('cy-name');
  const hanEl  = document.getElementById('cy-han');
  const condEl = document.getElementById('cy-cond');
  const name = nameEl.value.trim();
  const condText = condEl.value.trim();
  if (!name) { alert('이름을 입력해주세요'); nameEl.focus(); return; }
  if (!condText) { alert('조건을 입력해주세요'); condEl.focus(); return; }
  const hanRaw = hanEl.value;
  const han = isNaN(parseInt(hanRaw)) ? hanRaw : parseInt(hanRaw);
  const id = 'custom_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
  const example = currentCustomTiles.length > 0 ? currentCustomTiles.slice().sort((a, b) => a - b) : null;
  customYakuList.push({ id, name, han, cond: condText, example, custom: true });
  localYakuState[id] = true;
  saveCustomYaku(); saveLocalYakuState();
  currentCustomTiles = []; // 초기화
  renderYakuTable();
}
document.getElementById('yakuBtn').onclick = startYakuScreen;
document.getElementById('yaku-back').onclick = exitYakuScreen;

/* =====================================================================
   룰 옵션 (toggleable rule variants)
   ===================================================================== */
const RULES_DEFAULT = {
  kuitan: true,       // 콜한 탕야오 1판 인정 (현대 표준 ON)
  akadora: true,      // 빨간 5 (적도라) 인정 (현대 표준 ON)
  uradora: true,      // 우라도라 (현대 표준 ON)
  doubleReach: true,  // 더블 리치 인정 (현대 표준 ON)
  pao: false,         // 책임 지불(파오) — 표시만
  kuikae: false,      // 쿠이카에 금지 — 표시만
  yonpaiKantsu: true, // 사강 유국 — 표시만
  ryuuiisouHatsu: false, // 녹일색 발 필수 — 표시만
};
let RULES = { ...RULES_DEFAULT };
try { RULES = { ...RULES_DEFAULT, ...JSON.parse(localStorage.getItem('rules') || '{}') }; } catch(e) {}
function saveRules() { try { localStorage.setItem('rules', JSON.stringify(RULES)); } catch(e) {} }

const RULE_OPTIONS = [
  { id: 'kuitan', name: '쿠이탕(食い断)', subtitle: '콜한 탕야오 1판 인정',
    desc: '콜(펑/치)을 한 상태에서도 탕야오를 1판으로 인정할지 결정. <b>ON</b>이 현대 일본 리치 마작의 표준(작혼·텐호 등). <b>OFF</b>면 멘젠 탕야오만 인정 — 정통 룰.',
    applied: true, standardOn: true },
  { id: 'akadora', name: '아카도라(빨간 5)', subtitle: '5만·5통·5삭 1장씩 빨간 색',
    desc: '만·통·삭의 5에 빨간 색 1장씩 섞임. 손에 1장당 +1판. <b>ON</b>이 작혼·텐호 표준. <b>OFF</b>면 일반 5만 있음 — 대회 룰에서는 종종 OFF.',
    applied: true, standardOn: true },
  { id: 'uradora', name: '우라도라(裏ドラ)', subtitle: '리치 시 추가 도라',
    desc: '리치한 사람만 인정되는 추가 도라. 도라 표시패 아래쪽 패. <b>ON</b>이 표준. <b>OFF</b>면 우라도라 없음 — 정통 룰.',
    applied: true, standardOn: true },
  { id: 'doubleReach', name: '더블 리치', subtitle: '첫 한 바퀴 안 리치 시 2판',
    desc: '첫 한 바퀴 안(콜이 없는 상태)에 리치 선언 시 2판. <b>ON</b>이 표준. <b>OFF</b>면 일반 리치 1판.',
    applied: true, standardOn: true },
  { id: 'pao', name: '책임 지불(파오·包)', subtitle: '야쿠만 도와준 사람 책임',
    desc: '대삼원·대사희 등 야쿠만의 결정타가 된 패(예: 마지막 백·발·중 셋째)를 버린 사람이 점수 전액을 책임지는 룰. <b>ON</b>이 정통 룰. ⚠ 현재 게임에는 미적용.',
    applied: false, standardOn: true },
  { id: 'kuikae', name: '쿠이카에 금지(食い替え)', subtitle: '콜 후 같은 패 버리기 금지',
    desc: '펑/치한 직후 그 콜과 관련된 같은/연속 패를 버리는 행위 금지. 예: 234통 치하고 같은 2통 또는 5통 버리기. <b>ON</b>이면 금지. ⚠ 현재 게임에는 미적용.',
    applied: false, standardOn: false },
  { id: 'yonpaiKantsu', name: '사강 유국(四開槓)', subtitle: '4명이 깡 4개 시 유국',
    desc: '한 사람이 깡 4개를 모으면 사깡자(역만), 그러나 <b>두 명 이상</b>이 깡을 만들어 합 4개가 되면 유국. <b>ON</b>이 표준. ⚠ 현재 게임에는 미적용.',
    applied: false, standardOn: true },
  { id: 'ryuuiisouHatsu', name: '녹일색 발 필수', subtitle: '녹일색에 發 코우즈 필수 여부',
    desc: '녹일색(역만) 성립에 발(發) 코우즈가 반드시 필요한지 여부. <b>OFF</b>가 일반(2·3·4·6·8삭만으로도 OK). <b>ON</b>이면 발 코우즈 없으면 불성립 — 일부 정통 룰. ⚠ 현재 게임에는 미적용.',
    applied: false, standardOn: false },
];

function startRulesScreen() {
  document.getElementById('title').style.display = 'none';
  document.getElementById('rules-screen').classList.add('active');
  renderRulebook();
  renderRules();
}
function exitRulesScreen() {
  document.getElementById('rules-screen').classList.remove('active');
  document.getElementById('title').style.display = 'flex';
}

/* ---- 룰북: 마작 기본 룰 (그림패 포함) ---- */
const RULEBOOK_DATA = [
  { title: '🎲 게임 개요', open: true, sections: [
    { heading: '동풍전이란?', tiles: null,
      text: '4명이 동 1국부터 동 4국까지 총 <b>4국</b>을 진행. 시작 점수는 모두 <b>25,000점</b>. 마지막에 점수가 가장 많은 사람이 1위. 이 게임은 동풍전입니다.' },
    { heading: '친(親)·자(子)', tiles: [27],
      text: '<b>동(東) 자리</b>의 사람이 친(딜러). 점수가 자의 <b>1.5배</b>. 친이 화료하면 친 유지(연장), 그 외엔 다음 사람이 친.' },
    { heading: '장풍·자풍', tiles: [27, 28, 29, 30],
      text: '<b>장풍</b> = 현재 라운드의 풍 (동풍전이면 항상 동). <b>자풍</b> = 자기 자리의 풍 (매 국마다 동→남→서→북 순으로 바뀜). 장풍·자풍과 같은 풍패 셋은 야쿠하이 1판.' },
    { heading: '한 손의 패 구성', tiles: [0,1,2, -1, 9,10,11, -1, 18,19,20, -1, 22,23,24, -1, 13,13],
      text: '평소 손에는 <b>13장</b>. 차례에 1장 가져와 14장이 되면 화료 가능 여부 확인 후 1장 버림. 4셋 + 1머리 = 14장이 기본 화료 형태.' },
  ]},
  { title: '📋 한 차례의 흐름', open: false, sections: [
    { heading: '쯔모와 타패', tiles: [-2],
      text: '자기 차례에 산(山)에서 패 1장을 가져옴(<b>쯔모</b>). 화료 가능하면 쯔모 화료 선언, 아니면 패 1장을 골라 버림(<b>타패</b>). 다음 사람 차례로 넘어감.' },
    { heading: '콜 끼어들기', tiles: null,
      text: '누가 패를 버릴 때마다 다른 사람들이 펑/치/깡/론으로 끼어들 기회가 있음. 콜이 들어오면 그쪽이 우선(론 > 깡/펑 > 치 > 일반 쯔모).' },
    { heading: '초기 배패', tiles: null,
      text: '게임 시작 시 친은 <b>14장</b>, 자는 <b>13장</b>으로 받음. 친은 첫 차례에 패 1장을 버려 게임이 시작됨.' },
  ]},
  { title: '🎯 화료 (이기는 방법)', open: false, sections: [
    { heading: '일반 화료 형태', tiles: [0,1,2, -1, 9,10,11, -1, 18,19,20, -1, 22,23,24, -1, 13,13],
      text: '<b>4셋 + 1머리 = 14장</b>. 셋은 슌쯔(같은 종류 연속 3장) 또는 커쯔(같은 패 3장). 머리는 같은 패 2장.' },
    { heading: '치또이쯔 (7쌍)', tiles: [0,0, -1, 4,4, -1, 8,8, -1, 13,13, -1, 18,18, -1, 22,22, -1, 33,33],
      text: '같은 패 2장씩 <b>7쌍</b>으로 화료. 멘젠 한정, 부수 25 고정.' },
    { heading: '국사무쌍 (13요구 + 1)', tiles: [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33, 0],
      text: '1·9 수패 + 모든 자패 13종을 다 모으고 그 중 한 패가 짝이 됨. 멘젠 한정 역만.' },
    { heading: '쯔모와 론', tiles: null,
      text: '<b>쯔모</b>: 자기가 가져온 패로 화료. 다른 3명에게서 점수 받음. <b>론</b>: 다른 사람이 방금 버린 패로 화료. 그 사람만 점수 지불.' },
    { heading: '1판 시바리 (강제 룰)', tiles: null,
      text: '화료 시 <b>1판 이상의 역</b>이 반드시 있어야 함. 도라만 있고 역이 없으면 화료 불가. (룰 자체로 변경 불가)' },
    { heading: '후리텐', tiles: null,
      text: '자기가 이미 버린 적 있는 패와 같은 화료패가 있으면 <b>론 불가</b> (쯔모로만 화료). 리치 후 후리텐 시 그 국 끝까지 영구 론 불가.' },
  ]},
  { title: '📞 콜 (펑·치·깡)', open: false, sections: [
    { heading: '펑(퐁)', tiles: [11, 11, 11],
      text: '같은 패 2장이 있는 상태에서 누군가 같은 패를 버리면 가져와 같은 셋 완성. <b>모든 방향</b>(누구든) 대상.' },
    { heading: '치', tiles: [10, 11, 12],
      text: '연속 2장이 있는 상태에서 <b>왼쪽 옆 사람만</b> 버린 패로 슌쯔 완성 가능.' },
    { heading: '깡', tiles: [4, 4, 4, 4],
      text: '같은 패 4장. <b>안깡</b>(자기 손에서, 멘젠 유지), <b>명깡/대명깡</b>(상대 패로), <b>가깡</b>(이미 펑한 셋에 4장째 추가).' },
    { heading: '깡 후 효과', tiles: null,
      text: '깡 선언 시 영상패에서 1장 가져오고, <b>깡도라</b>(추가 도라 표시패)가 1장 더 열림. 영상패로 쯔모하면 영상개화 1판.' },
    { heading: '콜의 영향', tiles: null,
      text: '콜하면 <b>멘젠 깨짐</b>. 멘젠 한정 역(핀후, 이페이코, 치또이쯔, 멘젠 쯔모, 리치 등) 불가. 단, 안깡은 콜로 치지 않음.' },
  ]},
  { title: '🚩 리치', open: false, sections: [
    { heading: '리치 선언 조건', tiles: null,
      text: '<b>멘젠 텐파이</b>(콜 없는 상태에서 화료 1장 부족) + 점수 1000점 이상 + 산에 4장 이상 남음. 1000점 봉을 강에 옆으로 내려놓음.' },
    { heading: '리치 효과', tiles: null,
      text: '화료 시 <b>+1판</b>. 우라도라 인정. 일발 가능. 단, 그 후 손패 변경 불가 — 쯔모한 패는 바로 버려야 함 (그 쯔모로 화료 또는 안깡 가능 시 예외).' },
    { heading: '일발', tiles: null,
      text: '리치 선언 후 다음 한 바퀴 안에 화료 시 <b>+1판</b>. 사이에 콜이 끼면 무효.' },
    { heading: '리치 후 후리텐', tiles: null,
      text: '리치한 후 자기 화료패와 같은 패를 흘려보내면 <b>그 국 끝까지 론 불가</b>. 쯔모로만 화료 가능.' },
  ]},
  { title: '💯 점수 계산', open: false, sections: [
    { heading: '판수와 부수', tiles: null,
      text: '<b>판(翻)</b>은 역의 점수 단위 (1~13). <b>부(符)</b>는 손 모양의 세부 단위 (20~110). 기본점수 = 부수 × 2^(판수+2).' },
    { heading: '점수 한도', tiles: null,
      text: '5판 이상은 <b>만관</b>(자 8000·친 12000). 6~7판 <b>하네만</b>(자 12000·친 18000), 8~10판 <b>배만</b>(자 16000·친 24000), 11~12판 <b>삼배만</b>, 13판+ 또는 야쿠만 역은 <b>역만</b>(자 32000·친 48000).' },
    { heading: '쯔모 vs 론 정산', tiles: null,
      text: '<b>론</b>: 패 버린 한 사람이 전액 지불. <b>쯔모</b>: 다른 3명이 분담 (친 화료 시 자 3명 각각, 자 화료 시 친+다른 자 2명, 친은 더 많이 냄).' },
    { heading: '본장 (本場)', tiles: null,
      text: '친 연장 또는 유국 시 본장 +1 누적. 1본장당 화료 점수 +300 (쯔모면 한 명당 +100).' },
    { heading: '공탁 (供託)', tiles: null,
      text: '리치 시 낸 1000점 봉이 쌓인 점수. <b>다음 화료자</b>가 가져감. 유국 시 다음 국으로 이월.' },
  ]},
  { title: '🔄 친·국·유국', open: false, sections: [
    { heading: '친 연장(렌챤)', tiles: null,
      text: '<b>친이 화료</b>하면 친 유지, 본장 +1. 친이 텐파이로 유국 시에도 친 유지.' },
    { heading: '친 교체', tiles: null,
      text: '친이 <b>노텐으로 유국</b> 또는 <b>자에게 화료당함</b>: 다음 사람으로 친 이동.' },
    { heading: '유국 정산', tiles: null,
      text: '산이 다 끝났는데 누구도 화료 못 하면 유국. 텐파이/노텐 사이 총 <b>3000점</b> 이동: 텐파이 1명이면 3000 받음, 2명이면 1500씩, 3명이면 1000씩.' },
  ]},
  { title: '🎁 도라', open: false, sections: [
    { heading: '도라 표시패', tiles: [0, 'arrow', 1],
      text: '게임 시작 시 산 끝에 1장 보임. <b>그 다음 패</b>가 실제 도라. 예: 표시패가 1만이면 2만이 도라.' },
    { heading: '도라 순환', tiles: null,
      text: '수패는 9 다음 1로 순환. 풍패는 동→남→서→북→동. 삼원패는 백→발→중→백. 손에 도라 1장당 +1판 (역은 아니므로 다른 역 필요).' },
    { heading: '깡도라', tiles: [4, 'arrow', 5],
      text: '깡 선언 시 추가 도라 표시패 1장 열림. 안깡은 즉시, 명깡/가깡은 화료 시점에 열림 (룰에 따라 다름).' },
    { heading: '우라도라', tiles: [-2, 'arrow', 1],
      text: '리치한 사람만 화료 시 인정. 도라 표시패 <b>아래쪽 패</b>가 우라 표시패. 그 다음 패가 우라 도라.' },
  ]},
];

function renderRulebook() {
  const cont = document.getElementById('rulebook-basic');
  if (!cont) return;
  cont.innerHTML = '';
  for (const cat of RULEBOOK_DATA) {
    const details = document.createElement('details');
    details.className = 'gl-section';
    if (cat.open) details.setAttribute('open', '');
    const summary = document.createElement('summary');
    summary.textContent = cat.title;
    details.appendChild(summary);
    const body = document.createElement('div');
    body.className = 'rb-body';
    for (const sec of cat.sections) {
      const sd = document.createElement('div');
      sd.className = 'rb-section';
      const h = document.createElement('div');
      h.className = 'rb-heading';
      h.textContent = sec.heading;
      sd.appendChild(h);
      const t = document.createElement('div');
      t.className = 'rb-text';
      t.innerHTML = sec.text;
      sd.appendChild(t);
      if (sec.tiles && sec.tiles.length) {
        sd.appendChild(buildTilesRow(sec.tiles));
      }
      body.appendChild(sd);
    }
    details.appendChild(body);
    cont.appendChild(details);
  }
}
function renderRules() {
  const list = document.getElementById('rules-list');
  list.innerHTML = '';
  for (const opt of RULE_OPTIONS) {
    const row = document.createElement('div');
    row.className = 'rule-row ' + (opt.applied ? 'standard' : 'display-only');
    const head = document.createElement('div');
    head.className = 'rule-head';
    const left = document.createElement('div');
    left.style.flex = '1';
    const name = document.createElement('div');
    name.className = 'rule-name';
    name.innerHTML = opt.name + (opt.applied ? '<span class="applied">✅ 적용</span>' : '<span class="display">⚠️ 표시용</span>');
    const sub = document.createElement('div');
    sub.className = 'rule-sub';
    sub.textContent = opt.subtitle;
    left.appendChild(name); left.appendChild(sub);
    const toggle = document.createElement('label');
    toggle.className = 'rule-toggle';
    const inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.dataset.rid = opt.id;
    inp.checked = !!RULES[opt.id];
    inp.onchange = () => { RULES[opt.id] = inp.checked; saveRules(); refreshRuleStatus(opt.id); };
    const slider = document.createElement('span');
    slider.className = 'rule-slider';
    toggle.appendChild(inp); toggle.appendChild(slider);
    head.appendChild(left); head.appendChild(toggle);
    row.appendChild(head);
    const desc = document.createElement('div');
    desc.className = 'rule-desc';
    desc.innerHTML = opt.desc;
    row.appendChild(desc);
    const status = document.createElement('div');
    status.className = 'rule-status';
    status.dataset.rid = opt.id;
    status.innerHTML = '현재: ' + (RULES[opt.id] ? '<span class="on">ON</span>' : '<span class="off">OFF</span>') +
      ' · 표준: <span class="' + (opt.standardOn ? 'on' : 'off') + '">' + (opt.standardOn ? 'ON' : 'OFF') + '</span>';
    row.appendChild(status);
    if (!opt.applied) {
      const note = document.createElement('div');
      note.className = 'rule-note';
      note.textContent = '※ 이 옵션은 학습용 안내 — 현재 게임 점수에는 영향 없음';
      row.appendChild(note);
    }
    list.appendChild(row);
  }
}
function refreshRuleStatus(id) {
  const stEl = document.querySelector('.rule-status[data-rid="' + id + '"]');
  if (!stEl) return;
  const opt = RULE_OPTIONS.find(o => o.id === id);
  stEl.innerHTML = '현재: ' + (RULES[id] ? '<span class="on">ON</span>' : '<span class="off">OFF</span>') +
    ' · 표준: <span class="' + (opt.standardOn ? 'on' : 'off') + '">' + (opt.standardOn ? 'ON' : 'OFF') + '</span>';
}
document.getElementById('rulesBtn').onclick = startRulesScreen;
document.getElementById('rules-back').onclick = exitRulesScreen;

/* ---- 게임 중 메인 메뉴로 나가기 ---- */
function exitToHome() {
  // 게임 진행 중인 타이머/대기 상태 정리
  if (game) {
    game.handOver = true;
    game.await = null;
    game.reactCtx = null;
    game.uiPhase = null;
  }
  // 결과 패널 / 액션바 / 힌트 클리어
  removeOverlay();
  const ab = document.getElementById('actionbar');
  if (ab) ab.innerHTML = '';
  const hint = document.getElementById('hint');
  if (hint) hint.innerHTML = '';
  // 강 영역 + seat 비우기 (다음 시작 시 깔끔하게)
  for (let s = 0; s < 4; s++) {
    const r = document.getElementById('river-' + s);
    if (r) r.innerHTML = '';
    const seat = document.getElementById('seat-' + s);
    if (seat) seat.innerHTML = '';
  }
  // plate 제거
  const area = document.getElementById('plate-area');
  if (area) area.innerHTML = '';
  // 중앙 정보 클리어
  const c = document.getElementById('center');
  if (c) c.innerHTML = '';
  // 홈 버튼 숨기고 메인 메뉴 표시
  document.getElementById('home-btn').style.display = 'none';
  document.getElementById('title').style.display = 'flex';
}
document.getElementById('home-btn').onclick = () => {
  showConfirmDialog(
    '대국을 종료할까요?',
    '진행 중인 점수는 저장되지 않습니다.',
    () => exitToHome()
  );
};
function showConfirmDialog(title, msg, onYes) {
  // 중복 방지
  const exist = document.querySelector('.confirm-overlay');
  if (exist && exist.parentNode) exist.parentNode.removeChild(exist);
  const ov = document.createElement('div');
  ov.className = 'confirm-overlay';
  const panel = document.createElement('div');
  panel.className = 'confirm-panel';
  const h = document.createElement('h3'); h.textContent = title;
  const p = document.createElement('p'); p.textContent = msg;
  const btns = document.createElement('div'); btns.className = 'confirm-btns';
  const no = document.createElement('button'); no.className = 'btn skip'; no.textContent = '취소';
  const yes = document.createElement('button'); yes.className = 'btn'; yes.textContent = '종료';
  no.onclick = () => { if (ov.parentNode) ov.parentNode.removeChild(ov); };
  yes.onclick = () => { if (ov.parentNode) ov.parentNode.removeChild(ov); onYes(); };
  btns.appendChild(no); btns.appendChild(yes);
  panel.appendChild(h); panel.appendChild(p); panel.appendChild(btns);
  ov.appendChild(panel);
  document.getElementById('app').appendChild(ov);
}

/* ---- 카테고리 5: 점수 계산 퀴즈 ---- */
function genScoreQ() {
  const SEAT_KR = ['동','남','서','북'];
  for (let attempt = 0; attempt < 500; attempt++) {
    const hand14 = buildWinningHand();
    const winTile = hand14[Math.floor(Math.random() * 14)];
    const isTsumo = Math.random() < 0.5;
    const isRiichi = Math.random() < 0.5;
    const isIppatsu = isRiichi && Math.random() < 0.2;
    const seatWind = 27 + Math.floor(Math.random() * 4);
    const roundWind = 27;
    const isDealer = (seatWind === 27);
    const doraInd = Math.floor(Math.random() * 34);
    const uraInd = Math.floor(Math.random() * 34);

    const ctx = {
      concealed: E.toCounts(hand14),
      melds: [], winTile, isTsumo, isRiichi,
      isDoubleRiichi: false, isIppatsu,
      seatWind, roundWind, isDealer,
      doraIndicators: [doraInd],
      uraIndicators: isRiichi ? [uraInd] : [],
      isHaitei: false, isHoutei: false, isRinshan: false,
      isChankan: false, isTenho: false, isChiho: false,
      akaCount: 0,
    };
    const r = scoreHand(ctx);
    if (!r || !r.yaku || r.han === 0) continue;
    if (r.isYakuman) continue;
    if (r.han > 6) continue; // 학습용: 1~6판

    const pay = calcPayments(r.han, r.fu, isDealer, isTsumo);
    const total = pay.total;

    // 객관식: 정답 + 인접 3개
    const series = buildScoreSeries(isDealer, isTsumo, r.fu);
    const idx = series.findIndex(s => s.total === total);
    let pick;
    if (idx < 0) {
      pick = [total, total + 1000, total - 1000, total + 2000].filter(v => v > 0);
    } else {
      const lo = Math.max(0, idx - 1 - Math.floor(Math.random() * 2));
      pick = [];
      for (let i = lo; pick.length < 4 && i < series.length; i++) pick.push(series[i].total);
      while (pick.length < 4) pick.push(pick[pick.length - 1] + 1000);
    }
    const opts = [...new Set(pick)].slice(0, 4).sort((a, b) => a - b);
    if (!opts.includes(total)) opts[Math.floor(opts.length/2)] = total;
    const options = opts.map(v => ({ label: v.toLocaleString() + '점', value: v }));

    const doraIndHTML = tileEl(doraInd, { small: true }).outerHTML;
    const uraIndHTML  = tileEl(uraInd, { small: true }).outerHTML;
    const ctxHTML = `
      <div class="ctx-line"><b>${isTsumo ? '쯔모' : '론'} 화료</b>${isRiichi ? ' · 리치 선언' : ''}${isIppatsu ? ' · 일발' : ''}</div>
      <div class="ctx-line">자풍 <b>${SEAT_KR[seatWind - 27]}</b> · 장풍 <b>동</b> ${isDealer ? '<b style="color:#ff9966">(친)</b>' : '(자식)'}</div>
      <div class="ctx-line">도라 표시: <span class="ctx-dora">${doraIndHTML}</span></div>
      ${isRiichi ? `<div class="ctx-line">뒷도라 표시: <span class="ctx-dora">${uraIndHTML}</span> <small style="color:var(--dim)">(리치 화료 시 공개)</small></div>` : ''}
    `;

    return {
      prompt: '이 화료의 점수는 얼마인가요?',
      context: ctxHTML,
      tiles: hand14,
      options,
      correctValue: total,
      explain: buildScoreExplain(r, isDealer, isTsumo, pay),
    };
  }
  return null;
}
function buildScoreSeries(isDealer, isTsumo, fu) {
  // 1~6판까지 점수 시리즈 생성
  const series = [];
  for (let han = 1; han <= 12; han++) {
    const p = calcPayments(han, fu, isDealer, isTsumo);
    series.push({ han, total: p.total });
  }
  // 중복 제거
  const seen = new Set(); const out = [];
  for (const s of series) if (!seen.has(s.total)) { seen.add(s.total); out.push(s); }
  return out.sort((a,b) => a.total - b.total);
}
function buildScoreExplain(r, isDealer, isTsumo, pay) {
  const yakuLines = r.yaku.map(y =>
    `<div style="display:flex;justify-content:space-between;padding:2px 0">
      <span>${y.name}</span><b style="color:var(--gold-soft)">${y.yakuman ? '역만' : y.han + '판'}</b>
    </div>`
  ).join('');
  const roleStr  = isDealer ? '친' : '자';
  const winStr   = isTsumo ? '쯔모' : '론';
  const baseN    = basePoints(r.han, r.fu);
  let payDetail;
  if (isDealer && isTsumo) payDetail = `각 자식이 ${pay.each.toLocaleString()}점씩 (총 ${pay.total.toLocaleString()})`;
  else if (isDealer && !isTsumo) payDetail = `버린 사람이 ${pay.total.toLocaleString()}점 단독 지불`;
  else if (!isDealer && isTsumo) payDetail = `친 ${pay.dealer.toLocaleString()}, 다른 자식 ${pay.other.toLocaleString()}씩 (총 ${pay.total.toLocaleString()})`;
  else payDetail = `버린 사람이 ${pay.total.toLocaleString()}점 단독 지불`;
  return `
    <div style="margin-bottom:6px"><b>역 분해:</b></div>
    <div style="background:rgba(0,0,0,.18);padding:6px 10px;border-radius:6px">${yakuLines}</div>
    <div style="margin-top:10px"><b>계산:</b> ${r.han}판 ${r.fu}부 (${roleStr}·${winStr})</div>
    <div style="opacity:.85;font-size:.95em;margin-top:4px">→ 기본점수 ${baseN}, ${payDetail}</div>
    <div style="margin-top:8px;font-size:1.05em;font-weight:700">총 ${pay.total.toLocaleString()}점</div>
  `;
}

// quiz switch에 'score' 케이스를 추가했음 (원본 switch에 직접 추가).
