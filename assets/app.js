/* Tactics File site script.
   Builds the shared menu and fills each page from the data below.
   No network calls, no tracking. The only thing stored is the game-day checklist ticks,
   under the same localStorage keys the lessons use, so ticks match in both places. */
(function () {
'use strict';
const D = document, BODY = D.body, PAGE = BODY.dataset.page || '', BASE = BODY.dataset.base || '';
const $ = (s, r) => (r || D).querySelector(s);
const $$ = (s, r) => Array.from((r || D).querySelectorAll(s));
const url = p => (BASE + p) || './';

/* ---------- data ---------- */
const LESSONS = [
  {n:'01', t:`Don't dive in`, cat:'Defending', href:'01-dont-dive-in/', img:'assets/clip1-jockey.png', dur:'2:26', badge:'Updated',
   d:`One-on-one defending. Close fast, slow down, stay side-on, and wait for the bad touch.`, cue:`Close → Control → Pounce`},
  {n:'02', t:`How close to stand`, cat:'Defending', href:'02-how-close-to-stand/', img:'assets/clip2-tight.png', dur:'2:16', badge:'Ready',
   d:`Ball far, ball closer, pass coming. Where to be, and why tight on his back means he can't turn.`, cue:`The closer the ball, the tighter the band`},
  {n:'03', t:`Ball and man`, cat:'Defending'},
  {n:'04', t:`Cover your partner`, cat:'Defending'},
  {n:'05', t:`Corners are alive`, cat:'Set pieces'},
  {n:'06A', t:`Goal kicks: read and pick`, cat:'Set pieces'},
  {n:'06B', t:`After the kick`, cat:'Set pieces'},
  {n:'07', t:`High and wide`, cat:'Attacking'},
  {n:'08', t:`Track back`, cat:'Defending'},
  {n:'09', t:`Check and turn`, cat:'Attacking'},
  {n:'10', t:`End line or inside`, cat:'Attacking'},
  {n:'11', t:`Back-post run`, cat:'Attacking'},
  {n:'12', t:`Pass and move`, cat:'Attacking'},
  {n:'13', t:`Get open`, cat:'Attacking'},
  {n:'14', t:`The rotation`, cat:'Team shape'}
];
const READY = LESSONS.filter(l => l.href);

const MISSIONS = [
  {id:'01', lesson:0, key:`jack-mission-Clip 1: Don't Dive In (v5)`, title:`Be a cat, not a dog`,
   recap:`Dogs charge in. Cats get close, wait, then pounce.`,
   ask:`Did you make it harder for your man to attack, even when you didn’t win the ball?`,
   items:[`Close down an attacker without diving in`,`Send an attacker toward the sideline`,`Wait for the bad touch before you tackle`,`Beaten? Sprint back goal-side`]},
  {id:'02', lesson:1, key:`jack-mission-Clip 2: How Close to Stand (v2)`, title:`Rubber band`,
   recap:`Ball far: 3 big steps. Ball close: 1 big step. Pass coming: get tight.`,
   ask:`Did your man have to pass backward because you were tight on him?`,
   items:[`Stay goal-side of your man`,`Change your distance as the ball moves`,`Get tight before the pass arrives`,`Make your man pass backward at least once`]}
];

const ASK = [
  [`What are the 3 cues? (Close, control, pounce.)`,`When you close him down, when do you slow down?`,`Show me your stance: where are your knees, hips and feet?`,`Which foot is forward when you're side-on, and why?`,`When is it OK to tackle? (When the ball gets away from his foot.)`,`If he gets past you, what do you do?`],
  [`When the ball is far away, how far from your man do you stand?`,`What do you do when the ball gets closer?`,`Where do you go when the pass is coming to him?`,`Why is it good if he can't turn around?`,`You always stand between your man and what?`,`When is it OK to step in front and take the ball?`]
];

/* Decision Lab. Questions, options and feedback are the lessons' own words.
   Pitch drawing: your half, your goal at the bottom. [x, y, team, number]; r = them, t = teammate.
   Option: [label, correct, feedback, where you move, result arrows, labels, curve point] */
const DEC = [
  {id:'c1d1', clip:0, n:1, q:`The ball is still at his feet. What do you do?`,
   sit:`He's dribbling at you down the right side. You closed him down fast, slowed down, and turned side-on.`,
   p:[[330,118,'r',7],[240,316,'t',1]], ball:[334,142], jack:[316,206], arr:[[334,152,341,184,'w']],
   o:[[`A · Tackle now`,0,`Too early. The ball is still close to his feet, so he just goes past you. That’s diving in.`,[332,148],[[348,150,300,276,'r']]],
      [`B · Jockey and protect the middle`,1,`Right! Stay balanced, keep him going to the sideline, and wait for a bad touch.`,[324,186],[[348,138,432,198,'r']],[[410,236,'Toward the sideline']]],
      [`C · Back away toward goal`,0,`Too far. Backing off gives him space to shoot. Stay close enough to pressure him.`,[298,270],[[336,150,246,326,'r']]]]},
  {id:'c1d2', clip:0, n:2, q:`He pushed the ball away from his foot. Now what?`,
   sit:`You jockeyed him toward the sideline. He takes a heavy touch and the ball rolls away from his foot.`,
   p:[[370,138,'r',7],[180,236,'t',4],[240,316,'t',1]], ball:[394,180], jack:[362,208], arr:[], lab:[[426,214,'Heavy touch']],
   o:[[`A · Keep waiting`,0,`You waited for this moment! If you wait now, he catches up to it.`,[362,208],[[372,150,388,174,'r']]],
      [`B · Back off`,0,`Backing off hands it right back to him.`,[350,264],[[372,150,388,174,'r']]],
      [`C · Step in and win it`,1,`Yes! That’s the moment. Win it, protect it, find a teammate.`,[388,192],[[378,198,194,236,'g']]]]},
  {id:'c2d1', clip:1, n:1, q:`The ball went back, far away. Where do you go?`,
   sit:`You're marking #9 near your box. His team passes the ball back, far up the field.`,
   p:[[272,188,'r',9],[118,52,'r',10],[240,316,'t',1]], ball:[132,62], jack:[276,212], arr:[[262,176,142,70,'w']],
   o:[[`A · Stay tight on him`,0,`Too close. With the ball far away, he can spin and run in behind you.`,[276,212],[[292,196,326,280,'r']]],
      [`B · Drop back to 3 big steps`,1,`Right! Ball far, rubber band out. Stay goal-side.`,[256,264],[],[[330,248,'3 big steps']]],
      [`C · Chase the ball`,0,`Then your man is wide open. Stay with your man.`,[154,98],[[140,72,262,180,'r']]]]},
  {id:'c2d2', clip:1, n:2, q:`The pass is slow and you're one step away. Now what?`,
   sit:`#10 passes to your man. The pass is slow, and you're one big step behind him, goal-side.`,
   p:[[272,188,'r',9],[110,128,'r',10],[392,96,'t',8],[240,316,'t',1]], ball:[186,156], jack:[280,216], arr:[[124,134,262,184,'w']],
   o:[[`A · Wait behind him`,0,`Safe, but you missed your chance. The pass was slow enough to win.`,[280,216],[]],
      [`B · Step in front and take it`,1,`Yes! Go around him, not through his back, and take the ball.`,[236,174],[[248,164,380,102,'g']],[],[236,222]],
      [`C · Back off`,0,`Backing off gives him time to turn and face you.`,[272,268],[[272,202,268,240,'r']]]]}
];

/* ---------- small helpers ---------- */
const I = {
  hq:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  library:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M10 9l5 3-5 3z"/>',
  training:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3"/>',
  decisions:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
  missions:'<path d="M5 21V4M5 4h12l-2.5 4.5L17 13H5"/>',
  development:'<path d="M4 20h16M6 16l4-4 3 3 6-7M15 8h4v4"/>',
  parents:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c1.8.8 3 2.9 3 5.7"/>',
  play:'<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>'
};
const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
const LOGO = `<svg viewBox="33 11 202 126" aria-hidden="true" fill="none" stroke="#a5f34d" stroke-linecap="round" stroke-linejoin="round"><path d="M41 129V40h60l24-21h102v110z" stroke-width="7"/><rect x="68" y="56" width="130" height="54" stroke-width="2.5"/><path d="M133 56v54" stroke-width="2.5"/><circle cx="133" cy="83" r="11" stroke-width="2.5"/><path d="M82 100l28-21 18 19 54-34M166 64h17v16" stroke-width="5"/><circle cx="82" cy="100" r="5.5" fill="#a5f34d" stroke="none"/></svg>`;

function load(key) { try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { return {}; } }
function save(key, st) { try { localStorage.setItem(key, JSON.stringify(st)); } catch (e) {} }
const ticked = m => { const st = load(m.key); return m.items.filter((_, j) => st[j]).length; };

/* ---------- shell ---------- */
const NAV = [['hq','Player HQ',''],['library','Lesson library','library/'],['training','Training room','training/'],
  ['decisions','Decision Lab','decisions/'],['missions','Game-day missions','missions/'],['development','My development','development/'],['parents','Parent / coach','parents/']];

function shell() {
  const side = $('#side'), top = $('#top');
  if (side) side.innerHTML =
    `<a class="logo" href="${url('')}"><span>${LOGO}</span><span><b>TACTICS FILE</b><small>See the game differently</small></span></a>
     <nav class="nav" aria-label="Sections">${NAV.map(([id, label, href]) =>
       `<a href="${url(href)}"${id === PAGE ? ' aria-current="page"' : ''}>${icon(id)}<span>${label}</span></a>`).join('')}</nav>
     <div class="pilot"><div class="k">Pilot edition</div><p>Defending series. ${READY.length} lessons ready, more on the way.</p><small>No accounts. Nothing collected.</small></div>`;
  const here = NAV.find(n => n[0] === PAGE);
  if (top) top.innerHTML =
    `<div class="crumb">Tactics File <span aria-hidden="true">/</span> <b>${BODY.dataset.crumb || (here ? here[1] : '')}</b></div>
     <a class="player" href="${url('development/')}" aria-label="Jack, number 25, defender. My development"><span class="no">25</span><span><b>Jack</b><small>Defender · U10</small></span></a>`;
  const cur = $('.nav [aria-current]');
  if (cur && window.matchMedia('(max-width:860px)').matches) cur.scrollIntoView({block:'nearest', inline:'center'});
}

/* ---------- shared pieces ---------- */
function missionCard(i, opts) {
  const m = MISSIONS[i]; opts = opts || {};
  return `<section class="card mission" data-m="${i}" id="m${m.id}" aria-labelledby="mt${m.id}">
    <div class="k">Game-day mission ${m.id}</div>
    <h3 id="mt${m.id}">${m.title}</h3><p>${m.recap}</p>
    <ul>${m.items.map((t, j) => `<li><label><input type="checkbox" data-j="${j}"><span>${t}</span></label></li>`).join('')}</ul>
    <div class="foot2"><span class="cnt" aria-live="polite"></span><span>Saved on this device</span></div>
    <div class="bar" aria-hidden="true"><i></i></div>
    ${opts.reset ? `<button class="reset" type="button">Clear these ticks</button>` : ''}
  </section>`;
}
function bindMissions() {
  $$('.mission[data-m]').forEach(el => {
    const m = MISSIONS[+el.dataset.m];
    const draw = () => {
      const st = load(m.key);
      $$('input', el).forEach(c => { c.checked = !!st[c.dataset.j]; });
      const n = ticked(m);
      $('.cnt', el).textContent = `${n} of ${m.items.length} tried`;
      $('.bar i', el).style.width = (100 * n / m.items.length) + '%';
      const hq = $('#hqm'); if (hq && m === MISSIONS[0]) hq.textContent = `${n} of ${m.items.length}`;
    };
    el.addEventListener('change', e => {
      const j = e.target.dataset.j; if (j == null) return;
      const st = load(m.key); st[j] = e.target.checked; save(m.key, st); draw();
    });
    const r = $('.reset', el);
    if (r) r.addEventListener('click', () => { if (confirm(`Clear the ticks for Mission ${m.id}?`)) { save(m.key, {}); draw(); } });
    draw();
  });
}
const lessonCard = l => l.href
  ? `<a class="card lcard" href="${url(l.href)}" data-cat="${l.cat}" data-ready="1">
      <div class="th"><img src="${url(l.img)}" alt="" loading="lazy"><span class="num">Clip ${l.n}</span><span class="badge ${l.badge === 'Updated' ? 'new' : 'ready'}">${l.badge}</span></div>
      <div class="bd"><span class="k cat">${l.cat} · ${l.dur}</span><h3>${l.t}</h3><p>${l.d}</p></div></a>`
  : `<div class="card lcard soon" data-cat="${l.cat}">
      <div class="th"><span class="ph">${l.n}</span><span class="num">Clip ${l.n}</span><span class="badge">Coming soon</span></div>
      <div class="bd"><span class="k cat">${l.cat}</span><h3>${l.t}</h3></div></div>`;
const head = (k, h, lede, extra) =>
  `<div class="pagehead"><div><div class="k">${k}</div><h1>${h}</h1>${lede ? `<p class="lede">${lede}</p>` : ''}</div>${extra || ''}</div>`;

/* ---------- pages ---------- */
const PAGES = {};

PAGES.hq = () => {
  const L = READY[0], m = MISSIONS[0];
  return `${head('Your training ground', 'Ready to train, Jack?', 'Great players see more than just the ball.')}
  <section class="card feature" aria-labelledby="ft">
    <div class="txt">
      <span class="chip">Updated lesson</span>
      <div class="k" style="margin-top:18px">Clip ${L.n} · ${L.cat}</div>
      <h2 id="ft">${L.t}</h2>
      <p>${L.d}</p>
      <div class="acts"><a class="btn go" href="${url(L.href)}">${icon('play')}Start lesson</a><a class="btn" href="${url('decisions/#c1d1')}">Try a decision</a></div>
      <div class="meta">${L.dur} · 2 decisions · Mission ${m.id}</div>
    </div>
    <div class="pic"><img src="${url(L.img)}" alt="A frame from the lesson: the defender jockeys the attacker."><span class="chip">Defender's view</span></div>
  </section>
  <div class="stats">
    <div class="card stat"><span class="ic">${icon('library')}</span><span><b>${READY.length} of ${LESSONS.length}</b><small>lessons ready</small></span></div>
    <div class="card stat"><span class="ic">${icon('decisions')}</span><span><b>${DEC.length}</b><small>decisions to try</small></span></div>
    <div class="card stat"><span class="ic">${icon('missions')}</span><span><b id="hqm">${ticked(m)} of ${m.items.length}</b><small>Mission ${m.id} tried</small></span></div>
  </div>
  <div class="two">
    <section aria-labelledby="pw">
      <div class="row-head"><h2 id="pw">Next on your pathway</h2><a href="${url('library/')}">All lessons →</a></div>
      <div class="card path">${LESSONS.slice(1, 4).map(l => l.href
        ? `<a href="${url(l.href)}"><span class="n">${l.n}</span><span><b>${l.t}</b><small>Ready · ${l.dur}</small></span><span class="go" aria-hidden="true">→</span></a>`
        : `<div class="soonitem"><span class="n">${l.n}</span><span><b>${l.t}</b><small>Coming soon</small></span></div>`).join('')}</div>
    </section>
    <section aria-label="Game-day mission">
      <div class="row-head"><h2>Game-day mission</h2><a href="${url('missions/')}">All missions →</a></div>
      ${missionCard(0)}
    </section>
  </div>`;
};

PAGES.library = () => {
  const cats = ['All', ...new Set(LESSONS.map(l => l.cat)), 'Ready now'];
  return `${head('Lesson library', 'Every clip, one place', `${LESSONS.length} lessons planned. ${READY.length} are ready now, the rest are on the way.`)}
  <div class="filters" role="group" aria-label="Filter lessons">${cats.map((c, i) => `<button type="button" data-f="${c}" aria-pressed="${i === 0}">${c}</button>`).join('')}</div>
  <div class="lib">${LESSONS.map(lessonCard).join('')}</div>
  <p class="note">Groups are a rough guide while the later clips are still being made.</p>`;
};
function bindLibrary() {
  const bs = $$('.filters button');
  bs.forEach(b => b.addEventListener('click', () => {
    bs.forEach(x => x.setAttribute('aria-pressed', x === b));
    const f = b.dataset.f;
    $$('.lcard').forEach(c => { c.hidden = !(f === 'All' || (f === 'Ready now' ? c.dataset.ready : c.dataset.cat === f)); });
  }));
}

PAGES.training = () => `${head('Training room', `Today's session`, 'About ten minutes. Pick one clip, do the three steps, then talk about it.')}
  ${READY.map((l, i) => `<section class="card session" aria-labelledby="s${i}">
    <div class="sh"><div><div class="k">Session · Clip ${l.n}</div><h2 id="s${i}">${l.t}</h2><p class="muted" style="margin:4px 0 0">${l.cue}</p></div><span class="chip plain">About 10 min</span></div>
    <ol class="steps3">
      <li><a href="${url(l.href)}"><b>Watch the clip</b><small>${l.dur}, with two pauses where you make the call.</small></a></li>
      <li><a href="${url('decisions/#' + DEC.find(d => d.clip === i).id)}"><b>Decision Lab</b><small>The same two calls, drawn from above. Try every option.</small></a></li>
      <li><a href="${url('missions/#m' + MISSIONS[i].id)}"><b>Pick a mission</b><small>Choose one thing to try in your next game. Tick it after.</small></a></li>
    </ol></section>`).join('')}
  <section class="card panelpad"><div class="k">For the grown-up</div><h2>Talk beats clicks</h2>
    <p class="muted" style="margin:0">One clip and a chat does more than three clips in a row. The questions to ask are on the <a href="${url('parents/')}">Parent / coach</a> page.</p></section>`;

PAGES.decisions = () => `${head('Decision Lab', 'Make the call', 'Moments from the lessons, drawn from above. Pick what you would do, then try the others to compare.')}
  <div class="lab">
    <div class="card scq" id="scq"></div>
    <div class="card pitch">${pitchSVG()}</div>
    <section class="card scn" id="scn" aria-label="Your options"></section>
  </div>`;

PAGES.missions = () => `${head('Game-day missions', 'Take it to the game', 'Pick one thing before kickoff. After the game, tick what you tried. Trying counts, even if it didn’t work.')}
  <div class="grid2">${MISSIONS.map((m, i) => missionCard(i, {reset:true})).join('')}</div>
  <p class="note">Ticks are saved on this device only, and match the checklist at the end of each clip.</p>`;

PAGES.development = () => `${head('My development', `What you're learning`, 'No scores here. Just what each lesson teaches and what you tried in games.')}
  <div class="grid2">
    <section class="card panelpad"><div class="k">Game-day missions</div><h2>What you tried</h2>
      ${MISSIONS.map(m => { const n = ticked(m); return `<div class="mrow"><span><b>Mission ${m.id}</b> · ${m.title}</span><span class="muted small">${n} of ${m.items.length}</span></div>
        <div class="bar" aria-hidden="true" style="margin:-4px 0 10px"><i style="width:${100 * n / m.items.length}%"></i></div>`; }).join('')}
      <p class="note">You add these ticks yourself. They're a way to start a chat after the game, not a grade.</p></section>
    <section class="card panelpad"><div class="k">Latest game</div><h2>Game check-in</h2>
      <div class="empty">Coming later. After a game, a grown-up asks a few quick questions. Only the latest game shows here, and you can always skip.</div></section>
    ${READY.map((l, i) => `<section class="card panelpad"><div class="k">Clip ${l.n} · ${l.t}</div><h2>${MISSIONS[i].title}</h2>
      <p style="margin:0 0 10px">${MISSIONS[i].recap}</p>
      <p class="muted small" style="margin:0"><b style="color:var(--text)">Look for it in games:</b> ${MISSIONS[i].ask}</p></section>`).join('')}
  </div>
  <p class="note">Watching a clip isn't counted. Finishing a clip and doing it in a game are different things.</p>`;

PAGES.parents = () => `${head('Parent / coach', 'Talk it through', 'Ten minutes together beats a full playlist. Here’s what to ask, and what to watch for at the game.')}
  <div class="grid2">
    ${READY.map((l, i) => `<section class="card panelpad"><div class="k">Ask after · Clip ${l.n}</div><h2>${l.t}</h2>
      <ol class="qlist">${ASK[i].map(q => `<li>${q}</li>`).join('')}</ol></section>`).join('')}
    <section class="card panelpad"><div class="k">At the game</div><h2>Watch for one thing</h2>
      <ul class="qlist">${MISSIONS.map(m => `<li>${m.ask}</li>`).join('')}</ul>
      <p class="muted small" style="margin:12px 0 0">Pick one mission item before kickoff. Afterwards, ask about choices and effort, not the score.</p></section>
    <section class="card panelpad"><div class="k">Quick check · Clip 01</div><h2>Which stance looks better?</h2>
      <p class="muted" style="margin:0 0 16px">Three moments, two versions each. He picks one and says why. There's no wrong answer, and his words help decide which version stays.</p>
      <a class="btn go" href="${url('stance-check/')}">Open the stance check</a></section>
    <section class="card panelpad"><div class="k">On a phone</div><h2>Add it to the home screen</h2>
      <ul class="steps-plain">
        <li><b class="t">iPhone</b><span>Open in Safari, tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</span></li>
        <li><b class="t">Android</b><span>Open in Chrome, tap <strong>⋮</strong>, then <strong>Add to Home screen</strong>.</span></li>
      </ul>
      <p class="muted small" style="margin:12px 0 0">On iPhone this also stops Safari clearing the mission ticks after a week without a visit.</p></section>
    <section class="card panelpad"><div class="k">Privacy</div><h2>What this site keeps</h2>
      <ul class="qlist">
        <li>Mission ticks, saved in this browser on this device only.</li>
        <li>No accounts, no sign-in, no names asked for.</li>
        <li>No analytics, no ads, no third-party scripts.</li>
        <li>Nothing is sent anywhere. Clearing this site's data removes the ticks.</li>
      </ul></section>
  </div>`;

/* ---------- Decision Lab ---------- */
const COL = {r:'#ff7770', g:'#a5f34d', w:'#edf2eb', t:'#7cc4ff', j:'#a5f34d'};
function pitchSVG() {
  let stripes = '';
  for (let i = 0; i < 8; i++) stripes += `<rect x="10" y="${10 + i * 40}" width="460" height="40" fill="${i % 2 ? '#123220' : '#14381f'}"/>`;
  return `<svg viewBox="0 0 480 346" role="img" aria-labelledby="ptt" id="pitch"><title id="ptt">Your half of the pitch from above. Your goal is at the bottom.</title>
  <defs>${['r','g','w'].map(c => `<marker id="a${c}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${COL[c]}"/></marker>`).join('')}
  <clipPath id="pc"><rect x="10" y="10" width="460" height="320"/></clipPath></defs>
  <rect width="480" height="346" fill="#0f2a19"/>${stripes}
  <g fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2"><rect x="10" y="10" width="460" height="320"/><circle cx="240" cy="10" r="52" clip-path="url(#pc)"/>
  <rect x="130" y="250" width="220" height="80"/><rect x="190" y="300" width="100" height="30"/><rect x="212" y="330" width="56" height="9"/></g>
  <text x="240" y="24" text-anchor="middle" font-size="10" font-weight="700" letter-spacing="1.5" fill="rgba(255,255,255,.45)">HALFWAY</text>
  <text x="300" y="344" font-size="9" font-weight="700" letter-spacing="1.5" fill="rgba(255,255,255,.55)">YOUR GOAL</text>
  <g id="lay"></g></svg>`;
}
function arrow(a, cut) {
  let [x1, y1, x2, y2, c, cx, cy] = a; cut = cut == null ? 10 : cut;
  const fx = cx == null ? x1 : cx, fy = cy == null ? y1 : cy, L = Math.hypot(x2 - fx, y2 - fy) || 1;
  x2 -= (x2 - fx) / L * cut; y2 -= (y2 - fy) / L * cut;
  const d = cx == null ? `M${x1} ${y1}L${x2} ${y2}` : `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`;
  return `<path d="${d}" fill="none" stroke="${COL[c]}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${c === 'w' ? '2 7' : '8 6'}" marker-end="url(#a${c})"/>`;
}
const token = (x, y, k, n) => `<g transform="translate(${x} ${y})"><circle r="13" fill="${COL[k]}" stroke="#0c100e" stroke-width="2"/><text y="4.5" text-anchor="middle" font-size="12" font-weight="800" fill="#0c100e">${n}</text></g>`;
const label = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#edf2eb" stroke="#0c100e" stroke-width="3" paint-order="stroke">${t}</text>`;

function bindLab() {
  const lay = $('#lay'), scn = $('#scn');
  let idx = Math.max(0, DEC.findIndex(d => '#' + d.id === location.hash));
  function show(i, push) {
    idx = (i + DEC.length) % DEC.length; const s = DEC[idx], L = READY[s.clip];
    if (push) history.replaceState(null, '', '#' + s.id);
    lay.innerHTML = `<g id="out"></g>${s.arr.map(a => arrow(a)).join('')}${s.p.map(p => token(...p)).join('')}
      <circle cx="${s.ball[0]}" cy="${s.ball[1]}" r="5.5" fill="#fff" stroke="#0c100e" stroke-width="1.5"/>${(s.lab || []).map(t => label(...t)).join('')}
      <g class="jk" style="transform:translate(${s.jack[0]}px,${s.jack[1]}px);transition:transform .7s cubic-bezier(.3,.7,.3,1)">
        <circle r="19" fill="none" stroke="#a5f34d" stroke-width="2" opacity=".55"/>${token(0, 0, 'j', 25)}${label(0, 34, 'YOU')}</g>`;
    $('#scq').innerHTML = `<div class="k">Clip ${L.n} · ${L.t} · Decision ${s.n} of 2</div>
      <h2>${s.q}</h2><p class="sit">${s.sit}</p>`;
    scn.innerHTML = `<div class="opts">${s.o.map((o, j) => `<button type="button" data-o="${j}">${o[0]}</button>`).join('')}</div>
      <div class="fb" role="status" hidden></div>
      <div class="labnav"><button class="btn" type="button" data-nav="-1">← Previous</button>
        <span class="dots" aria-label="Moment ${idx + 1} of ${DEC.length}">${DEC.map((_, j) => `<i class="${j === idx ? 'on' : ''}"></i>`).join('')}</span>
        <button class="btn go" type="button" data-nav="1">Next →</button></div>
      <p class="note">Nothing is saved here. Want to see it move? <a href="${url(L.href)}">Watch Clip ${L.n}</a>.</p>`;
  }
  function choose(j) {
    const s = DEC[idx], o = s.o[j], ok = !!o[1], jk = $('.jk', lay), out = $('#out', lay), fb = $('.fb', scn);
    $$('.opts button', scn).forEach((b, k) => { b.classList.toggle('right', k === j && ok); b.classList.toggle('wrong', k === j && !ok); b.setAttribute('aria-pressed', k === j); });
    jk.style.transform = `translate(${s.jack[0]}px,${s.jack[1]}px)`;
    const moved = Math.hypot(o[3][0] - s.jack[0], o[3][1] - s.jack[1]) > 4;
    out.innerHTML = (moved ? arrow([s.jack[0], s.jack[1], o[3][0], o[3][1], ok ? 'g' : 'r', ...(o[6] || [])], 18) : '') + o[4].map(a => arrow(a)).join('');
    setTimeout(() => { jk.style.transform = `translate(${o[3][0]}px,${o[3][1]}px)`; out.insertAdjacentHTML('beforeend', (o[5] || []).map(t => label(...t)).join('')); }, 30);
    fb.hidden = false; fb.className = 'fb' + (ok ? '' : ' wrong');
    fb.innerHTML = `${o[2]}${ok ? '' : ' <span class="muted">Try another one.</span>'}`;
  }
  scn.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.o != null) choose(+b.dataset.o);
    else if (b.dataset.nav) show(idx + +b.dataset.nav, true);
  });
  window.addEventListener('hashchange', () => { const k = DEC.findIndex(d => '#' + d.id === location.hash); if (k >= 0 && k !== idx) show(k); });
  show(idx);
}

/* ---------- go ---------- */
shell();
const main = $('#main');
if (main && PAGES[PAGE] && !BODY.dataset.static) main.innerHTML = PAGES[PAGE]();
bindMissions();
if (PAGE === 'library') bindLibrary();
if (PAGE === 'decisions') bindLab();
if (location.hash && PAGE === 'missions') { const t = $(location.hash); if (t) t.scrollIntoView(); }
})();
