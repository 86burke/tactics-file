/* Tactics File site script.
   Builds the shared menu and fills each page from the data below.
   No network calls, no tracking. Stored on this device only (the Parent / coach page lists it): mission ticks
   (same localStorage names the lessons use, so ticks match in both places), lessons watched, the game-day pick
   and the game log. */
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

/* ---------- player profile: saved on this device only (tacticsfile:profile) ----------
   It sorts lessons, it never hides them. Name and number stay as they are for now (user, 2026-12-06).
   The default is today's player: 7v7, 1-2-3-1, defender who sometimes plays wing, either side, no build-out line. */
const PK = 'tacticsfile:profile';
const FORMATS = {'11v11': ['1-4-4-2', '1-4-3-3', '1-4-2-3-1', '1-3-5-2'], '9v9': ['1-3-3-2', '1-3-2-3', '1-2-3-2'],
  '7v7': ['1-2-3-1', '1-3-2-1', '1-3-1-2'], '5v5': ['1-2-2', '1-1-2-1'], '3v3': ['No keeper']};
const ROLES = [['k', 'Keeper', 'keepers'], ['d', 'Defender', 'defenders'], ['m', 'Midfield', 'midfielders'], ['w', 'Winger', 'wingers'], ['f', 'Forward', 'forwards']];
const SIDES = [['left', 'Left'], ['right', 'Right'], ['both', 'Both']];
const PROFILE0 = {format: '7v7', formation: '1-2-3-1', main: 'd', other: ['w'], side: 'both', buildOut: false};
function profile() {
  let p = {}; try { p = JSON.parse(localStorage.getItem(PK)) || {}; } catch (e) {}
  p = Object.assign({}, PROFILE0, p);
  if (!FORMATS[p.format]) p.format = PROFILE0.format;
  if (!FORMATS[p.format].includes(p.formation)) p.formation = FORMATS[p.format][0];
  if (!ROLES.some(r => r[0] === p.main)) p.main = PROFILE0.main;
  p.other = (Array.isArray(p.other) ? p.other : []).filter(r => r !== p.main && ROLES.some(x => x[0] === r));
  if (!SIDES.some(s => s[0] === p.side)) p.side = PROFILE0.side;
  p.buildOut = p.buildOut === true;
  return p;
}
const roleName = r => (ROLES.find(x => x[0] === r) || ROLES[1])[1];
/* How much each lesson matters to each position: 2 key, 1 useful, 0 less so. A first pass for the coach to check. */
const FIT = {
  '01': {k: 0, d: 2, m: 2, w: 1, f: 1}, '02': {k: 0, d: 2, m: 1, w: 1, f: 0}, '03': {k: 0, d: 2, m: 1, w: 1, f: 0}, '04': {k: 1, d: 2, m: 1, w: 0, f: 0},
  '05': {k: 1, d: 2, m: 2, w: 1, f: 1}, '6A': {k: 2, d: 2, m: 1, w: 0, f: 0}, '6B': {k: 1, d: 2, m: 1, w: 1, f: 0},
  '07': {k: 0, d: 1, m: 1, w: 2, f: 1}, '08': {k: 0, d: 1, m: 2, w: 2, f: 1}, '09': {k: 0, d: 1, m: 2, w: 1, f: 2},
  '10': {k: 0, d: 0, m: 1, w: 2, f: 2}, '11': {k: 0, d: 0, m: 1, w: 2, f: 2}, '12': {k: 1, d: 1, m: 2, w: 1, f: 1},
  '13': {k: 1, d: 2, m: 2, w: 2, f: 2}, '14': {k: 0, d: 1, m: 2, w: 2, f: 2}
};
const PROF = profile();
const fitScore = l => { const f = FIT[l.n] || {}; return 10 * (f[PROF.main] || 0) + Math.max(0, ...PROF.other.map(r => f[r] || 0)); };
const keyFor = l => (FIT[l.n] || {})[PROF.main] === 2;
/* Pathways most relevant to the player's position come first; lessons keep their order inside a pathway. */
const PATHS_SORTED = PATHS.map((p, i) => [p, i, p.ids.reduce((s, n) => s + fitScore(byN(n)), 0) / p.ids.length])
  .sort((a, b) => b[2] - a[2] || a[1] - b[1]).map(x => x[0]);
const PATH_ORDER = PATHS_SORTED.flatMap(p => p.ids.map(byN));   // every lesson once, pathway by pathway
/* Build-out line: at goal kicks the other team waits behind it until the ball is played. Clip 6A's Scenario 4
   (three waiting on the edge of the box) can't happen then. Wording for the coach to check. */
const BO_NOTE = `Your league has a build-out line: at goal kicks they wait behind it until the ball is played, so nobody can stand on the edge of the box like in Scenario 4.`;

const MISSIONS = [
  {id:'01', lesson:0, key:'tacticsfile:mission:01-dont-dive-in', old:'jack-mission-Clip 1:', title:`Be a cat, not a dog`,
   recap:`Dogs charge in. Cats get close, wait, then pounce.`,
   ask:`Did you make it harder for your man to attack, even when you didn’t win the ball?`,
   ids:['close-no-dive','sideline','bad-touch','sprint-back'],
   items:[`Close down an attacker without diving in`,`Send an attacker toward the sideline`,`Wait for the bad touch before you tackle`,`Beaten? Sprint back goal-side`]},
  {id:'02', lesson:1, key:'tacticsfile:mission:02-how-close-to-stand', old:'jack-mission-Clip 2:', title:`Rubber band`,
   recap:`Ball far: 3 big steps. Ball close: 1 big step. Pass coming: get tight.`,
   ask:`Did your man have to pass backward because you were tight on him?`,
   ids:['goal-side','distance','tight-before-pass','make-pass-back'],
   items:[`Stay goal-side of your man`,`Change your distance as the ball moves`,`Get tight before the pass arrives`,`Make your man pass backward at least once`]},
  {id:'03', lesson:2, key:'tacticsfile:mission:03-ball-and-man', old:'jack-mission-Clip 3:', title:`Pistols up`,
   recap:`Point one finger at the ball and one at your man. Can’t see both? Step back.`,
   ask:`Did you check your shoulder and find your man before he could sneak behind you?`,
   ids:['point','shoulder','back-turned','attack-cross'],
   items:[`Point at the ball and your man`,`Check your shoulder every few seconds`,`Never turn your back on your man`,`Attack the cross before he does`]},
  {id:'04', lesson:3, key:'tacticsfile:mission:04-cover-your-partner', old:'jack-mission-Clip 4:', title:`Cover your partner`,
   recap:`Take away his pass so you know what he’ll do. Then be there to stop the shot.`,
   ask:`Did you shift over when your partner stepped up, and stop the biggest danger first?`,
   ids:['shift','biggest-danger','block-side-on','talk'],
   items:[`Shift when your partner steps up`,`Stop the biggest danger first: usually the pass`,`Block shots side-on`,`Talk to your partner`]},
  {id:'05', lesson:4, key:'tacticsfile:mission:05-corners-are-alive', old:'jack-mission-Clip 5:', title:`Corners are alive`,
   recap:`Keep moving on corners. If someone runs across you, call a teammate and follow the danger.`,
   ask:`Did you call out a run and follow the dangerous runner on a corner?`,
   ids:['move','call-run','follow-runner','clear-high-wide'],
   items:[`Move on every corner`,`Call out a run you see`,`Follow the dangerous runner`,`Clear it high and wide`]},
  {id:'6A', lesson:5, key:'tacticsfile:mission:06a-goal-kicks-read-and-pick', old:'jack-mission-Clip 6A:', title:`Read, then pick`,
   recap:`Scan far to near before you stand up.`,
   ask:`Did you scan far to near and decide before you stood up?`,
   ids:['scan','decide-early','no-keeper-rusher','middle-open'],
   items:[`Scan far to near on every goal kick`,`Decide before you stand up`,`Never play the keeper with a rusher waiting`,`Spot when the middle is open`]},
  {id:'6B', lesson:6, key:'tacticsfile:mission:06b-after-the-kick', old:'jack-mission-Clip 6B:', title:`Out wide`,
   recap:`See the field before the ball gets to you.`,
   ask:`Did you stand sideways and sprint wide after you passed?`,
   ids:['sideways','one-touch','sprint-wide','clear-box'],
   items:[`Stand sideways when you receive`,`One touch when pressed`,`Sprint wide right after you pass`,`Clear it in our box`]},
  {id:'07', lesson:7, key:'tacticsfile:mission:07-high-and-wide', old:'jack-mission-Clip 7:', title:`High and wide`,
   recap:`Our ball: get high and wide. Make the field big.`,
   ask:`Did your defender have to follow you out wide?`,
   ids:['chalk','level-last-defender','count-follows','run-at-defender'],
   items:[`Touch the chalk when we have the ball`,`Stay level with their last defender`,`Count how often your man follows you`,`Run at your defender when you have space`]},
  {id:'08', lesson:8, key:'tacticsfile:mission:08-track-back', old:'jack-mission-Clip 8:', title:`Switch on`,
   recap:`Their ball: sprint back. Our ball: go again.`,
   ask:`Did you sprint back the second we lost the ball?`,
   ids:['sprint-back','level-ball','track-man','sprint-up'],
   items:[`Sprint back the second we lose it`,`Stop level with the ball`,`Track your man, not the ball`,`Sprint back up when we win it`]},
  {id:'09', lesson:9, key:'tacticsfile:mission:09-check-and-turn', old:'jack-mission-Clip 9:', title:`Check and turn`,
   recap:`Make space before the ball comes.`,
   ask:`Did you take your man deep, then check back to get open?`,
   ids:['walk-away','sprint-to-ball','open-body','touch-forward'],
   items:[`Walk your man away before you check`,`Sprint toward the ball to get open`,`Open your body to the line`,`First touch forward`]},
  {id:'10', lesson:10, key:'tacticsfile:mission:10-end-line-or-inside', old:'jack-mission-Clip 10:', title:`Pick the door`,
   recap:`Read where your defender stands, then take the open door.`,
   ask:`Did you look where your defender was standing and take the open door?`,
   ids:['look-first','open-door','end-line','cut-back'],
   items:[`Look where your defender stands before you dribble`,`Take the open door`,`Get to the end line once`,`Cut it back on the ground`]},
  {id:'11', lesson:11, key:'tacticsfile:mission:11-back-post-run', old:'jack-mission-Clip 11:', title:`Back post`,
   recap:`Ball on the other wing? Get to the back post.`,
   ask:`Did you get to the back post when the ball was on the other wing?`,
   ids:['come-inside','back-post','late-fast','out-of-sight'],
   items:[`Come inside when the ball is on the other wing`,`Get to the back post once`,`Arrive late and fast`,`Stay out of your defender’s sight`]},
  {id:'12', lesson:12, key:'tacticsfile:mission:12-pass-and-move', old:'jack-mission-Clip 12:', title:`Pass and move`,
   recap:`Pass, then move to get open again.`,
   ask:`How many give-and-goes did you play?`,
   ids:['move-after-pass','be-seen','touch-forward','count-give-go'],
   items:[`After you pass, move to get open again`,`Move where the passer can see you`,`First touch forward when it comes back`,`Count your give-and-goes`]},
  {id:'13', lesson:13, key:'tacticsfile:mission:13-get-open', old:'jack-mission-Clip 13:', title:`Get open`,
   recap:`Get out of the shadow.`,
   ask:`How many times did you step out of a shadow?`,
   ids:['eyes','shadow','call','side-on'],
   items:[`Can I see his eyes? Ask before every pass`,`Step out of the shadow`,`Call for it: “Here!”`,`Stand side-on to receive`]},
  {id:'14', lesson:14, key:'tacticsfile:mission:14-the-rotation', old:'jack-mission-Clip 14:', title:`The rotation`,
   recap:`Move, fill, cover.`,
   ask:`Which rotation did you use most?`,
   ids:['call-whos-back','fill-space','go-back','which-rotation'],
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
      [`C · Back off`,0,`Backing off gives him time to turn and face you.`,[140,268],[[126,202,152,240,'r']]]]},
  /* ---- Clips 3-14: positions in the lessons' pitch units (converted on load), words from the lessons ---- */
  {id:'c3d1', clip:2, n:1, f:{k:'big', goal:'your'}, q:`You can only see the ball. What do you do?`,
   sit:`#10 has the ball on the far side. Your man, #7, tries to sneak behind you. You can only see the ball.`,
   p:[[29.9,13.6,'t',4],[22,22,'t',1],[21,12.5,'t',6],[14,4.2,'t',11],[6,10,'r',7],[20,10,'r',9],[32.6,11.4,'r',10]], ball:[31.6,12.4], jack:[14.4,14.7], arr:[[6.6,11,9.6,16.6,'w']],
   o:[[`Keep watching the ball`,0,`Then he sneaks behind you, like in the wrong way.`,[14.4,14.7],[[6.6,11,10.4,18.6,'r']],[[7.5,20.6,'Free behind you']]],
      [`Step back and open up`,1,`Right! Now you can see the ball and your man.`,[12.1,18.4],[],[[19.5,17.6,'Ball and man']]],
      [`Run to the ball`,0,`That leaves your man totally free.`,[27.6,12.2],[[6.6,11,10.4,18.6,'r']],[[7.5,20.6,'Your man is free']]]]},
  {id:'c3d2', clip:2, n:2, f:{k:'big', goal:'your'}, q:`The cross is coming to the back post. Now what?`,
   sit:`You stepped back and opened up, so you see the ball and your man. The cross is coming to the back post.`,
   p:[[30.4,14.6,'t',4],[22,22,'t',1],[21.6,16.6,'t',6],[13.4,7.1,'t',11],[9.6,17.4,'r',7],[20.2,14.4,'r',9],[33.2,12.8,'r',10]], ball:[17.2,18.1], jack:[12.1,18.4], arr:[[32.4,13.2,17.8,18,'w']],
   o:[[`Wait for him to head it`,0,`Waiting lets him win it. Get there first.`,[12.1,18.4],[[10.4,18.2,19.6,21.2,'r']],[[7,21.8,'Free header']]],
      [`Attack the ball first`,1,`Yes! Get there first and clear it high and wide.`,[13.6,17.8],[[13.8,17,5,9,'g']],[[5.8,7.4,'High and wide']]],
      [`Back off to the goal line`,0,`Backing off gives him a free header.`,[14.6,22.4],[[10.4,18.2,19.6,21.2,'r']],[[7,21.8,'Free header']]]]},
  {id:'c4d1', clip:3, n:1, f:{k:'big', goal:'your'}, q:`Your partner steps up to #11. Where do you go?`,
   sit:`#4, your partner, steps up to #11. You're near #7.`,
   p:[[26,13,'t',4],[22,22,'t',1],[21,11.5,'t',6],[12,4.1,'t',11],[31,5.1,'r',11],[20,9,'r',9],[20,3.1,'r',10],[9,10,'r',7]], ball:[30.4,6.3], jack:[10.6,12], arr:[[26.4,12.4,28.4,11,'w']],
   o:[[`Stay flat on #7`,0,`That leaves a huge gap if #11 gets past.`,[10.6,12],[[30.2,6.6,21,14.6,'r']],[[17,16.4,'Huge gap']]],
      [`Shift over and split the space`,1,`Right! Halfway, so you can help either way.`,[14.4,13.4],[],[[19.6,16.4,'Halfway']]],
      [`Run to help #4`,0,`Then #7 is left free.`,[23.4,13.6],[[30,6.6,10,9.4,'r',20,4.6]],[[8.6,7.6,'#7 is free']]]]},
  {id:'c4d2', clip:3, n:2, f:{k:'big', goal:'your'}, q:`#11 is past your partner. First step?`,
   sit:`You split the space. #11 got past #4 and is coming in. #7 is out on your side.`,
   p:[[30.1,10.6,'t',4],[22,22,'t',1],[21,11.7,'t',6],[12,4.7,'t',11],[27.9,11.9,'r',11],[20,9.2,'r',9],[19.6,3.7,'r',10],[10,11.9,'r',7]], ball:[27.2,12.9], jack:[15.6,13.8], arr:[[27.4,13.4,25,15.6,'w']],
   o:[[`Run straight at #11`,0,`Then he just passes to #7. That’s the wrong way.`,[25.2,13.8],[[26.8,12.6,11,12.4,'r',19,16]],[[10,9.2,'#7 is free']]],
      [`Step into the passing lane`,1,`Yes! Take away the pass, then close him down.`,[17.8,12.8],[],[[13,16.6,'Lane closed']]],
      [`Stay with #7`,0,`Then he walks in and shoots.`,[12,13.6],[[27,13.6,22.8,20.2,'r']],[[28.2,21,'Free shot']]]]},
  {id:'c5d1', clip:4, n:1, f:{k:'big', goal:'your'}, q:`Someone runs right across you on a corner. What do you do?`,
   sit:`Corner to them. You're marking #7. #11 runs right across you, toward the near post.`,
   p:[[19.6,21,'t',4],[22,22.6,'t',1],[30,18,'t',6],[22,12,'t',11],[18.3,15.2,'r',11],[24.4,14.6,'r',7],[16.4,18.4,'r',9],[41.4,24.6,'r',10]], ball:[40.4,23], jack:[23.4,17.4], arr:[[19,15.8,26.4,19.6,'w']],
   o:[[`Stay with #7`,0,`Then #11 is free at the near post.`,[23.4,17.4],[[19,15.8,27.6,20.4,'r']],[[31,22,'#11 free']]],
      [`Call #6 and follow #11`,1,`Right! See it, say it, follow it.`,[25.8,19.6],[[29.4,17.6,25.4,15.4,'g']],[[33,15.2,'#6 takes #7']]],
      [`Run to the near post and stand`,0,`Standing still again. Follow the runner.`,[26.4,21.8],[[19,15.8,25.2,19.4,'r']],[[10.5,16.4,'Nobody follows him']]]]},
  {id:'c5d2', clip:4, n:2, f:{k:'big', goal:'your'}, q:`The corner is coming to the near post. Now what?`,
   sit:`You called #6 and followed #11 to the near post. Here comes the corner.`,
   p:[[19.6,21,'t',4],[22,22.6,'t',1],[24.6,17.4,'t',6],[22,12,'t',11],[27.2,19.2,'r',11],[22.4,15.2,'r',7],[16.4,18.4,'r',9],[41.4,24.6,'r',10]], ball:[33.4,20.2], jack:[29.4,21.4], arr:[[40.2,22.8,34.4,20.4,'w']],
   o:[[`Let it drop`,0,`Then he gets to it first.`,[29.4,21.4],[[26.6,19.8,23,22.6,'r']],[[34.6,17.2,'He gets there first']]],
      [`Attack it: clear it high and wide`,1,`Yes! Get there first. High and wide.`,[31.4,20.4],[[31.8,19.4,38.6,10.4,'g']],[[37.6,8.8,'High and wide']]],
      [`Duck out of the way`,0,`That gives him a free header.`,[31,23],[[26.6,19.8,23,22.6,'r']],[[34.6,17.2,'Free header']]]]},
  {id:'c6ad1', clip:5, n:1, f:{k:'big', goal:'your'}, q:`#9 is hanging in space, not lined up on the keeper. Your pick?`,
   sit:`Our goal kick, and you're taking it. #9 is just hanging in space, not lined up on the keeper.`,
   p:[[27,21.4,'t',4],[22,22.8,'t',1],[8,-1,'t',8],[22,-2,'t',6],[36,-1,'t',7],[22,6,'r',9],[12,4,'r',7],[31,9.6,'r',11],[22,-5,'r',10],[10,-3,'r',8],[34.4,-3.6,'r',5]], ball:[18.4,21.2], jack:[17,22.4], arr:[],
   o:[[`Keeper`,1,`Right! He’s safe, and he has time to look.`,[17,22.4],[[18.8,21,21,22,'g']],[[23,19.2,'Safe, time to look']]],
      [`Across to #4`,0,`#11 is close by. The keeper is the safer pick here.`,[17,22.4],[[19,21.2,25.8,21.2,'r'],[30.8,10.6,27.8,19.4,'r']],[[34.5,15.4,'#11 is close by']]],
      [`Long`,0,`Long is a 50/50. The keeper is safe and keeps the ball.`,[17,22.4],[[18,20.4,9.2,0,'r',8,12]],[[15.5,1.4,'50/50']]]]},
  {id:'c6ad2', clip:5, n:2, jn:1, f:{k:'big', goal:'your'}, q:`You’re the keeper. Both defenders are covered. Your pick?`,
   sit:`Jack passed to you and sprinted wide. You're the keeper. Jack and #4 are both covered. Look at the middle.`,
   p:[[10.8,16.4,'t',25],[33.4,16.4,'t',4],[8,-1,'t',8],[22,-2,'t',6],[36,-1,'t',7],[22,8.6,'r',9],[11.6,13,'r',7],[32.8,13.2,'r',11],[22,-5,'r',10],[13.4,-2,'r',8],[34.4,-3.6,'r',5]], ball:[21,21.6], jack:[22,22.8], arr:[],
   o:[[`Force it to #4`,0,`#11 is waiting to steal it.`,[22,22.8],[[22.8,21.8,32.4,17.2,'r']],[[38,12.4,'#11 steals it']]],
      [`Long to #8`,1,`Yes! They left the middle open.`,[22,22.8],[[21.4,21.4,8.8,0,'g',14,10]],[[16.2,6.2,'Middle open']]],
      [`Back to Jack`,0,`#7 is right on him.`,[22,22.8],[[21,21.8,12,17,'r']],[[6.6,10.4,'#7 on him']]]]},
  {id:'c6ad3', clip:5, n:3, f:{k:'big', goal:'your'}, q:`#9 is lined up on the keeper. Your pick?`,
   sit:`Our goal kick again, and you're taking it. This time #9 is lined up on the keeper.`,
   p:[[27,21.4,'t',4],[22,22.8,'t',1],[8,-1,'t',8],[22,-2,'t',6],[36,-1,'t',7],[22,12.4,'r',9],[14,5,'r',7],[30,5,'r',11],[22,-5,'r',10],[10.4,-3.2,'r',8],[34,-3.6,'r',5]], ball:[18.4,21.2], jack:[17,22.4], arr:[],
   o:[[`Keeper`,0,`That’s the trap. #9 rushes him.`,[17,22.4],[[18.8,21,21,22,'r'],[22,13.6,22,20.6,'r']],[[27.4,15.6,'#9 rushes him']]],
      [`Across to #4`,1,`Right! Into the space in front of him.`,[17,22.4],[[19,21,31,17.8,'g'],[27.6,20.6,31.2,18.4,'w']],[[32,15.4,'Into the space']]],
      [`Long`,0,`Not wrong, but #4 is open. Keep the ball.`,[17,22.4],[[18,20.4,9.2,0,'r',8,12]],[[30.6,18,'#4 is open']]]]},
  {id:'c6ad4', clip:5, n:4, f:{k:'big', goal:'your'}, q:`Three of them wait on the edge of the box. Your pick?`,
   sit:`Our goal kick, and you're taking it. Three of them wait on the edge of the box.`,
   p:[[27,21.4,'t',4],[22,22.8,'t',1],[8,-1,'t',8],[22,-2,'t',6],[36,-1,'t',7],[22,12.6,'r',9],[13,12.8,'r',7],[31,12.8,'r',11],[22,-5,'r',10],[33.6,-3.2,'r',8]], ball:[18.4,21.2], jack:[17,22.4], arr:[],
   o:[[`Keeper`,0,`All 3 rush at once. That’s their plan.`,[17,22.4],[[18.8,21,21,22,'r'],[22,13.8,22,20.4,'r'],[13.8,13.8,19.4,20.6,'r']],[[29,16.6,'All 3 rush at once']]],
      [`Across to #4`,0,`#11 is waiting for that pass.`,[17,22.4],[[19,21.2,25.8,21.2,'r'],[30.6,14,28,19.6,'r']],[[35.4,16.4,'#11 is waiting']]],
      [`Set up normal, then over the top`,1,`Yes! Sell it, then drive it long. Their 3 are stuck.`,[17,22.4],[[18,20.4,9.2,0,'g',10,12]],[[15.6,6.4,'Over the top']]]]},
  {id:'c6bd1', clip:6, n:1, f:{k:'big', goal:'your'}, q:`#7 is sprinting at you as the pass arrives. What do you do?`,
   sit:`The keeper passes out to you. #7 is sprinting at you, and the ball is still rolling.`,
   p:[[22,22.8,'t',1],[33.4,16.4,'t',4],[8,-1,'t',8],[22,-2,'t',6],[36,-1,'t',7],[19,13,'r',9],[12,13.4,'r',7],[31.6,12.6,'r',11],[22,-5,'r',10],[10.6,-3.4,'r',8],[34.4,-3.6,'r',5]], ball:[13.4,18], jack:[10.8,16.4], arr:[[21,22.2,14.2,18.4,'w']],
   o:[[`Take a touch`,0,`No time. He steals it.`,[11.6,17.2],[[12.4,14.6,12.4,16.4,'r']],[[6.2,20.4,'He steals it']]],
      [`One touch, back or wide`,1,`Right! Move it before he gets there.`,[10.8,16.4],[[13.4,18.6,20.6,22.2,'g'],[11,15.2,4.4,5.4,'g']],[[5.4,3.8,'Wide']]],
      [`Dribble`,0,`Straight into him, in our own box.`,[12.8,16.2],[[12.4,14.6,15.8,20,'r']],[[19.2,19.6,'Lost in our box']]]]},
  {id:'c6bd2', clip:6, n:2, f:{k:'big', goal:'your'}, q:`How should you stand to get the pass?`,
   sit:`The keeper is passing to you. #7 is up the field, ready to press.`,
   p:[[22,22.8,'t',1],[33.4,16.4,'t',4],[8,-1,'t',8],[22,-2,'t',6],[36,-1,'t',7],[19,13,'r',9],[14.2,9.8,'r',7],[31.6,12.6,'r',11],[22,-5,'r',10],[10.6,-3.4,'r',8],[34.4,-3.6,'r',5]], ball:[15,19.1], jack:[11.6,17.2], arr:[[21,22.2,15.8,19.6,'w']],
   o:[[`Face the keeper`,0,`Then you can’t see #7 coming.`,[11.6,17.2],[[12.8,18,16,20,'w'],[14,11,12.8,15.4,'r']],[[6,11.8,'Can’t see #7']]],
      [`Stand sideways`,1,`Yes! You see the keeper and the whole field.`,[11.6,17.2],[[12.8,18,16,20,'g'],[11.4,15.8,10.6,11,'g']],[[5.4,12.4,'Sees both']]],
      [`Face the field`,0,`Then you can’t see the pass coming.`,[11.6,17.2],[[11.4,15.8,10.6,11,'w'],[15,19.1,12.8,18,'r']],[[19.2,16.6,'Can’t see the pass']]]]},
  {id:'c6bd3', clip:6, n:3, f:{k:'big', goal:'your'}, q:`You just passed to the keeper. Where do you go?`,
   sit:`You tapped it back to the keeper and only jogged. The keeper has nobody to pass to.`,
   p:[[22,22.8,'t',1],[33.4,16.4,'t',4],[8,-1,'t',8],[22,-2,'t',6],[36,-1,'t',7],[19.1,13.2,'r',9],[16.2,15,'r',7],[31.6,12.6,'r',11],[22,-5,'r',10],[10.6,-3.4,'r',8],[34.4,-3.6,'r',5]], ball:[21,22.2], jack:[15,20.6], arr:[],
   o:[[`Wait in the box`,0,`#7 sits in the passing lane.`,[15,20.6],[],[[11,12.6,'#7 in the lane']]],
      [`Sprint wide right away`,1,`Right! Give the keeper a pass.`,[6.4,17],[[21,22,7.6,17.6,'g']],[[6.4,13.6,'Open']]],
      [`Stand by the keeper`,0,`Too close. Easy for them to press.`,[19,22.4],[[16.8,15.8,18.8,20.4,'r']],[[11,19.6,'Easy to press']]]]},
  {id:'c6bd4', clip:6, n:4, f:{k:'big', goal:'your'}, q:`Ball in our box, #7 closing, nobody open. What now?`,
   sit:`You have the ball in our box. #7 is closing, nobody is open, and our goal is right behind you.`,
   p:[[22,22.8,'t',1],[33.4,16.4,'t',4],[8,-1,'t',8],[22,-2,'t',6],[36,-1,'t',7],[17,15,'r',9],[12.2,14,'r',7],[31.6,12.6,'r',11],[22,-5,'r',10],[11,0.4,'r',8],[34.4,-3.6,'r',5]], ball:[12.4,17.8], jack:[11.2,16.8], arr:[],
   o:[[`Dribble past him`,0,`Lose it there and it’s a goal.`,[14.4,16.6],[[12.8,15,20.2,22,'r']],[[25,19.2,'Goal for them']]],
      [`Clear it high and wide`,1,`Yes! No tricks in our box.`,[11.2,16.8],[[11,15.4,4,5,'g']],[[8.4,3.4,'High and wide']]],
      [`Pass back across the box`,0,`The most dangerous pass in soccer.`,[11.2,16.8],[[13,17.8,30,17.8,'r']],[[27,15.6,'Most dangerous pass']]]]},
  {id:'c7d1', clip:7, n:1, f:{k:'big', goal:'their'}, q:`We just won the ball. Where do you go?`,
   sit:`#6 just won the ball for us.`,
   p:[[22,-4,'t',6],[22,11,'t',9],[6,6,'t',7],[36,8,'r',2],[26,9,'r',4],[18,9,'r',5],[10,8,'r',3],[22,3,'r',8],[22,22.4,'r',1]], ball:[22.8,-2.8], jack:[38.5,4], arr:[],
   o:[[`Come to the ball`,0,`Then everyone crowds in. Nowhere to pass.`,[27.4,-1],[[36,7,30,1.4,'r']],[[33,-4,'Crowded']]],
      [`High and wide`,1,`Right! Make the field big.`,[40,7],[[23.4,-3.6,39,6,'g']],[[35.4,1.6,'Room to run']]],
      [`Stay where you are`,0,`Then nobody is wide.`,[38.5,4],[],[[33.2,0.2,'Nobody is wide']]]]},
  {id:'c7d2', clip:7, n:2, f:{k:'big', goal:'their'}, q:`You get the ball wide, with space. What now?`,
   sit:`You went high and wide, and got the ball with space. #2 is in front of you.`,
   p:[[22,-0.4,'t',6],[22,11.2,'t',9],[6,6.5,'t',7],[35.8,10.4,'r',2],[26,9.2,'r',4],[18,9.2,'r',5],[10,8.2,'r',3],[23.4,2,'r',8],[22,22.4,'r',1]], ball:[40.2,9], jack:[40.1,7.6], arr:[],
   o:[[`Stop and wait`,0,`He closes you down.`,[40.1,7.6],[[36.6,10,38.6,8.8,'r']],[[33,13.4,'He closes you down']]],
      [`Run at #2`,1,`Yes! Attack while you have space.`,[39,13],[],[[33.4,16,'Attack the space']]],
      [`Pass straight back`,0,`That wastes the space you made.`,[40.1,7.6],[[39.4,6.6,23.2,0.4,'r']],[[31.5,-1.2,'Space wasted']]]]},
  {id:'c8d1', clip:8, n:1, f:{k:'big', goal:'your'}, q:`We just lost the ball. What do you do?`,
   sit:`We just lost the ball. #8 has it. #2 is your man.`,
   p:[[8,14,'t',5],[21,14,'t',4],[15.4,-6.4,'t',6],[22,22,'t',1],[6.8,-9.6,'r',2],[7,3.3,'r',7],[17.2,-4.4,'r',8],[20,10,'r',9]], ball:[17.8,-3.4], jack:[4,-12], arr:[[7,-8.6,6.4,-2.6,'w']],
   o:[[`Watch`,0,`Then #2 runs free down your side.`,[4,-12],[[6.8,-8.4,4,6.4,'r']],[[11.2,7.4,'#2 runs free']]],
      [`Sprint back right away`,1,`Right! Switch on and sprint.`,[4.4,-5.4],[],[[12,-2.6,'Switch on, sprint']]],
      [`Walk back`,0,`Too slow. He’s already gone.`,[3.4,-10.4],[[6.8,-8.4,4.6,5.4,'r']],[[11.8,0.6,'He’s already gone']]]]},
  {id:'c8d2', clip:8, n:2, f:{k:'big', goal:'your'}, q:`You’re on your way back. How far do you go?`,
   sit:`You're on your way back. #7 has the ball, and #2 is running down your side.`,
   p:[[7.9,12.7,'t',5],[21,14,'t',4],[16.4,-4.2,'t',6],[22,22,'t',1],[4.1,6,'r',2],[7.2,5.8,'r',7],[18.8,-2.8,'r',8],[20,10.3,'r',9]], ball:[7.8,7], jack:[5.3,3.3], arr:[],
   o:[[`All the way into our box`,0,`Too deep. Nobody is there to start our attack.`,[12,17],[],[[17,20.4,'Too deep']]],
      [`Level with the ball`,1,`Yes! Goal-side of your man, level with the ball.`,[5,9],[],[[12.6,10,'Level with the ball']]],
      [`Stay up top`,0,`Then #2 runs free again.`,[5.4,-2],[[4.4,7.2,4.4,14,'r']],[[11.6,16.6,'#2 runs free']]]]},
  {id:'c9d1', clip:9, n:1, f:{k:'big', goal:'their'}, q:`#2 is tight on your back. What do you do?`,
   sit:`#5 has the ball. #2 is tight on your back.`,
   p:[[35,-10,'t',5],[24,-6,'t',6],[22,10,'t',9],[35.6,1.6,'r',2],[31,-5,'r',7],[26,9,'r',4],[18,9,'r',5]], ball:[35.6,-8.6], jack:[39,0], arr:[],
   o:[[`Stand still and ask for it`,0,`He just steps in front and steals it.`,[39,0],[[35.8,-8,38.2,-1.6,'w'],[36.4,0.8,37.8,-1.2,'r']],[[31.6,2.8,'He steals it']]],
      [`Take him deep, then check back`,1,`Right! Make space before the ball comes.`,[37.6,-1.4],[[36.2,2.6,38.4,6.4,'w']],[[31.6,4.4,'3 steps of space']],[41,6]],
      [`Run away from the ball`,0,`Then nobody can pass to you.`,[40.4,9],[],[[33.4,6.8,'Too far to pass to']]]]},
  {id:'c9d2', clip:9, n:2, f:{k:'big', goal:'their'}, q:`The pass is coming and you’re open. First touch?`,
   sit:`You took #2 deep and checked back. The pass is coming, and you're open.`,
   p:[[35,-9.8,'t',5],[24.2,-5.5,'t',6],[22.2,10.2,'t',9],[35.6,2.4,'r',2],[33,-7,'r',7],[26,9,'r',4],[18,9,'r',5]], ball:[37,-3.6], jack:[37.9,-0.6], arr:[[35.4,-8.8,36.8,-4.6,'w']],
   o:[[`Stop it dead`,0,`He closes you down.`,[37.9,-0.6],[[36.4,1.6,37.2,0.4,'r']],[[29.8,4.6,'He closes you down']]],
      [`First touch up the line`,1,`Yes! You’re already past him.`,[40,4.6],[],[[33.6,6.4,'Already past him']],[40.4,0.4]],
      [`Touch it back`,0,`That goes backward.`,[37.9,-0.6],[[37,-2.4,35.6,-8.6,'r']],[[30,0.6,'That goes backward']]]]},
  {id:'c10d1', clip:10, n:1, f:{k:'big', goal:'their'}, q:`#2 is on your inside. Which way?`,
   sit:`You have the ball on the wing. #2 is on your inside.`,
   p:[[22,13.9,'t',9],[27.4,9,'t',8],[36,11.6,'r',2],[23.6,16.2,'r',4],[16.1,15.3,'r',5],[22,22.4,'r',1]], ball:[38.4,10.4], jack:[38.5,9], arr:[],
   o:[[`Cut inside`,0,`Right into him. That door is closed.`,[38.5,9],[],[[30,13,'That door is closed']]],
      [`Outside, down the line`,1,`Right! Take the open door.`,[39.8,15.6],[],[[32,18.6,'Take the open door']]],
      [`Stop and pass back`,0,`You had a door open. Use it.`,[38.5,9],[[37.8,8.4,28.6,8.8,'r']],[[33,6,'You had a door open']]]]},
  {id:'c10d2', clip:10, n:2, f:{k:'big', goal:'their'}, q:`You’re at the end line and #8 is arriving. What now?`,
   sit:`You took the outside door, all the way to the end line. #8 is arriving.`,
   p:[[21.8,14.5,'t',9],[25.4,16.2,'t',8],[37.2,19.2,'r',2],[24,13.4,'r',4],[16.6,16.2,'r',5],[23.4,22.3,'r',1]], ball:[38.6,22.4], jack:[39.6,21.4], arr:[],
   o:[[`Shoot from the corner`,0,`There’s almost no angle from there.`,[39.6,21.4],[[38.4,22.6,25.6,23,'r']],[[31.6,20.4,'Almost no angle']]],
      [`Cut it back on the ground`,1,`Yes! Right to #8’s feet.`,[39.6,21.4],[[38.2,22,26.6,17,'g']],[[30.6,15.4,'To #8’s feet']]],
      [`Cross it high`,0,`The keeper usually takes that.`,[39.6,21.4],[[38.4,21.6,24.4,21.2,'r',31,14]],[[33,11.6,'The keeper takes it']]]]},
  {id:'c11d1', clip:11, n:1, f:{k:'big', goal:'their'}, q:`The ball is on the other wing. Where do you go?`,
   sit:`#7 has the ball on the other wing.`,
   p:[[6,8.1,'t',7],[20.5,12,'t',9],[24,0,'t',6],[8.6,9.1,'r',3],[19,14.2,'r',5],[25,15,'r',4],[35,7,'r',2],[22,22.4,'r',1]], ball:[6.8,9.6], jack:[40,8], arr:[],
   o:[[`Stay on the sideline`,0,`Then nobody is at the back post.`,[40,8],[],[[29.6,20.6,'Back post: empty']]],
      [`Edge of the box`,1,`Right! Get ready to attack the back post.`,[33.6,12.4],[],[[30,18.6,'Ready for the back post']]],
      [`Run to the ball`,0,`That just crowds your teammate.`,[12,9.2],[],[[12.4,5.4,'Crowding #7']]]]},
  {id:'c11d2', clip:11, n:2, f:{k:'big', goal:'their'}, q:`The cross is about to come. When do you run?`,
   sit:`You came inside to the edge of the box. #7 is about to cross.`,
   p:[[7.4,19,'t',7],[20.5,16,'t',9],[24,2,'t',6],[10,17.8,'r',3],[18.4,18,'r',5],[25,16,'r',4],[34.5,8,'r',2],[20.6,22.4,'r',1]], ball:[8.2,20.2], jack:[32.6,13.6], arr:[],
   o:[[`Run in early and stand at the post`,0,`#4 sees you and marks you.`,[27.6,21.8],[[25.4,17,27,20,'r']],[[33.6,18.6,'#4 sees you']]],
      [`Arrive late and fast`,1,`Yes! Arrive just as the ball does.`,[28.6,19.8],[[8.8,19.6,27.4,20,'g',18,13.6]],[[34.6,16.8,'Late and fast']]],
      [`Don’t run`,0,`Then nobody is there.`,[32.6,13.6],[[8.8,19.6,27,20.8,'r',18,13.6]],[[28.4,22.8,'Nobody there']]]]},
  {id:'c12d1', clip:12, n:1, f:{k:'small', goal:'their'}, q:`You just passed and #5 is next to you. What now?`,
   sit:`You just passed to #7. #5 is next to you.`,
   p:[[5.1,9.1,'t',7],[12,15.5,'t',10],[6,11.4,'r',4],[12,9.6,'r',5],[11.4,18.2,'r',6]], ball:[9.6,7.6], jack:[13,6], arr:[[12.4,6.4,6.2,8.8,'w']],
   o:[[`Stand and watch`,0,`Then #7 has no pass back.`,[13,6],[],[[5.4,5.2,'No pass back']]],
      [`Move 3 steps to where #7 can see you`,1,`Right! Pass, then go.`,[10.4,11.4],[[5.8,9.8,9.6,11.2,'g']],[[16,13,'Pass, then go']],[15,9.6]],
      [`Run at #7`,0,`You bring #5 right to him.`,[8,8],[[11.4,9.8,8.8,9.4,'r']],[[8.6,5.2,'You bring #5']]]]},
  {id:'c12d2', clip:12, n:2, f:{k:'small', goal:'their'}, q:`It’s coming back and #5 is behind you. First touch?`,
   sit:`You moved 3 steps to where #7 can see you. #7 is passing it back. #5 is behind you.`,
   p:[[5.6,9.4,'t',7],[8.6,16,'t',10],[4.4,11.8,'r',4],[11.8,11,'r',5],[10,18,'r',6]], ball:[8.6,12.2], jack:[10.6,13.2], arr:[[6.2,10.2,8.2,11.8,'w']],
   o:[[`Stop it dead`,0,`#5 catches up and takes it.`,[10.6,13.2],[[11.6,11.8,10.8,12.6,'r']],[[15.6,11.6,'#5 catches up']]],
      [`Touch it forward and shoot`,1,`Yes! You’re already through.`,[12.6,17.4],[[12.2,18.4,10.4,23,'g']],[[16,20.4,'Shoot']]],
      [`Pass it straight back`,0,`You were already through. Go!`,[10.6,13.2],[[9.8,12.8,6.4,10.4,'r']],[[15.4,15.4,'You were through']]]]},
  {id:'c13d1', clip:13, n:1, f:{k:'small', goal:'their'}, q:`You can’t see #10’s eyes. What do you do?`,
   sit:`#10 has the ball. #4 is standing in between, so you can't see #10's eyes.`,
   p:[[8,7,'t',10],[3.5,15,'t',7],[11.2,11.1,'r',4],[8.6,10,'r',5],[5,17.4,'r',6]], ball:[8.8,7.8], jack:[12.8,13.2], arr:[],
   o:[[`Stand and yell for it`,0,`He still can’t pass through #4.`,[12.8,13.2],[[9,8.4,10.6,10.4,'r']],[[16.6,9,'Can’t pass through #4']]],
      [`Step sideways till you see his eyes`,1,`Right! If you see him, he sees you.`,[15.4,11.4],[[9.2,8.2,14.4,10.8,'g']],[[16.4,7.4,'See his eyes']]],
      [`Run right up to #10`,0,`You bring #4 with you.`,[11,7.2],[[11.6,10,11.2,8.6,'r']],[[15.4,5.6,'You bring #4']]]]},
  {id:'c13d2', clip:13, n:2, f:{k:'small', goal:'their'}, q:`The pass is coming. How do you stand?`,
   sit:`You stepped out of #4's shadow. #10 is passing to you.`,
   p:[[8,7.1,'t',10],[4.6,13,'t',7],[12.8,11.6,'r',4],[9.6,8.8,'r',5],[5,15.6,'r',6]], ball:[11.8,9.4], jack:[15.5,11.5], arr:[[8.8,7.8,11.2,9.2,'w']],
   o:[[`Back to goal`,0,`You can’t see the goal.`,[15.5,11.5],[[15.5,10.2,15.5,6.8,'w']],[[19.2,15.6,'Can’t see the goal']]],
      [`Side-on: see the ball and the goal`,1,`Yes! Now you can turn and go.`,[15.5,11.5],[[14.6,10.6,12.6,9.6,'g'],[15.2,12.8,11.4,21.4,'g']],[[18.6,16,'Ball and goal']]],
      [`Square to the passer`,0,`Hard to turn.`,[15.5,11.5],[[14.6,10.6,12.6,9.6,'w']],[[18.6,16,'Hard to turn']]]]},
  {id:'c14d1', clip:14, n:1, f:{k:'small', goal:'their'}, q:`#10 drops and #4 follows. Where do you go?`,
   sit:`You passed to #10. He drops toward the ball, and #4 follows him.`,
   p:[[11.6,11,'t',10],[4,11,'t',7],[10,14,'r',4],[5.6,13,'r',5],[8.4,8.6,'r',6]], ball:[10.6,5.6], jack:[10,4], arr:[[11.4,15.6,11.6,12.2,'w'],[10.6,5.2,11.4,9.6,'w']],
   o:[[`Stay where you are`,0,`Then nobody fills the space.`,[10,4],[],[[15.6,17.6,'Nobody in the space']]],
      [`Into the space #10 left`,1,`Right! Drop and fill.`,[10.8,17],[[12.2,11.8,11.4,16,'g',14.6,13.8]],[[16,19.8,'Drop and fill']],[17,10]],
      [`Run to #10`,0,`Now you’re both marked.`,[14.4,9],[[10.8,13.2,12.6,11.2,'r']],[[17.8,6.4,'Both marked']]]]},
  {id:'c14d2', clip:14, n:2, f:{k:'small', goal:'their'}, q:`#7 is stuck with two defenders. What do you do?`,
   sit:`You filled the space. Now #7 has the ball, stuck with two defenders.`,
   p:[[7.6,16.8,'t',10],[3.6,11.8,'t',7],[9.2,19,'r',4],[5,14.2,'r',5],[6,8.8,'r',6]], ball:[4.4,12.8], jack:[9.6,12.4], arr:[],
   o:[[`Run forward`,0,`He still has no pass.`,[12.4,16.8],[],[[15.6,20.4,'Still no pass']]],
      [`Drop behind him for a back pass`,1,`Yes! Go back to go forward.`,[10,7],[[4.6,11.4,9,8,'g']],[[14.6,5.4,'Go back to go forward']]],
      [`Yell “shoot!”`,0,`He has no shot.`,[9.6,12.4],[],[[14.4,14,'He has no shot']]]]}
];

/* ---------- small helpers ---------- */
/* Icons come from assets/icons.js (generated by tools/icons.py in the source repo; loaded before this file).
   icon('hq') gives that page's icon; icon('circle-play') a named one. If icons.js is missing, pages still work, without icons. */
const icon = typeof tfIcon === 'function' ? tfIcon : () => '';
/* crest('01') pathway crest, crest('01', true) compact; also from assets/icons.js. One colour for now (CSS .crest). */
const crest = typeof tfCrest === 'function' ? tfCrest : () => '';
const LOGO = `<svg viewBox="33 11 202 126" aria-hidden="true" fill="none" stroke="#a5f34d" stroke-linecap="round" stroke-linejoin="round"><path d="M41 129V40h60l24-21h102v110z" stroke-width="7"/><rect x="68" y="56" width="130" height="54" stroke-width="2.5"/><path d="M133 56v54" stroke-width="2.5"/><circle cx="133" cy="83" r="11" stroke-width="2.5"/><path d="M82 100l28-21 18 19 54-34M166 64h17v16" stroke-width="5"/><circle cx="82" cy="100" r="5.5" fill="#a5f34d" stroke="none"/></svg>`;

/* Mission ticks are saved under the lesson's folder name (the lessons use the same name). They used to be saved
   under the lesson's title, version included, so the first read carries over ticks saved under any old title.
   Ticks are kept by item ID (MISSIONS ids, the same IDs the lessons use), so rewording or reordering a mission keeps
   each tick on its own line. Ticks kept by line number (before 2026-12-06) move to that line's ID on first read. */
const OLD = {}, IDS = {};
function load(key) {
  try {
    const v = localStorage.getItem(key);
    let st;
    if (v == null && OLD[key]) {
      st = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(OLD[key])) { const o = JSON.parse(localStorage.getItem(k) || '{}') || {}; for (const j in o) if (o[j]) st[j] = true; }
      }
    } else st = JSON.parse(v || '{}') || {};
    let moved = false;
    for (const k in st) if (/^\d+$/.test(k) && IDS[key] && IDS[key][+k]) { if (st[k]) st[IDS[key][+k]] = true; delete st[k]; moved = true; }
    if (moved || (v == null && Object.keys(st).length)) save(key, st);
    return st;
  } catch (e) { return {}; }
}
function save(key, st) { try { localStorage.setItem(key, JSON.stringify(st)); } catch (e) {} }
MISSIONS.forEach(m => { OLD[m.key] = m.old; IDS[m.key] = m.ids; });
const ticked = m => { const st = load(m.key); return m.ids.filter(id => st[id]).length; };
const itemText = (m, id) => m.items[m.ids.indexOf(id)] || '';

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
     <a class="player" href="${url('development/')}" aria-label="Jack, number 25, ${roleName(PROF.main).toLowerCase()}, ${PROF.format}. Profile and development"><span class="no">25</span><span><b>Jack</b><small id="profsum">${roleName(PROF.main)} · ${PROF.format}</small></span></a>`;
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
    <ul>${m.items.map((t, j) => `<li><label><input type="checkbox" data-j="${m.ids[j]}"><span>${t}</span></label></li>`).join('')}</ul>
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
/* saveJ says whether the browser kept it (false: storage refused), so a "Saved" message can be honest. */
const saveJ = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/* The pick and the log name the mission item by ID. Before 2026-12-06 they used its line number: moved here, once. */
(() => {
  const fix = g => { const m = g && MISSIONS[mIdx(g.lesson)]; if (m && typeof g.item === 'number' && m.ids[g.item]) { g.item = m.ids[g.item]; return true; } return false; };
  const cur = loadJ(GK, null); if (fix(cur)) saveJ(GK, cur);
  const log = loadJ(GL, []); if (Array.isArray(log) && log.map(fix).some(Boolean)) saveJ(GL, log);
})();
const HOW = [
  [`I didn't get the chance this game`, `That happens. Keep it for the next game.`],
  [`I tried it`, `Trying is the hard part. That's how it gets easier.`],
  [`I tried it more than once`, `That's how it starts to feel normal.`],
  [`It's starting to feel easy`, `Nice work. Ready to pick a new one?`]
];
/* Which mission the picker starts on (any other can still be picked). The latest lesson played to the end, unless
   the last game came after it: then that game's mission again ("keep it for the next game"). Else the first one. */
function suggestMission(last) {
  const w = WATCHED(); let L = null;
  PATH_ORDER.forEach(l => { const d = w[lidL(l)]; if (d && (!L || d >= w[lidL(L)])) L = l; });   // same day: later in the pathways
  const li = L ? MISSIONS.findIndex(m => m.lesson === LESSONS.indexOf(L)) : -1, gi = last ? mIdx(last.lesson) : -1;
  if (li >= 0 && (gi < 0 || w[lidL(L)] >= last.date)) return li;
  return gi >= 0 ? gi : 0;
}
const gameCard = () => `<section class="card mission game" id="game" aria-label="Your game-day mission"></section>`;
function bindGame() {
  const el = $('#game'); if (!el) return;
  let view = 'pick', mi = null, how = null, note = '';
  const log = () => { const l = loadJ(GL, []); return Array.isArray(l) ? l : []; };
  /* Tournament days (step 7, 2026-12-08): one mission for the whole day. Each game is logged on its own;
     "Another game today?" sets today's last mission again and opens "how did it go?". */
  const todayGames = () => log().filter(g => g && g.date === today());
  const againOK = () => { const g = todayGames().slice(-1)[0]; return g && mIdx(g.lesson) >= 0 ? g : null; };
  const againBtn = () => `<button class="btn go" type="button" data-a="again">${icon('notebook-pen')}Another game today? Same mission</button>`;
  const startAgain = () => { const g = againOK(); if (!g) return false;
    if (!saveJ(GK, {lesson: g.lesson, item: g.item, picked: today()})) { view = 'fail'; return true; }
    view = 'after'; how = null; note = ''; DRAWS.forEach(f => f()); return true; };
  const draw = () => {
    if (view === 'done') { const n = todayGames().length; el.innerHTML = `<div class="k">Saved · game ${n} today</div><h3>${HOW[how][1]}</h3>
      <p>It's in My development.</p><div class="gacts">${againOK() ? againBtn() : ''}<button class="btn${againOK() ? '' : ' go'}" type="button" data-a="next">${icon('target')}Pick for your next game</button></div>`; return; }
    if (view === 'fail') { el.innerHTML = `<div class="k" style="color:var(--red)">Not saved</div><h3>This device didn't save it.</h3>
      <p>Tell a grown-up how it went. Your mission is still here, so you can try again.</p><div class="gacts"><button class="btn go" type="button" data-a="next">OK</button></div>`; return; }
    const cur = loadJ(GK, null), ci = cur ? mIdx(cur.lesson) : -1;
    view = ci < 0 ? 'pick' : (view === 'after' ? 'after' : 'set');
    if (view === 'pick') {
      const last = log().slice(-1)[0];
      if (mi == null) mi = suggestMission(last);
      const m = MISSIONS[mi];
      const ag = againOK();
      el.innerHTML = `<div class="k">Before the game</div><h3>Pick one thing for your next game</h3>
        <p>${last ? `Last game: “${esc(HOW[last.how][0])}”` : 'Just one. One is plenty.'}</p>
        ${ag ? `<p class="gcue">Another game today? Keep the same mission: <b>${itemText(MISSIONS[mIdx(ag.lesson)], ag.item)}</b></p>
        <div class="gacts">${againBtn()}</div><p class="small muted">Or pick a new one:</p>` : ''}
        <div class="gsel"><label for="gm" class="small muted">From the lesson</label>
          <select id="gm">${MISSIONS.map((x, i) => `<option value="${i}"${i === mi ? ' selected' : ''}>Clip ${LESSONS[x.lesson].n} · ${x.title}</option>`).join('')}</select></div>
        <ul>${m.items.map((t, j) => `<li><label><input type="radio" name="gi" value="${m.ids[j]}"><span>${t}</span></label></li>`).join('')}</ul>
        <div class="gacts"><button class="btn go" type="button" data-a="pick" disabled>${icon('target')}Make this my mission</button></div>`;
    } else {
      const m = MISSIONS[ci], L = LESSONS[m.lesson], item = itemText(m, cur.item);
      if (view === 'set') el.innerHTML = `<div class="k">Your mission for the next game</div><h3>${item}</h3>
        <p class="gcue">Reminder: <b>${L.cue}</b></p><p class="small">From Clip ${L.n} · ${m.title}</p>
        <div class="gacts"><button class="btn go" type="button" data-a="after">${icon('notebook-pen')}After the game: how did it go?</button><button class="btn" type="button" data-a="change">${icon('pencil')}Change</button></div>`;
      else if (view === 'after') el.innerHTML = `<div class="k">After the game</div><h3>How did your mission go?</h3><p>${item}</p>
        <div class="ghow" role="group" aria-label="How did it go?">${HOW.map((h, k) => `<button class="btn${how === k ? ' on' : ''}" type="button" data-how="${k}" aria-pressed="${how === k}">${how === k ? icon('check') : ''}${h[0]}</button>`).join('')}</div>
        ${how == null ? '' : `<p class="gfb">${HOW[how][1]}</p>
        <div class="gnote"><label for="gn" class="small muted">What did you notice? (optional)</label><input id="gn" maxlength="140" autocomplete="off" value="${esc(note)}"></div>
        <p class="small">For the grown-up: ${m.ask}</p>`}
        <div class="gacts">${how == null ? '' : `<button class="btn go" type="button" data-a="save">${icon('save')}Done</button>`}<button class="reset" type="button" data-a="back">${icon('arrow-left')}Back</button></div>`;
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
      saveJ(GK, {lesson: lidOf(MISSIONS[mi]), item: r.value, picked: today()}); view = 'set'; DRAWS.forEach(f => f()); }   // Player HQ's week card follows the pick
    else if (a === 'change') { mi = mIdx(cur.lesson); saveJ(GK, null); view = 'pick'; DRAWS.forEach(f => f()); }
    else if (a === 'after') { view = 'after'; how = null; note = ''; }
    else if (a === 'back') view = 'set';
    else if (a === 'save' && cur && how != null) {
      const m = MISSIONS[mIdx(cur.lesson)];
      if (!saveJ(GL, log().concat({date: today(), lesson: cur.lesson, item: cur.item, how, note: note.trim()}).slice(-200))) view = 'fail';   // the mission stays, to try again
      else {
        if (how > 0) { const st = load(m.key); st[cur.item] = true; save(m.key, st); }   // tried it: tick it in the checklist too
        saveJ(GK, null); mi = null; view = 'done'; DRAWS.forEach(f => f());
      }
    }
    else if (a === 'again') { if (!startAgain()) return; }
    else if (a === 'next') view = 'pick';
    draw(); const f = $('button, select', el); if (a && f && a !== 'pick') f.focus({preventScroll: true});
  });
  openAfter = () => { if (!loadJ(GK, null)) return; view = 'after'; how = null; note = ''; draw();
    el.scrollIntoView({block: 'start'}); const f = $('button', el); if (f) f.focus({preventScroll: true}); };
  openAgain = () => { if (!startAgain()) return; draw();
    el.scrollIntoView({block: 'start'}); const f = $('button', el); if (f) f.focus({preventScroll: true}); };
  draw();
}
let openAfter = null;   // set by bindGame: opens "how did it go?" (Player HQ's schedule card uses it)
let openAgain = null;   // set by bindGame: another game today, same mission
/* My development: the latest games, newest first. Several games on one day are numbered Game 1, Game 2, ... */
function gameLog(n) {
  const all = loadJ(GL, []), cnt = {}, num = (Array.isArray(all) ? all : []).map(g => (cnt[g.date] = (cnt[g.date] || 0) + 1));
  const L = num.map((k, i) => [all[i], k]).slice(-n).reverse();
  if (!L.length) return `<div class="empty">After a game, pick "how did it go?" on your mission. The latest games show here. Nothing leaves this device.</div>`;
  return L.map(([g, k]) => { const i = mIdx(g.lesson), m = MISSIONS[i];
    return `<div class="mrow glog"><span><b>${esc(HOW[g.how][0])}</b><small>${m ? itemText(m, g.item) : ''}${g.note ? ` · “${esc(g.note)}”` : ''}</small></span><span class="muted small">${esc(g.date)}${cnt[g.date] > 1 ? ` · Game ${k}` : ''}</span></div>`; }).join('');
}
/* ---------- team schedule: an imported calendar file, read on this device. Only the date and game / practice are kept. ---------- */
const SK = 'tacticsfile:schedule', PL = 'tacticsfile:practice:log';
const dOf = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dStr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (s, n) => { const d = dOf(s); d.setDate(d.getDate() + n); return dStr(d); };
const longDate = s => dOf(s).toLocaleDateString('en-US', {weekday: 'short', month: 'short', day: 'numeric'});
const dayWord = s => { const t = today(); if (s === t) return 'today'; if (s === addDays(t, 1)) return 'tomorrow'; if (s === addDays(t, -1)) return 'yesterday';
  return Math.abs(dOf(s) - dOf(t)) < 6.5 * 864e5 ? dOf(s).toLocaleDateString('en-US', {weekday: 'long'}) : longDate(s); };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const schedule = () => { const s = loadJ(SK, null); return s && Array.isArray(s.ev) ? s.ev : []; };
/* Reads an .ics file. Titles ending "- Practice" are practices, "- Game" games; anything else, and cancelled ones, skipped.
   A repeating entry counts once (its first date). Returns [[date, 'g'|'p'], ...] sorted, within about a year either way. */
function readICS(text) {
  const out = new Map(), t = today(), lo = addDays(t, -400), hi = addDays(t, 400); let ev = null, other = 0, rep = 0;
  const day = v => { const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?/.exec(v.trim()); if (!m) return null;
    return m[7] ? dStr(new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]))) : `${m[1]}-${m[2]}-${m[3]}`; };
  for (const ln of String(text).replace(/\r?\n[ \t]/g, '').split(/\r?\n/)) {
    const u = ln.trim().toUpperCase();
    if (u === 'BEGIN:VEVENT') { ev = {}; continue; }
    if (u === 'END:VEVENT' && ev) {
      const tail = (ev.sum || '').split(' - ').pop(), d = ev.start ? day(ev.start) : null;
      const type = /practice|training/i.test(tail) ? 'p' : /game|match|scrimmage|tournament/i.test(tail) ? 'g' : '';
      if (!type || !d || ev.status === 'CANCELLED' || /cancel/i.test(ev.sum || '')) other++;
      else { if (ev.rrule) rep++; if (d >= lo && d <= hi) out.set(d + type, [d, type]); }
      ev = null; continue;
    }
    if (!ev) continue;
    const m = /^([A-Za-z-]+)(?:;[^:]*)?:(.*)$/.exec(ln); if (!m) continue;
    const k = m[1].toUpperCase();
    if (k === 'SUMMARY') ev.sum = m[2]; else if (k === 'DTSTART') ev.start = m[2]; else if (k === 'STATUS') ev.status = m[2].trim().toUpperCase(); else if (k === 'RRULE') ev.rrule = true;
  }
  return {ev: [...out.values()].sort((a, b) => (a[0] + a[1] < b[0] + b[1] ? -1 : 1)), other, rep};
}
/* Parent / coach: import, show and remove the schedule */
function bindSchedule() {
  const fi = $('#scfile'), msg = $('#scmsg'), box = $('#scnow'), del = $('#scdel'); if (!fi) return;
  const show = () => {
    const ev = schedule(), s = loadJ(SK, {}), t = today(); del.hidden = !ev.length;
    if (!ev.length) { box.innerHTML = `<p class="small muted">No schedule on this device yet.</p>`; return; }
    const g = ev.filter(e => e[1] === 'g').length, up = ev.filter(e => e[0] >= t).slice(0, 6);
    box.innerHTML = `<p class="small"><b>${g} ${g === 1 ? 'game' : 'games'} and ${ev.length - g} ${ev.length - g === 1 ? 'practice' : 'practices'}</b>, ${longDate(ev[0][0])} to ${longDate(ev[ev.length - 1][0])}. Imported ${longDate(s.imported || t)}.</p>
      ${up.length ? `<ul class="sclist">${up.map(e => `<li><b>${e[1] === 'g' ? 'Game' : 'Practice'}</b><span>${longDate(e[0])}</span></li>`).join('')}</ul>` : `<p class="small muted">No dates still to come. Import the new schedule when it's out.</p>`}`;
  };
  fi.addEventListener('change', () => {
    const f = fi.files[0]; fi.value = ''; if (!f) return;
    if (f.size > 3e6) { msg.textContent = `That file is too big for a team calendar. Nothing changed.`; return; }
    const r = new FileReader();
    r.onload = () => {
      const res = readICS(r.result), g = res.ev.filter(e => e[1] === 'g').length, p = res.ev.length - g;
      if (!res.ev.length) { msg.textContent = `No games or practices found in that file. Nothing changed.`; return; }
      saveJ(SK, {imported: today(), ev: res.ev}); show();
      msg.textContent = `Read ${g} ${g === 1 ? 'game' : 'games'} and ${p} ${p === 1 ? 'practice' : 'practices'}. Only the dates were kept: no places, times or team names.` +
        (res.other ? ` ${res.other} other ${res.other === 1 ? 'entry was' : 'entries were'} skipped.` : '') +
        (res.rep ? ` ${res.rep} repeating ${res.rep === 1 ? 'entry' : 'entries'}: only the first date was read.` : '');
    };
    r.readAsText(f);
  });
  del.addEventListener('click', () => {
    if (!confirm('Remove the team schedule from this device? Game and practice notes stay.')) return;
    saveJ(SK, null); show(); msg.textContent = 'Schedule removed.';
  });
  show();
}
/* Player HQ: before a game, pick a mission; after it, how did it go; after a practice, a short note. Hidden with no schedule. */
function bindWeek() {
  const el = $('#week'); if (!el) return;
  let saved = '';
  const draw = () => {
    const ev = schedule(); el.hidden = !ev.length; if (!ev.length) return;
    const t = today(), cur = loadJ(GK, null), m = cur && MISSIONS[mIdx(cur.lesson)], gl = loadJ(GL, []), pl = loadJ(PL, []);
    const lastG = ev.filter(e => e[1] === 'g' && e[0] <= t && e[0] >= addDays(t, -6)).pop();
    const nextG = ev.find(e => e[1] === 'g' && e[0] > t), lastP = ev.filter(e => e[1] === 'p' && e[0] <= t && e[0] >= addDays(t, -3)).pop();
    const parts = [], mine = m ? `<p class="gcue">Your mission: <b>${itemText(m, cur.item)}</b></p>` : '';
    const afterBtn = `<div class="gacts"><button class="btn go" type="button" data-a="after">${icon('notebook-pen')}After the game: how did it go?</button></div>`;
    const pickBtn = `<div class="gacts"><a class="btn go" href="#game">${icon('target')}Pick one thing to try</a></div>`;
    const gToday = Array.isArray(gl) ? gl.filter(g => g && g.date === t) : [], gLast = gToday.slice(-1)[0], lm = gLast && MISSIONS[mIdx(gLast.lesson)];
    if (lastG && lastG[0] === t && gToday.length) parts.push(`<div class="k">Game today · ${gToday.length} logged</div>${m ? `<h3>Ready?</h3>${mine}${afterBtn}` :
      lm ? `<h3>Another game today?</h3><p class="gcue">Same mission: <b>${itemText(lm, gLast.item)}</b></p><div class="gacts"><button class="btn go" type="button" data-a="again">${icon('notebook-pen')}Another game today? Same mission</button></div>` : `<h3>Pick your mission</h3>${pickBtn}`}`);
    else if (lastG && lastG[0] === t && !gl.some(g => g.date >= t)) parts.push(`<div class="k">Game today</div>${m ? `<h3>Ready?</h3>${mine}${afterBtn}` : `<h3>Pick your mission</h3>${pickBtn}`}`);
    else if (lastG && m && cur.picked <= lastG[0] && !gl.some(g => g.date >= lastG[0])) parts.push(`<div class="k">After the game</div><h3>How did ${dayWord(lastG[0])}'s game go?</h3>${mine}${afterBtn}`);
    else if (nextG && nextG[0] <= addDays(t, 2)) parts.push(`<div class="k">Game ${dayWord(nextG[0])}</div>${m ? `<h3>You're set</h3>${mine}` : `<h3>Pick your mission</h3>${pickBtn}`}`);
    if (lastP && !pl.some(p => p.date === lastP[0])) parts.push(`<div class="k">Practice ${dayWord(lastP[0])}</div><h3>After practice: how did it go?</h3>
      <div class="gnote"><label for="pw" class="small muted">What did the coach work on?</label><input id="pw" maxlength="140" autocomplete="off"></div>
      <div class="gnote"><label for="pt" class="small muted">One thing you tried</label><input id="pt" maxlength="140" autocomplete="off"></div>
      <div class="gacts"><button class="btn go" type="button" data-a="psave" data-d="${lastP[0]}">${icon('save')}Save</button><button class="reset" type="button" data-a="pskip" data-d="${lastP[0]}">Skip this one</button></div>`);
    const soon = ev.filter(e => e[0] > t).slice(0, 3).map(e => `${e[1] === 'g' ? 'game' : 'practice'} ${dayWord(e[0])}`);
    el.innerHTML = (saved ? `<p class="gfb">${saved}</p>` : '') + parts.map(x => `<div class="wpart">${x}</div>`).join('') +
      `<p class="small muted wsoon">${soon.length ? `Coming up: ${soon.join(' · ')}` : `No more dates on the schedule. Import the new one on <a href="${url('parents/#schedule')}">Parent / coach</a>.`}</p>`;
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a === 'after' && openAfter) { saved = ''; openAfter(); return; }
    if (b.dataset.a === 'again' && openAgain) { saved = ''; openAgain(); return; }
    if (b.dataset.a === 'psave' || b.dataset.a === 'pskip') {
      const skip = b.dataset.a === 'pskip', worked = skip ? '' : $('#pw', el).value.trim(), tried = skip ? '' : $('#pt', el).value.trim();
      saveJ(PL, loadJ(PL, []).concat(skip || !(worked || tried) ? {date: b.dataset.d, skip: true} : {date: b.dataset.d, worked, tried}).slice(-200));
      saved = skip || !(worked || tried) ? '' : `Saved. It's in My development.`; draw();
    }
  });
  DRAWS.push(() => { saved = ''; draw(); });
  draw();
}
/* My development: the latest practice notes, newest first */
function practiceLog(n) {
  const L = loadJ(PL, []).filter(p => !p.skip).slice(-n).reverse();
  if (!L.length) return `<div class="empty">After a practice on the team schedule, Player HQ asks what the coach worked on. The latest show here.</div>`;
  return L.map(p => `<div class="mrow glog"><span><b>${esc(p.worked || 'Practice')}</b><small>${p.tried ? `Tried: ${esc(p.tried)}` : ''}</small></span><span class="muted small">${esc(p.date)}</span></div>`).join('');
}
const lessonCard = l => l.href
  ? `<a class="card lcard" href="${url(l.href)}" data-cat="${l.cat}" data-ready="1">
      <div class="th">${l.img ? `<img src="${url(l.img)}" alt="" loading="lazy">` : `<span class="ph">${l.n}</span>`}<span class="num">Clip ${l.n}</span>${WATCHED()[lidL(l)] ? (labToDo(l) ? '<span class="badge ready">Watched · Lab to do</span>' : '<span class="badge ready">Watched</span>') : ''}${crest((pathOf(l) || {}).n, true)}</div>
      <div class="bd"><span class="k cat">${l.cat} · ${l.dur}</span>${keyFor(l) ? `<span class="fitk">Key for ${ROLES.find(r => r[0] === PROF.main)[2]}</span>` : ''}<h3>${l.t}</h3><p>${l.d}</p>${l.n === '6A' && PROF.buildOut ? `<p class="bonote">${BO_NOTE}</p>` : ''}</div></a>`
  : `<div class="card lcard soon" data-cat="${l.cat}">
      <div class="th"><span class="ph">${l.n}</span><span class="num">Clip ${l.n}</span><span class="badge">Coming soon</span>${crest((pathOf(l) || {}).n, true)}</div>
      <div class="bd"><span class="k cat">${l.cat}</span><h3>${l.t}</h3></div></div>`;
const head = (k, h, lede, extra) =>
  `<div class="pagehead"><div><div class="k">${k}</div><h1>${h}</h1>${lede ? `<p class="lede">${lede}</p>` : ''}</div>${extra || ''}</div>`;

/* ---------- pages ---------- */
const PAGES = {};

/* Watched lessons (a lesson saves this when it is played to the end) and the next lesson to do. */
const WATCHED = () => loadJ('tacticsfile:watched', {});
const lidL = l => l.href.replace(/\/$/, '');
const pathOf = l => PATHS.find(p => p.ids.includes(l.n));
/* Lesson labs (answer 16, step 6b): a lesson with labs counts as done only once its labs are done too. Each lab page
   saves the day it was finished in tacticsfile:labsdone (trying counts, whatever the result). Nothing is locked. */
const LABS = {'13-get-open': [
  {id: 'keeper', t: 'Lab: Get open for the keeper', d: 'Two tries: find a spot the keeper can pass to', href: 'trial-get-open-v1/'},
  {id: 'outlet', t: 'Lab: Be the outlet', d: 'Six set-ups: get free for the midfielder on the ball', href: 'trial-get-open-outlet/'}]};
const LABS_DONE = () => { const d = loadJ('tacticsfile:labsdone', {}); return d && typeof d === 'object' ? d : {}; };
const labsOf = l => LABS[lidL(l)] || [];
const labsLeft = l => { const d = LABS_DONE(); return labsOf(l).filter(x => !d[x.id]); };
const labToDo = l => !!WATCHED()[lidL(l)] && labsLeft(l).length > 0;
function nextLesson() {
  const lab = PATH_ORDER.find(labToDo);
  if (lab) return {L: lab, review: false};   // watched but its labs aren't done: it stays today's session
  const w = WATCHED(), n = PATH_ORDER.find(l => !w[lidL(l)]);
  if (n) return {L: n, review: false};
  return {L: PATH_ORDER.slice().sort((a, b) => (w[lidL(a)] < w[lidL(b)] ? -1 : w[lidL(a)] > w[lidL(b)] ? 1 : 0))[0], review: true};   // all watched: the one seen longest ago
}

PAGES.hq = () => {
  const {L, review} = nextLesson(), P = pathOf(L), w = WATCHED(), li = LESSONS.indexOf(L), dec = DEC.find(d => d.clip === li);
  const i = PATH_ORDER.indexOf(L), after = PATH_ORDER.slice(i + 1).concat(PATH_ORDER.slice(0, i)).slice(0, 3);
  const nWatched = LESSONS.filter(l => w[lidL(l)]).length, nGames = loadJ(GL, []).length, nDec = L.dec || 2;
  return `${head('Your training ground', 'Ready to train, Jack?', 'Great players see more than just the ball.')}
  <section class="card mission game week" id="week" aria-label="This week" hidden></section>
  <section class="card feature" aria-labelledby="ft">
    <div class="txt">
      <span class="chip">${review ? 'Time for a review' : `Today's session`}</span>${labToDo(L) ? ` <span class="chip todo">Lab to do</span>` : ''}
      <div class="k" style="margin-top:18px">Pathway ${P.n} · ${P.t} · Lesson ${P.ids.indexOf(L.n) + 1} of ${P.ids.length}</div>
      <h2 id="ft">${L.t}</h2>
      <p>${L.d}</p>${L.n === '6A' && PROF.buildOut ? `<p class="bonote">${BO_NOTE}</p>` : ''}
      <ol class="sess">
        <li${w[lidL(L)] ? ' class="done"' : ''}><a href="${url(L.href)}"><b>Watch the clip</b><small>${w[lidL(L)] ? 'Done · ' : ''}${L.dur} · it stops ${nDec} times for you to make the call</small></a></li>
        ${labsOf(L).map(x => { const ok = LABS_DONE()[x.id]; return `<li${ok ? ' class="done"' : ''}><a href="${url(x.href)}"><b>${x.t}</b><small>${ok ? 'Done · ' : ''}${x.d}</small></a></li>`; }).join('')}
        ${dec ? `<li><a href="${url('decisions/#' + dec.id)}"><b>Try it in the Decision Lab</b><small>The same calls, drawn from above</small></a></li>` : ''}
        <li><a href="#game"><b>Pick your game mission</b><small>One thing to try in your next game</small></a></li>
      </ol>
      <div class="acts">${labToDo(L) ? `<a class="btn go" href="${url(labsLeft(L)[0].href)}">${icon('chevron-right')}Do the lab</a>` : `<a class="btn go" href="${url(L.href)}">${icon('circle-play')}Start lesson</a>`}<a class="btn" href="${url('library/')}">Pick a different one</a></div>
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
      <div class="card path">${after.map(l => `<a href="${url(l.href)}"><span class="n">${l.n}</span><span><b>${l.t}</b><small>${w[lidL(l)] ? (labToDo(l) ? 'Watched · Lab to do · ' : 'Watched · ') : ''}${l.dur} · ${pathOf(l).t}</small></span><span class="go" aria-hidden="true">→</span></a>`).join('')}</div>
    </section>
    <section aria-label="Game-day mission">
      <div class="row-head"><h2>Game-day mission</h2><a href="${url('missions/')}">All missions →</a></div>
      ${gameCard()}
    </section>
  </div>`;
};

PAGES.library = () => {
  return `${head('Lesson library', 'Five pathways', `${LESSONS.length} lessons in ${PATHS.length} pathways. Work through them in order, or go straight to the one you need.`)}
  <p class="note sortnote">Sorted for a ${roleName(PROF.main).toLowerCase()}: pathways for your position first. Every lesson is still here. <a href="${url('development/#profile')}">Change the profile</a></p>
  ${PATHS_SORTED.map(p => `<section class="pathsec" aria-labelledby="p${p.n}">
    <div class="pathhead">${crest(p.n)}<div><div class="k">Pathway ${p.n} · ${p.ids.length} lessons${(n => n ? ` · ${n} watched` : '')(p.ids.filter(x => WATCHED()[lidL(byN(x))]).length)}</div><h2 id="p${p.n}">${p.t}</h2>
      <p class="sub">${p.sub}</p><p class="muted">${p.d}</p></div></div>
    <div class="lib">${p.ids.map(n => lessonCard(byN(n))).join('')}</div></section>`).join('')}`;
};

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
  <section class="card panelpad prof" id="profile" aria-labelledby="proft"><div class="k">Player profile</div><h2 id="proft">How you play</h2>
    <p class="muted" style="margin:0 0 6px">It puts the lessons for your position first. Nothing is hidden.</p>
    <form id="profform"></form>
    <p class="note" aria-live="polite" id="profsaved">Saved on this device only.</p></section>
  <div class="grid2">
    <section class="card panelpad"><div class="k">Game-day missions</div><h2>What you tried</h2>
      ${MISSIONS.map(m => { const n = ticked(m); return `<div class="mrow"><span><b>Mission ${m.id}</b> · ${m.title}</span><span class="muted small">${n} of ${m.items.length}</span></div>
        <div class="bar" aria-hidden="true" style="margin:-4px 0 10px"><i style="width:${100 * n / m.items.length}%"></i></div>`; }).join('')}
      <p class="note">You add these ticks yourself. They're a way to start a chat after the game, not a grade.</p></section>
    <section class="card panelpad"><div class="k">After each game</div><h2>Your games</h2>
      ${gameLog(5)}</section>
    <section class="card panelpad"><div class="k">After each practice</div><h2>Your practices</h2>
      ${practiceLog(5)}</section>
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
    <section class="card panelpad"><div class="k">On a phone or iPad</div><h2>Add it to the home screen</h2>
      <ul class="steps-plain">
        <li><b class="t">iPhone · iPad</b><span>Open in Safari, tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</span></li>
        <li><b class="t">Android</b><span>Open in Chrome, tap <strong>⋮</strong>, then <strong>Add to Home screen</strong>.</span></li>
      </ul>
      <p class="muted small" style="margin:12px 0 0">On iPhone and iPad this also stops Safari clearing everything saved here after a week without a visit.</p></section>
    <section class="card panelpad" id="schedule" aria-labelledby="sct"><div class="k">Team schedule</div><h2 id="sct">Games and practices</h2>
      <p class="muted" style="margin:0 0 10px">Import the team's calendar file and Player HQ reminds Jack to pick a mission before a game, and asks how it went after games and practices. Only the dates are kept, and whether each is a game or a practice.</p>
      <ol class="qlist small"><li>On a computer, open the team app's full-calendar link (the https one) in Edge or Chrome. It saves a file ending in .ics.</li>
        <li>Put the file where the iPad can open it, like OneDrive or iCloud Drive.</li>
        <li>Here, tap Import and pick the file. Do it again when the schedule changes.</li></ol>
      <div id="scnow"></div>
      <div class="gacts bk"><label class="btn go" for="scfile">${icon('upload')}Import calendar file</label><input type="file" id="scfile" accept=".ics,text/calendar" class="vh">
        <button class="btn" type="button" id="scdel" hidden>${icon('trash-2')}Remove the schedule</button></div>
      <p class="note" id="scmsg" aria-live="polite"></p></section>
    <section class="card panelpad" id="backup" aria-labelledby="bkt"><div class="k">Backup</div><h2 id="bkt">Keep a copy</h2>
      <p class="muted" style="margin:0 0 14px">Everything this site saves lives on this device. Save a backup file now and then (on iPad it goes to the Files app), and restore it if Safari clears the site or you change device.</p>
      <div class="gacts bk"><button class="btn go" type="button" id="bksave">${icon('database-backup')}Save a backup</button>
        <label class="btn" for="bkfile">${icon('upload')}Restore a backup</label><input type="file" id="bkfile" accept=".json,application/json" class="vh"></div>
      <p class="note" id="bkmsg" aria-live="polite"></p></section>
    <section class="card panelpad"><div class="k">Privacy</div><h2>What this site keeps</h2>
      <ul class="qlist">
        <li>Saved in this browser, on this device only:
          <ul><li>mission ticks;</li>
          <li>which lessons were played to the end, and on which day (for “next lesson”);</li>
          <li>the mission picked for the next game;</li>
          <li>the game log: the date, the mission, how it went, and the optional note typed after the game (the last 200 games);</li>
          <li>the player profile: game format, formation, positions, side, and whether the league has a build-out line;</li>
          <li>the team schedule, if one is imported: only the dates, and whether each is a game or a practice (no places, times or team names);</li>
          <li>practice notes: the date, what the coach worked on, and one thing tried.</li></ul></li>
        <li>Clip 13's two labs: for each go, the day, the side or set, and for each try the spot picked, whether it was open, and the distance (the newest 30 per lab); and the day each lab was first finished. Nothing typed or said.</li>
        <li>The rest of the Decision Lab saves nothing.</li>
        <li>A backup file holds the same things. It stays wherever you save it.</li>
        <li>No accounts, no sign-in, no names asked for.</li>
        <li>No analytics, no ads, no third-party scripts.</li>
        <li>Nothing is sent anywhere. Clearing this site's data removes all of it.</li>
      </ul></section>
  </div>`;

/* ---------- Decision Lab ---------- */
const COL = {r:'#ff7770', g:'#a5f34d', w:'#edf2eb', t:'#7cc4ff', j:'#a5f34d'};
/* The pitch is drawn per moment. big: the full-width pitch of the lessons, with your goal or theirs at the
   bottom; it reaches past halfway when a moment needs it. small: the 20 x 25 practice pitch of Clips 12-14. */
const FX = {big: {x: x => 10 + (x - 2) * 11.5, y: y => 10 + (y + 6) * 10.85}, small: {x: x => 100 + x * 14, y: y => 20 + (y + 1.5) * 14}};
const LINE = 'fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2"';
const ftxt = (x, y, t, a) => `<text x="${x}" y="${y}"${a ? ` text-anchor="${a}"` : ''} font-size="9.5" font-weight="700" letter-spacing="1.5" fill="rgba(255,255,255,.55)">${t}</text>`;
function fieldSVG(f) {
  const bottom = f.goal === 'their' ? 'THEIR GOAL' : 'YOUR GOAL';
  if (f.k === 'small') {
    let s = '<rect x="0" y="0" width="480" height="400" fill="#0f2a19"/>';
    for (let i = 0; i < 10; i++) s += `<rect x="100" y="${20 + i * 35}" width="280" height="35" fill="${i % 2 ? '#123220' : '#14381f'}"/>`;
    s += `<g ${LINE}><rect x="100" y="20" width="280" height="350"/><path d="M100 195H380"/><circle cx="240" cy="195" r="35"/>
      <rect x="226" y="12" width="28" height="8"/><rect x="226" y="370" width="28" height="8"/></g>
      <g fill="#ff4d4d" fill-opacity=".08" stroke="#ff4d4d" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="6 5"><rect x="206.4" y="20" width="67.2" height="28"/><rect x="206.4" y="342" width="67.2" height="28"/></g>`;
    return {vb: '0 0 480 400', svg: s + ftxt(262, 392, bottom) + ftxt(262, 11, f.goal === 'their' ? 'YOUR GOAL' : 'THEIR GOAL'),
      t: `The small practice pitch from above. ${f.goal === 'their' ? 'Their' : 'Your'} goal is at the bottom.`};
  }
  const past = f.top < -6, y0 = past ? FX.big.y(f.top) : 0, h = 362 - y0;
  let s = `<rect x="0" y="${y0}" width="480" height="${h}" fill="#0f2a19"/>`;
  for (let y = 10 - 40 * Math.ceil((10 - y0) / 40); y < 330; y += 40) {
    const a = Math.max(y, past ? y0 : 10), z = Math.min(y + 40, 330);
    if (z > a) s += `<rect x="10" y="${a}" width="460" height="${z - a}" fill="${((y - 10) / 40) % 2 ? '#123220' : '#14381f'}"/>`;
  }
  s += `<g ${LINE}>${past ? `<path d="M10 ${y0}V330H470V${y0}M10 10H470"/><circle cx="240" cy="10" r="54"/>`
      : `<path d="M10 10V330H470V10Z"/><path d="M186 10A54 54 0 0 0 294 10"/>`}
    <rect x="102" y="222" width="276" height="108"/><rect x="171" y="287" width="138" height="43"/><rect x="205" y="330" width="70" height="9"/></g><circle cx="240" cy="254" r="2" fill="rgba(255,255,255,.6)"/>`;
  s += past ? ftxt(466, 4, 'HALFWAY', 'end') : ftxt(240, 24, 'HALFWAY', 'middle');
  return {vb: `0 ${y0} 480 ${h}`, svg: s + ftxt(300, 350, bottom),
    t: `${past ? 'The pitch' : 'Your half of the pitch'} from above. ${f.goal === 'their' ? 'Their' : 'Your'} goal is at the bottom.`};
}
function pitchSVG() {
  return `<svg viewBox="0 0 480 362" role="img" aria-labelledby="ptt" id="pitch"><title id="ptt"></title>
  <defs>${['r','g','w'].map(c => `<marker id="a${c}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${COL[c]}"/></marker>`).join('')}</defs>
  <g id="fld"></g><g id="lay"></g></svg>`;
}
/* Moments after Clip 2 are written in the lessons' own pitch units; turn them into drawing units once. */
function conv(s) {
  if (!s.f) { s.f = {k: 'big', goal: 'your', top: -6}; return; }
  const F = FX[s.f.k], P = a => [F.x(a[0]), F.y(a[1])];
  const ar = a => [...P(a), ...P(a.slice(2)), a[4], ...(a[5] != null ? P(a.slice(5)) : [])];
  if (s.f.k === 'big') {
    const ys = [s.ball[1], s.jack[1], ...s.p.map(q => q[1]), ...s.arr.flatMap(a => [a[1], a[3]]), ...(s.lab || []).map(l => l[1] - 1),
      ...s.o.flatMap(o => [o[3][1], ...o[4].flatMap(a => [a[1], a[3]]), ...(o[5] || []).map(l => l[1] - 1)])];
    s.f.top = Math.min(-6, Math.floor(Math.min(...ys) - 2));
  }
  s.p = s.p.map(q => [...P(q), q[2], q[3]]); s.ball = P(s.ball); s.jack = P(s.jack); s.arr = s.arr.map(ar);
  s.lab = (s.lab || []).map(l => [...P(l), l[2]]);
  s.o = s.o.map(o => [o[0], o[1], o[2], P(o[3]), o[4].map(ar), (o[5] || []).map(l => [...P(l), l[2]]), o[6] ? P(o[6]) : undefined]);
}
DEC.forEach(conv);
DEC.sort((a, b) => PATH_ORDER.indexOf(LESSONS[a.clip]) - PATH_ORDER.indexOf(LESSONS[b.clip]) || a.n - b.n);   // pathway by pathway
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
  const lay = $('#lay'), scn = $('#scn'); let tm;
  let idx = Math.max(0, DEC.findIndex(d => '#' + d.id === location.hash));
  function show(i, push) {
    idx = (i + DEC.length) % DEC.length; const s = DEC[idx], L = LESSONS[s.clip], k = DEC.filter(d => d.clip === s.clip).length;
    if (push) history.replaceState(null, '', '#' + s.id);
    const F = fieldSVG(s.f); $('#pitch').setAttribute('viewBox', F.vb); $('#fld').innerHTML = F.svg; $('#ptt').textContent = F.t;
    lay.innerHTML = `<g id="out"></g>${s.arr.map(a => arrow(a)).join('')}${s.p.map(p => token(...p)).join('')}
      <circle cx="${s.ball[0]}" cy="${s.ball[1]}" r="5.5" fill="#fff" stroke="#0c100e" stroke-width="1.5"/>${(s.lab || []).map(t => label(...t)).join('')}
      <g class="jk" style="transform:translate(${s.jack[0]}px,${s.jack[1]}px);transition:transform .7s cubic-bezier(.3,.7,.3,1)">
        <circle r="19" fill="none" stroke="#a5f34d" stroke-width="2" opacity=".55"/>${token(0, 0, 'j', s.jn || 25)}${label(0, 34, 'YOU')}</g>`;
    $('#scq').innerHTML = `<div class="k">Clip ${L.n} · ${L.t} · ${/^6/.test(L.n) ? 'Scenario' : 'Decision'} ${s.n} of ${k}</div>
      <h2>${s.q}</h2><p class="sit">${s.sit}</p>${s.id === 'c6ad4' && PROF.buildOut ? `<p class="bonote">${BO_NOTE}</p>` : ''}`;
    const ord = s.o.map((_, j) => j);   // new order each time, letters stay A, B, C top to bottom
    for (let i = ord.length - 1; i > 0; i--) { const r = Math.floor(Math.random() * (i + 1)); [ord[i], ord[r]] = [ord[r], ord[i]]; }
    scn.innerHTML = `<div class="opts">${ord.map((j, k) => `<button type="button" data-o="${j}">${'ABC'[k]} · ${s.o[j][0].replace(/^[A-C] · /, '')}</button>`).join('')}</div>
      <div class="fb" role="status" hidden></div>
      <div class="labnav"><button class="btn" type="button" data-nav="-1">← Previous</button>
        <select id="labsel" aria-label="Choose a moment (${idx + 1} of ${DEC.length})">${PATHS_SORTED.map(P => `<optgroup label="${P.n} · ${P.t}">${DEC.map((d, j) => P.ids.includes(LESSONS[d.clip].n)
          ? `<option value="${j}"${j === idx ? ' selected' : ''}>Clip ${LESSONS[d.clip].n} · ${LESSONS[d.clip].t} · ${d.n}</option>` : '').join('')}</optgroup>`).join('')}</select>
        <button class="btn go" type="button" data-nav="1">Next →</button></div>
      <p class="note">Nothing is saved here. Want to see it move? <a href="${url(L.href)}">Watch Clip ${L.n}</a>.</p>`;
  }
  function choose(j) {
    const s = DEC[idx], o = s.o[j], ok = !!o[1], jk = $('.jk', lay), out = $('#out', lay), fb = $('.fb', scn);
    $$('.opts button', scn).forEach(b => { const on = +b.dataset.o === j; b.classList.toggle('right', on && ok); b.classList.toggle('wrong', on && !ok); b.setAttribute('aria-pressed', on); });
    jk.style.transform = `translate(${s.jack[0]}px,${s.jack[1]}px)`;
    const moved = Math.hypot(o[3][0] - s.jack[0], o[3][1] - s.jack[1]) > 4;
    out.innerHTML = (moved ? arrow([s.jack[0], s.jack[1], o[3][0], o[3][1], ok ? 'g' : 'r', ...(o[6] || [])], 18) : '') + o[4].map(a => arrow(a)).join('');
    clearTimeout(tm); tm = setTimeout(() => { jk.style.transform = `translate(${o[3][0]}px,${o[3][1]}px)`; out.insertAdjacentHTML('beforeend', (o[5] || []).map(t => label(...t)).join('')); }, 30);
    fb.hidden = false; fb.className = 'fb' + (ok ? '' : ' wrong');
    fb.innerHTML = `${o[2]}${ok ? '' : ' <span class="muted">Try another one.</span>'}`;
  }
  scn.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.o != null) choose(+b.dataset.o);
    else if (b.dataset.nav) show(idx + +b.dataset.nav, true);
  });
  scn.addEventListener('change', e => { if (e.target.id === 'labsel') { show(+e.target.value, true); $('#labsel').focus(); } });
  window.addEventListener('hashchange', () => { const k = DEC.findIndex(d => '#' + d.id === location.hash); if (k >= 0 && k !== idx) show(k); });
  show(idx);
}

/* ---------- go ---------- */
/* ---------- profile form (My development) ---------- */
function bindProfile() {
  const f = $('#profform'); if (!f) return;
  const pill = (type, name, v, txt, on) => `<label><input type="${type}" name="${name}" value="${v}"${on ? ' checked' : ''}><span>${txt}</span></label>`;
  const draw = () => {
    const p = profile();
    f.innerHTML = `<fieldset><legend>Game format</legend><div class="seg">${Object.keys(FORMATS).map(k => pill('radio', 'format', k, k, p.format === k)).join('')}</div></fieldset>
      <div class="pf"><label for="pfm">Formation</label><select id="pfm" name="formation">${FORMATS[p.format].map(x => `<option${x === p.formation ? ' selected' : ''}>${x}</option>`).join('')}</select></div>
      <fieldset><legend>Main position</legend><div class="seg">${ROLES.map(([k, n]) => pill('radio', 'main', k, n, p.main === k)).join('')}</div></fieldset>
      <fieldset><legend>Also plays</legend><div class="seg">${ROLES.filter(r => r[0] !== p.main).map(([k, n]) => pill('checkbox', 'other', k, n, p.other.includes(k))).join('')}</div></fieldset>
      <fieldset><legend>Side</legend><div class="seg">${SIDES.map(([k, n]) => pill('radio', 'side', k, n, p.side === k)).join('')}</div></fieldset>
      <label class="tog"><input type="checkbox" name="buildOut"${p.buildOut ? ' checked' : ''}><span>Our league uses a build-out line at goal kicks</span></label>
      ${p.format === '7v7' && p.formation === '1-2-3-1' ? '' : `<p class="note">New Decision Lab moments are being built for 7v7 1-2-3-1 first. Other formats come later.</p>`}`;
  };
  f.addEventListener('submit', e => e.preventDefault());
  f.addEventListener('change', e => {
    const fd = new FormData(f), p = {format: fd.get('format'), formation: fd.get('formation'), main: fd.get('main'),
      other: fd.getAll('other'), side: fd.get('side'), buildOut: !!fd.get('buildOut')};
    saveJ(PK, p); saveJ(PK, profile());   /* store it tidied: e.g. a new format gets its own first formation */
    const q = profile(), sum = $('#profsum');
    if (sum) sum.textContent = `${roleName(q.main)} · ${q.format}`;
    const nm = e.target.name, val = e.target.value;
    draw();
    const back = nm === 'formation' ? $('#pfm', f) : $(`[name="${nm}"][value="${val}"]`, f) || $(`[name="${nm}"]`, f);
    if (back) back.focus({preventScroll: true});
    $('#profsaved').textContent = `Saved on this device only. Lessons are now sorted for a ${roleName(q.main).toLowerCase()}.`;
  });
  draw();
}
/* ---------- backup and restore (Parent / coach): everything saved under tacticsfile: ---------- */
function bindBackup() {
  const sv = $('#bksave'), fi = $('#bkfile'), msg = $('#bkmsg'); if (!sv) return;
  const ours = () => { const ks = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('tacticsfile:')) ks.push(k); } return ks; };
  sv.addEventListener('click', () => {
    const data = {}; ours().forEach(k => { data[k] = localStorage.getItem(k); });
    const blob = new Blob([JSON.stringify({app: 'tactics-file', version: 1, saved: today(), data}, null, 1)], {type: 'application/json'});
    const a = D.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `tactics-file-backup-${today()}.json`;
    D.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    msg.textContent = `Backup made (${Object.keys(data).length} items). Keep the file somewhere safe.`;
  });
  fi.addEventListener('change', () => {
    const file = fi.files[0]; if (!file) return;
    if (file.size > 1e6) { msg.textContent = `That file is too big to be a Tactics File backup. Nothing changed.`; fi.value = ''; return; }
    const r = new FileReader();
    r.onload = () => {
      let b = null; try { b = JSON.parse(r.result); } catch (e) {}
      const ok = b && b.app === 'tactics-file' && b.data && typeof b.data === 'object' && !Array.isArray(b.data) &&
        Object.entries(b.data).every(([k, v]) => k.startsWith('tacticsfile:') && typeof v === 'string');
      fi.value = '';
      if (!ok) { msg.textContent = `That file isn't a Tactics File backup. Nothing changed.`; return; }
      const day = /^\d{4}-\d{2}-\d{2}$/.test(b.saved) ? b.saved : 'an unknown day';
      if (!confirm(`Replace everything saved on this device with the backup from ${day}?`)) return;
      ours().forEach(k => localStorage.removeItem(k));
      for (const [k, v] of Object.entries(b.data)) localStorage.setItem(k, v);
      msg.textContent = `Restored ${Object.keys(b.data).length} items from ${day}.`;
      setTimeout(() => location.reload(), 900);
    };
    r.readAsText(file);
  });
}

shell();
const main = $('#main');
if (main && PAGES[PAGE] && !BODY.dataset.static) main.innerHTML = PAGES[PAGE]();
bindMissions();
bindGame();
bindProfile();
bindBackup();
bindSchedule();
bindWeek();
if (PAGE === 'decisions') bindLab();
if (location.hash && PAGE === 'missions') { const t = $(location.hash); if (t) t.scrollIntoView(); }
})();
