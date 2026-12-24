// 햇님 마을 땅따먹기 규칙 · © 2026 햇살이 아빠 · CC BY-NC-ND 4.0
const CONFIG = {
  eco: {
    seatBonus: 30,
    start: 250, salary: 40,
    houses: 3,
    cost: { 3: [0, 1, 3, 6], 2: [0, 1, 3] },
    tollPct: [0, 70, 50, 40],
    acq: 2, sell: 0.5,
    pgPrice: 60, pgSell: 30, pgToll: [0, 30, 45, 60],
    pgAcq: [0, 120, 150, 180],
    lapHouse: [0, 1, 3, 10], lapMono: 2, lapPg: 5,
    trapFee: 10, trapTurns: 2, trainFee: 10,
    repair: 3,
    repairBy: { 3: [0, 1, 6, 18], 2: [0, 1, 18] },
    share: 20,
    rpsAgain: 2,
    tree: { per: 4, max: 5, bust: [1, 6] },
    rpsWin: 20,
    snowDays: 3,
    mochiCut: 2,
    snowMode: 'skip',
    startDraw: false,
    lowPct: 70,
    lowBank: true,
    lowGap: 70,
    cardSell: { immune: 30, half: 20, extra: 20, escape: 10, dminus: 10, dplus: 10, skip: 10 },
    hand: 3,
    borrow: 200,
  },
  bonus: { mono: 1, monoFlat: 10, fest: 1, picnic: 1, picnicMax: 5, stack: 'mult' },
  leaderBlock: { from: 15, ratio: 1.5, cards: ['freeUp', 'toStart', 'swap', 'brick'], give: 'give' },
  welfare: { p: 0.5, cards: ['halfUp', 'brick', 'gain20', 'freeUp'] },
  win: { mono: 3, roundLimit: 40, rankFrom: 30 },
  festivals: 4,
  npc: {
    active: 10, passiveMin: 30, dangerK: 1,
    trapPayMin: 40, inviteCost: 60, trainMin: 60,
    woodKeep: 30,
    leanKeep: 40,
    leanPg: 60,
    spreadN: 5,
    floor: 40, floorWood: 20,
  },
  ui: { stepMs: 230, maxMoveMs: 2400 },
  prices: [10, 11, 12, 14, 15, 17, 18, 20, 21, 24, 28, 32],
  skins: [
    { name: '빨강', color: '#ef6f6c', places: [['딸기밭', ''], ['장미 화원', '']] },
    { name: '주황', color: '#f5a045', places: [['당근밭', ''], ['단풍 언덕', '']] },
    { name: '분홍', color: '#f28fbf', places: [['복숭아밭', ''], ['벚꽃길', '']] },
    { name: '노랑', color: '#f0cc2e', places: [['옥수수밭', ''], ['해바라기길', '']] },
    { name: '초록', color: '#45a852', places: [['초원', ''], ['숲', '']] },
    { name: '청록', color: '#3fc1b3', places: [['옹달샘', ''], ['연못', '']] },
    { name: '파랑', color: '#4a8de0', places: [['강', ''], ['바다', '']] },
    { name: '갈색', color: '#9c6b43', places: [['감자밭', ''], ['밤나무 숲', '']] },
    { name: '보라', color: '#ae7de8', places: [['포도밭', ''], ['라벤더 정원', '']] },
    { name: '회색', color: '#9ea5b0', places: [['바위산', ''], ['조약돌 냇가', '']] },
    { name: '연두', color: '#b4d62c', places: [['수박밭', ''], ['대나무숲', '']] },
    { name: '자주', color: '#96336f', places: [['고구마밭', ''], ['블루베리 언덕', '']] },
  ],
  groups: [],
  corners: [
    { t: 'start', name: '출발', icon: '🚩', sub: '🌰+40', info: '지나가면 용돈을 받고, 집 · 놀이터가 있으면 도토리를 더 받아요. 딱 멈추면 내 집 하나를 한 단계 더 짓거나, 용돈을 한 번 더 받아요.' },
    { t: 'trap', name: '함정', icon: '🕳️', sub: '2번 쉬기', info: '빠지면 두 번까지 차례를 쉬어요. 도토리 10개를 내거나 쌍둥이 주사위가 나오면 바로 나가요.' },
    { t: 'train', name: '기차역', icon: '🚂', sub: '다음 차례 🌰10', info: '여기 서면 다음 차례에 도토리 10개를 내고 원하는 칸으로 갈 수 있어요. 안 타면 주사위를 굴려요.' },
    { t: 'picnic', name: '소풍', icon: '🧺', sub: '사용료 쑥', info: '내 장소 하나를 골라 소풍을 가면 그곳 사용료가 두 배! 또 고르면 세 배, 네 배로 올라요.' },
  ],
  playgrounds: [
    { t: 'pg', name: '미끄럼틀', icon: '🛝' },
    { t: 'pg', name: '그네', icon: '' },
    { t: 'pg', name: '시소', icon: '' },
    { t: 'pg', name: '정글짐', icon: '' },
  ],
  chanceCell: { t: 'chance', name: '깜짝 상자', icon: '🎁', sub: '카드 뽑기', info: '깜짝 카드를 한 장 뽑아요. 좋은 카드도, 아쉬운 카드도 있어요.' },
  coinCells: [
    { t: 'sports', name: '가위바위보', icon: '', sub: '이기면 🌰+20', info: '친구 한 명과 가위바위보를 해서 이긴 친구가 도토리 20개를 가져가요. 이 칸에 선 친구가 이기면 두 번까지 또 해서 도토리를 불릴 수 있어요.' },
    { t: 'coin', amt: 20, mini: 'tree', name: '도토리 나무', icon: '', sub: '흔들기!', info: '나무를 흔들면 주사위 눈의 네 배만큼 도토리가 떨어져요. 더 흔들 수도 있지만, 1이나 6이 나오면 청설모 · 까마귀가 품에 든 도토리를 가져가요.' },
    { t: 'coin', amt: -10, name: '마트 가기', icon: '🛒', sub: '🌰−10', info: '마트에서 맛있는 간식을 사요. 도토리 10개를 내요.' },
    { t: 'coin', amt: -10, name: '마트 가기', icon: '🛒', sub: '🌰−10', info: '마트에서 맛있는 간식을 사요. 도토리 10개를 내요.' },
  ],
  board: [],
  miss: { big: 30, mid: 20, small: 10 },
  chance: [
    { k: 'gain20', n: 2, title: '도토리 줍기', text: '도토리 20개를 주웠어요!', mood: 'good' },
    { k: 'spot', grade: 'small', n: 1, title: '소풍 따라가기', get text() { return `친구들이 소풍 간 장소로 따라가요! 주인에게 사용료를 내요.`; }, mood: 'bad' },
    { k: 'gift5', n: 1, title: '생일 선물', text: '친구들이 도토리 5개씩 선물해 줘요!', mood: 'good' },
    { k: 'treat5', n: 1, title: '다과회', text: '다과회를 열어요. 친구들에게 도토리 5개씩 대접해요.', mood: 'bad' },
    { k: 'toStart', n: 1, title: '출발로!', text: '출발 칸으로 가서 용돈을 받아요.', mood: 'good' },
    { k: 'fwdR', n: 1, title: '앞으로 가기', text: '앞으로 1~12칸! 몇 칸일까요?', mood: null },
    { k: 'backR', n: 1, title: '뒤로 가기', text: '뒤로 1~12칸! 몇 칸일까요?', mood: null },
    { k: 'anywhere', n: 1, title: '어디든 가기', text: '가고 싶은 칸으로 가요.', mood: 'good' },
    { k: 'toPicnic', n: 1, title: '소풍 준비', text: '소풍 칸으로 가서 소풍 갈 내 장소를 골라요.', mood: null },
    { k: 'toPg', grade: 'small', n: 1, title: '놀이터 가자', get text() { return `앞쪽에서 가장 가까운 빈 놀이터로 가요.`; }, mood: null },
    { k: 'toTrap', n: 1, title: '함정에 빠짐', text: '앗, 함정으로 가요!', mood: 'bad' },
    { k: 'again', n: 1, title: '한 번 더', text: '주사위를 한 번 더 굴려요.', mood: 'good' },
    { k: 'freeUp', grade: 'big', n: 1, get title() { return CONFIG.eco.houses === 3 ? '공짜 집 짓기' : '공짜 벽돌집'; }, get text() { return CONFIG.eco.houses === 3 ? `내 집 하나를 공짜로 한 단계 더 지어요!` : `내 지푸라기집 하나가 공짜로 벽돌집이 돼요!`; }, mood: 'good' },
    { k: 'halfUp', grade: 'mid', n: 2, title: '반값 짓기', get text() { return `내 집 하나를 반값에 한 단계 더 지어요.`; }, mood: 'good' },
    { k: 'brick', grade: 'big', n: 1, title: '사랑의 벽돌집', get text() { return CONFIG.eco.houses === 3 ? `내 지푸라기집이나 나무집 하나가 바로 벽돌집이 돼요!` : `내 지푸라기집 하나가 바로 벽돌집이 돼요!`; }, mood: 'good' },
    { k: 'give', n: 1, title: '집 주기', text: '내 지푸라기집이나 나무집 하나를 재산이 가장 적은 친구에게 줘요. 햇님 은행이 착한 일 도토리 10개를 줘요.', mood: null },
    { k: 'swap', grade: 'mid', n: 1, title: '집 바꾸기', get text() { return CONFIG.eco.houses === 3 ? `내 집 하나와 친구 집 하나를 바꿔요. 지푸라기집끼리, 나무집끼리!` : `내 지푸라기집 하나와 친구의 지푸라기집 하나를 바꿔요.`; }, mood: 'good' },
    { k: 'wind', grade: 'mid', n: 1, title: '큰바람', get text() { return CONFIG.eco.houses === 3 ? `후~ 친구 집 하나가 한 단계 낮아져요. 지푸라기집은 날아가고, 벽돌집은 끄떡없어요!` : `후~ 친구 지푸라기집 하나가 날아가요. 벽돌집은 끄떡없어요!`; }, mood: 'good' },
    { k: 'pgInvite', grade: 'big', n: 1, title: '놀이터 열쇠', get text() { return `친구의 놀이터 하나를 도토리 ${CONFIG.npc.inviteCost}개에 사 와요.`; }, mood: 'good' },
    { k: 'immune', n: 1, title: '공짜 사용권', text: '다음 사용료 한 번을 안 내요. 가지고 있다가 써요.', mood: 'good', held: '🎫' },
    { k: 'half', n: 1, title: '반값 사용권', text: '다음 사용료 한 번을 반만 내요. 가지고 있다가 써요.', mood: 'good', held: '🎫' },
    { k: 'repair', n: 1, title: '집 고치는 날', get text() { const R = repairCost; return CONFIG.eco.houses === 3 ? `내 집을 모두 고쳐요. 지푸라기집 ${R(1)}개, 나무집 ${R(2)}개, 벽돌집 ${R(3)}개씩 내요.` : `내 집을 모두 고쳐요. 지푸라기집 ${R(1)}개, 벽돌집 ${R(2)}개씩 내요.`; }, mood: 'bad' },
    { k: 'share', n: 1, title: '나눠 먹기', get text() { return `재산이 가장 많은 친구가 가장 적은 친구에게 도토리 ${CONFIG.eco.share}개를 나눠 줘요.`; } },
    { k: 'escape', n: 1, title: '함정 탈출권', text: '함정에서 바로 나와요. 가지고 있다가 써요.', mood: 'good', held: '🪜' },
    { k: 'extra', n: 2, title: '두 번 하기', text: '한 차례 더 해요. 가지고 있다가 내 차례가 끝날 때 써요.', mood: 'good', held: '🎁' },
    { k: 'dminus', n: 2, title: '주사위 하나 빼기', text: '주사위를 하나만 굴려요. 가지고 있다가 내 차례에 써요.', mood: 'good', held: '🎁' },
    { k: 'dplus', n: 2, title: '주사위 하나 더', text: '주사위를 세 개 굴려요. 셋이 다 같으면 한 번 더! 가지고 있다가 내 차례에 써요.', mood: 'good', held: '🎁' },
    { k: 'skip', n: 2, title: '한 번 쉬기', text: '주사위를 안 굴리고 한 번 쉬어요. 가지고 있다가 내 차례에 써요.', mood: 'good', held: '🎁' },
    { k: 'rain', n: 2, title: '비 오는 날', text: '짝 하나에 비가 와요. 다음에 사용료를 내는 친구는 반만 내요.', mood: 'good' },
    { k: 'snow', n: 2, title: '눈 오는 날', get text() { return CONFIG.eco.snowMode === 'skip' ? `짝 하나에 눈이 쌓여요. ${CONFIG.eco.snowDays}일 동안 그 칸은 세지 않고 건너뛰어요.` : `짝 하나에 눈이 쌓여요. ${CONFIG.eco.snowDays}일 동안 그 짝에 서면 아무 일 없이 지나가요.`; }, mood: 'good' },
    { k: 'mochi', n: 2, title: '찹쌀떡', get text() { return `아무 칸에나 찹쌀떡을 붙여요. 누구든 닿으면 ${CONFIG.eco.mochiCut}칸 덜 가요. 나도요!`; }, mood: 'good' },
  ],
};
function missOf(k) { const c = CONFIG.chance.find(x => x.k === k); return CONFIG.miss[(c && c.grade) || 'small']; }
function repairCost(lv) { const R = CONFIG.eco.repairBy && CONFIG.eco.repairBy[CONFIG.eco.houses]; return R ? R[lv] : CONFIG.eco.repair * CONFIG.eco.cost[CONFIG.eco.houses][lv]; }

const CHARS = {
  tiger:    { face: '🐯', name: '호랑이', buy: 'active',  acq: 'active',  up: 'active',  pol: 'T',  habit: 'now', push: 3, lean: 'allin', block: 'big', spoil: 'break', lines: {} },
  rabbit:   { face: '🐰', name: '토끼', buy: 'active',  acq: 'active',  up: 'passive', pol: 'W',  habit: 'now', push: 2, lean: 'brick', block: 'leader', spoil: 'break', lines: {} },
  turtle:   { face: '🐢', name: '거북이', buy: 'active',  acq: 'passive', up: 'active',  pol: 'T', habit: 'mid', push: 1, lean: 'spread', block: 'big', ride: 'grow', lines: {} },
  squirrel: { face: '🐿️', name: '다람쥐', buy: 'active',  acq: 'passive', up: 'passive', pol: 'W', habit: 'big', push: 2, lean: 'pg', block: 'mine', spoil: 'break', lines: {} },
  fox:      { face: '🦊', name: '여우', buy: 'passive', acq: 'active',  up: 'active',  pol: 'M',  habit: 'mid', push: 2, lean: 'pick', block: 'leader', ride: 'take', lines: {} },
  raccoon:  { face: '🦝', name: '생쥐', buy: 'passive', acq: 'active',  up: 'passive', pol: 'M',  habit: 'now', push: 3, lean: 'big', block: 'mine', lines: {} },
  beaver:   { face: '🦫', name: '까치', buy: 'passive', acq: 'passive', up: 'active',  pol: 'T', habit: 'now', push: 2, lean: null, block: 'mine', lines: {} },
  sparrow:  { face: '🐦', name: '참새', buy: 'passive', acq: 'passive', up: 'passive', pol: 'M', habit: 'big', push: 0, lean: 'floor', block: 'leader', lines: {} },
};
const REL = {
  'rabbit|turtle': 'rival', 'rabbit|tiger': 'rival', 'fox|tiger': 'pal', 'beaver|tiger': 'pal',
  'sparrow|squirrel': 'rival', 'sparrow|tiger': 'rival', 'fox|squirrel': 'rival',
  'beaver|fox': 'rival',
  'fox|raccoon': 'rival',
  'raccoon|sparrow': 'rival',
  'rabbit|raccoon': 'rival',
  'raccoon|squirrel': 'pal',
  'beaver|raccoon': 'rival',
  'beaver|sparrow': 'pal',
  'sparrow|turtle': 'pal',
};
function rel(a, b) { return a && b && a !== b ? REL[[a, b].sort().join('|')] || null : null; }

// ---- 판 만들기 ----
const B = CONFIG.board;
const N = 40;
const SIDES = [12, 8, 12, 8], CORNER = [0, 12, 20, 32];
const sideOf = i => CORNER.filter(c => c <= i).length - 1;
const LANDS = [], PGS = [];
const KNUM = ['', '한', '두', '세', '네', '다섯'];
const paidText = (label, n) => typeof label === 'function' ? label(n) : `${ro(label)} 도토리 ${n}개를 냈어요.`;
const PLAYFUL = ['fox', 'raccoon', 'rabbit', 'tiger'];
const TRAP = CORNER[1], PICNIC = CORNER[3];
function makeBoard(rng = Math.random) {
  const r = n => Math.floor(rng() * n), sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = r(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pgs = sh(CONFIG.playgrounds.slice()), coins = sh(CONFIG.coinCells.slice()), skins = sh(CONFIG.skins.slice());
  const cells = [];
  for (let s = 0; s < 4; s++) {
    cells.push(CONFIG.corners[s]);
    for (const t of ['land', ...sh(['pg', 'chance', 'coin', ...Array(SIDES[s] - 6).fill('land')]), 'land'])
      cells.push(t === 'pg' ? pgs[s] : t === 'chance' ? CONFIG.chanceCell : t === 'coin' ? coins[s] : null);
  }
  CONFIG.groups = skins.map((sk, g) => ({ name: sk.name, color: sk.color, price: CONFIG.prices[g] }));
  let k = 0;
  cells.forEach((c, i) => {
    if (c) return;
    const g = k >> 1, sk = skins[g];
    if (k % 2 === 0) sk._o = r(2);
    const [name, icon] = sk.places[(k % 2) ^ sk._o];
    cells[i] = { t: 'land', g, name, icon }; k++;
  });
  skins.forEach(sk => { delete sk._o; });
  B.length = 0; B.push(...cells);
  LANDS.length = 0; PGS.length = 0;
  B.forEach((c, i) => { if (c.t === 'land') LANDS.push(i); if (c.t === 'pg') PGS.push(i); });
}
makeBoard();
const cellPool = () => [...CONFIG.corners, ...CONFIG.playgrounds, CONFIG.chanceCell, ...CONFIG.coinCells];
const HANDS = ['✌️', '✊', '✋'];
const DIST = (() => { const out = {}; let d = { 0: 1 }; for (let n = 1; n <= 3; n++) { const e = {}; for (const s in d) for (let f = 1; f <= 6; f++) e[+s + f] = (e[+s + f] || 0) + d[s] / 6; d = e; out[n] = d; } return out; })();
const KEEPVAL = { immune: 6, extra: 5, half: 4, dplus: 3, dminus: 3, skip: 2, escape: 1 };
const HOUSE = {
  3: { names: ['', '지푸라기집', '나무집', '벽돌집'], icons: ['', '🛖', '', '🏡'] },
  2: { names: ['', '지푸라기집', '벽돌집'], icons: ['', '🛖', '🏡'] },
};
const CARD = Object.fromEntries(CONFIG.chance.map(c => [c.k, c]));

function josa(w, a, b) {
  const c = w.charCodeAt(w.length - 1);
  if (c < 0xac00 || c > 0xd7a3) return w + b;
  return w + ((c - 0xac00) % 28 ? a : b);
}
function ro(w) {
  const c = w.charCodeAt(w.length - 1);
  if (c < 0xac00 || c > 0xd7a3) return w + '로';
  const f = (c - 0xac00) % 28;
  return w + (f && f !== 8 ? '으로' : '로');
}

class Game {
  constructor({ chars, human = -1, anchor = -1, io = {}, rng = Math.random, fest = null }) {
    const hs = Array.isArray(human) ? human : human >= 0 ? [human] : [];
    this.io = io; this.rng = rng; this.human = hs.length === 1 ? hs[0] : -1; this.humans = hs; this.multi = hs.length > 1; this.anchor = this.multi ? -1 : anchor;
    this.P = chars.map((key, i) => ({ i, key, c: CHARS[key], human: hs.includes(i), cash: CONFIG.eco.start + i * (CONFIG.eco.seatBonus || 0), pos: 0, alive: true, trap: 0, train: false, cards: [],
      diceN: 2, extraOn: false, skipNow: false, loaned: false }));
    this.owner = new Array(N).fill(-1);
    this.level = new Array(N).fill(0);
    this.mochi = new Set();
    this.weather = {};
    this.top = CONFIG.eco.houses === 2 ? 2 : 3; this.H = HOUSE[this.top];
    this.picnic = -1; this.picnicN = 0; this.picnicOwner = -1; this.deck = []; this.round = 1; this.cur = 0; this.over = null; this.roundCap = 0;
    this.fest = fest ? new Set(fest) : this.pickFestivals();
  }
  snapshot() {
    return {
      board: B.map(c => c.t === 'land' ? { t: 'land', g: c.g, name: c.name, icon: c.icon } : { t: c.t, name: c.name }),
      groups: CONFIG.groups.map(x => ({ name: x.name, color: x.color, price: x.price })),
      P: this.P.map(({ c, ...x }) => ({ ...x, cards: x.cards.slice() })),
      humans: this.humans.slice(), anchor: this.anchor, top: this.top,
      owner: this.owner.slice(), level: this.level.slice(), mochi: [...this.mochi], weather: JSON.parse(JSON.stringify(this.weather)),
      picnic: this.picnic, picnicN: this.picnicN, picnicOwner: this.picnicOwner, deck: this.deck.slice(),
      round: this.round, cur: this.cur, roundCap: this.roundCap, fest: [...this.fest], rpsRecent: (this.rpsRecent || []).slice(),
    };
  }
  static restore(s, io) {
    const bad = m => { throw new Error('save: ' + m); };
    const arr = (a, n) => Array.isArray(a) && (n == null || a.length === n), opt = a => a == null || Array.isArray(a);
    if (!s || !arr(s.board, N)) bad('board');
    if ((s.top || 3) !== (CONFIG.eco.houses === 2 ? 2 : 3)) bad('houses');
    if (!arr(s.groups, CONFIG.prices.length) || !s.groups.every(x => x && typeof x === 'object')) bad('groups');
    if (!arr(s.P) || !s.P.every(x => x && CHARS[x.key] && opt(x.cards))) bad('chars');
    if (!arr(s.owner, N) || !arr(s.level, N) || !s.P[s.cur]) bad('state');
    if (![s.humans, s.mochi, s.deck, s.fest, s.rpsRecent].every(opt)) bad('state');
    const pool = cellPool(), cards = new Set(CONFIG.chance.map(c => c.k));
    const cells = s.board.map(c => !c ? bad('cell') : c.t === 'land' ? (s.groups[c.g] ? { t: 'land', g: c.g, name: c.name, icon: c.icon } : bad('land')) : (pool.find(x => x.t === c.t && x.name === c.name) || bad('cell ' + c.name)));
    s.P.forEach(x => { x.cards = (x.cards || []).filter(k => cards.has(k)); }); s.deck = (s.deck || []).filter(k => cards.has(k));
    CONFIG.groups = s.groups;
    B.length = 0; B.push(...cells);
    LANDS.length = 0; PGS.length = 0; B.forEach((c, i) => { if (c.t === 'land') LANDS.push(i); if (c.t === 'pg') PGS.push(i); });
    const hs = s.humans || [];
    const g = new Game({ chars: s.P.map(x => x.key), human: hs.length > 1 ? hs : hs.length ? hs[0] : -1, anchor: s.anchor, io });
    s.P.forEach((x, i) => Object.assign(g.P[i], x, { c: CHARS[x.key], cards: x.cards.slice() }));
    Object.assign(g, { owner: s.owner.slice(), level: s.level.slice(), mochi: new Set(s.mochi), weather: Object.fromEntries(Object.entries(s.weather || {}).map(([gk, w]) => [gk, w.k ? (w.k === 'snow' ? { until: w.until } : { rain: 1 }) : w])),
      picnic: s.picnic, picnicN: s.picnicN, picnicOwner: s.picnicOwner, deck: s.deck.slice(), round: s.round, cur: s.cur, roundCap: s.roundCap || 0,
      fest: new Set(s.fest), rpsRecent: (s.rpsRecent || []).slice(), resumed: true });
    return g;
  }
  r(n) { return Math.floor(this.rng() * n); }
  shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = this.r(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  pickFestivals() {
    const sides = this.shuffle([0, 1, 2, 3]).slice(0, Math.min(4, CONFIG.festivals));
    const lands = sides.map(s => LANDS.filter(i => sideOf(i) === s));
    for (let t = 0; t < 200; t++) {
      const pick = lands.map(c => c[this.r(c.length)]);
      if (new Set(pick.map(i => B[i].g)).size === pick.length) return new Set(pick);
    }
    return new Set(lands.map(c => c[0]));
  }
  log(t) { this.io.log && this.io.log(t); }
  ev(t) { if (this.io.ev) this.io.ev(this, t); }
  who(p) { return josa(this.name(p), '이', '가'); }
  sfx(kind, p, o, i) { if (this.io.sfx) this.io.sfx(this, kind, p, o, i); }
  say(p, tag, vars, after = 0) { if (tag && this.io.say) this.io.say(this, p, tag, vars || {}, after); }
  name(p) { return this.P[p].c.name; }

  price(i) { return CONFIG.groups[B[i].g].price; }
  cum(i, lv = this.level[i]) { return this.price(i) * CONFIG.eco.cost[this.top][lv]; }
  upCost(i, lv = this.level[i]) { return this.cum(i, lv + 1) - this.cum(i, lv); }
  acqCost(i) { return Math.ceil(this.cum(i) * CONFIG.eco.acq); }
  pgAcqCost(o) { const A = CONFIG.eco.pgAcq; return A[Math.max(1, Math.min(this.pgCount(o), A.length - 1))]; }
  hName(i, lv) { return this.H.names[lv ?? this.level[i]]; }
  houseStory(i, lv = this.level[i]) {
    const o = this.owner[i], who = o >= 0 ? this.name(o) + '네 ' : '';
    if (lv >= this.top) return `${who}벽돌집. 셋째 돼지 집처럼 튼튼해서 큰바람에도 안 부서지고, 아무도 못 가져가요!`;
    if (lv === 2) return `${who}나무집. 둘째 돼지 집처럼 조금 튼튼해졌지만, 아직 친구가 사 갈 수 있어요.`;
    return `${who}지푸라기집. 첫째 돼지 집처럼 아직 약해서 친구가 사 갈 수 있어요.`;
  }
  groupCells(g) { return LANDS.filter(i => B[i].g === g); }
  pairName(g) { return `${CONFIG.groups[g].name} 짝(${this.groupCells(g).map(j => B[j].name).join('·')})`; }
  npcMochi(p) {
    const pl = this.P[p], E = CONFIG.eco, free = j => !this.mochi.has(j);
    const toTrap = (TRAP - pl.pos + N) % N;
    if (PLAYFUL.includes(pl.key) && free(TRAP) && !(toTrap >= 1 && toTrap <= 12) && this.rng() < 0.4) return TRAP;
    const mine = LANDS.filter(j => this.owner[j] === p && free(j));
    if (mine.length) return mine.reduce((a, b) => (this.toll(b).total > this.toll(a).total ? b : a));
    const ahead = [6, 5, 7].map(d => this.advance(pl.pos, d)).filter(free);
    const buy = ahead.find(j => this.owner[j] < 0 && ((B[j].t === 'land' && this.wantBuy(p, this.price(j))) || (B[j].t === 'pg' && this.wantBuy(p, E.pgPrice))));
    if (buy !== undefined) return buy;
    const ok = ahead.find(j => ['start', 'train', 'picnic', 'chance'].includes(B[j].t) || (B[j].t === 'coin' && B[j].amt > 0));
    if (ok !== undefined) return ok;
    if (free(TRAP)) return TRAP;
    for (let j = 0; j < N; j++) if (free(j)) return j;
    return -1;
  }
  weatherScore(p, g) { let v = 0; for (const j of this.groupCells(g)) { const o = this.owner[j]; if (o < 0) continue; const t = this.toll(j).total; v += o === p ? -t : t; } return v; }
  setWeather(p, g, k) {
    const E = CONFIG.eco;
    const w = this.weather[g] || (this.weather[g] = {}), pn = this.pairName(g);
    if (k === 'snow') {
      const more = !!w.until; w.until = Math.max(w.until || 0, this.round) + E.snowDays;
      this.log(more ? `${pn}에 눈이 더 쌓였어요! 이제 ${w.until - this.round}일 동안 이 짝은 세지 않고 건너뛰어요.` : `${pn}에 눈이 쌓였어요! ${E.snowDays}일 동안 이 짝은 세지 않고 건너뛰어요.`);
    } else {
      w.rain = (w.rain || 0) + 1;
      this.log((w.rain > 1 ? `${pn}에 비가 더 와요! 사용료를 ${w.rain}번 내야 비가 그쳐요.` : `${pn}에 비가 와요! 비가 그칠 때까지 사용료가 반값이에요.`) + (w.until ? ' 지금은 눈이 쌓여 있어서 눈이 녹은 뒤부터예요.' : ''));
    }
    this.ev(k === 'snow' ? `${CONFIG.groups[g].name} 짝에 눈이 쌓였어요` : `${CONFIG.groups[g].name} 짝에 비가 와요`);
    this.sfx(k, p);
  }
  async look(cells) { if (this.io.look) await this.io.look(this, [].concat(cells)); }
  async lookEnd(hold, pre) { if (this.io.lookEnd) await this.io.lookEnd(this, hold, pre); }
  hasMono(p, g) { return this.groupCells(g).every(i => this.owner[i] === p); }
  monoCount(p) { return CONFIG.groups.filter((_, g) => this.hasMono(p, g)).length; }
  pgCount(p) { return PGS.filter(i => this.owner[i] === p).length; }
  assets(p) { const a = []; for (let i = 0; i < N; i++) if (this.owner[i] === p) a.push(i); return a; }
  sellValue(i) {
    if (B[i].t === 'pg') return CONFIG.eco.pgSell;
    return Math.ceil(this.cum(i) * CONFIG.eco.sell);
  }
  spent(i) { return B[i].t === 'pg' ? CONFIG.eco.pgPrice : this.cum(i); }
  isLowest(p) { const al = this.P.filter(x => x.alive); if (al.length < 2 || !this.P[p].alive) return false; const w = this.wealth(p); return al.every(x => x.i === p || this.wealth(x.i) > w); }
  propVal(p) { return this.assets(p).reduce((s, i) => s + this.spent(i), 0); }
  easeOk(p) {
    if (!this.isLowest(p)) return false;
    const ot = this.P.filter(x => x.alive && x.i !== p), cells = q => this.assets(q).length;
    if (!ot.every(x => cells(x.i) >= cells(p) && this.propVal(x.i) >= this.propVal(p))) return false;
    return this.wealth(p) * 100 < (CONFIG.eco.lowGap ?? 100) * ot.reduce((s, x) => s + this.wealth(x.i), 0) / ot.length;
  }
  wealth(p) { return this.P[p].cash + this.assets(p).reduce((s, i) => s + this.spent(i), 0); }
  cardValue(k) { return CONFIG.eco.cardSell[k] || 0; }
  worth(p) { return this.P[p].cash + this.assets(p).reduce((s, i) => s + this.sellValue(i), 0) + this.P[p].cards.reduce((s, k) => s + this.cardValue(k), 0); }
  sellCard(p, j) { const pl = this.P[p], [k] = pl.cards.splice(j, 1), v = this.cardValue(k); pl.cash += v; this.log(`‘${CARD[k].title}’ 카드를 햇님 은행에 팔았어요. 도토리 ${v}개를 받았어요.`); this.sfx('sell', p); return v; }
  release(i) { this.owner[i] = -1; this.level[i] = 0; if (this.picnic === i) { this.picnic = -1; this.picnicN = 0; } }
  picnicMult() { return Math.min(this.picnicN + 1, CONFIG.bonus.picnicMax); }
  toll(i, levelOverride) {
    const E = CONFIG.eco;
    if (B[i].t === 'pg') { const o = this.owner[i]; const v = E.pgToll[o < 0 ? 0 : Math.min(this.pgCount(o), E.pgToll.length - 1)]; return { base: v, parts: [], total: v }; }
    const lv = levelOverride ?? this.level[i];
    const base = lv > 0 ? Math.ceil(this.cum(i, lv) * E.tollPct[lv === this.top ? 3 : lv] / 100) + Math.ceil(this.price(i) * (E.landPct || 0) / 100) : 0;
    const bon = []; const o = this.owner[i];
    if (o >= 0 && this.hasMono(o, B[i].g)) bon.push(['짝', CONFIG.bonus.mono]);
    if (this.fest.has(i)) bon.push(['축제', CONFIG.bonus.fest]);
    if (this.picnic === i) bon.push([`소풍×${this.picnicMult()}`, CONFIG.bonus.picnic * (this.picnicMult() - 1)]);
    let total = base; const parts = [];
    for (const [label, pct] of bon) {
      const add = Math.ceil((CONFIG.bonus.stack === 'mult' ? total : base) * pct) + (label === '짝' ? CONFIG.bonus.monoFlat || 0 : 0);
      total += add; parts.push({ label, amount: add });
    }
    const w = levelOverride === undefined && this.weather && this.weather[B[i].g];
    if (w && o >= 0 && (w.until || w.rain)) { const sn = !!w.until, cut = sn ? total : total - Math.ceil(total / 2); total -= cut; parts.push({ label: sn ? '눈' : '비', amount: -cut }); }
    return { base, parts, total };
  }
  tollIfOwned(i, p, lv = 1) { const o = this.owner[i], l0 = this.level[i]; this.owner[i] = p; this.level[i] = lv; const t = this.toll(i).total; this.owner[i] = o; this.level[i] = l0; return t; }
  wantBuy(p, price) { return this.P[p].cash - price >= this.thr(p, 'buy'); }
  lean(p) { return this.P[p].c.lean || null; }
  wantsOf(p, j) { return this.groupCells(B[j].g).some(k => k !== j && this.owner[k] === p); }
  npcBuy(p, i, pr) {
    const pl = this.P[p], C = CONFIG.npc, t = this.lean(p), left = pl.cash - pr, b = this.thr(p, 'buy'), pair = this.wantsOf(p, i);
    if (this.winCells(p).includes(i)) return true;
    if (t === 'spread') return pair || LANDS.filter(j => this.owner[j] === p).length < C.spreadN ? left >= b : left >= b + C.leanKeep;
    if (t === 'big') return pair ? true : pr > pl.cash / 2 ? left >= b + C.leanKeep : left >= b;
    if (t === 'floor') return pair ? true : left >= Math.max(C.floor, b);
    return left >= b;
  }
  npcAcq(p, i, cost, completes) {
    const pl = this.P[p], C = CONFIG.npc, t = this.lean(p), left = pl.cash - cost, b = this.thr(p, 'acq');
    if (completes || this.winCells(p).includes(i)) return true;
    if (this.breaker(p) && this.inPair(i)) return true;
    if (t === 'spread') return left >= b + C.leanKeep;
    if (t === 'pick') return this.level[i] === 1 ? left >= b + C.leanKeep : left >= b;
    if (t === 'big') return cost > pl.cash / 2 ? left >= b + C.leanKeep : left >= b;
    if (t === 'floor') return left >= Math.max(C.floor, b);
    return left >= b;
  }
  npcPg(p, cost, acq) {
    const pl = this.P[p], C = CONFIG.npc, t = this.lean(p), left = pl.cash - cost, b = this.thr(p, acq ? 'acq' : 'buy');
    if (t === 'pg' || (acq && t === 'spread')) return left >= b + C.leanPg;
    if (t === 'floor') return left >= Math.max(C.floor, b);
    return left >= b;
  }
  inPair(i) { const o = this.owner[i]; return o >= 0 && B[i].t === 'land' && this.hasMono(o, B[i].g); }
  breaker(p) { return this.P[p].c.spoil === 'break'; }
  snowed(i) { const w = this.weather[B[i].g]; return !!(w && w.until); }
  breakDest(p, fee = 0) {
    const pl = this.P[p];
    const l = LANDS.filter(i => this.owner[i] >= 0 && this.owner[i] !== p && this.P[this.owner[i]].alive && this.level[i] < this.top && !this.snowed(i) && this.inPair(i) && pl.cash - fee >= this.toll(i).total + this.acqCost(i));
    return l.length ? l.reduce((a, b) => (this.toll(b).total > this.toll(a).total ? b : a)) : undefined;
  }
  leaderOther(p) { let best = -1, bw = -1; for (const x of this.P) if (x.alive && x.i !== p) { const w = this.wealth(x.i); if (w > bw) { bw = w; best = x.i; } } return best; }
  pickT(p, list, val, brk) {
    const by = this.P[p].c.block || 'big', best = l => l.reduce((a, b) => (val(b) > val(a) ? b : a));
    if (brk && this.breaker(p)) { const l = list.filter(brk); if (l.length) return best(l); }
    if (by === 'leader') { const L = this.leaderOther(p), l = list.filter(i => this.owner[i] === L); if (l.length) return best(l); }
    if (by === 'mine') {
      const l = list.filter(i => B[i].t === 'land' && this.wantsOf(p, i)); if (l.length) return best(l);
      const foes = new Set(LANDS.filter(i => this.owner[i] >= 0 && this.owner[i] !== p && this.wantsOf(p, i)).map(i => this.owner[i]));
      const l2 = list.filter(i => foes.has(this.owner[i])); if (l2.length) return best(l2);
    }
    return best(list);
  }
  winCells(p, spare = 0) {
    const pl = this.P[p], E = CONFIG.eco, cash = pl.cash - spare, out = [];
    const can = i => {
      const o = this.owner[i]; if (o === p) return false;
      if (B[i].t === 'land' && this.weather[B[i].g] && this.weather[B[i].g].until) return false;
      if (o < 0) return cash >= (B[i].t === 'pg' ? E.pgPrice : this.price(i));
      if (!this.P[o].alive || (B[i].t === 'land' && this.level[i] === this.top)) return false;
      const toll = B[i].t === 'pg' ? E.pgToll[Math.min(this.pgCount(o), E.pgToll.length - 1)] : this.toll(i).total;
      return cash - toll >= (B[i].t === 'pg' ? this.pgAcqCost(o) : this.acqCost(i));
    };
    if (this.pgCount(p) === PGS.length - 1) for (const i of PGS) if (can(i)) out.push(i);
    if (this.monoCount(p) === CONFIG.win.mono - 1) for (const i of LANDS) {
      if (this.owner[i] === p || this.hasMono(p, B[i].g)) continue;
      if (this.groupCells(B[i].g).every(j => j === i || this.owner[j] === p) && can(i)) out.push(i);
    }
    return out.sort((a, b) => (this.owner[a] >= 0) - (this.owner[b] >= 0));
  }
  thr(p, kind, i) {
    const C = CONFIG.npc, t = this.lean(p);
    if (t === 'allin') return 0;
    const b = this.P[p].c[kind] === 'active' ? C.active : Math.max(C.passiveMin, Math.ceil(this.danger(p) * C.dangerK));
    if (kind !== 'up' || i == null) return b;
    const mono = this.hasMono(p, B[i].g);
    if (t === 'brick') return this.level[i] + 1 === this.top && !mono && !this.fest.has(i) ? b + C.leanKeep : b;
    if (t === 'big') return mono ? C.active : this.upCost(i) > this.P[p].cash / 2 ? b + C.leanKeep : b;
    if (t === 'floor') return mono ? C.active : Math.max(C.floor, b);
    return b;
  }
  danger(p) {
    let m = 0; const pos = this.P[p].pos;
    for (let d = 2; d <= 12; d++) { const i = (pos + d) % N, o = this.owner[i]; if (o >= 0 && o !== p && this.P[o].alive) m = Math.max(m, this.toll(i).total); }
    return m;
  }

  // ---- 컴퓨터 친구 판단 ----
  npcWood(p, i) {
    const pl = this.P[p], C = CONFIG.npc, t = this.lean(p);
    if (this.top !== 3 || this.level[i] !== 1) return false;
    const left = pl.cash - this.upCost(i);
    if (t === 'allin') return left >= 0;
    if (t === 'floor') return left >= C.floor + C.floorWood;
    if (left < C.woodKeep) return false;
    const pol = pl.c.pol, partner = this.groupCells(B[i].g).some(j => j !== i && this.owner[j] === p);
    return pol === 'T' || ((pol === 'M' || t === 'brick' || t === 'pg') && (partner || this.fest.has(i)));
  }
  cardBar(p, h = this.P[p].c.habit) {
    const t = LANDS.filter(i => this.owner[i] >= 0 && this.owner[i] !== p).map(i => this.toll(i).total).sort((a, b) => a - b);
    if (!t.length) return Infinity;
    return h === 'now' ? 1 : h === 'mid' ? t[t.length >> 1] : Math.ceil(t[t.length - 1] * 0.8);
  }
  risk(p, n) {
    const D = DIST[n], pos = this.P[p].pos; let e = 0;
    for (const s in D) {
      const i = this.advance(pos, +s), o = this.owner[i];
      if (o >= 0 && o !== p && this.P[o].alive && (B[i].t === 'land' || B[i].t === 'pg')) e += D[s] * this.toll(i).total;
    }
    return e;
  }
  has(p, k) { return this.P[p].cards.includes(k); }
  dropCard(p, k) { const c = this.P[p].cards; c.splice(c.indexOf(k), 1); }
  npcPre(p) {
    const pl = this.P[p];
    if (pl.trap > 0 || pl.train) return;
    const b = this.cardBar(p), e2 = this.risk(p, 2);
    if (b === Infinity || e2 < b * 0.5) return;
    const opt = [];
    if (this.has(p, 'dminus')) opt.push(['dminus', this.risk(p, 1)]);
    if (this.has(p, 'dplus')) opt.push(['dplus', this.risk(p, 3)]);
    if (this.has(p, 'skip')) opt.push(['skip', 0]);
    opt.sort((x, y) => x[1] - y[1]);
    if (opt.length && opt[0][1] < e2 * 0.6) this.useCard(p, opt[0][0]);
  }
  npcExtra(p) {
    const pl = this.P[p];
    if (pl.human || !pl.alive || this.over || pl.trap > 0 || pl.extraOn || !this.has(p, 'extra')) return;
    if (pl.c.habit === 'now' || this.risk(p, 2) < this.cardBar(p) * 0.3) this.useCard(p, 'extra');
  }
  useCard(p, k) {
    const pl = this.P[p], c = CARD[k];
    this.dropCard(p, k);
    if (k === 'extra') pl.extraOn = true;
    else if (k === 'dminus') pl.diceN = 1;
    else if (k === 'dplus') pl.diceN = 3;
    else if (k === 'skip') pl.skipNow = true;
    this.log(`‘${c.title}’ 카드를 썼어요!`); this.ev(`${this.who(p)} ‘${c.title}’ 카드를 썼어요`);
    this.say(p, k === 'skip' ? 'skipUse' : 'cardUse'); this.sfx('cardUse', p);
  }
  usable(p) {
    const pl = this.P[p], out = [];
    if (pl.trap > 0 || pl.diceN !== 2 || pl.skipNow) return out;
    for (const k of ['dminus', 'dplus', 'skip']) if (this.has(p, k)) out.push(k);
    return out;
  }
  async takeCard(p, k) {
    const pl = this.P[p];
    pl.cards.push(k);
    if (pl.cards.length <= CONFIG.eco.hand) { this.log('나중에 쓰려고 가방에 넣어 뒀어요.'); return; }
    let drop;
    if (pl.human) {
      drop = await this.io.pickList(this, p, `카드는 ${CONFIG.eco.hand}장까지예요! 하나를 햇님 은행에 팔아요. 무엇을 팔까요?`,
        pl.cards.map((c, j) => ({ v: j, label: CARD[c].title, sub: (j === pl.cards.length - 1 ? '방금 뽑았어요 · ' : '') + `팔면 🌰 ${this.cardValue(c)}` })), null);
    } else {
      drop = 0; pl.cards.forEach((c, j) => { if (KEEPVAL[c] < KEEPVAL[pl.cards[drop]]) drop = j; });
    }
    this.sellCard(p, drop);
    this.say(p, 'cardDrop');
  }
  rollDice(n = 2) { const d = []; for (let k = 0; k < n; k++) d.push(1 + this.r(6)); return d; }
  isAgain(d) { return d.length >= 2 && d.every(x => x === d[0]); }

  nearWin() {
    const out = [];
    for (const x of this.P) {
      if (!x.alive) continue;
      if (this.monoCount(x.i) === CONFIG.win.mono - 1) {
        const miss = [];
        CONFIG.groups.forEach((_, g) => {
          if (this.hasMono(x.i, g)) return;
          const cells = this.groupCells(g);
          const others = cells.filter(j => this.owner[j] !== x.i);
          if (others.length === 1 && (this.owner[others[0]] < 0 || this.level[others[0]] < this.top)) miss.push(others[0]);
        });
        if (miss.length) out.push({ p: x.i, cells: miss });
      }
      const pgMissing = PGS.filter(j => this.owner[j] !== x.i);
      if (pgMissing.length === 1) out.push({ p: x.i, cells: pgMissing });
    }
    return out;
  }

  // ---- 구경꾼 한마디 ----
  newStep() { this.coolW = this.lastW ?? -1; this.lastW = -1; this.chatUsed = false; this.diceChat = false; }
  watcher(...not) {
    if (this.chatUsed) return -1;
    const pool = this.P.filter(x => x.alive && !x.human && !not.includes(x.i) && x.i !== this.coolW);
    if (!pool.length) return -1;
    const subj = not[0] >= 0 ? this.P[not[0]].key : null, wts = pool.map(x => (rel(x.key, subj) ? 2 : 1));
    let r = this.rng() * wts.reduce((a, b) => a + b, 0), k = 0;
    while (k < pool.length - 1 && (r -= wts[k]) >= 0) k++;
    const w = pool[k].i; this.chatUsed = true; this.lastW = w; return w;
  }
  diceWatch(p, d) {
    if (this.diceChat) return;
    const s = d.reduce((a, b) => a + b, 0), twin = this.isAgain(d), tag = twin ? 'watchDbl' : s >= 10 ? 'watchHigh' : s <= 4 ? 'watchLow' : null;
    if (!tag || this.rng() > (twin ? 0.35 : 0.25)) return;
    const pool = this.P.filter(x => x.alive && !x.human && x.i !== p && x.i !== this.coolW);
    if (!pool.length) return;
    this.diceChat = true; this.say(pool[this.r(pool.length)].i, tag, { 상대: this.name(p), to: p }, 700);
  }
  dodgeCheck(p, from) {
    const pl = this.P[p], here = pl.pos, o = this.owner[here];
    if (o >= 0 && o !== p) return;
    const near = [];
    for (let i = (from + 1) % N; i !== here; i = (i + 1) % N) near.push(i);
    near.push((here + 1) % N, (here + 2) % N);
    const scary = near.filter(i => this.owner[i] >= 0 && this.owner[i] !== p && B[i].t === 'land' && this.toll(i).total >= Math.max(30, pl.cash * 0.3));
    if (scary.length && this.rng() < 0.6) {
      const isAhead = i => i === (here + 1) % N || i === (here + 2) % N, dkOf = arr => arr.every(isAhead) ? 'ahead' : arr.some(isAhead) ? null : 'passed';
      this.say(p, 'dodge', { dk: dkOf(scary) }, 300);
      const big = scary.reduce((x, y) => (this.toll(y).total > this.toll(x).total ? y : x)), o = this.owner[big];
      if (!this.P[o].human && this.P[o].alive && this.rng() < 0.5) this.say(o, 'ownerMiss', { 상대: this.name(p), to: p, dk: dkOf([big]) }, 900);
    }
  }
  placeWatch(p, i) {
    const ev = this.placeEv; this.placeEv = null;
    if (!ev || this.over || !this.P[p].alive || this.rng() > (ev.k === 'toll' ? 0.35 : 0.25)) return;
    const v = { 장소: B[i].name, 상대: this.name(p), to: p };
    if (this.rng() < 0.5) { if (this.io.benchPlace) this.io.benchPlace(this, p, v); return; }
    const w = this.watcher(p, ev.o ?? -1); if (w >= 0) this.say(w, 'placeWatch', v, 900);
  }
  watch(actor, tag = 'watch', other = -1, prob = 0.45, kind = null) {
    if (this.rng() > prob) return;
    const w = this.watcher(actor, other); if (w >= 0) this.say(w, tag, { 상대: this.name(actor), to: actor, kind }, 600);
  }
  banter(victim, kind, other = -1, prob = 0.55) {
    if (this.rng() > prob) return;
    const w = this.watcher(victim, other); if (w < 0) return;
    const v = this.P[victim], W = this.P[w], playful = PLAYFUL.includes(W.key), R = rel(W.key, v.key);
    const surprise = { ouch: 'watchOuch', steal: 'watchSteal', trap: 'watchTrap' }[kind];
    const [pT, pC] = v.human ? (R ? [0, 0.7] : [0.1, 0.6]) : R === 'rival' ? [0.5, 0.3] : R === 'pal' ? [0.15, 0.65] : playful ? [0.45, 0.2] : [0.15, 0.45];
    const r = this.rng(), tag = r < pT ? 'tease' : r < pT + pC ? 'comfort' : surprise;
    this.say(w, tag, { 상대: v.c.name, to: victim }, 600);
    if (tag !== surprise && v.alive && this.rng() < (R ? 0.7 : 0.5)) this.say(victim, tag === 'tease' ? 'retort' : 'thanks', { 상대: W.c.name, to: w }, 1400);
  }
  ranking() { return this.P.filter(x => x.alive).sort((a, b) => this.wealth(b.i) - this.wealth(a.i) || (a.rank ?? 9) - (b.rank ?? 9)).map(x => x.i); }
  topLine() {
    const R = this.ranking(); if (R.length < 2) return;
    const top = R[0], was = this.topWas;
    if (was === top) return;
    if (was != null && this.P[was].alive && this.wealth(top) - this.wealth(was) < Math.max(10, this.wealth(was) * 0.03)) return;
    this.topWas = top; const tp = this.P[top]; tp.rank = 0; tp.rankN = R.length;
    if (was == null || this.round < CONFIG.win.rankFrom || this.round - (tp.topAt ?? -9) < 2) return;
    tp.topAt = this.round;
    this.say(top, 'rankTop');
    if (this.rng() < 0.4) { const w = this.watcher(top); if (w >= 0) this.say(w, 'watchTop', { 상대: tp.c.name, to: top }, 800); }
    return top;
  }
  rankLine(p, quiet) {
    const pl = this.P[p], R = this.ranking(), n = R.length, me = R.indexOf(p), old = pl.rank, oldN = pl.rankN;
    pl.rank = me; pl.rankN = n;
    if (quiet || n < 2 || old == null || oldN !== n || me === old || me === 0 || this.round < CONFIG.win.rankFrom || (old === 0 && this.topWas === p)) return false;
    const tag = me === n - 1 ? 'rankLast' : me < old ? 'rankUp' : 'rankDown';
    if (this.round - (pl.rankAt ?? -9) < 2 || this.rng() > (tag === 'rankLast' ? 0.7 : 0.6)) return false;
    pl.rankAt = this.round; this.say(p, tag, { 등: me + 1 + '등' }); return true;
  }
  moodLine(p) {
    const pl = this.P[p];
    if (this.topLine() === p) { this.rankLine(p, true); return; }
    const nw = this.nearWin().filter(x => x.p === p);
    if (nw.length) {
      if (!pl.nearSaid) {
        pl.nearSaid = true;
        const cells = nw.flatMap(x => x.cells), pgs = cells.filter(j => B[j].t === 'pg'), lands = cells.filter(j => B[j].t !== 'pg');
        const pg = pgs.length && (!lands.length || this.rng() < 0.5), c = pg ? pgs[this.r(pgs.length)] : lands[this.r(lands.length)];
        const v = { 장소: B[c].name, 색: pg ? '' : CONFIG.groups[B[c].g].name };
        this.say(p, this.rng() < 0.7 ? (pg ? 'nearPg' : 'nearMono') : 'nearWin', v);
        if (this.rng() < 0.7) { const w = this.watcher(p); if (w >= 0) this.say(w, this.rng() < 0.7 ? (pg ? 'alarmPg' : 'alarmMono') : 'alarm', { ...v, 상대: pl.c.name, to: p }, 700); }
      }
      this.rankLine(p, true);
      return;
    }
    pl.nearSaid = false;
    if (this.rankLine(p)) return;
    const c = pl.cash, mark = Math.floor(c / 100) * 100;
    if (c >= 300 && mark > (pl.cashMark || 200)) {
      pl.cashMark = mark;
      if (this.rng() < 0.8) { this.say(p, 'cashUp', { 도토리: c }); if (this.rng() < 0.4) { const w = this.watcher(p); if (w >= 0) this.say(w, 'watchRich', { 상대: pl.c.name, to: p }, 700); } return; }
    }
    if (this.round < 3 || this.rng() > 0.35) return;
    if (c < 30) { this.say(p, 'broke'); return; }
    if (c < 60) { this.say(p, 'cashLow', { 도토리: c }); return; }
    const ranks = this.P.filter(x => x.alive).sort((a, b) => this.wealth(b.i) - this.wealth(a.i));
    const opts = [];
    if (c >= 300) opts.push('cashRich');
    if (ranks[0].i === p) opts.push('leading');
    else if (ranks[ranks.length - 1].i === p) opts.push('behind');
    const pick = opts.length ? opts[this.r(opts.length)] : null;
    if (pick && !((pick === 'leading' || pick === 'behind') && this.round < CONFIG.win.rankFrom)) this.say(p, pick, { 도토리: c });
  }

  checkWin(first = -1) {
    if (this.over) return true;
    if (this.anchor >= 0 && !this.P[this.anchor].alive) { this.over = { type: 'out', winner: -1 }; return true; }
    if (this.multi && !this.P.some(x => x.human && x.alive)) { this.over = { type: 'out', winner: -1 }; return true; }
    const alive = this.P.filter(x => x.alive);
    if (alive.length === 1) { this.over = { type: 'economy', winner: alive[0].i }; return true; }
    for (const x of (first >= 0 ? [...alive].sort((a, b) => (b.i === first) - (a.i === first)) : alive)) {
      if (this.monoCount(x.i) >= CONFIG.win.mono) { this.over = { type: 'mono', winner: x.i }; return true; }
      if (this.pgCount(x.i) === PGS.length) { this.over = { type: 'pg', winner: x.i }; return true; }
    }
    return false;
  }

  async run() {
    if (this.resumed) { if (this.io.resumeIntro) await this.io.resumeIntro(this); }
    else if (this.io.intro) await this.io.intro(this);
    while (!this.over) {
      const p = this.cur;
      if (this.P[p].alive) { if (this.io.save) this.io.save(this); await this.turn(p); }
      if (this.over) break;
      this.checkWin(); if (this.over) break;
      let n = p, wrapped = false;
      do { n = (n + 1) % this.P.length; if (n === 0) wrapped = true; } while (!this.P[n].alive);
      this.cur = n;
      if (wrapped) {
        this.round++;
        for (const g in this.weather) { const w = this.weather[g]; if (w.until && this.round >= w.until) { this.ev(`${CONFIG.groups[g].name} 짝에 쌓인 눈이 녹았어요`); delete w.until; if (!w.rain) delete this.weather[g]; this.log(`${this.pairName(+g)}의 눈이 녹았어요.` + (w.rain ? ' 이제 비가 와요.' : '')); const own = this.groupCells(+g).map(j => this.owner[j]).filter(o => o >= 0 && this.P[o].alive); if (own.length) this.say(own[this.r(own.length)], 'snowMelt'); } }
        if (CONFIG.win.roundLimit && this.round > CONFIG.win.roundLimit) {
          const w = this.P.filter(x => x.alive).sort((a, b) => this.wealth(b.i) - this.wealth(a.i) || b.cash - a.cash)[0];
          this.over = { type: 'limit', winner: w.i }; break;
        }
        if (this.roundCap && this.round > this.roundCap) { this.over = { type: 'cap', winner: -1 }; break; }
      }
    }
    if (this.io.gameOver) await this.io.gameOver(this);
    return this.over;
  }

  roll() { return this.rollDice(2); }

  async turn(p) {
    const pl = this.P[p];
    this.newStep();
    this.moodLine(p);
    pl.diceN = 2; pl.skipNow = false;
    if (this.io.turnStart) await this.io.turnStart(this, p);
    if (!pl.human) this.npcPre(p);
    if (this.over || !pl.alive) return;
    if (pl.trap > 0) {
      if (await this.trapTurn(p) !== 'free') {
        if (!this.over && pl.alive && this.io.endStep) await this.io.endStep(this, p, false);
        return this.afterTurn(p);
      }
      if (this.over || !pl.alive) return;
    }
    if (pl.train) {
      pl.train = false;
      if (B[pl.pos].t === 'train' && await this.trainTurn(p)) {
        if (!this.over && pl.alive && this.io.endStep) await this.io.endStep(this, p, false);
        return this.afterTurn(p);
      }
    }
    if (pl.skipNow) {
      pl.skipNow = false;
      if (this.io.endStep) await this.io.endStep(this, p, false);
      return this.afterTurn(p);
    }
    let dbl = 0;
    for (let first = true; ; first = false) {
      if (!first) this.newStep();
      const n = first ? pl.diceN : 2; pl.diceN = 2;
      const d = this.rollDice(n), sum = d.reduce((a, b) => a + b, 0), twin = this.isAgain(d);
      if (this.io.dice) await this.io.dice(this, p, d, { dbl });
      this.diceWatch(p, d);
      if (twin) {
        dbl++;
        if (dbl === 3) { this.log('쌍둥이 주사위 세 번! 함정으로 가요.'); this.say(p, 'dbl3'); await this.toTrap(p, true); if (this.io.endStep) await this.io.endStep(this, p, false); return this.afterTurn(p); }
        this.log(n === 3 ? '주사위 셋이 다 같아요! 한 번 더!' : '쌍둥이 주사위!');
      }
      const from = pl.pos;
      await this.walk(p, sum);
      this.dodgeCheck(p, from);
      await this.landOn(p);
      if (this.over || !pl.alive) return;
      const again = twin && pl.trap === 0 && !pl.train;
      if (this.io.endStep) await this.io.endStep(this, p, again);
      if (!again) break;
    }
    return this.afterTurn(p);
  }
  async afterTurn(p) {
    const pl = this.P[p];
    if (this.over || !pl.alive) return;
    while (pl.pendDraw > 0 && !this.over && pl.alive) { pl.pendDraw--; this.log('출발 선물로 깜짝 카드를 한 장 뽑아요!'); await this.onChance(p); }
    if (this.over || !pl.alive) return;
    if (!pl.human) this.npcExtra(p);
    else if (this.has(p, 'extra') && !pl.extraOn && !(pl.trap > 0)
      && await this.io.ask(this, p, '‘두 번 하기’ 카드를 쓸까요?', ['지금 한 차례 더 해요.', `가진 카드: ${pl.cards.map(c => CARD[c].title).join(' · ')}`])) this.useCard(p, 'extra');
    if (!pl.extraOn) return;
    pl.extraOn = false;
    this.log('‘두 번 하기’! 한 번 더 해요.');
    return this.turn(p);
  }

  async trapTurn(p) {
    const pl = this.P[p], E = CONFIG.eco;
    let ch;
    if (pl.human) {
      const pick = pl.trapPick; pl.trapPick = null;
      const opts = [];
      if (this.has(p, 'escape')) opts.push({ v: 'escape', label: '🪜 탈출권 쓰기' });
      if (pl.cash >= E.trapFee) opts.push({ v: 'pay', label: `🌰 ${E.trapFee} 내고 나가기` });
      opts.push({ v: 'roll', label: '🎲 쌍둥이 노리기' });
      if (pick === 'stay') ch = 'stay';
      else if (pick === 'out') ch = opts.length === 1 ? 'roll' : await this.io.choose(this, p, '함정에서 어떻게 나갈까요?', ['쌍둥이 주사위가 나오면 바로 나가요. 못 나오면 그대로 쉬어요.'], opts);
      else { opts.push({ v: 'stay', label: '안 굴리고 쉬기' });
        ch = await this.io.choose(this, p, `함정에 빠졌어요! (앞으로 ${pl.trap}번 더 쉬어요)`,
          ['쌍둥이 주사위가 나오면 바로 나가요.', '안 굴리고 쉬면 함정에 그대로 있어요. 앞길이 무서울 때!'], opts); }
    } else {
      const way = TRAP_WAY[pl.key] || '', b = way === 'go' ? Infinity : this.cardBar(p, way === 'keep' ? 'mid' : pl.c.habit === 'now' ? 'big' : pl.c.habit);
      ch = b < Infinity && this.risk(p, 2) >= b * 0.5 ? 'stay' : this.has(p, 'escape') ? 'escape' : way !== 'keep' && pl.cash >= CONFIG.npc.trapPayMin ? 'pay' : 'roll';
    }
    if (ch === 'stay') {
      pl.trap--;
      this.log(pl.trap > 0 ? `안 굴리고 쉬어요. (앞으로 ${pl.trap}번 더 쉬어요)` : '안 굴리고 쉬어요. 다음 차례에는 나갈 수 있어요.');
      this.say(p, 'trapStay'); return;
    }
    if (ch === 'escape') { this.dropCard(p, 'escape'); pl.trap = 0; this.log('함정 탈출권으로 나왔어요!'); this.ev(`${this.who(p)} 함정 탈출권을 쓰고 나왔어요`); this.say(p, 'trapOut'); this.sfx('good', p); }
    else if (ch === 'pay') { await this.pay(p, E.trapFee, -1, n => `탈출비로 도토리 ${n}개를 냈어요.`); pl.trap = 0; this.ev(`${this.who(p)} 도토리를 내고 함정에서 나왔어요`); this.say(p, 'trapPay'); this.sfx('good', p); }
    let n = 2;
    if (ch !== 'roll' && pl.human && (this.has(p, 'dminus') || this.has(p, 'dplus'))) {
      const opts = [{ v: 2, label: '🎲 그냥 굴리기' }];
      if (this.has(p, 'dminus')) opts.push({ v: 1, label: '주사위 하나 빼고 굴리기' });
      if (this.has(p, 'dplus')) opts.push({ v: 3, label: '주사위 하나 더 넣고 굴리기' });
      n = await this.io.choose(this, p, '함정에서 나가요! 어떻게 굴릴까요?', ['주사위 카드를 지금 쓸 수 있어요.'], opts);
      if (n !== 2) { this.useCard(p, n === 1 ? 'dminus' : 'dplus'); pl.diceN = 2; }
    }
    if (ch !== 'roll') { pl.diceN = n; return 'free'; }
    const d = this.rollDice(n), sum = d.reduce((a, b) => a + b, 0);
    if (this.io.dice) await this.io.dice(this, p, d, { trap: ch === 'roll', noAgain: true });
    if (ch === 'roll') {
      if (this.isAgain(d)) { pl.trap = 0; this.log('쌍둥이 주사위! 함정에서 나왔어요!'); this.ev(`${this.who(p)} 쌍둥이 주사위로 함정에서 나왔어요`); this.say(p, 'trapOut'); this.sfx('good', p); }
      else { pl.trap--; this.log(pl.trap > 0 ? `못 나왔어요. (앞으로 ${pl.trap}번 더 쉬어요)` : '못 나왔어요. 다음 차례에는 나갈 수 있어요.'); this.say(p, 'trapFail'); return; }
    }
    await this.walk(p, sum);
    await this.landOn(p);
  }

  lapOf(i, p = this.owner[i], lv = this.level[i], mono = p >= 0 && this.hasMono(p, B[i].g)) { const E = CONFIG.eco, v = E.lapHouse[lv === this.top ? 3 : lv] || 0; return mono ? v * E.lapMono : v; }
  lapPay(p) { const E = CONFIG.eco; let h = 0, b = 0, q = 0, amt = 0; for (let i = 0; i < N; i++) if (this.owner[i] === p) { if (B[i].t === 'pg') q++; else if (B[i].t === 'land' && this.level[i] > 0) { h++; if (this.level[i] === this.top) b++; amt += this.lapOf(i, p); } } return { h, b, q, amt: amt + q * q * E.lapPg }; }
  salary(p) { const L = this.lapPay(p); this.P[p].cash += CONFIG.eco.salary + L.amt; if (CONFIG.eco.startDraw) this.P[p].pendDraw = (this.P[p].pendDraw || 0) + 1; this.log(`출발을 지나서 용돈으로 도토리 ${CONFIG.eco.salary}개를 받았어요.`);
    if (L.amt) this.log(`${[L.h ? `집 ${L.h}채` : '', L.q ? `놀이터 ${L.q}곳` : ''].filter(Boolean).join(' · ')} 수당으로 도토리 ${L.amt}개를 더 받았어요.`);
    this.say(p, 'salary'); this.sfx('salary', p);
  }
  snowy(i) { const w = B[i].t === 'land' && this.weather[B[i].g]; return !!w && !!w.until && CONFIG.eco.snowMode === 'skip'; }
  advance(pos, n) { const dir = n < 0 ? -1 : 1; for (let k = 0; k < Math.abs(n); k++) do pos = (pos + dir + N) % N; while (this.snowy(pos)); return pos; }
  async walk(p, n, raw = false) {
    const pl = this.P[p], dir = n < 0 ? -1 : 1, steps = Math.abs(n);
    let skipped = false, left = steps;
    while (left > 0) {
      do {
        pl.pos = (pl.pos + dir + N) % N;
        if (dir > 0 && pl.pos === 0) this.salary(p);
        const snow = !raw && this.snowy(pl.pos);
        if (this.io.step) await this.io.step(this, p, steps, snow);
        if (snow) skipped = true; else break;
      } while (true);
      left--;
      if (!raw && this.mochi.has(pl.pos)) {
        this.mochi.delete(pl.pos);
        const cut = CONFIG.eco.mochiCut;
        if (left - cut <= 0) { this.log(`${B[pl.pos].name}의 찹쌀떡에 발이 쩍! 여기서 딱 멈췄어요.`); left = 0; this.say(p, 'mochiStop'); this.sfx('mochiStop', p); }
        else { this.log(`${B[pl.pos].name}의 찹쌀떡에 발이 끈적! ${KNUM[cut] || cut} 칸 덜 가요.`); left -= cut; this.say(p, 'mochiSlow'); this.sfx('mochiSlow', p); }
      }
    }
    if (skipped) { this.log('눈 쌓인 칸은 세지 않고 건너뛰었어요.'); this.say(p, 'snowPass'); }
  }
  async ride(p, dest) {
    const n = (dest - this.P[p].pos + N) % N;
    if (n) await this.walk(p, n, true); else if (this.io.jump) await this.io.jump(this, p);
  }
  async toTrap(p, quiet = false) {
    const pl = this.P[p]; pl.pos = TRAP; pl.trap = CONFIG.eco.trapTurns;
    if (this.io.jump) await this.io.jump(this, p);
    if (!quiet) this.say(p, 'trap'); this.sfx('bad', p); this.banter(p, 'trap', -1, 0.45);
  }

  async landOn(p) {
    await this.landMain(p);
  }
  async landMain(p) {
    const i = this.P[p].pos, c = B[i];
    if (this.io.arrive) await this.io.arrive(this, p, i);
    switch (c.t) {
      case 'land': this.placeEv = null; await this.onLand(p, i); return this.placeWatch(p, i);
      case 'pg': this.placeEv = null; await this.onPg(p, i); return this.placeWatch(p, i);
      case 'chance': return this.onChance(p);
      case 'sports': return this.onSports(p);
      case 'coin': return this.onCoin(p, i);
      case 'trap': this.P[p].trap = CONFIG.eco.trapTurns; this.log('함정에 빠졌어요!'); this.ev(`${this.who(p)} 함정에 빠졌어요`); this.say(p, 'trap'); this.sfx('bad', p); this.banter(p, 'trap', -1, 0.45); return;
      case 'train':
        this.P[p].train = true;
        this.log('기차역이에요. 다음 차례에 기차를 탈 수 있어요.'); this.say(p, 'trainStop'); return;
      case 'picnic': return this.onPicnic(p);
      default: return this.onStart(p);
    }
  }

  raise(p, i) {
    const lv = ++this.level[i], top = lv === this.top;
    this.say(p, top ? 'nice' : 'wood', { 장소: B[i].name });
    if (top) this.watch(p, 'watch', -1, 0.45, 'brick');
    this.ev(`${this.who(p)} ${B[i].name}에 ${josa(this.hName(i), '을', '를')} 지었어요`);
    this.sfx(top ? 'buildNice' : 'build', p, -1, i);
  }
  hRow(i, kind, p, x = {}) {
    const lv = this.level[i], o = this.owner[i], g = B[i].g;
    const r = { cell: i, kind, lv, tags: this.toll(i).parts.map(z => z.label), chips: [] };
    const chip = (t, k = '') => r.chips.push([t, k]);
    if (o >= 0 && o !== p) r.who = o;
    if (kind === 'up') {
      const to = x.to || lv + 1; r.to = to; r.toll = [this.toll(i).total, this.toll(i, to).total]; r.tollTo = p;
      r.lap = [this.lapOf(i, p, lv), this.lapOf(i, p, to)]; r.cost = x.cost;
      if (to === this.top) chip('못 사 가요', 'good');
    } else if (kind === 'give' || kind === 'mine') {
      r.toll = [this.toll(i).total]; r.tollTo = p; r.lap = [this.lapOf(i, p)];
      if (this.hasMono(p, g)) chip('내 짝이 깨져요', 'warn');
      if (kind === 'give' && this.groupCells(g).some(j => j !== i && this.owner[j] === x.to)) chip(`${this.name(x.to)} 짝이 돼요`);
    } else if (kind === 'get') {
      const a = x.a, oa = this.owner[a], theirPair = this.hasMono(o, g);
      this.owner[a] = o; this.owner[i] = p; const t = this.toll(i).total, pair = this.hasMono(p, g); this.owner[a] = oa; this.owner[i] = o;
      r.toll = [t]; r.tollTo = p; r.tags = r.tags.filter(z => z !== '짝');
      if (pair) chip('내 짝이 돼요', 'good');
      if (theirPair) chip(`${this.name(o)} 짝이 깨져요`);
    } else if (kind === 'wind') {
      r.to = lv - 1; r.toll = [this.toll(i).total, lv > 1 ? this.toll(i, lv - 1).total : 0]; r.tollTo = o;
      if (lv === 1 && this.hasMono(o, g)) chip(`${this.name(o)} 짝이 깨져요`);
    } else if (kind === 'pg') {
      r.toll = [this.toll(i).total]; r.tollTo = o; chip(`${this.name(o)} 놀이터 ${this.pgCount(o)}곳`);
    } else if (kind === 'picnic') {
      const keep = [this.picnic, this.picnicN, this.picnicOwner];
      if (this.picnic === i && this.picnicOwner === p) this.picnicN++; else this.picnicN = 1;
      this.picnic = i; this.picnicOwner = p; const t = this.toll(i).total, m = this.picnicMult();
      [this.picnic, this.picnicN, this.picnicOwner] = keep;
      r.toll = [this.toll(i).total, t]; r.tollTo = p; chip(keep[0] === i && keep[2] === p ? `소풍 ×${m}로!` : `소풍 ×${m}`, 'good');
    }
    return r;
  }
  upText(i) { const lv = this.level[i]; return `${this.hName(i)} → ${this.hName(i, lv + 1)} · 사용료 ${this.toll(i).total} → ${this.toll(i, lv + 1).total}`; }
  bestUp(hs) { return hs.reduce((a, b) => (this.level[b] * 100 + this.price(b) > this.level[a] * 100 + this.price(a) ? b : a)); }
  monoCheck(p, i, named = false) {
    const g = B[i].g;
    if (this.hasMono(p, g)) { const nm = CONFIG.groups[g].name; this.ev(`${this.who(p)} ${nm} 짝을 모았어요 (${this.monoCount(p)}/${CONFIG.win.mono})`); this.log(`${named ? josa(this.name(p), '이', '가') + ' ' : ''}${nm} 짝을 다 모았어요! (짝 ${this.monoCount(p)}/${CONFIG.win.mono})`); this.say(p, 'mono', { 색: nm }); this.watch(p, 'watch', -1, 0.45, 'mono'); this.sfx('mono', p, -1, i); }
  }

  async onLand(p, i) {
    const pl = this.P[p], o = this.owner[i], name = B[i].name, E = CONFIG.eco;
    const w = this.weather[B[i].g];
    if (w && w.until) { this.log(`${name}에 눈이 쌓여 있어서 아무 일 없이 지나가요. (${w.until - this.round}일 뒤에 녹아요)`); this.say(p, 'snowPass'); return; }
    if (o === -1) {
      const pr = this.price(i);
      if (pl.cash < pr) { this.log(`도토리가 모자라서 ${josa(name, '을', '를')} 살 수 없어요.`); this.say(p, 'cantBuy', { 장소: name }); return; }
      const g = B[i].g, cells = this.groupCells(g), have = cells.filter(j => this.owner[j] === p).length + 1;
      let lv;
      if (pl.human) {
        const row = l => `${this.H.names[l]}: 🌰 ${this.cum(i, l)} · 친구가 서면 사용료 ${this.tollIfOwned(i, p, l)} · 한 바퀴 수당 🌰 ${this.lapOf(i, p, l, have === cells.length)} · ${l >= this.top ? '아무도 못 사 가요' : `친구가 사 갈 때 🌰 ${this.cum(i, l) * E.acq}`}`;
        const wood = this.top === 3;
        const detail = [`가진 도토리 🌰 ${pl.cash} · ${CONFIG.groups[g].name} ${have}/${cells.length}` + (have === cells.length ? ' 짝 완성!' : ''),
          row(1), wood ? row(2) : null, this.fest.has(i) ? '🎉 축제 장소예요!' : null];
        if (wood) {
          const opts = [{ v: 1, label: `🛖 지푸라기집 (🌰 ${pr})` }];
          if (pl.cash >= this.cum(i, 2)) opts.push({ v: 2, label: ` 나무집까지 (🌰 ${this.cum(i, 2)})` });
          opts.push({ v: 0, label: '안 살래요' });
          lv = await this.io.choose(this, p, `${josa(name, '을', '를')} 살까요?`, detail, opts, { buy: i });
        } else lv = (await this.io.ask(this, p, `${josa(name, '을', '를')} 살까요?`, detail, { buy: i })) ? 1 : 0;
      } else lv = this.npcBuy(p, i, pr) ? 1 : 0;
      if (!lv) { this.log(`${josa(name, '은', '는')} 이번엔 안 살래요.`); if (!pl.human) this.say(p, 'skipBuy'); return; }
      pl.cash -= pr; this.owner[i] = p; this.level[i] = 1;
      if (!pl.human && this.npcWood(p, i)) lv = 2;
      if (lv === 2) {
        const c = this.upCost(i); pl.cash -= c; this.level[i] = 2;
        this.log(`${josa(name, '을', '를')} 사서 나무집까지 지었어요. 도토리 ${pr + c}개를 냈어요.`); this.ev(`${this.who(p)} ${josa(name, '을', '를')} 사서 나무집까지 지었어요`); this.say(p, 'buyWood', { 장소: name }); this.placeEv = { k: 'buy' };
      } else { this.log(`${josa(name, '을', '를')} 샀어요. 도토리 ${pr}개를 냈어요.`); this.ev(`${this.who(p)} ${name}에 ${josa(this.hName(i), '을', '를')} 지었어요`); this.say(p, have === cells.length ? 'buyPair' : this.fest.has(i) ? 'festBuy' : 'buy', { 장소: name }); this.placeEv = { k: 'buy' }; }
      this.sfx('build', p, -1, i);
      this.monoCheck(p, i); this.checkWin();
      return;
    }
    if (o === p) {
      const lv = this.level[i];
      if (lv < this.top) {
        const cost = this.upCost(i), nx = this.hName(i, lv + 1), top = lv + 1 === this.top;
        if (pl.cash < cost) { this.log(`내 집이에요. ${josa(nx, '을', '를')} 지을 도토리가 모자라요.`); this.say(p, 'cantUp', { 장소: name }); return; }
        const now = this.toll(i).total, after = this.toll(i, lv + 1).total;
        const yes = pl.human
          ? await this.io.ask(this, p, `${name}, ${ro(nx)} 지을까요?`, [`짓는 값 🌰 ${cost}`, `친구가 서면 사용료 ${now} → ${after}`,
              `한 바퀴 수당 🌰 ${this.lapOf(i, p)} → ${this.lapOf(i, p, lv + 1)}` + (top ? '' : ` · 친구가 사 갈 때 🌰 ${this.cum(i) * E.acq} → ${this.cum(i, lv + 1) * E.acq}`),
              top ? '셋째 돼지 집처럼 튼튼해서 큰바람에도 안 부서지고, 아무도 못 가져가요!' : '둘째 돼지 집처럼 조금 튼튼해져요. 한 번 더 지으면 벽돌집!'], { spend: 1 })
          : pl.cash - cost >= this.thr(p, 'up', i);
        if (yes) { pl.cash -= cost; this.log(`${name}에 ${josa(nx, '을', '를')} 지었어요! 도토리 ${cost}개를 냈어요.`); this.raise(p, i); }
        else this.log(`${josa(name, '은', '는')} 이번엔 그냥 둘래요.`);
      } else {
        this.log('내 벽돌집에 왔어요!'); this.say(p, 'home', { 장소: B[i].name }); this.placeEv = { k: 'home' };
      }
      return;
    }
    const op = this.P[o], T = this.toll(i);
    let rainEnd = false;
    if (w && w.rain) { if (--w.rain) this.log(`비 덕분에 사용료가 반값! 사용료를 ${w.rain}번 더 내면 비가 그쳐요.`); else { delete w.rain; if (!w.until) delete this.weather[B[i].g]; this.log('비 덕분에 사용료가 반값! 비가 그쳤어요.'); rainEnd = true; } }
    const paid = await this.payToll(p, o, T.total, i);
    if (rainEnd && paid && op.alive && !this.over) this.say(o, 'rainStop', {}, 900);
    if (!paid || this.over || !op.alive || !pl.alive || this.owner[i] !== o) return;
    if (this.level[i] === this.top) { this.log('벽돌집은 튼튼해서 못 사 와요.'); this.say(p, 'cantNice'); return; }
    const cost = this.acqCost(i);
    if (pl.cash < cost) return;
    const g = B[i].g, gname = CONFIG.groups[g].name;
    const completes = this.groupCells(g).every(j => j === i || this.owner[j] === p);
    let yes, up = false;
    if (pl.human) {
      const canUp = this.top === 3 && this.level[i] === 1 && pl.cash >= cost + this.upCost(i);
      const opts = [{ v: 1, label: `사 오기 (🌰 ${cost})` }];
      if (canUp) opts.push({ v: 2, label: `사 오고 나무집으로 올리기 (🌰 ${cost} + ${this.upCost(i)})` });
      opts.push({ v: 0, label: '안 사 올래요' });
      const v = await this.io.choose(this, p, `이 ${josa(this.hName(i), '을', '를')} 사 올까요?`, [
        `${this.name(o)}에게 🌰 ${cost}개를 주고 사 와요.` + (canUp ? ` 나무집으로 올리면 은행에 🌰 ${this.upCost(i)}개를 더 내요.` : '') + ` (가진 도토리 🌰 ${pl.cash})`, this.houseStory(i),
        `사 오면 친구가 서면 사용료 ${this.tollIfOwned(i, p, this.level[i])}` + (canUp ? ` · 나무집으로 올리면 ${this.tollIfOwned(i, p, 2)}` : ''),
        completes ? `사 오면 ${gname} 짝 완성!` : null], opts, { acq: i, o, cost, up: canUp ? this.upCost(i) : 0 });
      yes = v > 0; up = v === 2;
    } else yes = this.npcAcq(p, i, cost, completes);
    if (!yes) return;
    const house0 = this.hName(i);
    this.hold(p, op.i); pl.cash -= cost; op.cash += cost; this.owner[i] = p;
    if (!pl.human) up = this.npcWood(p, i);
    this.log(`${name} ${josa(house0, '을', '를')} 사 왔어요! ${this.name(o)}에게 도토리 ${cost}개를 줬어요.`); this.ev(`${this.who(p)} ${this.name(o)}네 ${name} ${josa(house0, '을', '를')} 사 왔어요`);
    this.say(p, 'acquire', { 상대: this.name(o), 장소: name, to: o }); this.say(o, 'acquired', { 상대: this.name(p), 장소: name, to: p }); this.sfx('acquire', p, o);
    if (this.io.exchange) await this.io.exchange(this, { kind: 'acq', from: p, to: o, amt: cost, i });
    if (up && this.owner[i] === p && pl.alive) {
      const c = this.upCost(i); pl.cash -= c;
      this.log(`${josa(name, '을', '를')} 나무집으로 올렸어요! 짓는 데 도토리 ${c}개를 썼어요.`); this.raise(p, i);
    }
    this.banter(o, 'steal', p, 0.45);
    this.monoCheck(p, i); this.checkWin();
  }
  async onCoin(p, i) {
    const c = B[i], pl = this.P[p];
    if (c.mini === 'tree') return this.onTree(p);
    if (c.amt > 0) { pl.cash += c.amt; this.log(`${c.name}! 도토리 ${c.amt}개를 주웠어요.`); this.say(p, 'coinUp', { 장소: c.name }); this.sfx('coinIn', p); }
    else {
      const mart = /마트/.test(c.name), c0 = pl.cash; if (mart) this.hold(p);
      await this.pay(p, -c.amt, -1, n => mart ? `마트에서 간식을 사느라 도토리 ${n}개를 썼어요.` : `${c.name}에서 도토리 ${n}개를 냈어요.`); this.say(p, 'coinDown', { 장소: c.name }); this.sfx('coinOut', p);
      if (c0 > pl.cash) this.ev(`${this.who(p)} ${mart ? '마트에서 간식을 샀어요' : `${c.name}에서 도토리 ${c0 - pl.cash}개를 냈어요`}`);
      if (mart && c0 > pl.cash && this.io.cardScene) await this.io.cardScene(this, { kind: 'mart', p, amt: c0 - pl.cash }); }
  }

  async payToll(p, o, total, i = -1) {
    const pl = this.P[p];
    const T0 = i >= 0 && B[i].t === 'land' ? this.toll(i) : null, steps = T0 && T0.total === total && T0.parts.some(x => x.amount > 0) ? { base: T0.base, parts: T0.parts.map(x => ({ label: x.label, amount: x.amount })) } : null;
    let eased = 0;
    if (CONFIG.eco.lowPct < 100 && o >= 0 && o !== p && total >= 2 && this.easeOk(p)) { eased = total - Math.ceil(total * CONFIG.eco.lowPct / 100); total -= eased; }
    const bar = pl.human ? 0 : total > pl.cash ? 1 : this.cardBar(p);
    const place = i >= 0 ? `${this.name(o)}네 ${B[i].t === 'pg' ? '놀이터' : this.hName(i)}` : this.name(o);
    const what = eased
      ? n => `${i >= 0 ? `${place}에 왔어요. ` : ''}재산이 제일 적어서 ${josa(this.name(o), '이', '가')} ${eased}개 덜 받았어요. 사용료로 도토리 ${n}개만 냈어요.` + (CONFIG.eco.lowBank ? ` 햇님 은행이 착한 일이라고 ${this.name(o)}에게 ${eased}개를 채워 줬어요.` : '')
      : n => i >= 0 ? `${place}에 왔어요. 사용료로 도토리 ${n}개를 냈어요.` : `${this.name(o)}에게 사용료로 도토리 ${n}개를 냈어요.`;
    if (pl.cards.includes('immune')) {
      const use = pl.human
        ? await this.io.ask(this, p, '공짜 사용권을 쓸까요?', [`사용료 🌰 ${total}개를 안 내요.`])
        : total >= bar;
      if (use) { pl.cards.splice(pl.cards.indexOf('immune'), 1); this.log(`공짜 사용권을 썼어요! ${place} 사용료 도토리 ${total}개를 안 내요.`); this.ev(`${this.who(p)} 공짜 사용권을 써서 사용료를 안 냈어요`); this.say(p, 'ticketUse'); this.sfx('good', p); return true; }
    }
    if (pl.cards.includes('half') && total >= 2) {
      const cut = Math.floor(total / 2);
      const use = pl.human
        ? await this.io.ask(this, p, '반값 사용권을 쓸까요?', [`사용료 🌰 ${total}개 대신 ${total - cut}개만 내요.`])
        : total >= Math.max(2, bar);
      if (use) { pl.cards.splice(pl.cards.indexOf('half'), 1); this.log('반값 사용권을 썼어요!'); this.ev(`${this.who(p)} 반값 사용권을 썼어요`); this.say(p, 'ticketUse'); this.sfx('good', p); total -= cut; }
    }
    const big = total >= 50 || total >= pl.cash / 2, small = !big && (total <= 10 || total * 10 <= pl.cash);
    const loan0 = pl.loaned, ok = await this.pay(p, total, o, what);
    if (!ok) return false;
    if (pl.loaned === loan0 && total > 0) this.ev(`${this.who(p)} ${this.name(o)}에게 사용료 ${total}개를 냈어요`);
    if (eased && CONFIG.eco.lowBank && this.P[o].alive) this.P[o].cash += eased;
    if (eased) { this.say(o, 'letGo', { 도토리: eased, 상대: this.name(p), to: p }); this.say(p, 'letThanks', { 상대: this.name(o), to: o }, 900); this.sfx('toll', p, o); }
    else {
      this.say(p, big ? 'bigToll' : small && this.rng() < 0.7 ? 'tollSmall' : 'payToll', { 도토리: total, 상대: this.name(o), to: o, 장소: i >= 0 ? B[i].name : undefined });
      if (i >= 0) this.placeEv = { k: 'toll', o };
      this.say(o, 'getToll', { 도토리: total, 상대: this.name(p), to: p }); this.sfx('toll', p, o);
    }
    if (this.io.exchange && total > 0) await this.io.exchange(this, { kind: 'toll', from: p, to: o, amt: total, eased, i, big, steps });
    if (big) this.banter(p, 'ouch', o, 0.7);
    return true;
  }

  async pay(p, amt, to, label) {
    const pl = this.P[p];
    if (amt <= 0) return true;
    if (to < 0) {
      const x = Math.min(amt, pl.cash); pl.cash -= x;
      this.log(paidText(label, x) + (x < amt ? ' (가진 만큼만)' : '')); return true;
    }
    if (pl.cash < amt) {
      if (this.worth(p) < amt) { if (await this.borrow(p, to, amt)) return true; await this.bankrupt(p, to, amt); return false; }
      let sold = 0;
      while (pl.cash < amt && pl.cards.length) {
        let j;
        if (pl.human) {
          j = await this.io.pickList(this, p, `도토리가 🌰 ${amt - pl.cash}개 모자라요. 카드를 팔까요?`,
            pl.cards.map((c, i) => ({ v: i, label: CARD[c].title, sub: `햇님 은행에 팔면 🌰 ${this.cardValue(c)}` })), this.assets(p).length ? '카드 말고 집을 팔게요' : null);
          if (j == null) break;
        } else { j = 0; pl.cards.forEach((c, i) => { if (KEEPVAL[c] < KEEPVAL[pl.cards[j]]) j = i; }); }
        this.sellCard(p, j); sold++;
      }
      if (pl.cash >= amt) { this.hold(p, to); pl.cash -= amt; this.P[to].cash += amt; this.log(paidText(label, amt)); if (sold) this.say(p, 'cardSell'); return true; }
      if (this.assets(p).reduce((s, i) => s + this.sellValue(i), 0) + pl.cash < amt) while (pl.cash < amt && pl.cards.length) this.sellCard(p, 0);
      const sel = pl.cash >= amt ? [] : pl.human ? await this.io.sell(this, p, amt) : this.autoSell(p, amt, 'cheap');
      let shown = 0;
      for (const i of sel) { const see = shown++ < 3; if (see) await this.look(i); const v = this.sellValue(i); pl.cash += v; this.log(`${josa(B[i].name, '을', '를')} 팔아서 도토리 ${v}개를 받았어요.`); this.ev(`${this.who(p)} ${josa(B[i].name, '을', '를')} 팔았어요`); this.release(i); if (see) await this.lookEnd(600); }
      if (sel.length) this.say(p, 'mustSell');
      if (pl.cash < amt) { await this.bankrupt(p, to, amt); return false; }
    }
    this.hold(p, to); pl.cash -= amt; this.P[to].cash += amt;
    this.log(paidText(label, amt));
    return true;
  }
  async borrow(p, to, amt) {
    const pl = this.P[p], E = CONFIG.eco;
    if (!pl.human || this.multi || pl.loaned || !E.borrow || to < 0) return false;
    if (this.io.borrow && !(await this.io.borrow(this, p, to, amt))) return false;
    for (const i of this.assets(p)) this.release(i);
    this.P[to].cash += amt; pl.cash = E.borrow; pl.loaned = true;
    this.log(`햇님 은행에서 빌렸어요. 땅과 집을 내놓고 도토리 ${E.borrow}개로 다시 시작해요!`); this.ev(`${this.who(p)} 햇님 은행에서 도토리 ${E.borrow}개를 빌렸어요`);
    this.say(p, 'borrow'); this.sfx('good', p);
    return true;
  }
  autoSell(p, amt, order) {
    const need = amt - this.P[p].cash;
    const list = this.assets(p).sort((a, b) => order === 'cheap' ? this.sellValue(a) - this.sellValue(b) : this.sellValue(b) - this.sellValue(a));
    const out = []; let s = 0;
    for (const i of list) { if (s >= need) break; out.push(i); s += this.sellValue(i); }
    return out;
  }
  async bankrupt(p, to, amt) {
    const pl = this.P[p], total = this.worth(p);
    for (const i of this.assets(p)) this.release(i);
    pl.cash = 0; pl.alive = false; pl.cards = []; pl.trap = 0; this.sfx('bad', p);
    if (to >= 0) this.P[to].cash += total;
    this.ev(`${this.name(p)}의 도토리가 바닥났어요`);
    this.log(`${this.name(p)}의 도토리가 바닥났어요.` + (to >= 0 ? ` ${this.name(to)}에게 남은 도토리 ${total}개를 주고 게임에서 빠져요.` : ' 게임에서 빠져요.'));
    this.say(p, 'bankrupt');
    { const pool = this.P.filter(x => x.alive && !x.human && x.i !== p); if (pool.length && this.rng() < 0.8) { const w = pool[this.r(pool.length)].i; this.say(w, 'watchBroke', { 상대: this.name(p), to: p }, 900); } }
    if (this.io.bankrupt) await this.io.bankrupt(this, p, to, total, amt);
    if (p === this.anchor) { this.over = { type: 'out', winner: -1 }; return; }
    this.checkWin();
  }

  async onPg(p, i) {
    const pl = this.P[p], o = this.owner[i], E = CONFIG.eco, name = B[i].name;
    if (o === -1) {
      if (pl.cash < E.pgPrice) { this.log(`도토리가 모자라서 ${josa(name, '을', '를')} 살 수 없어요.`); this.say(p, 'cantBuy', { 장소: name }); return; }
      const have = this.pgCount(p) + 1;
      const yes = pl.human
        ? await this.io.ask(this, p, `놀이터 ${josa(name, '을', '를')} 살까요?`, [`값 🌰 ${E.pgPrice} · 사면 남는 도토리 ${pl.cash - E.pgPrice}`, `놀이터 ${have}/${PGS.length} · 4개를 모두 모으면 승리!`], { pg: i, cost: E.pgPrice })
        : this.pgCount(p) === PGS.length - 1 || this.npcPg(p, E.pgPrice, false);
      if (!yes) { this.log(`${josa(name, '은', '는')} 이번엔 안 살래요.`); return; }
      pl.cash -= E.pgPrice; this.owner[i] = p; this.level[i] = 1;
      this.log(`놀이터 ${josa(name, '을', '를')} 샀어요! 도토리 ${E.pgPrice}개를 냈어요. (놀이터 ${this.pgCount(p)}/${PGS.length})`); this.ev(`${this.who(p)} 놀이터 ${josa(name, '을', '를')} 샀어요 (${this.pgCount(p)}/${PGS.length})`); this.sfx('build', p);
      this.say(p, 'pgBuy', { 장소: name }); this.placeEv = { k: 'buy' }; this.checkWin();
      return;
    }
    if (o === p) { this.log('내 놀이터예요.'); this.say(p, 'pgHome', { 장소: name }); this.placeEv = { k: 'home' }; return; }
    const n = this.pgCount(o), amt = E.pgToll[Math.min(n, E.pgToll.length - 1)];
    const paid = await this.payToll(p, o, amt, i);
    const op = this.P[o];
    if (!paid || this.over || !op.alive || !pl.alive || this.owner[i] !== o) return;
    const cost = this.pgAcqCost(o); if (pl.cash < cost) return;
    const wins = this.pgCount(p) + 1 === PGS.length;
    const yes = pl.human
      ? (await this.io.choose(this, p, `놀이터 ${josa(name, '을', '를')} 사 올까요?`, [`${this.name(o)}에게 🌰 ${cost}개를 주고 사 와요. (가진 도토리 🌰 ${pl.cash})`,
          wins ? `사 오면 놀이터 ${PGS.length}곳을 다 모아서 승리!` : `사 오면 놀이터 ${this.pgCount(p) + 1}/${PGS.length} · ${this.name(o)}의 놀이터는 ${n - 1}곳`],
          [{ v: 1, label: `사 오기 (🌰 ${cost})` }, { v: 0, label: '안 사 올래요' }], { pg: i, o, cost })) > 0
      : wins || this.npcPg(p, cost, true);
    if (!yes) return;
    this.hold(p, op.i); pl.cash -= cost; op.cash += cost; this.owner[i] = p;
    this.ev(`${this.who(p)} ${this.name(o)}네 놀이터 ${josa(name, '을', '를')} 사 왔어요 (${this.pgCount(p)}/${PGS.length})`);
    this.log(`놀이터 ${josa(name, '을', '를')} 사 왔어요! ${this.name(o)}에게 도토리 ${cost}개를 줬어요. (놀이터 ${this.pgCount(p)}/${PGS.length})`);
    this.say(p, 'pgBuy', { 장소: name }); this.say(o, 'pgLost', { 상대: this.name(p), 장소: name, to: p }); this.sfx('acquire', p, o);
    if (this.io.exchange) await this.io.exchange(this, { kind: 'acq', from: p, to: o, amt: cost, i });
    this.banter(o, 'steal', p, 0.45);
    this.checkWin();
  }

  draw(who) {
    if (!this.deck.length) {
      const held = {};
      this.P.forEach(x => x.alive && x.cards.forEach(c => { held[c] = (held[c] || 0) + 1; }));
      const d = [];
      for (const c of CONFIG.chance) for (let j = 0; j < c.n - (held[c.k] || 0); j++) d.push(c.k);
      this.deck = this.shuffle(d);
    }
    const WF = CONFIG.welfare, D = this.deck;
    if (WF && who != null && D.length > 1 && this.isLowest(who) && !WF.cards.includes(D[D.length - 1]) && this.rng() < WF.p) {
      let j = D.length - 2; while (j >= 0 && !WF.cards.includes(D[j])) j--;
      if (j >= 0) D.push(D.splice(j, 1)[0]);
    }
    const LB = CONFIG.leaderBlock;
    if (LB && who != null && this.round >= LB.from && D.length > 1) {
      const al = this.P.filter(x => x.alive && x.i !== who), w = this.wealth(who);
      if (al.length && al.every(x => w >= this.wealth(x.i) * LB.ratio)) {
        const g = LB.give ? D.lastIndexOf(LB.give) : -1;
        if (g >= 0 && g < D.length - 1) D.push(D.splice(g, 1)[0]);
        const top = D.length - 1;
        if (LB.cards.includes(D[top])) { let j = top - 1; while (j >= 0 && LB.cards.includes(D[j])) j--; if (j >= 0) [D[j], D[top]] = [D[top], D[j]]; }
      }
    }
    return D.pop();
  }

  async onChance(p) {
    const k = this.draw(p), card = CARD[k];
    this.log(`🎁 깜짝 카드 ‘${card.title}’${josa(card.title, '을', '를').slice(card.title.length)} 뽑았어요.`);
    this.ev(`${this.who(p)} ‘${card.title}’ 카드를 뽑았어요`);
    this.say(p, card.mood === 'bad' ? 'chanceBad' : 'chanceGood', { card: k, cardOnly: !card.mood || k === 'toTrap' || k === 'again' });
    if (this.io.notice) await this.io.notice(this, p, card);
    const miss = this.missWhy(p, k);
    if (miss) { this.ev(miss.why); if (miss.amt) this.say(p, 'cardMiss', { 도토리: miss.amt }); this.missSaid = true; if (this.io.cardScene) await this.io.cardScene(this, { kind: 'miss', p, k, ...miss }); }
    const mood = await this.applyCard(p, k); this.missSaid = false;
    const m = mood === undefined ? card.mood : mood;
    if (m) { this.sfx(m, p); if (m === 'good') this.watch(p, 'watch', -1, 0.3, 'card'); }
  }

  npcDest(p) {
    const pl = this.P[p], win = this.winCells(p);
    if (win.length) return win[0];
    if (this.breaker(p)) { const d = this.breakDest(p); if (d !== undefined) return d; }
    {
      const h = pl.c.ride, snow = i => this.weather[B[i].g] && this.weather[B[i].g].until, best = (l, v) => (l.length ? l.reduce((a, b) => (v(b) > v(a) ? b : a)) : undefined);
      let d;
      if (h === 'grow') d = best(LANDS.filter(i => this.owner[i] === p && this.level[i] < this.top && pl.cash >= this.upCost(i) && !snow(i)), i => (this.hasMono(p, B[i].g) ? 1000 : 0) + (this.fest.has(i) ? 500 : 0) + this.level[i] * 100 + this.price(i));
      if (h === 'take') d = best(LANDS.filter(i => this.owner[i] >= 0 && this.owner[i] !== p && this.P[this.owner[i]].alive && this.level[i] < this.top && !snow(i) && pl.cash >= this.toll(i).total + this.acqCost(i)), i => (this.wantsOf(p, i) ? 1000 : 0) + this.toll(i).total);
      if (d !== undefined) return d;
    }
    const pg = PGS.find(i => this.owner[i] < 0 && pl.cash >= CONFIG.eco.pgPrice);
    if (pg !== undefined) return pg;
    const em = LANDS.filter(i => this.owner[i] < 0 && pl.cash >= this.price(i) && !(this.weather[B[i].g] && this.weather[B[i].g].until));
    if (em.length) return em.reduce((a, b) => (this.price(b) > this.price(a) ? b : a));
    return 0;
  }
  async pickDest(p, title, card) {
    const pl = this.P[p];
    return pl.human ? this.io.pickCell(this, p, title, i => i !== pl.pos, { card }) : this.npcDest(p);
  }

  hold(...ids) { if (this.io.hold) this.io.hold(this, ids); }
  cardFriends(p, tag, ids) { const ws = ids.filter(i => i !== p && this.P[i].alive && !this.P[i].human); ws.forEach((w, k) => this.say(w, tag, { 상대: this.name(p), to: p, noCall: k > 0 }, 0)); return ws; }
  missWhy(p, k) {
    const pl = this.P[p], m = { why: '', amt: missOf(k) }, mineL = LANDS.filter(i => this.owner[i] === p && this.level[i] < this.top);
    switch (k) {
      case 'spot': if (this.picnic < 0) return { ...m, why: '아직 소풍 간 곳이 없어서 못 따라갔어요', lunch: true }; break;
      case 'toPg': if (!PGS.some(j => this.owner[j] < 0)) return { ...m, why: '빈 놀이터가 없어서 못 갔어요' }; break;
      case 'freeUp': if (!mineL.length) return { ...m, why: '더 지을 집이 없어서 못 지었어요' }; break;
      case 'halfUp': if (!mineL.some(i => pl.cash >= Math.ceil(this.upCost(i) / 2))) return { ...m, why: mineL.length ? '도토리가 모자라서 못 지었어요' : '더 지을 집이 없어서 못 지었어요' }; break;
      case 'brick': if (!mineL.length) return { ...m, why: '벽돌집으로 바꿀 집이 없어서 못 바꿨어요' }; break;
      case 'swap': {
        const theirsAll = LANDS.filter(i => this.owner[i] >= 0 && this.owner[i] !== p && this.level[i] < this.top);
        const mineOk = mineL.filter(i => theirsAll.some(j => this.level[j] === this.level[i]));
        if (!mineOk.length) return { ...m, why: mineL.length ? '친구에게 같은 집이 없어서 못 바꿨어요' : '바꿀 수 있는 집이 없어서 못 바꿨어요' };
        if (!pl.human) { const theirs = theirsAll.filter(j => mineL.some(i => this.level[i] === this.level[j]));
          const b = theirs.reduce((x, y) => (this.spent(y) > this.spent(x) || (this.spent(y) === this.spent(x) && this.price(y) > this.price(x)) ? y : x));
          const a = mineL.filter(i => this.level[i] === this.level[b]).reduce((x, y) => (this.price(y) < this.price(x) ? y : x));
          if (this.price(a) >= this.price(b)) return { why: '바꿀 만한 집이 없어서 그냥 뒀어요', amt: 0 }; }
        break;
      }
      case 'wind': if (!LANDS.some(i => this.owner[i] >= 0 && this.owner[i] !== p && this.level[i] < this.top)) return { ...m, why: '바람을 불 집이 없어서 못 불었어요' }; break;
      case 'pgInvite': {
        const list = PGS.filter(i => this.owner[i] >= 0 && this.owner[i] !== p);
        if (list.length && this.pgCount(p) === PGS.length - 1) return { ...m, why: '마지막 놀이터는 열쇠로 못 가져와요' };
        if (!list.length) return { ...m, why: '가져올 놀이터가 없어서 못 가져왔어요' };
        if (pl.cash < CONFIG.npc.inviteCost) return { ...m, why: '도토리가 모자라서 못 가져왔어요' };
        break;
      }
    }
    return null;
  }
  missSay(p, m) { if (!this.missSaid) this.say(p, 'cardMiss', { 도토리: m }); }
  async applyCard(p, k) {
    const pl = this.P[p], E = CONFIG.eco;
    const others = this.P.filter(x => x.alive && x.i !== p);
    switch (k) {
      case 'gain20': pl.cash += 20; this.log('도토리 20개를 주웠어요.'); return;
      case 'spot': {
        if (this.picnic < 0) { const m = missOf(k); pl.cash += m; this.log(`아직 소풍 간 곳이 없어요. 도시락값으로 도토리 ${m}개를 받았어요.`); this.missSay(p, m); return 'good'; }
        const d = this.picnic, mine = this.owner[d] === p;
        this.log(`🧺 ${ro(B[d].name)} 따라가요!`);
        await this.ride(p, d); await this.landOn(p);
        return mine ? 'good' : undefined;
      }
      case 'gift5': { let s = 0; const mv = []; this.hold(p, ...others.map(x => x.i)); for (const x of others) { const v = Math.min(5, x.cash); x.cash -= v; s += v; mv.push({ from: x.i, to: p, amt: v }); } pl.cash += s; this.log(`친구들이 생일 선물로 도토리 ${s}개를 줬어요.`); this.ev(`${this.who(p)} 생일 선물로 도토리 ${s}개를 받았어요`);
        const w = this.cardFriends(p, 'giftGive', mv.filter(m => m.amt > 0).map(m => m.from)); if (this.io.cardScene) await this.io.cardScene(this, { kind: 'gift', p, mv, spk: w }); else if (this.io.chipFlow) await this.io.chipFlow(this, mv); return; }
      case 'treat5': { let s = 0; const mv = []; this.hold(p, ...others.map(x => x.i)); for (const x of others) { const v = Math.min(5, pl.cash); pl.cash -= v; x.cash += v; s += v; mv.push({ from: p, to: x.i, amt: v }); } this.log(`다과회를 열어서 도토리 ${s}개를 썼어요.`); this.ev(`${this.who(p)} 다과회를 열어서 도토리 ${s}개를 썼어요`);
        const w = this.cardFriends(p, 'treatGot', mv.filter(m => m.amt > 0).map(m => m.to)); if (this.io.cardScene) await this.io.cardScene(this, { kind: 'treat', p, mv, spk: w }); else if (this.io.chipFlow) await this.io.chipFlow(this, mv); return; }
      case 'toStart': await this.ride(p, 0); await this.landOn(p); return;
      case 'fwdR': case 'backR': {
        const n = 1 + this.r(12);
        if (this.io.bigDie) await this.io.bigDie(this, p, n);
        this.log(`${k === 'fwdR' ? '앞으로' : '뒤로'} ${n}칸!`); this.say(p, k === 'fwdR' ? 'fwdDie' : 'backDie');
        await this.walk(p, k === 'fwdR' ? n : -n); await this.landOn(p); return;
      }
      case 'anywhere': { const d = await this.pickDest(p, '가고 싶은 칸을 눌러요', k); await this.ride(p, d); await this.landOn(p); return; }
      case 'toPicnic': await this.ride(p, PICNIC); await this.landOn(p); return;
      case 'toPg': {
        const em = PGS.filter(j => this.owner[j] < 0);
        if (!em.length) { { const m = missOf(k); pl.cash += m; this.log(`빈 놀이터가 없어서 도토리 ${m}개를 받았어요.`); this.missSay(p, m); } return 'good'; }
        const d = em.reduce((a, b) => (((b - pl.pos + N) % N || N) < ((a - pl.pos + N) % N || N) ? b : a)); await this.ride(p, d); await this.landOn(p); return;
      }
      case 'toTrap': await this.toTrap(p); return null;
      case 'again': {
        const d = this.rollDice(2);
        if (this.io.dice) await this.io.dice(this, p, d, { again: true });
        await this.walk(p, d[0] + d[1]); await this.landOn(p); return null;
      }
      case 'freeUp': {
        const hs = LANDS.filter(i => this.owner[i] === p && this.level[i] < this.top);
        if (!hs.length) { { const m = missOf(k); pl.cash += m; this.log(`더 지을 집이 없어서 도토리 ${m}개를 받았어요.`); this.missSay(p, m); } return; }
        const i = pl.human
          ? await this.io.pickList(this, p, '한 단계 더 지을 곳을 골라요', hs.map(i => ({ v: i, label: `${B[i].icon} ${B[i].name}`, sub: this.upText(i), row: this.hRow(i, 'up', p, { cost: 0 }) })), null, k)
          : this.bestUp(hs);
        await this.look(i); this.log(`${B[i].name}에 공짜로 ${josa(this.hName(i, this.level[i] + 1), '을', '를')} 지었어요!`); this.raise(p, i); await this.lookEnd(); return null;
      }
      case 'give': {
        if (this.isLowest(p)) { this.log('내가 재산이 가장 적어서 그냥 지나가요.'); return null; }
        const al = others; if (!al.length) return null;
        const low = al.reduce((a, b) => (this.wealth(b.i) < this.wealth(a.i) ? b : a)), to = this.name(low.i);
        const hs = LANDS.filter(i => this.owner[i] === p && this.level[i] < this.top);
        if (!hs.length) {
          const v = Math.min(20, pl.cash); this.hold(p, low.i); pl.cash -= v; low.cash += v;
          this.log(`줄 집이 없어서 ${to}에게 도토리 ${v}개를 줬어요.`); this.ev(`${this.who(p)} ${to}에게 도토리 ${v}개를 줬어요`);
          pl.cash += 10; this.log('햇님 은행이 착한 일 도토리 10개를 줬어요.');
          if (v > 0 && this.io.cardScene) await this.io.cardScene(this, { kind: 'acornGive', p, o: low.i, amt: v });
        } else {
          let i;
          if (pl.human) i = await this.io.pickList(this, p, `${to}에게 줄 집을 골라요`, hs.map(i => ({ v: i, label: `${B[i].icon} ${B[i].name}`, sub: `${this.hName(i)} · ${CONFIG.groups[B[i].g].name} · 들인 도토리 ${this.spent(i)}`, row: this.hRow(i, 'give', p, { to: low.i }) })), null, k);
          else { const keep = hs.filter(i => !this.hasMono(p, B[i].g)); i = (keep.length ? keep : hs).reduce((a, b) => (this.spent(b) < this.spent(a) ? b : a)); }
          await this.look(i); this.owner[i] = low.i;
          this.ev(`${this.who(p)} ${to}에게 ${B[i].name} ${josa(this.hName(i), '을', '를')} 줬어요`);
          this.log(`${to}에게 ${B[i].name}의 ${josa(this.hName(i), '을', '를')} 줬어요.`);
          this.say(low.i, 'houseGot', { 상대: this.name(p), to: p }, 800); this.sfx('good', low.i);
          this.hold(p); pl.cash += 10; this.log('햇님 은행이 착한 일 도토리 10개를 줬어요.');
          if (this.io.cardScene) await this.io.cardScene(this, { kind: 'give', p, o: low.i, i, bank: 10 });
          this.monoCheck(low.i, i, true); await this.lookEnd();
        }
        this.checkWin(); return null;
      }
      case 'halfUp': {
        const half = i => Math.ceil(this.upCost(i) / 2);
        const hs = LANDS.filter(i => this.owner[i] === p && this.level[i] < this.top && pl.cash >= half(i));
        if (!hs.length) { { const m = missOf(k); pl.cash += m; this.log(`반값으로 지을 수 있는 집이 없어서 도토리 ${m}개를 받았어요.`); this.missSay(p, m); } return; }
        const i = pl.human
          ? await this.io.pickList(this, p, '반값에 한 단계 더 지을 곳을 골라요', hs.map(i => ({ v: i, label: `${B[i].icon} ${B[i].name} · 🌰 ${half(i)}`, sub: this.upText(i), row: this.hRow(i, 'up', p, { cost: half(i) }) })), '안 지을래요', k)
          : this.bestUp(hs);
        if (i == null) { this.log('반값 짓기를 쓰지 않았어요.'); return null; }
        const c = half(i); pl.cash -= c;
        await this.look(i); this.log(`${B[i].name}에 도토리 ${c}개로 ${josa(this.hName(i, this.level[i] + 1), '을', '를')} 지었어요!`); this.raise(p, i); await this.lookEnd(); return null;
      }
      case 'brick': {
        const hs = LANDS.filter(i => this.owner[i] === p && this.level[i] < this.top);
        if (!hs.length) { { const m = missOf(k); pl.cash += m; this.log(`벽돌집으로 바꿀 집이 없어서 도토리 ${m}개를 받았어요.`); this.missSay(p, m); } return; }
        const i = pl.human
          ? await this.io.pickList(this, p, '벽돌집으로 바꿀 집을 골라요', hs.map(i => ({ v: i, label: `${B[i].icon} ${B[i].name}`, sub: `${this.hName(i)} → ${this.hName(i, this.top)} · 사용료 ${this.toll(i).total} → ${this.toll(i, this.top).total}`, row: this.hRow(i, 'up', p, { to: this.top, cost: 0 }) })), null, k)
          : hs.reduce((a, b) => (this.price(b) > this.price(a) ? b : a));
        this.log(`사랑의 벽돌집! ${B[i].name}의 ${josa(this.hName(i), '이', '가')} ${josa(this.hName(i, this.top), '이', '가')} 됐어요!`);
        await this.look(i); this.level[i] = this.top - 1; this.raise(p, i); await this.lookEnd(); return null;
      }
      case 'swap': {
        const mine = LANDS.filter(i => this.owner[i] === p && this.level[i] < this.top);
        const theirsAll = LANDS.filter(i => this.owner[i] >= 0 && this.owner[i] !== p && this.level[i] < this.top);
        const can = i => theirsAll.some(j => this.level[j] === this.level[i]);
        const mineOk = mine.filter(can);
        if (!mineOk.length) { const m = missOf(k); pl.cash += m; this.log(`바꿀 수 있는 집이 없어서 도토리 ${m}개를 받았어요.`); this.missSay(p, m); return; }
        let a, b;
        if (pl.human) {
          a = await this.io.pickList(this, p, '줄 집을 골라요 (내 집)', mineOk.map(i => ({ v: i, label: `${B[i].icon} ${B[i].name}`, sub: `${this.hName(i)} · ${CONFIG.groups[B[i].g].name} · 사용료 🌰 ${this.toll(i).total}`, row: this.hRow(i, 'mine', p) })), '안 바꿀래요', k);
          if (a == null) { this.log('바꾸지 않았어요.'); return null; }
          const theirs = theirsAll.filter(j => this.level[j] === this.level[a]);
          b = await this.io.pickList(this, p, `받을 집을 골라요 (친구의 ${this.hName(a)})`, theirs.map(i => {
            const o2 = this.owner[i]; this.owner[a] = o2; this.owner[i] = p; const t = this.toll(i).total, pair = this.hasMono(p, B[i].g); this.owner[a] = p; this.owner[i] = o2;
            return { v: i, label: `${B[i].icon} ${B[i].name}`, sub: `${this.P[o2].c.face} ${CONFIG.groups[B[i].g].name} · 사용료 🌰 ${t}${pair ? ' · 짝 완성!' : ''}`, row: this.hRow(i, 'get', p, { a }) }; }), '안 바꿀래요', k);
          if (b == null) { this.log('바꾸지 않았어요.'); return null; }
        } else {
          const theirs = theirsAll.filter(j => mine.some(i => this.level[i] === this.level[j]));
          b = this.pickT(p, theirs, y => this.spent(y) * 100 + this.price(y) + (this.wantsOf(p, y) ? 1e5 : 0), y => this.inPair(y));
          a = mine.filter(i => this.level[i] === this.level[b]).reduce((x, y) => (this.price(y) < this.price(x) ? y : x));
          if (this.price(a) >= this.price(b)) { this.log('바꿀 만한 집이 없어서 그냥 둬요.'); return null; }
        }
        const o = this.owner[b];
        const ta0 = this.toll(a).total, tb0 = this.toll(b).total, offA = this.hasMono(p, B[a].g), offB = this.hasMono(o, B[b].g);
        this.owner[a] = o; this.owner[b] = p;
        const ta1 = this.toll(a).total, tb1 = this.toll(b).total, dp = tb1 - ta0, dO = ta1 - tb0;
        const mono = { a: this.hasMono(o, B[a].g) ? 'on' : offA ? 'off' : '', b: this.hasMono(p, B[b].g) ? 'on' : offB ? 'off' : '' };
        this.ev(`${this.who(p)} ${josa(this.name(o), '과', '와')} 집을 바꿨어요 (${B[a].name} ↔ ${B[b].name})`);
        this.log(`${B[a].name} ↔ ${B[b].name}: ${this.name(o)}${josa(this.name(o), '과', '와').slice(-1)} ${this.hName(b)}을 바꿨어요!`);
        this.say(p, dp < 0 ? 'swapDown' : 'swap', { 상대: this.name(o), 장소: B[b].name, to: o });
        this.say(o, dO > 0 ? 'swappedUp' : dO < 0 ? 'swappedDown' : 'swapped', { 상대: this.name(p), 장소: dO > 0 ? B[a].name : B[b].name, to: p }); this.sfx('swap', p, o, b);
        if (this.io.cardScene) await this.io.cardScene(this, { kind: 'swap', p, o, a, b, ta0, tb0, ta1, tb1, mono });
        this.monoCheck(p, b); this.monoCheck(o, a, true); this.checkWin(p); return null;
      }
      case 'wind': {
        const list = LANDS.filter(i => this.owner[i] >= 0 && this.owner[i] !== p && this.level[i] < this.top);
        if (!list.length) { { const m = missOf(k); pl.cash += m; this.log(`바람이 불 집이 없어서 도토리 ${m}개를 받았어요.`); this.missSay(p, m); } return; }
        const i = pl.human
          ? await this.io.pickList(this, p, '후~ 바람을 불 집을 골라요', list.map(i => ({ v: i, label: `${B[i].icon} ${B[i].name}`, sub: `${this.P[this.owner[i]].c.face} ${this.hName(i)} → ${this.level[i] > 1 ? this.hName(i, this.level[i] - 1) : '날아가요'}`, row: this.hRow(i, 'wind', p) })), '안 불래요', k)
          : this.pickT(p, list, y => this.spent(y) * 100 + this.price(y), y => this.level[y] === 1 && this.inPair(y));
        if (i == null) { this.log('바람을 불지 않았어요.'); return null; }
        const o = this.owner[i], before = this.sellValue(i), was = this.hName(i), g = B[i].g, hadMono = this.hasMono(o, g);
        await this.look(i); this.sfx('wind', p, o, i);
        if (this.level[i] > 1) {
          this.level[i]--;
          const back = before - this.sellValue(i); this.P[o].cash += back;
          this.ev(`${this.name(o)}네 ${B[i].name} ${was}이 바람에 ${josa(this.hName(i), '이', '가')} 됐어요`);
          this.log(`후~ ${this.name(o)}의 ${B[i].name} ${was}이 ${josa(this.hName(i), '이', '가')} 됐어요. 부서진 집 재료는 도토리 ${back}개어치예요. ${josa(this.name(o), '이', '가')} 주워 갔어요.`);
        } else {
          this.release(i); this.P[o].cash += before;
          this.ev(`${this.name(o)}네 ${B[i].name} ${was}이 바람에 날아갔어요`);
          this.log(`후~ ${this.name(o)}의 ${B[i].name} ${was}이 날아갔어요! 부서진 집 재료는 도토리 ${before}개어치예요. ${josa(this.name(o), '이', '가')} 주워 갔어요.`);
          if (hadMono) this.log(`${CONFIG.groups[g].name} 짝이 풀렸어요.`);
        }
        this.say(p, 'wind', { 상대: this.name(o), 장소: B[i].name, to: o }); this.say(o, 'blown', { 상대: this.name(p), 장소: B[i].name, to: p });
        await this.lookEnd(900, 700);
        return null;
      }
      case 'pgInvite': {
        const cost = CONFIG.npc.inviteCost;
        const list = PGS.filter(i => this.owner[i] >= 0 && this.owner[i] !== p);
        if (list.length && this.pgCount(p) === PGS.length - 1) { const m = missOf(k); pl.cash += m; this.log(`마지막 놀이터는 열쇠로 못 가져와요. 도토리 ${m}개를 받았어요.`); this.missSay(p, m); return; }
        if (!list.length || pl.cash < cost) { { const m = missOf(k); pl.cash += m; this.log(`가져올 놀이터가 없어서 도토리 ${m}개를 받았어요.`); this.missSay(p, m); } return; }
        const i = pl.human
          ? await this.io.pickList(this, p, `🌰 ${cost}개를 내고 가져올 놀이터를 골라요`, list.map(i => ({ v: i, label: `${B[i].icon} ${B[i].name}`, sub: `${this.P[this.owner[i]].c.face} ${this.name(this.owner[i])}의 놀이터`, row: this.hRow(i, 'pg', p) })), '안 가져올래요', k)
          : this.pickT(p, list, y => this.pgCount(this.owner[y]));
        if (i == null) { this.log('가져오지 않았어요.'); return null; }
        const o = this.owner[i];
        await this.look(i); this.hold(p, o); pl.cash -= cost; this.P[o].cash += cost; this.owner[i] = p;
        this.ev(`${this.who(p)} ${this.name(o)}네 놀이터 ${josa(B[i].name, '을', '를')} 열쇠로 가져왔어요 (${this.pgCount(p)}/${PGS.length})`);
        this.log(`${this.name(o)}에게 도토리 ${cost}개를 주고 ${josa(B[i].name, '을', '를')} 가져왔어요! (놀이터 ${this.pgCount(p)}/${PGS.length})`);
        this.say(o, 'pgLost', { 상대: this.name(p), 장소: B[i].name, to: p }); this.sfx('acquire', p, o, i);
        if (this.io.cardScene) await this.io.cardScene(this, { kind: 'pgInvite', p, o, i, amt: cost, cnt: this.pgCount(p) });
        await this.lookEnd(); this.checkWin(); return;
      }
      case 'immune': case 'half': case 'escape': case 'extra': case 'dminus': case 'dplus': case 'skip': await this.takeCard(p, k); return;
      case 'rain': case 'snow': {
        const gs = [...new Set(LANDS.map(j => B[j].g))];
        if (!gs.length) { this.log(`${k === 'rain' ? '비' : '눈'}가 올 곳이 없어요.`); return; }
        let g;
        if (pl.human) {
          const i = await this.io.pickCell(this, p, k === 'rain' ? '비를 내릴 짝을 골라요' : '눈을 내릴 짝을 골라요', j => B[j].t === 'land' && gs.includes(B[j].g),
            { ask: j => `${this.pairName(B[j].g)}에 ${k === 'rain' ? '비를' : '눈을'} 내릴까요?`, card: k });
          g = B[i].g;
        } else {
          const by = pl.c.block, L = this.leaderOther(p);
          const sc = gg => { let v = this.weatherScore(p, gg); if (this.breaker(p) && this.groupCells(gg).some(j => this.owner[j] !== p && this.inPair(j))) v += 5000;
            for (const j of this.groupCells(gg)) { const o = this.owner[j]; if (o < 0 || o === p) continue; if (by === 'leader' && o === L) v += 1000 + this.toll(j).total; if (by === 'mine' && this.wantsOf(p, j)) v += 1000; } return v; };
          g = gs.reduce((a, b) => (sc(b) > sc(a) ? b : a)); }
        await this.look(this.groupCells(g)); this.setWeather(p, g, k); await this.lookEnd(); return null;
      }
      case 'mochi': {
        const free = j => !this.mochi.has(j);
        const i = pl.human ? await this.io.pickCell(this, p, '찹쌀떡을 붙일 칸을 골라요', free, { ask: j => `${B[j].name}에 찹쌀떡을 붙일까요?`, card: k }) : this.npcMochi(p);
        if (i == null || i < 0) { this.log('찹쌀떡을 붙일 칸이 없어요.'); return; }
        await this.look(i); this.mochi.add(i); this.log(`${B[i].name}에 찹쌀떡을 붙였어요!`); this.ev(`${this.who(p)} ${B[i].name}에 찹쌀떡을 붙였어요`); this.sfx('mochiPut', p); await this.lookEnd(); return null;
      }
      case 'repair': {
        const mine = LANDS.filter(i => this.owner[i] === p);
        if (!mine.length) { this.log('고칠 집이 없어요.'); return null; }
        const cnt = [0, 0, 0, 0]; let cost = 0;
        for (const i of mine) { cnt[this.level[i] === this.top ? 3 : this.level[i]]++; cost += repairCost(this.level[i]); }
        { const c0 = pl.cash; await this.pay(p, cost, -1, n => `집을 고치느라 도토리 ${n}개를 냈어요.`); this.ev(`${this.who(p)} 집을 고치느라 도토리 ${c0 - pl.cash}개를 냈어요`); }
        return;
      }
      case 'share': {
        const alive = this.P.filter(x => x.alive), W = x => this.wealth(x.i);
        const rich = alive.reduce((a, b) => (W(b) > W(a) ? b : a)), poor = alive.reduce((a, b) => (W(b) < W(a) ? b : a));
        if (rich === poor || W(rich) === W(poor)) { this.log('모두 재산이 같아서 그냥 지나가요.'); return null; }
        const amt = Math.min(E.share, rich.cash);
        if (!amt) { this.log(`${josa(this.name(rich.i), '이', '가')} 재산이 가장 많은데, 가진 도토리가 없어서 나눠 주지 못했어요.`); return null; }
        this.hold(rich.i, poor.i); rich.cash -= amt; poor.cash += amt;
        this.log(`${josa(this.name(rich.i), '이', '가')} ${this.name(poor.i)}에게 도토리 ${amt}개를 나눠 줬어요!`); this.ev(`${this.who(rich.i)} ${this.name(poor.i)}에게 도토리 ${amt}개를 나눠 줬어요`);
        this.say(rich.i, 'shareGive', { 상대: this.name(poor.i), to: poor.i }); this.say(poor.i, 'shareGot', { 상대: this.name(rich.i), to: rich.i });
        if (this.io.sfx) this.sfx('toll', rich.i, poor.i);
        if (amt > 0 && this.io.cardScene) await this.io.cardScene(this, { kind: 'share', p: rich.i, o: poor.i, amt });
        return p === rich.i ? 'bad' : p === poor.i ? 'good' : null;
      }
    }
  }

  rpsTale(A, Bn) {
    const ab = `${josa(A, '과', '와')} ${Bn}`, T = [
      `${josa(ab, '이', '가')} 같이 길을 가다가 도토리를 주웠어요. 누가 가져갈지 가위바위보해요!`,
      `바람이 휙 불어서 도토리가 우수수 떨어졌어요. ${josa(ab, '이', '가')} 가위바위보! 이긴 친구가 다 가져가요.`,
      `${josa(ab, '이', '가')} 덤불 속에서 도토리 꾸러미를 같이 찾았어요. 가위바위보로 주인을 정해요!`,
      `햇님이 웃으며 말해요. "가위바위보 이긴 친구에게 도토리를 줄게!" ${josa(ab, '이', '가')} 한 판 해요!`,
      `나무 밑에서 반짝이는 도토리를 ${josa(ab, '이', '가')} 동시에 봤어요. 누가 가질지 가위바위보!`,
      `시냇물에 도토리 꾸러미가 둥둥 떠내려왔어요. ${josa(ab, '이', '가')} 같이 건졌으니 가위바위보!`,
      `${josa(ab, '이', '가')} 함께 도토리 나무를 흔들었어요. 떨어진 도토리는 가위바위보 이긴 친구 거예요!`,
      `길가 바구니에 '가위바위보 이긴 친구 가져가세요' 쪽지와 도토리가 있어요. ${josa(ab, '이', '가')} 한 판 해요!`];
    const recent = this.rpsRecent || (this.rpsRecent = []);
    const pool = T.map((_, k) => k).filter(k => !recent.includes(k)), k = pool[this.r(pool.length)];
    recent.push(k); if (recent.length > 4) recent.shift();
    return T[k];
  }
  async onSports(p) {
    const others = this.P.filter(x => x.alive && x.i !== p);
    if (!others.length) return;
    const o = others[this.r(others.length)].i, prize = CONFIG.eco.rpsWin;
    this.rpsNow = this.rpsTale(this.name(p), this.name(o));
    this.log(`\ue10a ${this.rpsNow}`);
    this.say(p, 'rpsAsk', { 상대: this.name(o), to: o }); this.say(o, 'rpsOk', { 상대: this.name(p), to: p }, 600);
    if (this.io.rpsStart) await this.io.rpsStart(this, p, o);
    let a, b, n = 0;
    do {
      a = await this.rpsPick(p, o, n); b = await this.rpsPick(o, p, n);
      if (this.io.rps) await this.io.rps(this, p, o, a, b);
      n++;
      if (a === b) { this.log(`${HANDS[a]} ${HANDS[b]} 비겼어요!`); if (n === 1) this.say(p, 'rpsDraw', { 상대: this.name(o), to: o }); }
    } while (a === b && n < 5);
    if (a === b) { const half = Math.floor(prize / 2); this.P[p].cash += half; this.P[o].cash += half;
      this.log(`계속 비겨서 ${josa(this.name(p), '과', '와')} ${josa(this.name(o), '이', '가')} 사이좋게 도토리 ${half}개씩 나눠 가졌어요.`); this.ev(`${josa(this.name(p), '과', '와')} ${this.who(o)} 가위바위보를 비겨서 도토리를 나눠 가졌어요`); this.say(o, 'rpsDraw', { 상대: this.name(p), to: p }); this.sfx('rps', p, o); return; }
    const w = (a - b + 3) % 3 === 1 ? p : o, l = w === p ? o : p;
    this.P[w].cash += prize; this.log(`${HANDS[w === p ? a : b]} ${josa(this.name(w), '이', '가')} 이겼어요! 도토리 ${prize}개를 가져갔어요.`); this.ev(`${this.who(w)} 가위바위보를 이겨서 도토리 ${prize}개를 얻었어요`);
    const hw = w === p ? a : b, hl = w === p ? b : a;
    this.say(w, this.rng() < 0.5 ? 'rpsWin' + hw : 'sportsWin', { 상대: this.name(l), to: l }); this.say(l, this.rng() < 0.5 ? 'rpsLose' + hl : 'sportsLose', { 상대: this.name(w), to: w }); this.sfx('rps', w, l);
    let pot = prize; this.rpsW = w;
    for (let again = 0; again < CONFIG.eco.rpsAgain && w === p && this.P[w].alive && this.P[l].alive && !this.over; again++) {
      const free = pot === prize, wp = this.P[w];
      const go = wp.human
        ? (await this.io.choose(this, w, `\ue10a 또 할까요? (지금 도토리 ${pot}개)`, [`또 이기면 도토리가 두 배, 모두 ${pot * 2}개!`, free ? `져도 처음 딴 ${prize}개는 그대로예요.` : `지면 늘어난 ${pot - prize}개는 굴러가고 처음 딴 ${prize}개만 남아요.`, `${CONFIG.eco.rpsAgain - again}번 더 할 수 있어요.`],
            [{ v: true, label: `\ue10a 또 하기 (${pot * 2}개 도전)` }, { v: false, label: `🌰 그만할래요 (${pot}개 지키기)` }]))
        : this.npcRpsAgain(w, again);
      if (!go) { if (pot > prize) this.say(w, 'rpsKeep', { 상대: this.name(l), to: l }); break; }
      this.log(`${josa(this.name(w), '이', '가')} 또 하재요! 이기면 도토리 ${pot * 2}개!`); this.say(w, 'rpsAgain', { 상대: this.name(l), to: l });
      this.rpsPot = pot;
      if (this.io.rpsAgain) await this.io.rpsAgain(this, w, l, pot);
      let x, y, m = 0;
      do { x = await this.rpsPick(w, l, m, pot); y = await this.rpsPick(l, w, m, pot); if (this.io.rps) await this.io.rps(this, w, l, x, y); m++; if (x === y) this.log(`${HANDS[x]} ${HANDS[y]} 비겼어요!`); } while (x === y && m < 5);
      if (x === y) { this.log(`계속 비겨서 ${josa(this.name(w), '이', '가')} 도토리 ${pot}개를 그대로 가져요.`); break; }
      if ((x - y + 3) % 3 === 1) { wp.cash += pot; pot *= 2; this.log(`${HANDS[x]} 또 이겼어요! 도토리가 두 배, 모두 ${pot}개!`); this.ev(`${this.who(w)} 또 이겨서 도토리가 모두 ${pot}개가 됐어요`); this.say(w, 'sportsWin', { 상대: this.name(l), to: l }); this.sfx('rps', w, l); continue; }
      const lost = pot - prize; wp.cash -= lost; pot = prize;
      this.ev(`${this.who(l)} ${this.name(w)}의 또 하기를 막았어요`);
      this.log(`${HANDS[y]} ${josa(this.name(l), '이', '가')} 막았어요! ` + (lost ? `늘어난 도토리 ${lost}개는 데굴데굴 굴러가 버렸어요. 처음 딴 ${prize}개는 지켰어요.` : `처음 딴 ${prize}개는 그대로예요.`));
      this.say(w, 'rpsBust', { 상대: this.name(l), to: l }); this.say(l, 'sportsWin', { 상대: this.name(w), to: w }, 700); this.sfx('rpsBust', w, l);
      break;
    }
    this.rpsW = -1; this.rpsPot = 0;
  }
  async onTree(p) {
    const pl = this.P[p], T = CONFIG.eco.tree, roll = () => 1 + this.r(6);
    this.say(p, 'treeShake');
    const bust = x => T.bust.includes(x), thief = x => THIEVES.find(t => t.face === x) || THIEVES[0];
    let f = roll(), basket = 0, arms = 0, n = 0, lost = 0, mag = false, first = false;
    if (bust(f)) { mag = thief(f); lost = f * T.per; first = true; if (this.io.tree) await this.io.tree(this, p, { kind: 'thief', first, thief: mag, face: f, basket, arms, n, lost }); }
    else { basket = f * T.per; if (this.io.tree) await this.io.tree(this, p, { kind: 'first', face: f, basket, arms, n }); }
    while (!first && n < T.max) {
      const more = pl.human ? await this.io.treeAsk(this, p, { basket, arms, n }) : this.npcShake(p, arms);
      if (!more) break;
      n++; f = roll();
      if (bust(f)) { mag = thief(f); lost = arms; arms = 0; if (this.io.tree) await this.io.tree(this, p, { kind: 'thief', thief: mag, face: f, basket, arms, n, lost }); break; }
      arms += f * T.per;
      if (this.io.tree) await this.io.tree(this, p, { kind: 'shake', face: f, basket, arms, n });
    }
    const got = basket + arms; pl.cash += got; this.ev(got ? `${this.who(p)} 도토리 나무에서 ${got}개를 주웠어요` : `${this.who(p)} 도토리 나무에서 하나도 못 주웠어요`);
    this.log(first ? `도토리 나무를 흔들었는데 ${mag.come} 떨어지는 도토리 ${lost}개를 ${mag.take}.`
      : `도토리 나무를 ${n + 1}번 흔들어서 도토리 ${got}개를 주웠어요!` + (lost ? ` (${josa(mag.name, '이', '가')} 품에 있던 ${lost}개를 ${mag.take})` : mag ? ` (${josa(mag.name, '이', '가')} 왔지만 품이 비어 있었어요)` : ''));
    const own = lost && mag.own === pl.key && this.rng() < 0.7;
    this.say(p, own ? mag.ownTag : lost ? 'treeMagpie' : mag ? 'treeEmpty' : n ? 'treeStop' : 'coinUp', { 장소: B[pl.pos].name, 도둑: mag ? mag.name : '' }); if (got) this.sfx('treeGot', p);
    if (this.io.tree) await this.io.tree(this, p, { kind: 'end', basket, arms, n, lost, got, first });
  }
  npcShake(p, arms) { const k = this.P[p].c.push || 0; return arms === 0 || (k > 0 && arms < [0, 12, 24, 36][k]); }
  npcRpsAgain(p, again) { const k = this.P[p].c.push || 0; return again === 0 ? (k >= 2 || (k === 1 && this.rng() < 0.5)) : (k >= 3 || (k === 2 && this.rng() < 0.5)); }
  async rpsPick(p, vs, n, pot = 0) {
    if (!this.P[p].human) return this.r(3);
    const mine = pot && this.rpsW === p;
    const q = pot ? (mine ? `\ue10a ${josa(this.name(vs), '과', '와')} 또 가위바위보!` : `\ue10a ${josa(this.name(vs), '이', '가')} 또 하재요!`)
      : p === this.cur ? `\ue10a ${josa(this.name(vs), '과', '와')} 가위바위보!` : `\ue10a ${josa(this.name(vs), '이', '가')} 가위바위보를 하재요!`;
    const d = [(n ? '비겼어요! 한 번 더! ' : '') + (pot ? (mine ? `이기면 도토리 ${pot * 2}개!` : `막으면 ${josa(this.name(vs), '이', '가')} 늘어난 도토리를 못 가져요.`) : '')];
    return this.io.choose(this, p, q, d, HANDS.map((h, v) => ({ v, label: `${h} ${['가위', '바위', '보'][v]}` })), { rps: vs });
  }

  async onStart(p) {
    const pl = this.P[p], S = CONFIG.eco.salary;
    const bonus = why => { pl.cash += S; this.log(`${why} 용돈으로 도토리 ${S}개를 한 번 더 받았어요.`); this.say(p, 'startBonus'); this.sfx('salary', p); };
    const hs = LANDS.filter(i => this.owner[i] === p && this.level[i] < this.top && pl.cash >= this.upCost(i));
    if (!hs.length) { this.log('출발 칸에 딱 도착했어요!'); bonus('더 지을 집이 없어서'); return; }
    this.log('출발 칸에 딱 도착했어요!'); this.say(p, 'startBuild');
    let i;
    if (pl.human) {
      i = await this.io.pickList(this, p, '한 단계 더 지을 곳을 골라요', hs.map(i => ({
        v: i, label: `${B[i].icon} ${B[i].name} · 🌰 ${this.upCost(i)}`, sub: this.upText(i), row: this.hRow(i, 'up', p, { cost: this.upCost(i) }) })), `안 짓고 용돈 🌰 ${S} 더 받기`);
    } else {
      const ok = hs.filter(i => pl.cash - this.upCost(i) >= this.thr(p, 'up', i));
      i = ok.length ? this.bestUp(ok) : null;
    }
    if (i == null) { bonus('이번엔 안 짓고'); return; }
    const cost = this.upCost(i);
    pl.cash -= cost; await this.look(i);
    this.log(`${B[i].name}에 ${josa(this.hName(i, this.level[i] + 1), '을', '를')} 지었어요! 도토리 ${cost}개를 냈어요.`); this.raise(p, i);
    await this.lookEnd();
  }

  async trainTurn(p) {
    const pl = this.P[p], fee = CONFIG.eco.trainFee;
    if (pl.cash < fee) { this.log(`기차표 값 도토리 ${fee}개가 모자라서 주사위를 굴려요.`); this.say(p, 'trainSkip'); return false; }
    const yes = pl.human
      ? (await this.io.choose(this, p, '🚂 기차를 탈까요?', [`기차표 🌰 ${fee} · 타면 남는 도토리 ${pl.cash - fee}`, '타면 원하는 칸으로 가고, 이번 차례엔 주사위를 안 굴려요.'],
          [{ v: 'go', label: `🚂 기차 타기 (🌰 ${fee})` }, { v: 'roll', label: '🎲 주사위 굴리기' }])) === 'go'
      : this.lean(p) === 'allin' || pl.cash - fee >= CONFIG.npc.trainMin || this.winCells(p, fee).length > 0 || (this.breaker(p) && this.breakDest(p, fee) !== undefined);
    if (!yes) { this.log('기차를 안 타고 주사위를 굴려요.'); this.say(p, 'trainSkip'); return false; }
    pl.cash -= fee; this.log(`기차표 값으로 도토리 ${fee}개를 냈어요. 칙칙폭폭!`); this.ev(`${this.who(p)} 기차를 탔어요`); this.say(p, 'train');
    const d = await this.pickDest(p, '기차를 타고 갈 칸을 눌러요');
    if (this.io.trainOn) await this.io.trainOn(this, p, d);
    try { await this.ride(p, d); } finally { if (this.io.trainOff) await this.io.trainOff(this, p); }
    await this.landOn(p);
    return true;
  }

  async onPicnic(p) {
    const pl = this.P[p];
    const mine = LANDS.filter(i => this.owner[i] === p);
    if (!mine.length) { this.log('소풍! 아직 내 장소가 없어요.'); this.say(p, 'picnicNone'); return; }
    const i = pl.human
      ? await this.io.pickList(this, p, '소풍 갈 내 장소를 골라요', mine.map(i => ({ v: i, label: `${B[i].icon} ${B[i].name}`, sub: `사용료 ${this.toll(i).total}` + (this.picnic === i && this.picnicOwner === p && this.picnicN + 1 < CONFIG.bonus.picnicMax ? ` · 또 고르면 소풍 ×${this.picnicMult() + 1}!` : this.picnic === i ? ' · 지금 소풍 중' : ''), row: this.hRow(i, 'picnic', p) })), null)
      : mine.reduce((a, b) => (this.toll(b).total > this.toll(a).total ? b : a));
    await this.look(i);
    if (this.picnic === i && this.picnicOwner === p) this.picnicN++; else this.picnicN = 1;
    this.picnic = i; this.picnicOwner = p;
    this.ev(`${this.who(p)} ${ro(B[i].name)} 소풍을 갔어요 (사용료 ×${this.picnicMult()})`);
    this.log(`🧺 ${ro(B[i].name)} 소풍 가요! 이제 사용료가 도토리 ${this.toll(i).total}개예요.`);
    this.say(p, this.picnicN > 1 ? 'picnicUp' : 'picnic', { 장소: B[i].name }); this.sfx('picnic', p, -1, i);
    await this.lookEnd();
  }
}
const TRAP_WAY = { tiger: 'go', raccoon: 'go', sparrow: 'keep' };
const THIEVES = [
  { k: 'crow', face: 6, name: '까마귀', come: '까마귀가 날아와서', take: '물어 갔어요', sfx: 'crow', own: 'fox', ownTag: 'treeCrow' },
  { k: 'cousin', face: 1, name: '청설모', come: '청설모가 쪼르르 내려와서', take: '가져갔어요', sfx: 'cousin', own: 'squirrel', ownTag: 'treeCousin' },
];
for (const k in LINES) if (CHARS[k]) CHARS[k].lines = LINES[k];
if (typeof module !== 'undefined') module.exports = { CONFIG, CHARS, REL, rel, Game, THIEVES, HOUSE, STORY, B, N, SIDES, CORNER, LANDS, PGS, TRAP, PICNIC, josa, ro, makeBoard, repairCost };
