/* Tactics File site script.
   Builds the shared menu and fills each page from the data below.
   No network calls, no tracking. The only thing stored is the game-day checklist ticks,
   under the same localStorage names the lessons use, so ticks match in both places. */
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
  {n:'03', t:`Ball and man`, cat:'Defending', href:'03-ball-and-man/', img:'assets/clip03.png', dur:'1:49', badge:'New',
   d:`Point one finger at the ball and one at your man. Can’t see both? Step back.`, cue:`Pistols up.`},
  {n:'04', t:`Cover your partner`, cat:'Defending', href:'04-cover-your-partner/', img:'assets/clip04.png', dur:'2:02', badge:'New',
   d:`Take away his pass so you know what he’ll do. Then be there to stop the shot.`, cue:`Stop the biggest danger first. Usually the pass.`},
  {n:'05', t:`Corners are alive`, cat:'Set pieces', href:'05-corners-are-alive/', img:'assets/clip05.png', dur:'1:44', badge:'New',
   d:`Keep moving on corners. If someone runs across you, call a teammate and follow the danger.`, cue:`Corners are alive.`},
  {n:'6A', t:`Goal kicks: read and pick`, cat:'Set pieces', href:'06a-goal-kicks-read-and-pick/', img:'assets/clip6a.png', dur:'2:17', badge:'New', dec:4,
   d:`Scan far to near before you stand up.`, cue:`Decide before you stand up.`},
  {n:'6B', t:`After the kick`, cat:'Set pieces', href:'06b-after-the-kick/', img:'assets/clip6b.png', dur:'1:57', badge:'New', dec:4,
   d:`See the field before the ball gets to you.`, cue:`In our box: no tricks.`},
  {n:'07', t:`High and wide`, cat:'Attacking', href:'07-high-and-wide/', img:'assets/clip07.png', dur:'1:32', badge:'New',
   d:`Our ball: get high and wide. Make the field big.`, cue:`High and wide.`},
  {n:'08', t:`Track back`, cat:'Defending', href:'08-track-back/', img:'assets/clip08.png', dur:'1:34', badge:'New',
   d:`Their ball: sprint back. Our ball: go again.`, cue:`Switch on.`},
  {n:'09', t:`Check and turn`, cat:'Attacking', href:'09-check-and-turn/', img:'assets/clip09.png', dur:'1:31', badge:'New',
   d:`Make space before the ball comes.`, cue:`Move before the pass.`},
  {n:'10', t:`End line or inside`, cat:'Attacking', href:'10-end-line-or-inside/', img:'assets/clip10.png', dur:'1:28', badge:'New',
   d:`Read where your defender stands, then take the open door.`, cue:`Take the open door.`},
  {n:'11', t:`Back-post run`, cat:'Attacking', href:'11-back-post-run/', img:'assets/clip11.png', dur:'1:28', badge:'New',
   d:`Ball on the other wing? Get to the back post.`, cue:`Arrive late, arrive fast.`},
  {n:'12', t:`Pass and move`, cat:'Attacking', href:'12-pass-and-move/', img:'assets/clip12.png', dur:'1:41', badge:'New',
   d:`Pass, then move to get open again.`, cue:`Never pass and watch.`},
  {n:'13', t:`Get open`, cat:'Attacking', href:'13-get-open/', img:'assets/clip13.png', dur:'1:40', badge:'New',
   d:`Get out of the shadow.`, cue:`If he can’t see you, he can’t pass to you.`},
  {n:'14', t:`The rotation`, cat:'Team shape', href:'14-the-rotation/', img:'assets/clip14.png', dur:'1:48', badge:'New',
   d:`Move, fill, cover.`, cue:`One always back.`}
];
const READY = LESSONS.filter(l => l.href);

/* Pathways (names and wording: the user's). The order here is the order lessons come in. */
const PATHS = [
  {n:'01', t:`The Intelligent Defender`, sub:`Defensive positioning, patience and awareness`,
   d:`Learn how to stop attacks without unnecessarily chasing or diving into tackles.`, ids:['01','02','03','04']},
  {n:'02', t:`The Intelligent Teammate`, sub:`Movement, support and possession`,
   d:`Understand how to influence the game even when you don't have the ball.`, ids:['07','09','12','13']},
  {n:'03', t:`The Intelligent Attacker`, sub:`Creating opportunities and recognizing space`,
   d:`Learn to read defenders, exploit openings and create scoring opportunities.`, ids:['10','11']},
  {n:'04', t:`The Complete Player`, sub:`Transitions, team shape and responsibility`,
   d:`Recognize changing game situations and understand how individual movement affects the entire team.`, ids:['08','14']},
  {n:'05', t:`The Prepared Player`, sub:`Restarts and special game situations`,
   d:`Know what to look for, where to stand and what to do before the ball returns to play.`, ids:['05','6A','6B']}
];
const byN = n => LESSONS.find(l => l.n === n);
const PATH_ORDER = PATHS.flatMap(p => p.ids.map(byN));   // every lesson once, pathway by pathway

const MISSIONS = [
  {id:'01', lesson:0, key:'tacticsfile:mission:01-dont-dive-in', old:'jack-mission-Clip 1:', title:`Be a cat, not a dog`,
   recap:`Dogs charge in. Cats get close, wait, then pounce.`,
   ask:`Did you make it harder for your man to attack, even when you didn’t win the ball?`,
   items:[`Close down an attacker without diving in`,`Send an attacker toward the sideline`,`Wait for the bad touch before you tackle`,`Beaten? Sprint back goal-side`]},
  {id:'02', lesson:1, key:'tacticsfile:mission:02-how-close-to-stand', old:'jack-mission-Clip 2:', title:`Rubber band`,
   recap:`Ball far: 3 big steps. Ball close: 1 big step. Pass coming: get tight.`,
   ask:`Did your man have to pass backward because you were tight on him?`,
   items:[`Stay goal-side of your man`,`Change your distance as the ball moves`,`Get tight before the pass arrives`,`Make your man pass backward at least once`]},
  {id:'03', lesson:2, key:'tacticsfile:mission:03-ball-and-man', old:'jack-mission-Clip 3:', title:`Pistols up`,
   recap:`Point one finger at the ball and one at your man. Can’t see both? Step back.`,
   ask:`Did you check your shoulder and find your man before he could sneak behind you?`,
   items:[`Point at the ball and your man`,`Check your shoulder every few seconds`,`Never turn your back on your man`,`Attack the cross before he does`]},
  {id:'04', lesson:3, key:'tacticsfile:mission:04-cover-your-partner', old:'jack-mission-Clip 4:', title:`Cover your partner`,
   recap:`Take away his pass so you know what he’ll do. Then be there to stop the shot.`,
   ask:`Did you shift over when your partner stepped up, and stop the biggest danger first?`,
   items:[`Shift when your partner steps up`,`Stop the biggest danger first: usually the pass`,`Block shots side-on`,`Talk to your partner`]},
  {id:'05', lesson:4, key:'tacticsfile:mission:05-corners-are-alive', old:'jack-mission-Clip 5:', title:`Corners are alive`,
   recap:`Keep moving on corners. If someone runs across you, call a teammate and follow the danger.`,
   ask:`Did you call out a run and follow the dangerous runner on a corner?`,
   items:[`Move on every corner`,`Call out a run you see`,`Follow the dangerous runner`,`Clear it high and wide`]},
  {id:'6A', lesson:5, key:'tacticsfile:mission:06a-goal-kicks-read-and-pick', old:'jack-mission-Clip 6A:', title:`Read, then pick`,
   recap:`Scan far to near before you stand up.`,
   ask:`Did you scan far to near and decide before you stood up?`,
   items:[`Scan far to near on every goal kick`,`Decide before you stand up`,`Never play the keeper with a rusher waiting`,`Spot when the middle is open`]},
  {id:'6B', lesson:6, key:'tacticsfile:mission:06b-after-the-kick', old:'jack-mission-Clip 6B:', title:`Out wide`,
   recap:`See the field before the ball gets to you.`,
   ask:`Did you stand sideways and sprint wide after you passed?`,
   items:[`Stand sideways when you receive`,`One touch when pressed`,`Sprint wide right after you pass`,`Clear it in our box`]},
  {id:'07', lesson:7, key:'tacticsfile:mission:07-high-and-wide', old:'jack-mission-Clip 7:', title:`High and wide`,
   recap:`Our ball: get high and wide. Make the field big.`,
   ask:`Did your defender have to follow you out wide?`,
   items:[`Touch the chalk when we have the ball`,`Stay level with their last defender`,`Count how often your man follows you`,`Run at your defender when you have space`]},
  {id:'08', lesson:8, key:'tacticsfile:mission:08-track-back', old:'jack-mission-Clip 8:', title:`Switch on`,
   recap:`Their ball: sprint back. Our ball: go again.`,
   ask:`Did you sprint back the second we lost the ball?`,
   items:[`Sprint back the second we lose it`,`Stop level with the ball`,`Track your man, not the ball`,`Sprint back up when we win it`]},
  {id:'09', lesson:9, key:'tacticsfile:mission:09-check-and-turn', old:'jack-mission-Clip 9:', title:`Check and turn`,
   recap:`Make space before the ball comes.`,
   ask:`Did you take your man deep, then check back to get open?`,
   items:[`Walk your man away before you check`,`Sprint toward the ball to get open`,`Open your body to the line`,`First touch forward`]},
  {id:'10', lesson:10, key:'tacticsfile:mission:10-end-line-or-inside', old:'jack-mission-Clip 10:', title:`Pick the door`,
   recap:`Read where your defender stands, then take the open door.`,
   ask:`Did you look where your defender was standing and take the open door?`,
   items:[`Look where your defender stands before you dribble`,`Take the open door`,`Get to the end line once`,`Cut it back on the ground`]},
  {id:'11', lesson:11, key:'tacticsfile:mission:11-back-post-run', old:'jack-mission-Clip 11:', title:`Back post`,
   recap:`Ball on the other wing? Get to the back post.`,
   ask:`Did you get to the back post when the ball was on the other wing?`,
   items:[`Come inside when the ball is on the other wing`,`Get to the back post once`,`Arrive late and fast`,`Stay out of your defender’s sight`]},
  {id:'12', lesson:12, key:'tacticsfile:mission:12-pass-and-move', old:'jack-mission-Clip 12:', title:`Pass and move`,
   recap:`Pass, then move to get open again.`,
   ask:`How many give-and-goes did you play?`,
   items:[`After you pass, move to get open again`,`Move where the passer can see you`,`First touch forward when it comes back`,`Count your give-and-goes`]},
  {id:'13', lesson:13, key:'tacticsfile:mission:13-get-open', old:'jack-mission-Clip 13:', title:`Get open`,
   recap:`Get out of the shadow.`,
   ask:`How many times did you step out of a shadow?`,
   items:[`Can I see his eyes? Ask before every pass`,`Step out of the shadow`,`Call for it: “Here!”`,`Stand side-on to receive`]},
  {id:'14', lesson:14, key:'tacticsfile:mission:14-the-rotation', old:'jack-mission-Clip 14:', title:`The rotation`,
   recap:`Move, fill, cover.`,
   ask:`Which rotation did you use most?`,
   items:[`Call out who’s back every time we have it`,`Fill the space when a teammate drops`,`Go back when you’re stuck`,`Which rotation did you use most?`]}
];

const ASK = [
  [`What are the 3 cues? (Close, control, pounce.)`,`When you close him down, when do you slow down?`,`Show me your stance: where are your knees, hips and feet?`,`Which foot is forward when you're side-on, and why?`,`When is it OK to tackle? (When the ball gets away from his foot.)`,`If he gets past you, what do you do?`],
  [`When the ball is far away, how far from your man do you stand?`,`What do you do when the ball gets closer?`,`Where do you go when the pass is coming to him?`,`Why is it good if he can't turn around?`,`You always stand between your man and what?`,`When is it OK to step in front and take the ball?`],
  [`Where do you stand: between your man and what?`,`What does pistols up mean?`,`How often should you check your shoulder?`,`If you can only see the ball, what do you do?`,`The cross is coming. Who should get there first?`,`If you lose your man, what do you do?`],
  [`When your partner steps up, where do you go?`,`What does split the space mean?`,`When #11 beats your partner, what is your first step?`,`Why was the pass the biggest danger to stop?`,`How do you block a shot?`,`If you get it wrong, where do you sprint?`],
  [`On a corner, where is your spot?`,`Why should you never stand still on a corner?`,`Someone runs across you. What do you say?`,`Who do you follow?`,`How do you clear the ball?`,`If the ball gets past you, what do you do?`],
  [`Where do you scan first: far or near?`,`When do you decide what to do?`,`Why is the keeper your last choice?`,`If #9 is lined up on the keeper, what do you do?`,`If they guard both defenders, what does the keeper do?`,`Three of them on the edge of the box. What is the trap?`],
  [`How should you stand when the keeper passes to you?`,`Someone is sprinting at you as the ball arrives. What do you do?`,`After you pass to the keeper, where do you go?`,`In our own box with nobody open, what do you do?`,`Why is a pass back across our box dangerous?`,`If you lose it, what do you do?`],
  [`When we have the ball, where do you go?`,`What does touch the chalk mean?`,`How high should you be?`,`Why does it help if your defender follows you?`,`You get the ball with space. What do you do?`,`If we lose it, what do you do?`],
  [`We just lost the ball. What do you do?`,`How far back do you go?`,`Who do you track: the ball or your man?`,`Why not go all the way into our box?`,`When we win it back, what do you do?`,`If you are late, should you still sprint back?`],
  [`Your defender is tight on you. What do you do first?`,`What does check mean?`,`How should your body face when you check?`,`Where does your first touch go?`,`If your defender does not follow you deep, what do you do?`,`If we lose it, what do you do?`],
  [`Before you dribble, what do you look at?`,`Your defender is on your inside. Which way do you go?`,`Your defender is on your outside. Which way?`,`At the end line, what is the best pass?`,`Why on the ground?`,`If you lose it, what do you do?`],
  [`The ball is on the other wing. Where do you go?`,`Where should you wait?`,`Why should your defender not see you?`,`When do you run in?`,`Why late and fast?`,`If the ball gets cleared, what do you do?`],
  [`After you passed, did you stand or move?`,`Where did you go so the passer could see you?`,`When it came back, was your first touch forward?`],
  [`Could you see the passer’s eyes when you wanted the ball?`,`When you were in a shadow, which way did you step?`,`Did you call for it?`],
  [`When a teammate dropped, did you fill his space?`,`When someone was stuck, did you give him a pass back?`,`Who was the one always back?`]
];

/* Decision Lab. Questions, options and feedback are the lessons' own words.
   Pitch drawing: your half, your goal at the bottom, Jack on the left side as in the lessons
   (their #7 is the winger he marks, our #11 is up the left, our #4 is the right centre-back).
   [x, y, team, number]; r = them, t = teammate.
   Option: [label, correct, feedback, where you move, result arrows, labels, curve point].
   The options are shuffled each time a moment is shown, like the lessons. */
const DEC = [
  {id:'c1d1', clip:0, n:1, q:`The ball is still at his feet. What do you do?`,
   sit:`He's dribbling at you down the left side. You closed him down fast, slowed down, and turned side-on.`,
   p:[[150,118,'r',7],[240,316,'t',1]], ball:[146,142], jack:[164,206], arr:[[146,152,139,184,'w']],
   o:[[`A · Tackle now`,0,`Too early. The ball is still close to his feet, so he just goes past you. That’s diving in.`,[148,148],[[132,150,180,276,'r']]],
      [`B · Jockey and protect the middle`,1,`Right! Stay balanced, keep him going to the sideline, and wait for a bad touch.`,[156,186],[[132,138,48,198,'r']],[[78,236,'Toward the sideline']]],
      [`C · Back away toward goal`,0,`Too far. Backing off gives him space to shoot. Stay close enough to pressure him.`,[182,270],[[144,150,234,326,'r']]]]},
  {id:'c1d2', clip:0, n:2, q:`He pushed the ball away from his foot. Now what?`,
   sit:`You jockeyed him toward the sideline. He takes a heavy touch and the ball rolls away from his foot.`,
   p:[[110,138,'r',7],[300,236,'t',4],[240,316,'t',1]], ball:[86,180], jack:[118,208], arr:[], lab:[[52,166,'Heavy touch']],
   o:[[`A · Keep waiting`,0,`You waited for this moment! If you wait now, he catches up to it.`,[118,208],[[108,150,92,174,'r']]],
      [`B · Back off`,0,`Backing off hands it right back to him.`,[130,264],[[108,150,92,174,'r']]],
      [`C · Step in and win it`,1,`Yes! That’s the moment. Win it, protect it, find a teammate.`,[92,192],[[102,198,286,236,'g']]]]},
  {id:'c2d1', clip:1, n:1, q:`The ball went back, far away. Where do you go?`,
   sit:`You're marking #7, their winger. His team passes the ball back to #10, far up the field.`,
   p:[[118,188,'r',7],[230,52,'r',10],[240,316,'t',1]], ball:[216,62], jack:[122,214], arr:[[128,176,222,70,'w']],
   o:[[`A · Stay tight on him`,0,`Too close. With the ball far away, he can spin and run in behind you.`,[122,214],[[130,200,180,282,'r']]],
      [`B · Drop back to 3 big steps`,1,`Right! Ball far, rubber band out. Stay goal-side.`,[158,260],[],[[232,238,'3 big steps']]],
      [`C · Chase the ball`,0,`Then your man is wide open. Stay with your man.`,[204,96],[[212,72,128,180,'r']]]]},
  {id:'c2d2', clip:1, n:2, q:`The pass is slow and you're one step away. Now what?`,
   sit:`#10 passes to your man. The pass is slow, and you're one big step behind him, goal-side.`,
   p:[[118,188,'r',7],[250,118,'r',10],[70,92,'t',11],[240,316,'t',1]], ball:[188,151], jack:[134,218], arr:[[238,124,130,182,'w']],
   o:[[`A · Wait behind him`,0,`Safe, but you missed your chance. The pass was slow enough to win.`,[134,218],[]],
      [`B · Step in front and take it`,1,`Yes! Go around him, not through his back, and take the ball.`,[160,166],[[152,158,80,104,'g']],[],[172,208]],
      [`C · Back off`,0,`Backing off gives him time to turn and face you.`,[140,268],[[126,202,152,240,'r']]]]}
];

/* ---------- small helpers ---------- */
const I = {
  more:'<path d="M4 7h16M4 12h16M4 17h16"/>',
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

/* Mission ticks are saved under the lesson's folder name (the lessons use the same name). They used to be saved
   under the lesson's title, version included, so the first read carries over ticks saved under any old title. */
const OLD = {};
function load(key) {
  try {
    const v = localStorage.getItem(key);
    if (v == null && OLD[key]) {
      const st = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(OLD[key])) { const o = JSON.parse(localStorage.getItem(k) || '{}') || {}; for (const j in o) if (o[j]) st[j] = true; }
      }
      if (Object.keys(st).length) save(key, st);
      return st;
    }
    return JSON.parse(v || '{}') || {};
  } catch (e) { return {}; }
}
function save(key, st) { try { localStorage.setItem(key, JSON.stringify(st)); } catch (e) {} }
MISSIONS.forEach(m => { OLD[m.key] = m.old; });
const ticked = m => { const st = load(m.key); return m.items.filter((_, j) => st[j]).length; };

/* ---------- shell ---------- */
const NAV = [['hq','Player HQ',''],['library','Lesson library','library/'],
  ['decisions','Decision Lab','decisions/'],['missions','Game-day missions','missions/'],['development','My development','development/'],['parents','Parent / coach','parents/']];

function shell() {
  const side = $('#side'), top = $('#top');
  if (side) side.innerHTML =
    `<a class="logo" href="${url('')}"><span>${LOGO}</span><span><b>TACTICS FILE</b><small>See the game differently</small></span></a>
     <nav class="nav" aria-label="Sections">${NAV.map(([id, label, href]) =>
       `<a href="${url(href)}"${id === PAGE ? ' aria-current="page"' : ''}>${icon(id)}<span>${label}</span></a>`).join('')}</nav>
     <div class="pilot"><div class="k">Pilot edition</div><p>${READY.length} lessons ready${READY.length < LESSONS.length ? ', more on the way' : ''}.</p><small>No accounts. Nothing collected.</small></div>`;
  const here = NAV.find(n => n[0] === PAGE);
  if (top) top.innerHTML =
    `<div class="crumb">Tactics File <span aria-hidden="true">/</span> <b>${BODY.dataset.crumb || (here ? here[1] : '')}</b></div>
     <a class="player" href="${url('development/')}" aria-label="Jack, number 25, defender. My development"><span class="no">25</span><span><b>Jack</b><small>Defender · U10</small></span></a>`;
  tabBar();
}

/* Phones: a bar along the bottom with the four main sections, and More for the rest. */
const TABS = [['hq','HQ',''],['library','Lessons','library/'],['decisions','Decide','decisions/'],['missions','Missions','missions/']];
function tabBar() {
  const rest = NAV.filter(n => !TABS.some(x => x[0] === n[0])), inRest = rest.some(n => n[0] === PAGE);
  const bar = D.createElement('nav');
  bar.className = 'tabbar'; bar.setAttribute('aria-label', 'Sections');
  bar.innerHTML = TABS.map(([id, label, href]) =>
      `<a href="${url(href)}"${id === PAGE ? ' aria-current="page"' : ''}>${icon(id)}<span>${label}</span></a>`).join('')
    + `<button type="button" class="more" aria-expanded="false" aria-controls="moresheet"${inRest ? ' data-on="1"' : ''}>${icon('more')}<span>More</span></button>
    <div class="moresheet" id="moresheet" hidden>${rest.map(([id, label, href]) =>
      `<a href="${url(href)}"${id === PAGE ? ' aria-current="page"' : ''}>${icon(id)}<span>${label}</span></a>`).join('')}</div>`;
  BODY.appendChild(bar);
  const b = $('.more', bar), sheet = $('.moresheet', bar);
  const open = v => { sheet.hidden = !v; b.setAttribute('aria-expanded', v); };
  b.addEventListener('click', e => { e.stopPropagation(); open(sheet.hidden); });
  D.addEventListener('click', e => { if (!sheet.hidden && !sheet.contains(e.target)) open(false); });
  D.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) { open(false); b.focus(); } });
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
const DRAWS = [];   // redraw mission cards after the game card ticks an item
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
    DRAWS.push(draw); draw();
  });
}
/* ---------- game-day mission: pick one thing before the game, say how it went after ----------
   Saved on this device only: the current pick, and a short list of past games for My development. */
const GK = 'tacticsfile:game:current', GL = 'tacticsfile:game:log';
const lidOf = m => m.key.split(':')[2];
const mIdx = lid => MISSIONS.findIndex(m => lidOf(m) === lid);
const loadJ = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const saveJ = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const HOW = [
  [`I didn't get the chance this game`, `That happens. Keep it for the next game.`],
  [`I tried it`, `Trying is the hard part. That's how it gets easier.`],
  [`I tried it more than once`, `That's how it starts to feel normal.`],
  [`It's starting to feel easy`, `Nice work. Ready to pick a new one?`]
];
const gameCard = () => `<section class="card mission game" id="game" aria-label="Your game-day mission"></section>`;
function bindGame() {
  const el = $('#game'); if (!el) return;
  let view = 'pick', mi = null, how = null, note = '';
  const log = () => loadJ(GL, []);
  const draw = () => {
    if (view === 'done') { el.innerHTML = `<div class="k">Saved</div><h3>${HOW[how][1]}</h3>
      <p>It's in My development.</p><div class="gacts"><button class="btn go" type="button" data-a="next">Pick for your next game</button></div>`; return; }
    const cur = loadJ(GK, null), ci = cur ? mIdx(cur.lesson) : -1;
    view = ci < 0 ? 'pick' : (view === 'after' ? 'after' : 'set');
    if (view === 'pick') {
      const last = log().slice(-1)[0];
      if (mi == null) mi = last && mIdx(last.lesson) >= 0 ? mIdx(last.lesson) : 0;
      const m = MISSIONS[mi];
      el.innerHTML = `<div class="k">Before the game</div><h3>Pick one thing for your next game</h3>
        <p>${last ? `Last game: “${esc(HOW[last.how][0])}”` : 'Just one. One is plenty.'}</p>
        <div class="gsel"><label for="gm" class="small muted">From the lesson</label>
          <select id="gm">${MISSIONS.map((x, i) => `<option value="${i}"${i === mi ? ' selected' : ''}>Clip ${LESSONS[x.lesson].n} · ${x.title}</option>`).join('')}</select></div>
        <ul>${m.items.map((t, j) => `<li><label><input type="radio" name="gi" value="${j}"><span>${t}</span></label></li>`).join('')}</ul>
        <div class="gacts"><button class="btn go" type="button" data-a="pick" disabled>Make this my mission</button></div>`;
    } else {
      const m = MISSIONS[ci], L = LESSONS[m.lesson], item = m.items[cur.item];
      if (view === 'set') el.innerHTML = `<div class="k">Your mission for the next game</div><h3>${item}</h3>
        <p class="gcue">Reminder: <b>${L.cue}</b></p><p class="small">From Clip ${L.n} · ${m.title}</p>
        <div class="gacts"><button class="btn go" type="button" data-a="after">After the game: how did it go?</button><button class="btn" type="button" data-a="change">Change</button></div>`;
      else if (view === 'after') el.innerHTML = `<div class="k">After the game</div><h3>How did your mission go?</h3><p>${item}</p>
        <div class="ghow" role="group" aria-label="How did it go?">${HOW.map((h, k) => `<button class="btn${how === k ? ' on' : ''}" type="button" data-how="${k}" aria-pressed="${how === k}">${h[0]}</button>`).join('')}</div>
        ${how == null ? '' : `<p class="gfb">${HOW[how][1]}</p>
        <div class="gnote"><label for="gn" class="small muted">What did you notice? (optional)</label><input id="gn" maxlength="140" autocomplete="off" value="${esc(note)}"></div>
        <p class="small">For the grown-up: ${m.ask}</p>`}
        <div class="gacts">${how == null ? '' : `<button class="btn go" type="button" data-a="save">Done</button>`}<button class="reset" type="button" data-a="back">Back</button></div>`;
    }
  };
  el.addEventListener('change', e => {
    if (e.target.id === 'gm') { mi = +e.target.value; draw(); }
    else if (e.target.name === 'gi') $('[data-a=pick]', el).disabled = false;
  });
  el.addEventListener('input', e => { if (e.target.id === 'gn') note = e.target.value; });
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.how != null) { how = +b.dataset.how; draw(); return; }
    const a = b.dataset.a, cur = loadJ(GK, null);
    if (a === 'pick') { const r = $('input[name=gi]:checked', el); if (!r) return;
      saveJ(GK, {lesson: lidOf(MISSIONS[mi]), item: +r.value, picked: today()}); view = 'set'; }
    else if (a === 'change') { mi = mIdx(cur.lesson); saveJ(GK, null); view = 'pick'; }
    else if (a === 'after') { view = 'after'; how = null; note = ''; }
    else if (a === 'back') view = 'set';
    else if (a === 'save' && cur && how != null) {
      const m = MISSIONS[mIdx(cur.lesson)];
      saveJ(GL, log().concat({date: today(), lesson: cur.lesson, item: cur.item, how, note: note.trim()}).slice(-200));
      if (how > 0) { const st = load(m.key); st[cur.item] = true; save(m.key, st); }   // tried it: tick it in the checklist too
      saveJ(GK, null); mi = mIdx(cur.lesson); view = 'done'; DRAWS.forEach(f => f());
    }
    else if (a === 'next') view = 'pick';
    draw(); const f = $('button, select', el); if (a && f && a !== 'pick') f.focus({preventScroll: true});
  });
  draw();
}
/* My development: the latest games, newest first */
function gameLog(n) {
  const L = loadJ(GL, []).slice(-n).reverse();
  if (!L.length) return `<div class="empty">After a game, pick "how did it go?" on your mission. The latest games show here. Nothing leaves this device.</div>`;
  return L.map(g => { const i = mIdx(g.lesson), m = MISSIONS[i];
    return `<div class="mrow glog"><span><b>${esc(HOW[g.how][0])}</b><small>${m ? m.items[g.item] : ''}${g.note ? ` · “${esc(g.note)}”` : ''}</small></span><span class="muted small">${esc(g.date)}</span></div>`; }).join('');
}
const lessonCard = l => l.href
  ? `<a class="card lcard" href="${url(l.href)}" data-cat="${l.cat}" data-ready="1">
      <div class="th">${l.img ? `<img src="${url(l.img)}" alt="" loading="lazy">` : `<span class="ph">${l.n}</span>`}<span class="num">Clip ${l.n}</span>${WATCHED()[lidL(l)] ? '<span class="badge ready">Watched</span>' : ''}</div>
      <div class="bd"><span class="k cat">${l.cat} · ${l.dur}</span><h3>${l.t}</h3><p>${l.d}</p></div></a>`
  : `<div class="card lcard soon" data-cat="${l.cat}">
      <div class="th"><span class="ph">${l.n}</span><span class="num">Clip ${l.n}</span><span class="badge">Coming soon</span></div>
      <div class="bd"><span class="k cat">${l.cat}</span><h3>${l.t}</h3></div></div>`;
const head = (k, h, lede, extra) =>
  `<div class="pagehead"><div><div class="k">${k}</div><h1>${h}</h1>${lede ? `<p class="lede">${lede}</p>` : ''}</div>${extra || ''}</div>`;

/* ---------- pages ---------- */
const PAGES = {};

/* Watched lessons (a lesson saves this when it is played to the end) and the next lesson to do. */
const WATCHED = () => loadJ('tacticsfile:watched', {});
const lidL = l => l.href.replace(/\/$/, '');
const pathOf = l => PATHS.find(p => p.ids.includes(l.n));
function nextLesson() {
  const w = WATCHED(), n = PATH_ORDER.find(l => !w[lidL(l)]);
  if (n) return {L: n, review: false};
  return {L: PATH_ORDER.slice().sort((a, b) => (w[lidL(a)] < w[lidL(b)] ? -1 : w[lidL(a)] > w[lidL(b)] ? 1 : 0))[0], review: true};   // all watched: the one seen longest ago
}

PAGES.hq = () => {
  const {L, review} = nextLesson(), P = pathOf(L), w = WATCHED(), li = LESSONS.indexOf(L), dec = DEC.find(d => d.clip === li);
  const i = PATH_ORDER.indexOf(L), after = PATH_ORDER.slice(i + 1).concat(PATH_ORDER.slice(0, i)).slice(0, 3);
  const nWatched = LESSONS.filter(l => w[lidL(l)]).length, nGames = loadJ(GL, []).length, nDec = L.dec || 2;
  return `${head('Your training ground', 'Ready to train, Jack?', 'Great players see more than just the ball.')}
  <section class="card feature" aria-labelledby="ft">
    <div class="txt">
      <span class="chip">${review ? 'Time for a review' : `Today's session`}</span>
      <div class="k" style="margin-top:18px">Pathway ${P.n} · ${P.t} · Lesson ${P.ids.indexOf(L.n) + 1} of ${P.ids.length}</div>
      <h2 id="ft">${L.t}</h2>
      <p>${L.d}</p>
      <ol class="sess">
        <li><a href="${url(L.href)}"><b>Watch the clip</b><small>${L.dur} · it stops ${nDec} times for you to make the call</small></a></li>
        ${dec ? `<li><a href="${url('decisions/#' + dec.id)}"><b>Try it in the Decision Lab</b><small>The same calls, drawn from above</small></a></li>` : ''}
        <li><a href="#game"><b>Pick your game mission</b><small>One thing to try in your next game</small></a></li>
      </ol>
      <div class="acts"><a class="btn go" href="${url(L.href)}">${icon('play')}Start lesson</a><a class="btn" href="${url('library/')}">Pick a different one</a></div>
    </div>
    ${L.img ? `<div class="pic"><img src="${url(L.img)}" alt=""><span class="chip">Clip ${L.n}</span></div>` : ''}
  </section>
  <div class="stats">
    <div class="card stat"><span class="ic">${icon('library')}</span><span><b>${nWatched} of ${LESSONS.length}</b><small>lessons watched</small></span></div>
    <div class="card stat"><span class="ic">${icon('decisions')}</span><span><b>${DEC.length}</b><small>decisions to try</small></span></div>
    <div class="card stat"><span class="ic">${icon('missions')}</span><span><b>${nGames}</b><small>${nGames === 1 ? 'game' : 'games'} with a mission</small></span></div>
  </div>
  <div class="two">
    <section aria-labelledby="pw">
      <div class="row-head"><h2 id="pw">Coming up</h2><a href="${url('library/')}">All lessons →</a></div>
      <div class="card path">${after.map(l => `<a href="${url(l.href)}"><span class="n">${l.n}</span><span><b>${l.t}</b><small>${w[lidL(l)] ? 'Watched · ' : ''}${l.dur} · ${pathOf(l).t}</small></span><span class="go" aria-hidden="true">→</span></a>`).join('')}</div>
    </section>
    <section aria-label="Game-day mission">
      <div class="row-head"><h2>Game-day mission</h2><a href="${url('missions/')}">All missions →</a></div>
      ${gameCard()}
    </section>
  </div>`;
};

PAGES.library = () => {
  return `${head('Lesson library', 'Five pathways', `${LESSONS.length} lessons in ${PATHS.length} pathways. Work through them in order, or go straight to the one you need.`)}
  ${PATHS.map(p => `<section class="pathsec" aria-labelledby="p${p.n}">
    <div class="pathhead"><div class="k">Pathway ${p.n} · ${p.ids.length} lessons${(n => n ? ` · ${n} watched` : '')(p.ids.filter(x => WATCHED()[lidL(byN(x))]).length)}</div><h2 id="p${p.n}">${p.t}</h2>
      <p class="sub">${p.sub}</p><p class="muted">${p.d}</p></div>
    <div class="lib">${p.ids.map(n => lessonCard(byN(n))).join('')}</div></section>`).join('')}`;
};
function bindLibrary() {
  const bs = $$('.filters button');
  bs.forEach(b => b.addEventListener('click', () => {
    bs.forEach(x => x.setAttribute('aria-pressed', x === b));
    const f = b.dataset.f;
    $$('.lcard').forEach(c => { c.hidden = !(f === 'All' || (f === 'Ready now' ? c.dataset.ready : c.dataset.cat === f)); });
  }));
}

/* The Training room was folded into Player HQ's "Today's session" (user's choice); training/ now sends people to Player HQ. */
PAGES.decisions = () => `${head('Decision Lab', 'Make the call', 'Moments from the lessons, drawn from above. Pick what you would do, then try the others to compare.')}
  <div class="lab">
    <div class="card scq" id="scq"></div>
    <div class="card pitch">${pitchSVG()}</div>
    <section class="card scn" id="scn" aria-label="Your options"></section>
  </div>`;

PAGES.missions = () => `${head('Game-day missions', 'Take it to the game', 'Pick one thing before kickoff. After the game, tick what you tried. Trying counts, even if it didn’t work.')}
  ${gameCard()}
  <h2 class="sec">All missions</h2>
  <div class="grid2">${MISSIONS.map((m, i) => missionCard(i, {reset:true})).join('')}</div>
  <p class="note">Ticks are saved on this device only, and match the checklist at the end of each clip.</p>`;

PAGES.development = () => `${head('My development', `What you're learning`, 'No scores here. Just what each lesson teaches and what you tried in games.')}
  <div class="grid2">
    <section class="card panelpad"><div class="k">Game-day missions</div><h2>What you tried</h2>
      ${MISSIONS.map(m => { const n = ticked(m); return `<div class="mrow"><span><b>Mission ${m.id}</b> · ${m.title}</span><span class="muted small">${n} of ${m.items.length}</span></div>
        <div class="bar" aria-hidden="true" style="margin:-4px 0 10px"><i style="width:${100 * n / m.items.length}%"></i></div>`; }).join('')}
      <p class="note">You add these ticks yourself. They're a way to start a chat after the game, not a grade.</p></section>
    <section class="card panelpad"><div class="k">After each game</div><h2>Your games</h2>
      ${gameLog(5)}</section>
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
    const ord = s.o.map((_, j) => j);   // new order each time, letters stay A, B, C top to bottom
    for (let i = ord.length - 1; i > 0; i--) { const r = Math.floor(Math.random() * (i + 1)); [ord[i], ord[r]] = [ord[r], ord[i]]; }
    scn.innerHTML = `<div class="opts">${ord.map((j, k) => `<button type="button" data-o="${j}">${'ABC'[k]} · ${s.o[j][0].replace(/^[A-C] · /, '')}</button>`).join('')}</div>
      <div class="fb" role="status" hidden></div>
      <div class="labnav"><button class="btn" type="button" data-nav="-1">← Previous</button>
        <span class="dots" aria-label="Moment ${idx + 1} of ${DEC.length}">${DEC.map((_, j) => `<i class="${j === idx ? 'on' : ''}"></i>`).join('')}</span>
        <button class="btn go" type="button" data-nav="1">Next →</button></div>
      <p class="note">Nothing is saved here. Want to see it move? <a href="${url(L.href)}">Watch Clip ${L.n}</a>.</p>`;
  }
  function choose(j) {
    const s = DEC[idx], o = s.o[j], ok = !!o[1], jk = $('.jk', lay), out = $('#out', lay), fb = $('.fb', scn);
    $$('.opts button', scn).forEach(b => { const on = +b.dataset.o === j; b.classList.toggle('right', on && ok); b.classList.toggle('wrong', on && !ok); b.setAttribute('aria-pressed', on); });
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
bindGame();
if (PAGE === 'library') bindLibrary();
if (PAGE === 'decisions') bindLab();
if (location.hash && PAGE === 'missions') { const t = $(location.hash); if (t) t.scrollIntoView(); }
})();
