// ===== Bundled Riichi Mahjong logic (single scope) =====
// ---- engine.js ----
// ===== Riichi Mahjong Engine =====
// Tile type index 0-33:
//  0-8  : man (萬) 1-9
//  9-17 : pin (筒) 1-9
//  18-26: sou (索) 1-9
//  27-30: winds E,S,W,N (東南西北)
//  31-33: dragons Haku,Hatsu,Chun (白發中)

const T = {
  isMan: t => t >= 0 && t <= 8,
  isPin: t => t >= 9 && t <= 17,
  isSou: t => t >= 18 && t <= 26,
  isHonor: t => t >= 27,
  isWind: t => t >= 27 && t <= 30,
  isDragon: t => t >= 31 && t <= 33,
  isTerminalNum: t => { const n = t % 9; return (t < 27) && (n === 0 || n === 8); },
  isTerminalOrHonor: t => t >= 27 || (t < 27 && (t % 9 === 0 || t % 9 === 8)),
  num: t => (t < 27 ? (t % 9) + 1 : 0),     // 1-9 for number tiles, 0 for honors
  suit: t => (t < 9 ? 0 : t < 18 ? 1 : t < 27 ? 2 : 3), // 0 man,1 pin,2 sou,3 honor
};

// counts: array length 34 with quantity of each tile type
function toCounts(tiles) {
  const c = new Array(34).fill(0);
  for (const t of tiles) c[t]++;
  return c;
}

// ---- Standard agari (4 melds + pair) decomposition ----
// Returns list of decompositions; each decomposition = {pair, melds:[{type:'run'|'set', tiles:[..],}]}
function decomposeStandard(counts) {
  const results = [];
  const c = counts.slice();
  // choose pair
  for (let p = 0; p < 34; p++) {
    if (c[p] >= 2) {
      c[p] -= 2;
      const melds = [];
      if (extractMelds(c, 0, melds)) {
        // extractMelds pushes a complete set; capture a deep copy
        results.push({ pair: p, melds: melds.map(m => ({ ...m, tiles: m.tiles.slice() })) });
      }
      c[p] += 2;
    }
  }
  return results;
}

// recursively extract 4 melds; collects exactly one valid full decomposition into `out`
function extractMelds(c, start, out) {
  let i = start;
  while (i < 34 && c[i] === 0) i++;
  if (i >= 34) return true; // no tiles left
  // try triplet
  if (c[i] >= 3) {
    c[i] -= 3;
    out.push({ type: 'set', tiles: [i, i, i] });
    if (extractMelds(c, i, out)) { c[i] += 3; return true; }
    out.pop();
    c[i] += 3;
  }
  // try run (only number tiles, not honors, and i not at 8/last of suit)
  if (i < 27 && (i % 9) <= 6 && c[i + 1] > 0 && c[i + 2] > 0) {
    c[i]--; c[i + 1]--; c[i + 2]--;
    out.push({ type: 'run', tiles: [i, i + 1, i + 2] });
    if (extractMelds(c, i, out)) { c[i]++; c[i + 1]++; c[i + 2]++; return true; }
    out.pop();
    c[i]++; c[i + 1]++; c[i + 2]++;
  }
  return false;
}

// Collect ALL standard decompositions (needed for best-score selection)
function decomposeStandardAll(counts) {
  const results = [];
  const c = counts.slice();
  for (let p = 0; p < 34; p++) {
    if (c[p] >= 2) {
      c[p] -= 2;
      collectMelds(c, 0, [], results, p);
      c[p] += 2;
    }
  }
  return results;
}
function collectMelds(c, start, cur, results, pair) {
  let i = start;
  while (i < 34 && c[i] === 0) i++;
  if (i >= 34) {
    results.push({ pair, melds: cur.map(m => ({ ...m, tiles: m.tiles.slice() })) });
    return;
  }
  if (c[i] >= 3) {
    c[i] -= 3;
    cur.push({ type: 'set', tiles: [i, i, i] });
    collectMelds(c, i, cur, results, pair);
    cur.pop();
    c[i] += 3;
  }
  if (i < 27 && (i % 9) <= 6 && c[i + 1] > 0 && c[i + 2] > 0) {
    c[i]--; c[i + 1]--; c[i + 2]--;
    cur.push({ type: 'run', tiles: [i, i + 1, i + 2] });
    collectMelds(c, i, cur, results, pair);
    cur.pop();
    c[i]++; c[i + 1]++; c[i + 2]++;
  }
}

// ---- Special hands ----
function isChiitoitsu(counts) {
  let pairs = 0;
  for (let i = 0; i < 34; i++) {
    if (counts[i] === 2) pairs++;
    else if (counts[i] !== 0) return false;
  }
  return pairs === 7;
}
function isKokushi(counts) {
  const terminals = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33];
  let pair = false, kinds = 0;
  for (let i = 0; i < 34; i++) {
    if (terminals.includes(i)) {
      if (counts[i] >= 1) kinds++;
      if (counts[i] === 2) pair = true;
      if (counts[i] > 2) return false;
    } else if (counts[i] !== 0) return false;
  }
  return kinds === 13 && pair;
}

// Is the 14-tile hand (closed counts + melds already as triplets/runs) a winning shape?
// handCounts here = concealed tiles only (including the winning tile). Called melds handled separately.
function canWin(handCounts) {
  if (isChiitoitsu(handCounts)) return true;
  if (isKokushi(handCounts)) return true;
  return decomposeStandard(handCounts).length > 0;
}

// ---- Shanten calculation (for AI & tenpai detection) ----
// concealed tile counts (sum = 13 or 10 etc. depending on calls), melds = number of completed called sets
function shantenStandard(counts, melds) {
  // melds: number of already-completed sets from calls
  let best = 8;
  const c = counts.slice();
  function rec(idx, sets, partials, pair) {
    // advance
    let i = idx;
    while (i < 34 && c[i] === 0) i++;
    if (i >= 34) {
      const totalSets = sets + melds;
      let need = 4 - totalSets;
      let blocks = partials;
      // standard shanten formula
      let sh = (4 - totalSets) * 2 - partials - (pair ? 1 : 0);
      // cap partials+sets to 4 (+pair). Adjust: can't have more blocks than needed
      let usable = Math.min(partials, 4 - totalSets);
      sh = 8 - totalSets * 2 - usable - (pair ? 1 : 0);
      if (pair && (totalSets + usable) >= 4) {
        // fine
      }
      if (sh < best) best = sh;
      return;
    }
    // option: as triplet
    if (c[i] >= 3) {
      c[i] -= 3; rec(i, sets + 1, partials, pair); c[i] += 3;
    }
    // as run
    if (i < 27 && (i % 9) <= 6 && c[i + 1] > 0 && c[i + 2] > 0) {
      c[i]--; c[i + 1]--; c[i + 2]--; rec(i, sets + 1, partials, pair); c[i]++; c[i + 1]++; c[i + 2]++;
    }
    // as pair
    if (!pair && c[i] >= 2) {
      c[i] -= 2; rec(i, sets, partials, true); c[i] += 2;
    }
    // as partial pair (toitsu used as partial when pair already taken)
    if (c[i] >= 2) {
      c[i] -= 2; rec(i, sets, partials + 1, pair); c[i] += 2;
    }
    // as partial run (ryanmen/kanchan/penchan)
    if (i < 27 && (i % 9) <= 7 && c[i + 1] > 0) {
      c[i]--; c[i + 1]--; rec(i, sets, partials + 1, pair); c[i]++; c[i + 1]++;
    }
    if (i < 27 && (i % 9) <= 6 && c[i + 2] > 0) {
      c[i]--; c[i + 2]--; rec(i, sets, partials + 1, pair); c[i]++; c[i + 2]++;
    }
    // skip this tile entirely (discard-like) -> move on by removing one
    c[i]--; rec(i, sets, partials, pair); c[i]++;
  }
  rec(0, 0, 0, false);
  return best;
}

function shantenChiitoi(counts) {
  let pairs = 0, kinds = 0;
  for (let i = 0; i < 34; i++) {
    if (counts[i] >= 2) pairs++;
    if (counts[i] >= 1) kinds++;
  }
  let sh = 6 - pairs + Math.max(0, 7 - kinds);
  return sh;
}
function shantenKokushi(counts) {
  const terminals = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33];
  let kinds = 0, hasPair = false;
  for (const t of terminals) {
    if (counts[t] >= 1) kinds++;
    if (counts[t] >= 2) hasPair = true;
  }
  return 13 - kinds - (hasPair ? 1 : 0);
}

function calcShanten(counts, calledMelds) {
  const melds = calledMelds || 0;
  let s = shantenStandard(counts, melds);
  if (melds === 0) {
    s = Math.min(s, shantenChiitoi(counts), shantenKokushi(counts));
  }
  return s;
}

// ---- scoring.js ----
// ===== Yaku detection & scoring =====

function doraFromIndicator(ind) {
  if (ind < 27) { // number
    const suitBase = Math.floor(ind / 9) * 9;
    const n = ind % 9;
    return suitBase + (n + 1) % 9;
  }
  if (ind <= 30) { // winds 27-30 cycle
    return 27 + (ind - 27 + 1) % 4;
  }
  return 31 + (ind - 31 + 1) % 3; // dragons
}

const YAKUHAI_DRAGON = [31, 32, 33];

// melds param: array of called melds {type:'pon'|'chi'|'minkan'|'ankan', tiles:[t,t,t(,t)]}
// concealed: counts of concealed tiles INCLUDING winning tile
// Returns best result {yaku:[{name,han}], han, fu, score..., isYakuman}
function scoreHand(ctx) {
  const concealed = ctx.concealed.slice();
  const calls = ctx.melds || [];
  const openCalls = calls.filter(m => m.type !== 'ankan');
  const isMenzen = openCalls.length === 0;
  ctx.isMenzen = isMenzen;

  let best = null;

  // ----- Special: Kokushi -----
  if (calls.length === 0 && isKokushi(concealed)) {
    const yaku = [];
    // 13-wait?
    const single = concealed.findIndex((v, i) => v === 2);
    const thirteenWait = (concealed[ctx.winTile] === 2); // pair is the wait -> 13 sided
    yaku.push({ name: thirteenWait ? '국사무쌍 13면대기' : '국사무쌍', han: thirteenWait ? 26 : 13, yakuman: true });
    return finalizeYakuman(ctx, yaku);
  }

  // ----- Special: Chiitoitsu -----
  if (calls.length === 0 && isChiitoitsu(concealed)) {
    const r = scoreChiitoi(ctx, concealed);
    best = pickBetter(best, r);
  }

  // ----- Standard decompositions -----
  if (canDecomposeWithCalls(concealed, calls)) {
    const decomps = decomposeStandardAll(concealed);
    for (const d of decomps) {
      const r = scoreStandard(ctx, d, calls);
      best = pickBetter(best, r);
    }
  }

  if (!best) return null;
  return best;
}

function canDecomposeWithCalls(concealed, calls) {
  return decomposeStandardAll(concealed).length > 0;
}

function pickBetter(a, b) {
  if (!a) return b;
  if (!b) return a;
  if (a.isYakuman && !b.isYakuman) return a;
  if (b.isYakuman && !a.isYakuman) return b;
  // higher han, then higher fu
  if (b.han !== a.han) return b.han > a.han ? b : a;
  return b.fu > a.fu ? b : a;
}

function countDora(allTiles, indicators, uraIndicators, ctx) {
  let dora = 0, ura = 0;
  const doraTiles = indicators.map(doraFromIndicator);
  for (const t of allTiles) for (const d of doraTiles) if (t === d) dora++;
  const uradoraAllowed = (typeof RULES === 'undefined') || RULES.uradora !== false;
  if (uradoraAllowed && (ctx.isRiichi || ctx.isDoubleRiichi)) {
    const uraTiles = (uraIndicators || []).map(doraFromIndicator);
    for (const t of allTiles) for (const u of uraTiles) if (t === u) ura++;
  }
  return { dora, ura };
}

// gather all 14 tile types (concealed + calls) as flat list
function allTilesOf(concealed, calls) {
  const list = [];
  for (let i = 0; i < 34; i++) for (let k = 0; k < concealed[i]; k++) list.push(i);
  for (const m of calls) for (const t of m.tiles) list.push(t);
  return list;
}

function scoreChiitoi(ctx, concealed) {
  const yaku = [];
  let han = 0;
  const doubleReachAllowed = (typeof RULES === 'undefined') || RULES.doubleReach !== false;
  if (ctx.isDoubleRiichi && doubleReachAllowed) { yaku.push({ name: '더블리치', han: 2 }); han += 2; }
  else if (ctx.isRiichi || ctx.isDoubleRiichi) { yaku.push({ name: '리치', han: 1 }); han += 1; }
  if (ctx.isIppatsu) { yaku.push({ name: '일발', han: 1 }); han += 1; }
  if (ctx.isTsumo && ctx.isMenzen) { yaku.push({ name: '멘젠쯔모', han: 1 }); han += 1; }
  yaku.push({ name: '치또이쯔', han: 2 }); han += 2;
  // tanyao (chiitoi경로는 항상 멘젠이라 쿠이탕 무관, 안전 가드만)
  const tiles = allTilesOf(concealed, []);
  if (tiles.every(t => !T.isTerminalOrHonor(t))) { yaku.push({ name: '탕야오', han: 1 }); han += 1; }
  // honitsu/chinitsu
  const fl = flushType(tiles);
  if (fl === 'chin') { yaku.push({ name: '청일색', han: 6 }); han += 6; }
  else if (fl === 'hon') { yaku.push({ name: '혼일색', han: 3 }); han += 3; }
  // honroutou (all terminal/honor) -> with chiitoi
  if (tiles.every(t => T.isTerminalOrHonor(t))) { yaku.push({ name: '혼노두', han: 2 }); han += 2; }
  if (ctx.isHaitei) { yaku.push({ name: '해저로월', han: 1 }); han += 1; }
  if (ctx.isHoutei) { yaku.push({ name: '하저로어', han: 1 }); han += 1; }
  if (han === 0) return null;
  const { dora, ura } = countDora(tiles, ctx.doraIndicators, ctx.uraIndicators, ctx);
  const aka = ctx.akaCount || 0;
  if (dora) yaku.push({ name: `도라 ${dora}`, han: dora });
  if (aka) yaku.push({ name: `赤도라 ${aka}`, han: aka });
  if (ura) yaku.push({ name: `우라도라 ${ura}`, han: ura });
  const totalHan = han + dora + aka + ura;
  const fu = 25;
  return finalize(ctx, yaku, totalHan, fu, false);
}

function flushType(tiles) {
  let hasHonor = false; const suits = new Set();
  for (const t of tiles) { if (T.isHonor(t)) hasHonor = true; else suits.add(T.suit(t)); }
  if (suits.size === 1 && !hasHonor) return 'chin';
  if (suits.size <= 1 && hasHonor) return 'hon';
  return null;
}

function scoreStandard(ctx, decomp, calls) {
  // Build full meld list: concealed melds from decomp + called melds
  const concealedMelds = decomp.melds.map(m => ({ ...m, open: false, called: false }));
  const callMelds = calls.map(m => {
    if (m.type === 'chi') return { type: 'run', tiles: m.tiles.slice().sort((a, b) => a - b), open: true, called: true, callKind: 'chi' };
    if (m.type === 'pon') return { type: 'set', tiles: m.tiles.slice(), open: true, called: true, callKind: 'pon' };
    if (m.type === 'minkan') return { type: 'kan', tiles: m.tiles.slice(), open: true, called: true, callKind: 'minkan' };
    if (m.type === 'ankan') return { type: 'kan', tiles: m.tiles.slice(), open: false, called: true, callKind: 'ankan' };
  });
  const allMelds = concealedMelds.concat(callMelds);
  const pair = decomp.pair;
  const isMenzen = ctx.isMenzen;

  const allTiles = allTilesOf(ctx.concealed, calls);
  const yaku = [];
  let han = 0;
  let yakuman = [];

  // ---- Yakuman checks ----
  // Suuankou (four concealed triplets)
  const concealedTriplets = concealedMelds.filter(m => m.type === 'set');
  const ankanCount = callMelds.filter(m => m.callKind === 'ankan').length;
  // concealed triplets: but if won by ron on the triplet's tile, that triplet is not concealed (minko) unless tsumo
  let concealedSetCount = concealedTriplets.length + ankanCount;
  // adjust: a concealed triplet completed by ron counts as open for suuankou
  let ronOnTriplet = false;
  if (!ctx.isTsumo) {
    for (const m of concealedTriplets) {
      if (m.tiles[0] === ctx.winTile) { ronOnTriplet = true; break; }
    }
  }
  const allSetsConcealed = (concealedTriplets.length + ankanCount === 4);
  if (allSetsConcealed && isMenzen) {
    if (!ronOnTriplet || ctx.isTsumo) {
      const tankiWait = (pair === ctx.winTile);
      yakuman.push({ name: tankiWait ? '사암각 단기' : '사암각', han: tankiWait ? 26 : 13, yakuman: true });
    }
  }
  // Daisangen
  const dragonSets = allMelds.filter(m => (m.type === 'set' || m.type === 'kan') && T.isDragon(m.tiles[0]));
  if (dragonSets.length === 3) yakuman.push({ name: '대삼원', han: 13, yakuman: true });
  // Shousuushi / Daisuushi
  const windSets = allMelds.filter(m => (m.type === 'set' || m.type === 'kan') && T.isWind(m.tiles[0]));
  if (windSets.length === 4) yakuman.push({ name: '대사희', han: 26, yakuman: true });
  else if (windSets.length === 3 && T.isWind(pair)) yakuman.push({ name: '소사희', han: 13, yakuman: true });
  // Tsuuiisou (all honors)
  if (allTiles.every(t => T.isHonor(t))) yakuman.push({ name: '자일색', han: 13, yakuman: true });
  // Chinroutou (all terminals)
  if (allTiles.every(t => T.isTerminalNum(t))) yakuman.push({ name: '청노두', han: 13, yakuman: true });
  // Ryuuiisou (all green)
  const greens = new Set([19, 20, 21, 23, 25, 32]); // 2,3,4,6,8 sou + hatsu
  if (allTiles.every(t => greens.has(t))) yakuman.push({ name: '녹일색', han: 13, yakuman: true });
  // Chuuren poutou
  if (isMenzen && isChuuren(ctx.concealed)) yakuman.push({ name: '구련보등', han: 13, yakuman: true });
  // Suukantsu
  const kanCount = allMelds.filter(m => m.type === 'kan').length;
  if (kanCount === 4) yakuman.push({ name: '사깡쯔', han: 13, yakuman: true });
  // Tenho/Chiho
  if (ctx.isTenho) yakuman.push({ name: '천화', han: 13, yakuman: true });
  if (ctx.isChiho) yakuman.push({ name: '지화', han: 13, yakuman: true });

  if (yakuman.length) {
    return finalizeYakuman(ctx, yakuman);
  }

  // ---- Regular yaku ----
  const doubleReachAllowed2 = (typeof RULES === 'undefined') || RULES.doubleReach !== false;
  if (ctx.isDoubleRiichi && doubleReachAllowed2) { yaku.push({ name: '더블리치', han: 2 }); }
  else if (ctx.isRiichi || ctx.isDoubleRiichi) { yaku.push({ name: '리치', han: 1 }); }
  if (ctx.isIppatsu) { yaku.push({ name: '일발', han: 1 }); }
  if (ctx.isTsumo && isMenzen) { yaku.push({ name: '멘젠쯔모', han: 1 }); }
  if (ctx.isHaitei) yaku.push({ name: '해저로월', han: 1 });
  if (ctx.isHoutei) yaku.push({ name: '하저로어', han: 1 });
  if (ctx.isRinshan) yaku.push({ name: '영상개화', han: 1 });
  if (ctx.isChankan) yaku.push({ name: '창깡', han: 1 });

  // Yakuhai
  for (const m of allMelds.filter(m => m.type === 'set' || m.type === 'kan')) {
    const t = m.tiles[0];
    if (T.isDragon(t)) yaku.push({ name: `역패 ${dragonName(t)}`, han: 1 });
    else if (t === ctx.roundWind) yaku.push({ name: `장풍 ${windName(t)}`, han: 1 });
    else if (t === ctx.seatWind) yaku.push({ name: `자풍 ${windName(t)}`, han: 1 });
    // double wind handled as two separate (if round==seat)
    if (t === ctx.roundWind && t === ctx.seatWind && t !== ctx.roundWind) {}
  }
  // double wind: if seat==round and triplet of that wind, both already counted above? above adds round and seat separately only if distinct names. Fix: handle explicitly.
  // (above only adds one because else-if). Re-handle:
  // remove the wind handling above and redo:

  // Tanyao (쿠이탕 OFF면 멘젠 한정)
  if (allTiles.every(t => !T.isTerminalOrHonor(t))) {
    const kuitanAllowed = (typeof RULES === 'undefined') || RULES.kuitan !== false;
    if (kuitanAllowed || isMenzen) yaku.push({ name: '탕야오', han: 1 });
  }

  // Pinfu
  const pinfuOK = checkPinfu(ctx, decomp, calls, isMenzen, pair);
  if (pinfuOK) yaku.push({ name: '핀후', han: 1 });

  // Iipeikou / Ryanpeikou (closed only)
  if (isMenzen) {
    const runs = allMelds.filter(m => m.type === 'run').map(m => m.tiles[0]);
    const counts = {};
    for (const r of runs) counts[r] = (counts[r] || 0) + 1;
    let pairsOfRuns = 0;
    for (const k in counts) pairsOfRuns += Math.floor(counts[k] / 2);
    if (pairsOfRuns >= 2) yaku.push({ name: '량페코', han: 3 });
    else if (pairsOfRuns === 1) yaku.push({ name: '이페코', han: 1 });
  }

  // Sanshoku doujun (three color straight)
  if (hasSanshoku(allMelds)) yaku.push({ name: '삼색동순', han: isMenzen ? 2 : 1 });
  // Sanshoku doukou (three color triplets)
  if (hasSanshokuDoukou(allMelds)) yaku.push({ name: '삼색동각', han: 2 });
  // Ittsu
  if (hasIttsu(allMelds)) yaku.push({ name: '일기통관', han: isMenzen ? 2 : 1 });
  // Chanta / Junchan
  const ct = chantaType(allMelds, pair);
  if (ct === 'jun') yaku.push({ name: '준찬타', han: isMenzen ? 3 : 2 });
  else if (ct === 'chan') yaku.push({ name: '찬타', han: isMenzen ? 2 : 1 });
  // Toitoi
  const setLike = allMelds.filter(m => m.type === 'set' || m.type === 'kan');
  if (setLike.length === 4) yaku.push({ name: '또이또이', han: 2 });
  // Sanankou (3 concealed triplets)
  const concealedSets = concealedTriplets.length + ankanCount - (ronOnTriplet && !ctx.isTsumo ? 1 : 0);
  if (concealedSets >= 3) yaku.push({ name: '삼암각', han: 2 });
  // Sankantsu
  if (kanCount === 3) yaku.push({ name: '삼깡쯔', han: 2 });
  // Shousangen
  if (dragonSets.length === 2 && T.isDragon(pair)) yaku.push({ name: '소삼원', han: 2 });
  // Honroutou
  if (allTiles.every(t => T.isTerminalOrHonor(t))) yaku.push({ name: '혼노두', han: 2 });
  // Honitsu / Chinitsu
  const fl = flushType(allTiles);
  if (fl === 'chin') yaku.push({ name: '청일색', han: isMenzen ? 6 : 5 });
  else if (fl === 'hon') yaku.push({ name: '혼일색', han: isMenzen ? 3 : 2 });

  // de-duplicate wind double counting: handled below via recompute
  fixWinds(yaku, allMelds, ctx);

  han = yaku.reduce((s, y) => s + y.han, 0);
  if (han === 0) return null; // no yaku, can't win (dora alone doesn't count)

  // dora
  const { dora, ura } = countDora(allTiles, ctx.doraIndicators, ctx.uraIndicators, ctx);
  const aka = ctx.akaCount || 0;
  if (dora) yaku.push({ name: `도라 ${dora}`, han: dora });
  if (aka) yaku.push({ name: `赤도라 ${aka}`, han: aka });
  if (ura) yaku.push({ name: `우라도라 ${ura}`, han: ura });
  const totalHan = han + dora + aka + ura;

  // ---- Fu ----
  const fu = calcFu(ctx, decomp, calls, isMenzen, pair, pinfuOK, ronOnTriplet);

  return finalize(ctx, yaku, totalHan, fu, false);
}

function fixWinds(yaku, allMelds, ctx) {
  // remove the auto wind entries we may have mis-added, re-add cleanly
  for (let i = yaku.length - 1; i >= 0; i--) {
    if (yaku[i].name.startsWith('장풍') || yaku[i].name.startsWith('자풍')) yaku.splice(i, 1);
  }
  for (const m of allMelds.filter(m => m.type === 'set' || m.type === 'kan')) {
    const t = m.tiles[0];
    if (!T.isWind(t)) continue;
    if (t === ctx.roundWind) yaku.push({ name: `장풍 ${windName(t)}`, han: 1 });
    if (t === ctx.seatWind) yaku.push({ name: `자풍 ${windName(t)}`, han: 1 });
  }
}

function isChuuren(concealed) {
  // must be single suit, pattern 1112345678999 + one extra
  let suit = -1;
  for (let i = 0; i < 34; i++) if (concealed[i] > 0) {
    const s = T.suit(i); if (s === 3) return false;
    if (suit === -1) suit = s; else if (suit !== s) return false;
  }
  if (suit === -1) return false;
  const base = suit * 9;
  const need = [3, 1, 1, 1, 1, 1, 1, 1, 3];
  const c = [];
  for (let i = 0; i < 9; i++) c[i] = concealed[base + i];
  for (let i = 0; i < 9; i++) { c[i] -= need[i]; if (c[i] < 0) return false; }
  return c.reduce((a, b) => a + b, 0) === 1;
}

function checkPinfu(ctx, decomp, calls, isMenzen, pair) {
  if (!isMenzen) return false;
  // all runs
  if (decomp.melds.some(m => m.type !== 'run')) return false;
  if (calls.length) return false;
  // pair not yakuhai
  if (T.isDragon(pair)) return false;
  if (pair === ctx.roundWind || pair === ctx.seatWind) return false;
  // wait must be ryanmen (two-sided)
  // find a run containing winTile that forms a two-sided wait
  const wt = ctx.winTile;
  let ryanmen = false;
  for (const m of decomp.melds) {
    if (m.type !== 'run') continue;
    const [a, b, c] = m.tiles;
    if (wt === a && (a % 9) !== 6) ryanmen = true; // waiting on lowest => need c+? actually wait on a means had b,c -> ryanmen unless edge
    if (wt === c && (c % 9) !== 2) ryanmen = true; // wait on highest
    // kanchan (middle) is not pinfu; penchan handled by edge checks
  }
  // Edge correction: 1-2 waiting 3 (penchan) or 8-9 waiting 7 (penchan) not allowed.
  // wt===a with a%9===0 means 1, run 1-2-3, waiting 1 means had 2,3 -> waiting on 1? that's ryanmen only if also 4 possible. 2-3 waits 1 or 4 = ryanmen OK. fine.
  return ryanmen;
}

function calcFu(ctx, decomp, calls, isMenzen, pair, pinfuOK, ronOnTriplet) {
  if (pinfuOK) return ctx.isTsumo ? 20 : 30;
  let fu = 20;
  // win method
  if (ctx.isTsumo) fu += 2;
  else if (isMenzen) fu += 10; // menzen ron
  // pair fu
  if (T.isDragon(pair)) fu += 2;
  if (pair === ctx.roundWind) fu += 2;
  if (pair === ctx.seatWind) fu += 2;
  // melds
  const allMelds = decomp.melds.map(m => ({ ...m, open: false }))
    .concat(calls.map(m => ({
      type: m.type === 'chi' ? 'run' : (m.type === 'pon' ? 'set' : 'kan'),
      tiles: m.tiles, open: m.type !== 'ankan', callKind: m.type
    })));
  for (const m of allMelds) {
    if (m.type === 'run') continue;
    const term = T.isTerminalOrHonor(m.tiles[0]);
    if (m.type === 'kan') {
      if (m.callKind === 'ankan') fu += term ? 32 : 16;
      else fu += term ? 16 : 8;
    } else { // set (triplet)
      let concealedSet = !m.open;
      // ron completing this triplet => treat as open (minko)
      if (!ctx.isTsumo && concealedSet && m.tiles[0] === ctx.winTile) concealedSet = false;
      if (concealedSet) fu += term ? 8 : 4;
      else fu += term ? 4 : 2;
    }
  }
  // wait fu (kanchan/penchan/tanki = +2)
  const wt = ctx.winTile;
  let waitFu = 0;
  if (pair === wt) waitFu = 2; // tanki
  else {
    for (const m of decomp.melds) {
      if (m.type === 'run' && m.tiles.includes(wt)) {
        const [a, b, c] = m.tiles;
        if (wt === b) waitFu = 2; // kanchan
        else if ((wt === a && (a % 9) === 0) || (wt === c && (c % 9) === 8)) waitFu = 2; // penchan
        break;
      }
    }
  }
  fu += waitFu;
  // open hand ron with 20fu only -> 20 + ... ; open pinfu-shape tsumo gets +2 = 22->30? Standard: open pinfu-shape ron = 20 -> bumped to 30 (kuipinfu). Handle min:
  if (!isMenzen && fu === 20 && !ctx.isTsumo) fu = 30; // open ron 20fu -> 30 (kuipinfu rule)
  // round up to nearest 10
  fu = Math.ceil(fu / 10) * 10;
  if (fu < 30 && !(pinfuOK)) {
    // 20fu only valid for pinfu tsumo; otherwise min 30 except chiitoi(25)
    if (!(ctx.isTsumo && isMenzen && false)) fu = Math.max(fu, ctx.isTsumo && pinfuOK ? 20 : 30);
  }
  return fu;
}

function dragonName(t) { return ['백', '발', '중'][t - 31]; }
function windName(t) { return ['동', '남', '서', '북'][t - 27]; }

function hasSanshoku(melds) {
  const runs = melds.filter(m => m.type === 'run');
  for (const r of runs) {
    const n = r.tiles[0] % 9;
    const haveMan = runs.some(x => T.suit(x.tiles[0]) === 0 && x.tiles[0] % 9 === n);
    const havePin = runs.some(x => T.suit(x.tiles[0]) === 1 && x.tiles[0] % 9 === n);
    const haveSou = runs.some(x => T.suit(x.tiles[0]) === 2 && x.tiles[0] % 9 === n);
    if (haveMan && havePin && haveSou) return true;
  }
  return false;
}
function hasSanshokuDoukou(melds) {
  const sets = melds.filter(m => m.type === 'set' || m.type === 'kan').filter(m => m.tiles[0] < 27);
  for (const s of sets) {
    const n = s.tiles[0] % 9;
    const m = sets.some(x => T.suit(x.tiles[0]) === 0 && x.tiles[0] % 9 === n);
    const p = sets.some(x => T.suit(x.tiles[0]) === 1 && x.tiles[0] % 9 === n);
    const so = sets.some(x => T.suit(x.tiles[0]) === 2 && x.tiles[0] % 9 === n);
    if (m && p && so) return true;
  }
  return false;
}
function hasIttsu(melds) {
  const runs = melds.filter(m => m.type === 'run');
  for (let suit = 0; suit < 3; suit++) {
    const base = suit * 9;
    const has = n => runs.some(r => r.tiles[0] === base + n);
    if (has(0) && has(3) && has(6)) return true;
  }
  return false;
}
function chantaType(melds, pair) {
  // every meld + pair must contain terminal/honor
  const blocks = melds.map(m => m.tiles).concat([[pair, pair]]);
  let hasHonor = false, allTermOrHonor = true;
  for (const b of blocks) {
    const ok = b.some(t => T.isTerminalOrHonor(t));
    if (!ok) return null;
    if (b.some(t => T.isHonor(t))) hasHonor = true;
  }
  return hasHonor ? 'chan' : 'jun';
}

// ----- finalize: compute points -----
function finalize(ctx, yaku, han, fu, isYakuman) {
  const base = basePoints(han, fu);
  const pts = computePayments(ctx, base, han, fu, false);
  return { yaku, han, fu, ...pts, isYakuman: false, limitName: limitName(han, fu) };
}
function finalizeYakuman(ctx, yakuList) {
  const totalHan = yakuList.reduce((s, y) => s + y.han, 0);
  const multiplier = Math.floor(totalHan / 13); // 13->1x, 26->2x
  const base = 8000 * multiplier;
  const pts = computePayments(ctx, base, totalHan, 0, true);
  return { yaku: yakuList, han: totalHan, fu: 0, ...pts, isYakuman: true, limitName: multiplier > 1 ? `${multiplier}배역만` : '역만' };
}

function basePoints(han, fu) {
  if (han >= 13) return 8000;
  if (han >= 11) return 6000;
  if (han >= 8) return 4000;
  if (han >= 6) return 3000;
  if (han >= 5) return 2000;
  let base = fu * Math.pow(2, 2 + han);
  if (base > 2000) base = 2000; // cap at mangan
  return base;
}
function limitName(han, fu) {
  if (han >= 13) return '역만';
  if (han >= 11) return '삼배만';
  if (han >= 8) return '배만';
  if (han >= 6) return '하네만';
  if (han >= 5) return '만관';
  const base = fu * Math.pow(2, 2 + han);
  if (base >= 2000) return '만관';
  return '';
}

function roundUp100(x) { return Math.ceil(x / 100) * 100; }

function computePayments(ctx, base, han, fu, isYakuman) {
  const isDealer = ctx.seatWind === ctx.roundWind && ctx.seatWind === 27 ? false : false; // not reliable
  const dealer = ctx.isDealer;
  let result = { total: 0, payments: null };
  if (ctx.isTsumo) {
    if (dealer) {
      const each = roundUp100(base * 2);
      result.payments = { fromEach: each };
      result.total = each * 3;
    } else {
      const nonDealer = roundUp100(base * 1);
      const dealerPay = roundUp100(base * 2);
      result.payments = { fromDealer: dealerPay, fromNonDealer: nonDealer };
      result.total = dealerPay + nonDealer * 2;
    }
  } else { // ron
    const mult = dealer ? 6 : 4;
    const total = roundUp100(base * mult);
    result.payments = { fromDiscarder: total };
    result.total = total;
  }
  return result;
}

// ---- game.js ----
// ===== Game state machine (headless-testable) =====

function makeWall(rng) {
  const wall = [];
  for (let t = 0; t < 34; t++) for (let k = 0; k < 4; k++) wall.push(t);
  for (let i = wall.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [wall[i], wall[j]] = [wall[j], wall[i]];
  }
  return wall;
}

function newGame(opts = {}) {
  return {
    rng: opts.rng || Math.random,
    scores: [25000, 25000, 25000, 25000],
    dealer: 0,
    kyoku: 1,          // East-1..4
    honba: 0,
    riichiSticks: 0,
    humanSeat: opts.humanSeat == null ? 0 : opts.humanSeat,
    roundWind: 27,     // East round
    log: [],
    finished: false,
  };
}

function startKyoku(G) {
  const wall = makeWall(G.rng);
  G.deadWall = wall.splice(-14, 14);
  G.wall = wall;
  G.doraIndicators = [G.deadWall[4]];
  G.uraIndicators = [G.deadWall[5]];
  G.kanCount = 0;
  G.players = [];
  for (let i = 0; i < 4; i++) {
    G.players.push({
      hand: [], discards: [], melds: [], riichi: false, doubleRiichi: false,
      riichiTileIdx: -1, ippatsu: false, drawnTile: -1, drawnFromKan: false,
      seatWind: 27 + ((i - G.dealer + 4) % 4),
      isDealer: i === G.dealer,
      furitenPermanent: false, tempFuriten: false, riichiFuriten: false,
      menzen: true, firstTurnOk: true,
    });
  }
  // deal 13 each
  for (let i = 0; i < 4; i++) {
    for (let k = 0; k < 13; k++) G.players[i].hand.push(G.wall.shift());
    G.players[i].hand.sort((a, b) => a - b);
  }
  G.turn = G.dealer;
  G.lastDiscard = null;
  G.phase = 'draw';
  G.anyCallMade = false;
  G.firstGoAround = true;
  G.result = null;
}

function liveWallCount(G) { return G.wall.length; }

function drawForTurn(G, fromKan = false) {
  const p = G.players[G.turn];
  let tile;
  if (fromKan) {
    tile = G.deadWall[G.kanCount - 1]; // rinshan: deadWall[0..3]
    p.drawnFromKan = true;
  } else {
    tile = G.wall.shift();
    p.drawnFromKan = false;
  }
  p.hand.push(tile);
  p.drawnTile = tile;
  p.hand.sort((a, b) => a - b);
  return tile;
}

// concealed counts of a player's hand (used for win/shanten)
function concealedCounts(p) { return toCounts(p.hand); }

// number of completed called sets (for shanten)
function calledSetCount(p) { return p.melds.length; }

// list of winning tile types for a player's current concealed hand (waits)
function winningTiles(G, p) {
  const waits = [];
  const c = concealedCounts(p);
  const melds = p.melds.length;
  for (let t = 0; t < 34; t++) {
    c[t]++;
    const total = p.hand.length + 1 + p.melds.length * 3;
    if (total === 14) {
      // need full hand; check shape
      if (handCompleteShape(c, p.melds)) waits.push(t);
    }
    c[t]--;
  }
  return waits;
}

function handCompleteShape(concealed, melds) {
  // concealed includes the winning tile; melds are called sets
  if (melds.length === 0) {
    return canWin(concealed);
  }
  // with calls, only standard decomposition of concealed remainder applies
  return E.decomposeStandard(concealed).length > 0;
}

// can player declare a win on `tile` (ron) or by tsumo? returns score result or null
function evalWin(G, p, seat, winTile, isTsumo, extra = {}) {
  const c = concealedCounts(p);
  if (!isTsumo) c[winTile]++; // ron: winning tile not yet in hand. tsumo: already drawn.
  if (!handCompleteShape(c, p.melds)) return null;
  const ctx = {
    concealed: c,
    melds: p.melds.map(m => ({ type: m.type, tiles: m.tiles.slice() })),
    winTile,
    isTsumo,
    isRiichi: p.riichi && !p.doubleRiichi,
    isDoubleRiichi: p.doubleRiichi,
    isIppatsu: p.ippatsu,
    seatWind: p.seatWind,
    roundWind: G.roundWind,
    isDealer: p.isDealer,
    doraIndicators: G.doraIndicators,
    uraIndicators: G.uraIndicators,
    isHaitei: isTsumo && liveWallCount(G) === 0,
    isHoutei: !isTsumo && liveWallCount(G) === 0,
    isRinshan: isTsumo && p.drawnFromKan,
    isChankan: extra.chankan || false,
    isTenho: extra.tenho || false,
    isChiho: extra.chiho || false,
    akaCount: 0,
  };
  // aka dora: count red fives this winner owns and holds at win time
  const akadoraAllowed = (typeof RULES === 'undefined') || RULES.akadora !== false;
  if (akadoraAllowed && G.aka) {
    const ownedTiles = [];
    for (let i = 0; i < 34; i++) for (let k = 0; k < c[i]; k++) ownedTiles.push(i);
    for (const m of p.melds) for (const t of m.tiles) ownedTiles.push(t);
    for (const t of [4, 13, 22]) {
      if (G.aka[t] === seat && ownedTiles.includes(t)) ctx.akaCount++;
    }
  }
  const r = S.scoreHand(ctx);
  return r; // null if no yaku
}

function isFuriten(G, p) {
  if (p.furitenPermanent || p.riichiFuriten || p.tempFuriten) return true;
  const waits = winningTiles(G, p);
  for (const w of waits) {
    if (p.discards.some(d => d.tile === w)) return true;
  }
  // also consider all discards on table during own furiten? standard furiten only own discards + temp.
  return false;
}

// ===== AI =====
function aiBestDiscard(G, p) {
  const c = concealedCounts(p);
  const melds = p.melds.length;
  let best = 99, candidates = [];
  const tiles = [];
  for (let t = 0; t < 34; t++) if (c[t] > 0) tiles.push(t);
  for (const t of tiles) {
    c[t]--;
    const sh = calcShanten(c, melds);
    c[t]++;
    if (sh < best) { best = sh; candidates = [t]; }
    else if (sh === best) candidates.push(t);
  }
  // tie-break: prefer discarding honors/terminals & isolated; avoid dora
  const doraTiles = G.doraIndicators.map(S.doraFromIndicator);
  function danger(t) {
    let d = 0;
    if (doraTiles.includes(t)) d -= 5;          // keep dora
    if (T.isHonor(t)) d += 2;                    // honors easier to drop early
    if (T.isTerminalNum(t)) d += 1;
    // isolated number tile -> easier to drop
    if (t < 27) {
      const n = t % 9;
      const base = t - n;
      let neighbors = 0;
      for (let k = -2; k <= 2; k++) { const x = base + n + k; if (k !== 0 && x >= base && x <= base + 8) neighbors += c[x]; }
      if (neighbors === 0 && c[t] === 1) d += 3;
    }
    return d;
  }
  candidates.sort((a, b) => danger(b) - danger(a));
  return candidates[0];
}

function aiShouldRiichi(G, p) {
  if (!p.menzen || p.riichi) return false;
  if (G.scores[G.players.indexOf(p)] < 1000) return false;
  if (liveWallCount(G) < 4) return false;
  // tenpai after best discard?
  return true; // caller checks tenpai separately
}

const E = { T, toCounts, decomposeStandard, decomposeStandardAll, isChiitoitsu, isKokushi, canWin, calcShanten, shantenStandard, shantenChiitoi, shantenKokushi };
const S = { scoreHand, doraFromIndicator, basePoints };
const GAME = { newGame, startKyoku, liveWallCount, drawForTurn, concealedCounts, calledSetCount, winningTiles, handCompleteShape, evalWin, isFuriten, aiBestDiscard, aiShouldRiichi };

// ---- interactive glue (from sim.js) ----
const G = GAME;
function reactionsFor(state, seat, tile, discarder) {
  const p = state.players[seat];
  const r = { ron: null, pon: false, kan: false, chis: [] };
  const c = G.concealedCounts(p);
  // Ron
  if (!G.isFuriten(state, p)) {
    const res = G.evalWin(state, p, seat, tile, false);
    if (res) r.ron = res;
  }
  // Riichi locks discards: cannot pon/chi/kan
  if (!p.riichi) {
    if (c[tile] >= 2) r.pon = true;
    if (c[tile] >= 3) r.kan = true;
    // chi only from left (discarder is immediately before seat)
    if ((discarder + 1) % 4 === seat && tile < 27) {
      const n = tile % 9, base = tile - n;
      const has = x => c[base + x] > 0;
      if (n >= 2 && has(n - 2) && has(n - 1)) r.chis.push([tile - 2, tile - 1, tile]);
      if (n >= 1 && n <= 7 && has(n - 1) && has(n + 1)) r.chis.push([tile - 1, tile, tile + 1]);
      if (n <= 6 && has(n + 1) && has(n + 2)) r.chis.push([tile, tile + 1, tile + 2]);
    }
  }
  return r;
}

// AI decides whether to call (returns {type, ...})
function aiDecideCall(state, seat, tile, r) {
  const p = state.players[seat];
  if (r.ron) return { type: 'ron' };
  // pon yakuhai for value
  if (r.pon) {
    const isYakuhai = T.isDragon(tile) || tile === p.seatWind || tile === state.roundWind;
    if (isYakuhai) return { type: 'pon' };
  }
  return null; // AI stays mostly closed
}

function removeFromHand(p, tile, n) {
  for (let k = 0; k < n; k++) {
    const idx = p.hand.indexOf(tile);
    if (idx >= 0) p.hand.splice(idx, 1);
  }
}

function applyCall(state, seat, decision, tile, discarder) {
  const p = state.players[seat];
  state.anyCallMade = true;
  for (const pl of state.players) pl.ippatsu = false;
  state.firstGoAround = false;
  if (decision.type === 'pon') {
    removeFromHand(p, tile, 2);
    p.melds.push({ type: 'pon', tiles: [tile, tile, tile], from: discarder });
    p.menzen = false;
  } else if (decision.type === 'kan') {
    removeFromHand(p, tile, 3);
    p.melds.push({ type: 'minkan', tiles: [tile, tile, tile, tile], from: discarder });
    p.menzen = false;
    revealKanDora(state);
  } else if (decision.type === 'chi') {
    const seq = decision.tiles;
    for (const t of seq) if (t !== tile) removeFromHand(p, t, 1);
    p.melds.push({ type: 'chi', tiles: seq.slice(), from: discarder });
    p.menzen = false;
  }
  // remove called tile from discarder's river
  const dp = state.players[discarder];
  if (dp.discards.length && dp.discards[dp.discards.length - 1].tile === tile) {
    dp.discards[dp.discards.length - 1].called = true;
  }
  p.hand.sort((a, b) => a - b);
  state.turn = seat;
  if (decision.type === 'kan') { p.drawnTile = G.drawForTurn(state, true); }
  else p.drawnTile = -1;
  state.phase = 'discard';
}

function revealKanDora(state) {
  state.kanCount++;
  const idx = 4 + state.kanCount * 2;
  if (idx < state.deadWall.length) {
    state.doraIndicators.push(state.deadWall[idx]);
    state.uraIndicators.push(state.deadWall[idx + 1]);
  }
}

// pay out a win
function payWin(state, winner, res, isTsumo, discarder) {
  const w = state.players[winner];
  let gain = 0;
  if (isTsumo) {
    if (w.isDealer) {
      const each = res.payments.fromEach;
      for (let i = 0; i < 4; i++) if (i !== winner) { state.scores[i] -= each; gain += each; }
    } else {
      for (let i = 0; i < 4; i++) {
        if (i === winner) continue;
        const pay = state.players[i].isDealer ? res.payments.fromDealer : res.payments.fromNonDealer;
        state.scores[i] -= pay; gain += pay;
      }
    }
  } else {
    const pay = res.payments.fromDiscarder;
    state.scores[discarder] -= pay; gain += pay;
  }
  // honba: +300 ron, +100 each tsumo
  if (state.honba > 0) {
    if (isTsumo) { for (let i = 0; i < 4; i++) if (i !== winner) { state.scores[i] -= 100 * state.honba; gain += 100 * state.honba; } }
    else { state.scores[discarder] -= 300 * state.honba; gain += 300 * state.honba; }
  }
  state.scores[winner] += gain;
  // riichi sticks
  state.scores[winner] += state.riichiSticks * 1000;
  state.riichiSticks = 0;
  return gain;
}

// Advance kyoku after a hand result. dealerWonOrTenpai => renchan
function advanceKyoku(state, dealerKeeps) {
  if (dealerKeeps) {
    state.honba++;
  } else {
    state.honba = 0;
    state.dealer = (state.dealer + 1) % 4;
    state.kyoku++;
  }
  // East round only: end after East-4 passes
  if (state.kyoku > 4) { state.finished = true; }
  if (state.scores.some(s => s < 0)) state.finished = true;
}
function exhaustiveDraw(state, verbose) {
  // tenpai check
  const tenpai = [];
  for (let s = 0; s < 4; s++) {
    const p = state.players[s];
    const sh = E.calcShanten(G.concealedCounts(p), p.melds.length);
    tenpai.push(sh === 0);
  }
  const nT = tenpai.filter(Boolean).length;
  if (nT > 0 && nT < 4) {
    const pay = 3000 / nT, recv = 3000 / (4 - nT);
    for (let s = 0; s < 4; s++) {
      if (tenpai[s]) state.scores[s] += Math.round(pay);
      else state.scores[s] -= Math.round(recv);
    }
  }
  if (verbose) console.log(`流局 tenpai=${tenpai.map(t => t ? 1 : 0).join('')}`);
  state.phase = 'over';
  state.result = { type: 'draw', tenpai, dealerKeeps: tenpai[state.dealer] };
  return state.result;
}

G.removeFromHandPublic = function (p, tile) { const i = p.hand.indexOf(tile); if (i >= 0) p.hand.splice(i, 1); };
