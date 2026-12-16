/* Apple Book interface refinement layer.
   Keeps the existing data model and event handlers; changes presentation and profile media controls. */
(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
  const notify = (message) => {
    if (typeof window.toast === 'function') window.toast(message);
    else console.info('[Apple Book]', message);
  };

  const style = document.createElement('style');
  style.id = 'applebook-refinement-styles';
  style.textContent = `
    :root {
      --abx-ice: #62cbd8;
      --abx-ice-deep: #258fa1;
      --abx-surface: #121c26;
      --abx-surface-raised: #192632;
      --abx-line: rgba(174, 202, 216, .15);
      --abx-text: #eaf2f7;
      --abx-muted: #9aabba;
    }
    html.tg-on #mn { max-width: 760px; }
    html.tg-on #ct { padding-left: 0; padding-right: 0; }
    html.tg-on .tgv { padding: 18px 4px 12px; }
    html.tg-on .tgv h1 { font-size: clamp(29px, 6vw, 38px); letter-spacing: -.045em; }
    html.tg-on .tgtop { margin: 0 2px 16px; }
    html.tg-on .tghi { color: var(--abx-ice); text-transform: uppercase; letter-spacing: .16em; font-size: 10px; font-weight: 800; }
    html.tg-on .tgsearch { border-radius: 16px; min-height: 48px; background: rgba(159,195,213,.07); border-color: var(--abx-line); box-shadow: inset 0 1px rgba(255,255,255,.035); }
    html.tg-on .tgsearch:focus-within { border-color: rgba(98,203,216,.58); box-shadow: 0 0 0 3px rgba(98,203,216,.10); }
    html.tg-on .lchips { display:flex; gap:7px; overflow-x:auto; padding:3px 1px 12px; scrollbar-width:none; }
    html.tg-on .lchips::-webkit-scrollbar { display:none; }
    html.tg-on .chip { border:1px solid var(--abx-line); background:rgba(160,190,205,.055); color:var(--abx-muted); border-radius:999px; padding:8px 13px; min-height:34px; white-space:nowrap; font-size:12px; font-weight:700; transition:background .2s,border-color .2s,color .2s,transform .2s; }
    html.tg-on .chip.on { color:#eaffff; border-color:rgba(98,203,216,.48); background:linear-gradient(135deg,rgba(43,151,169,.32),rgba(48,95,122,.24)); box-shadow:0 5px 16px rgba(16,117,139,.13); }
    html.tg-on .chip:active { transform:scale(.97); }

    /* People: editorial directory cards, with custom profile layouts left untouched. */
    html.tg-on .tgdisc { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; padding:4px 0 18px; }
    html.tg-on .tgdc { position:relative; display:flex; flex-direction:column; align-items:flex-start; justify-content:flex-start; gap:8px; min-width:0; min-height:166px; padding:15px; border:1px solid var(--abx-line); border-radius:19px; background:linear-gradient(155deg,rgba(31,49,63,.94),rgba(18,29,40,.96)); box-shadow:0 9px 24px rgba(0,0,0,.14),inset 0 1px rgba(255,255,255,.045); cursor:pointer; transition:transform .22s,border-color .22s,box-shadow .22s; text-align:left; }
    html.tg-on .tgdc:hover { transform:translateY(-3px); border-color:rgba(98,203,216,.38); box-shadow:0 15px 30px rgba(0,0,0,.2),0 0 0 1px rgba(98,203,216,.07); }
    html.tg-on .tgdc-copy { width:100%; min-width:0; display:grid; gap:3px; }
    html.tg-on .tgdc .tgdc-status { display:block; margin-top:2px; color:#6fcbd7; font-size:9px; font-weight:800; letter-spacing:.08em; text-transform:uppercase; }
    html.tg-on .tgdc .tgava { width:58px!important; height:58px!important; border-radius:18px!important; overflow:hidden; box-shadow:0 0 0 3px rgba(255,255,255,.045); }
    html.tg-on .tgdc .tgava img { width:100%; height:100%; object-fit:cover; }
    html.tg-on .tgdc b { display:block; max-width:100%; color:#edf6fa; font-size:14px; font-weight:750; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    html.tg-on .tgdc small { display:block; max-width:100%; color:#9db1bf; font-size:11px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    html.tg-on .tgdc .tgon { position:absolute; top:18px; right:18px; width:9px; height:9px; border-radius:50%; background:#62d6a5; box-shadow:0 0 0 4px rgba(98,214,165,.12),0 0 14px rgba(98,214,165,.45); }
    html.tg-on .tgdc::after { content:'View profile  ↗'; margin-top:auto; color:var(--abx-ice); font-size:10px; font-weight:800; letter-spacing:.04em; }
    html.tg-on .tgletter { padding:12px 4px 6px; color:var(--abx-ice); font-size:10px; font-weight:800; letter-spacing:.16em; text-transform:uppercase; }
    html.tg-on .tgrow { min-width:0; margin:7px 0; padding:11px 12px; border:1px solid rgba(174,202,216,.105); border-radius:16px; background:linear-gradient(120deg,rgba(29,46,60,.82),rgba(19,31,42,.78)); box-shadow:0 5px 16px rgba(0,0,0,.09); transition:border-color .2s,transform .2s,background .2s; }
    html.tg-on .tgrow:hover { border-color:rgba(98,203,216,.28); background:linear-gradient(120deg,rgba(35,58,73,.9),rgba(21,37,49,.9)); }
    html.tg-on .tgrow.unr { border-color:rgba(98,203,216,.34); background:linear-gradient(120deg,rgba(34,78,91,.3),rgba(21,37,49,.9)); }
    html.tg-on .tgava { flex:none; }
    html.tg-on .tgun { background:#258fa1; color:#fff; border-radius:999px; min-width:22px; padding:2px 7px; font-weight:800; }
    html.tg-on .tgempty { border:1px dashed rgba(174,202,216,.22); border-radius:20px; padding:30px 18px; background:rgba(160,190,205,.035); }
    html.tg-on .tgempty .big { color:var(--abx-ice); background:rgba(98,203,216,.09); border-radius:22px; }
    html.tg-on .tgempty h3 { color:#eaf2f7; font-size:17px; }
    html.tg-on .tgempty p { color:var(--abx-muted); }

    /* Messages: clearer list hierarchy and calmer conversation surface. */
    html.tg-on #tg-cl { display:grid; gap:8px; }
    html.tg-on .tgsection-label { margin:12px 4px 7px; color:#7f98a7; font-size:9px; font-weight:850; letter-spacing:.17em; text-transform:uppercase; }
    html.tg-on #tg-cl .tgrow { margin:0; padding:12px 13px; border-radius:17px; }
    html.tg-on .tgl1 b { color:#eef6fa; font-size:14px; font-weight:750; }
    html.tg-on .tgt { color:#8298a8; font-size:10px; }
    html.tg-on .tgp2 { color:#9fb0bc; font-size:12px; }
    html.tg-on .tgrail { padding:5px 2px 16px; }
    html.tg-on .tgri span { color:#aabac5; font-size:10px; }
    html.tg-on #ct.tg-chat { max-width:760px; }
    html.tg-on #ct.tg-chat .ph { position:sticky; top:0; z-index:5; padding:10px 12px; margin:0 0 10px; border:1px solid var(--abx-line); border-radius:16px; background:rgba(17,29,40,.92); backdrop-filter:blur(18px); }
    html.tg-on #ct.tg-chat #mb { border:1px solid var(--abx-line); border-radius:20px; background:radial-gradient(ellipse at 50% 0,rgba(49,106,125,.12),transparent 55%),#101a24; padding:14px 12px; }
    html.tg-on #ct.tg-chat .bm { max-width:min(78%,520px); padding:10px 13px; border:1px solid rgba(174,202,216,.09); border-radius:17px; line-height:1.45; box-shadow:0 5px 14px rgba(0,0,0,.12); }
    html.tg-on #ct.tg-chat .bm.me { background:linear-gradient(140deg,#237f91,#1b6177); color:#f3feff; border-color:rgba(117,221,231,.22); border-bottom-right-radius:5px; }
    html.tg-on #ct.tg-chat .bm.th { background:#1d2b38; color:#e5edf2; border-bottom-left-radius:5px; }
    html.tg-on #ct.tg-chat .ab-chat-composer, html.tg-on #ct.tg-chat .tgcomp { border:1px solid var(--abx-line); border-radius:18px; background:rgba(20,32,44,.96); backdrop-filter:blur(16px); padding:8px; }
    html.tg-on .tgdown { background:#1d8395; color:#fff; box-shadow:0 8px 22px rgba(0,0,0,.28); }

    /* Bottom navigation: sculpted glass, precise icon weight and restrained active glow. */
    html.tg-on .tg-bar { width:min(96vw,520px); height:72px; bottom:calc(12px + env(safe-area-inset-bottom,0px)); border-radius:25px; padding:7px; background:linear-gradient(145deg,rgba(35,54,69,.82),rgba(13,22,31,.86)); border:1px solid rgba(203,225,235,.2); box-shadow:inset 0 1px 0 rgba(255,255,255,.19),inset 0 -1px 0 rgba(0,0,0,.18),0 18px 48px rgba(0,0,0,.42); }
    html.tg-on .tg-bar::before { border-radius:inherit; background:radial-gradient(120% 100% at 18% -25%,rgba(255,255,255,.22),transparent 54%); }
    html.tg-on .tg-thumb { top:6px; bottom:6px; border-radius:19px; background:linear-gradient(155deg,rgba(103,207,220,.28),rgba(50,130,151,.18)); border:1px solid rgba(119,220,230,.28); box-shadow:inset 0 1px 0 rgba(255,255,255,.23),0 6px 18px rgba(21,131,150,.18); }
    html.tg-on .tg-tab { gap:4px; font-size:9px; letter-spacing:.035em; color:rgba(219,233,240,.6); }
    html.tg-on .tg-tab .tgi { width:23px; height:23px; stroke-width:1.85; filter:drop-shadow(0 1px 1px rgba(0,0,0,.3)); }
    html.tg-on .tg-tab.on { color:#f2fdff; }
    html.tg-on .tg-tab.on .tgi { filter:drop-shadow(0 0 7px rgba(98,203,216,.48)); transform:translateY(-2px) scale(1.12); }
    html.tg-on .tg-badge { background:#d65c69; box-shadow:0 0 0 2px #14212d; }

    /* Compact, original My Profile dashboard. */
    .abx-myprofile { position:relative; width:min(100%,650px); margin:0 auto; padding:0 0 16px; color:#eaf2f7; }
    .abx-myprofile-hero { position:relative; overflow:hidden; padding:24px; border:1px solid rgba(174,202,216,.16); border-radius:25px; background:radial-gradient(circle at 90% 0,rgba(82,193,210,.2),transparent 42%),linear-gradient(145deg,#1d3040,#111d28 68%); box-shadow:0 16px 40px rgba(0,0,0,.22); }
    .abx-myprofile-hero::after { content:''; position:absolute; width:210px; height:210px; right:-95px; bottom:-130px; border:1px solid rgba(127,211,222,.15); border-radius:50%; box-shadow:0 0 0 22px rgba(127,211,222,.035),0 0 0 46px rgba(127,211,222,.025); pointer-events:none; }
    .abx-myprofile-top { display:flex; align-items:center; gap:17px; position:relative; z-index:1; }
    .abx-myprofile-avatar { width:82px; height:82px; flex:none; border-radius:23px; overflow:hidden; border:1px solid rgba(255,255,255,.2); box-shadow:0 8px 22px rgba(0,0,0,.25); }
    .abx-myprofile-avatar img { width:100%; height:100%; object-fit:cover; }
    .abx-myprofile-kicker { color:#7bd4df; font-size:10px; letter-spacing:.17em; text-transform:uppercase; font-weight:850; }
    .abx-myprofile-name { margin:4px 0 3px; color:#f4fbff; font-size:clamp(22px,5vw,29px); line-height:1.1; letter-spacing:-.04em; }
    .abx-myprofile-handle { color:#a6bbc8; font-size:12px; }
    .abx-myprofile-mood { display:inline-flex; align-items:center; gap:7px; margin-top:16px; padding:8px 11px; border:1px solid rgba(127,211,222,.18); border-radius:999px; background:rgba(98,203,216,.08); color:#ccebf0; font-size:12px; position:relative; z-index:1; }
    .abx-myprofile-mood i { width:7px; height:7px; border-radius:50%; background:#62d6a5; box-shadow:0 0 0 4px rgba(98,214,165,.1); }
    .abx-myprofile-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:9px; margin:12px 0; }
    .abx-myprofile-stat { padding:13px 14px; border:1px solid rgba(174,202,216,.13); border-radius:17px; background:linear-gradient(145deg,#182734,#131f2a); }
    .abx-myprofile-stat b { display:block; color:#eaf7fb; font-size:21px; letter-spacing:-.04em; }
    .abx-myprofile-stat span { color:#91a6b4; font-size:10px; text-transform:uppercase; letter-spacing:.1em; font-weight:750; }
    .abx-myprofile-bio { margin:12px 0; padding:15px 17px; border:1px solid rgba(174,202,216,.13); border-radius:17px; background:#172430; color:#d2dfe6; font-size:13px; line-height:1.6; white-space:pre-wrap; }
    .abx-myprofile-actions { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:9px; }
    .abx-myprofile-actions button { min-height:45px; border:1px solid rgba(174,202,216,.16); border-radius:14px; background:#1b2c39; color:#e7f4f7; font-weight:750; cursor:pointer; }
    .abx-myprofile-actions button.primary { border-color:rgba(98,203,216,.34); background:linear-gradient(135deg,#258fa1,#1a6579); color:#fff; }
    .abx-myprofile-actions button:hover { filter:brightness(1.1); transform:translateY(-1px); }
    .abx-myprofile-foot { margin:11px 2px 0; color:#8297a5; font-size:10px; text-align:center; }

    /* Auth: standalone editorial entry screen, no platform mascot/avatar. */
    html.tg-auth #hd, html.tg-auth #sd, html.tg-auth #bn, html.tg-auth #ft { display:none!important; }
    html.tg-auth #mn { display:block; width:100%; max-width:none; margin:0; padding:0; }
    html.tg-auth #ct { width:100%; min-height:100svh; padding:0; }
    .ab-auth { position:relative; isolation:isolate; display:grid; grid-template-columns:minmax(0,1.1fr) minmax(260px,.9fr); min-height:100svh; overflow:hidden; color:#eaf2f7; background:radial-gradient(ellipse at 18% 12%,rgba(57,141,160,.2),transparent 42%),linear-gradient(145deg,#0b141d,#152633 55%,#0b141d); }
    .ab-auth::before { content:''; position:absolute; inset:0; z-index:-1; opacity:.2; background-image:linear-gradient(rgba(180,220,230,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(180,220,230,.07) 1px,transparent 1px); background-size:48px 48px; mask-image:linear-gradient(90deg,#000,transparent 82%); }
    .ab-auth-panel { align-self:center; width:min(100%,590px); margin:auto; padding:clamp(25px,6vw,64px); }
    .ab-auth-brand { display:flex; align-items:center; gap:12px; color:#effaff; font-size:12px; letter-spacing:.16em; font-weight:900; }
    .ab-auth-brand small { display:block; margin-top:4px; color:#8ca6b5; font-size:8px; letter-spacing:.22em; }
    .ab-auth-mark { display:grid; place-items:center; width:43px; height:43px; border:1px solid rgba(120,218,228,.36); border-radius:14px; background:linear-gradient(145deg,rgba(89,193,208,.2),rgba(35,89,109,.25)); color:#9be6ed; font-size:13px; letter-spacing:-.04em; box-shadow:inset 0 1px rgba(255,255,255,.12),0 8px 24px rgba(0,0,0,.18); }
    .ab-auth-copy { margin:clamp(32px,6vw,58px) 0 28px; }
    .ab-auth-kicker { color:#70cbd7; font-size:10px; text-transform:uppercase; letter-spacing:.19em; font-weight:850; }
    .ab-auth-copy h1 { margin:12px 0; color:#f1f8fb; font-size:clamp(32px,5vw,48px); line-height:1.05; letter-spacing:-.055em; }
    .ab-auth-copy p { max-width:430px; color:#a5b8c4; font-size:14px; line-height:1.7; }
    .ab-auth-form { display:grid; gap:9px; }
    .ab-auth-form label { margin-top:5px; color:#b8c9d2; font-size:11px; font-weight:750; letter-spacing:.04em; }
    .ab-auth-form input,.ab-auth-form select { width:100%; min-height:48px; margin:0; padding:12px 14px; border:1px solid rgba(175,206,220,.17); border-radius:13px; background:rgba(11,21,30,.72); color:#edf7fa; font:inherit; font-size:14px; outline:none; }
    .ab-auth-form input::placeholder { color:#718897; }
    .ab-auth-form input:focus,.ab-auth-form select:focus { border-color:rgba(98,203,216,.7); box-shadow:0 0 0 3px rgba(98,203,216,.11); }
    .ab-auth-primary { display:flex; align-items:center; justify-content:space-between; min-height:50px; margin-top:9px; padding:0 17px; border:1px solid rgba(125,224,232,.38); border-radius:14px; background:linear-gradient(120deg,#278fa1,#1b6579); color:white; font-size:13px; font-weight:850; cursor:pointer; box-shadow:0 10px 24px rgba(16,113,132,.2); }
    .ab-auth-primary span { font-size:20px; font-weight:400; }
    .ab-auth-error { min-height:17px; color:#ff9eaa; font-size:12px; }
    .ab-auth-switch { display:flex; flex-wrap:wrap; gap:7px; align-items:center; margin-top:23px; color:#93a8b5; font-size:12px; }
    .ab-auth-switch button,.ab-auth-legal a { padding:0; border:0; background:none; color:#82d8e2; font:inherit; font-weight:800; cursor:pointer; }
    .ab-auth-legal { margin-top:17px; color:#718795; font-size:10px; line-height:1.6; }
    .ab-auth-legal a { text-decoration:underline; }
    .ab-auth-aside { position:relative; display:flex; flex-direction:column; justify-content:flex-end; min-height:100%; padding:clamp(25px,5vw,58px); border-left:1px solid rgba(174,202,216,.12); background:radial-gradient(circle at 60% 25%,rgba(64,155,171,.2),transparent 38%),linear-gradient(160deg,rgba(31,54,68,.5),rgba(11,20,29,.25)); }
    .ab-auth-aside-line { width:70px; height:3px; margin-bottom:25px; border-radius:9px; background:linear-gradient(90deg,#65d1dc,transparent); }
    .ab-auth-aside>span { color:#78cbd6; font-size:9px; font-weight:850; letter-spacing:.2em; }
    .ab-auth-aside strong { margin:17px 0; color:#f1f8fb; font-size:clamp(38px,5vw,66px); line-height:.98; letter-spacing:-.06em; }
    .ab-auth-aside p { max-width:280px; color:#9aafbc; font-size:13px; line-height:1.7; }
    .ab-auth-consent { display:flex!important; align-items:flex-start; gap:9px; margin:8px 0!important; font-weight:500!important; letter-spacing:0!important; line-height:1.5; }
    .ab-auth-consent input { flex:none; width:17px; min-height:17px; height:17px; margin-top:1px; accent-color:#55c4d4; }
    .ab-auth-consent a { color:#82d8e2; text-decoration:underline; }
    .ab-auth-form-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px 12px; }
    .ab-auth-form-grid>div { min-width:0; display:grid; gap:7px; }
    .ab-auth-form-grid .ab-auth-consent,.ab-auth-form-grid .ab-auth-error,.ab-auth-form-grid .ab-auth-primary { grid-column:1/-1; }
    .ab-auth-register .ab-auth-copy { margin:27px 0 18px; }
    .ab-auth-register .ab-auth-panel { padding-top:28px; padding-bottom:28px; }
    .ab-auth-closed { padding:18px; border:1px solid var(--abx-line); border-radius:14px; background:rgba(255,255,255,.04); color:#eaf2f7; }
    .ab-auth-closed p { margin-bottom:0; color:#9aabba; }
    .ab-auth-orbit { position:absolute; pointer-events:none; border:1px solid rgba(104,204,216,.13); border-radius:50%; }
    .ab-auth-orbit-a { width:380px; height:380px; top:-180px; right:18%; box-shadow:0 0 0 35px rgba(104,204,216,.025),0 0 0 72px rgba(104,204,216,.018); }
    .ab-auth-orbit-b { width:260px; height:260px; bottom:-180px; left:20%; box-shadow:0 0 0 28px rgba(104,204,216,.025); }

    @media(max-width:760px) {
      html.tg-on .tgdisc { gap:9px; }
      html.tg-on .tgdc { min-height:148px; padding:12px; border-radius:16px; }
      html.tg-on .tgdc .tgava { width:50px!important; height:50px!important; }
      .ab-auth { display:block; min-height:100svh; }
      .ab-auth-panel { padding:30px 23px 34px; }
      .ab-auth-aside { display:none; }
      .ab-auth-copy { margin:38px 0 25px; }
      .ab-auth-register .ab-auth-copy { margin:28px 0 18px; }
      .ab-auth-form-grid { grid-template-columns:1fr; }
      .ab-auth-form-grid .ab-auth-consent,.ab-auth-form-grid .ab-auth-error,.ab-auth-form-grid .ab-auth-primary { grid-column:auto; }
    }
    @media(max-width:420px) {
      html.tg-on .tgdisc { grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
      html.tg-on .tgdc { min-height:140px; padding:10px; }
      .abx-myprofile-hero { padding:18px; border-radius:20px; }
      .abx-myprofile-avatar { width:68px; height:68px; border-radius:19px; }
      .abx-myprofile-stats { gap:6px; }
      .abx-myprofile-stat { padding:10px; }
      .abx-myprofile-stat b { font-size:18px; }
      .abx-myprofile-actions { grid-template-columns:1fr; }
      .ab-auth-panel { padding:26px 19px 30px; }
    }
    @media(prefers-reduced-motion:reduce) {
      .abx-myprofile-actions button,.tgdc,.tgrow { transition:none!important; }
    }
  `;
  document.head.appendChild(style);

  function openLayer(title, body, onReady) {
    const old = $('.abx-refine-layer');
    if (old) old.remove();
    const layer = document.createElement('div');
    layer.className = 'abx-refine-layer';
    layer.innerHTML = `<div class="abx-refine-backdrop" data-close></div><section class="abx-refine-dialog" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><div><small>APPLE BOOK</small><h2>${esc(title)}</h2></div><button type="button" class="abx-refine-close" aria-label="Close" data-close>×</button></header><div class="abx-refine-body">${body}</div></section>`;
    const layerStyle = document.createElement('style');
    layerStyle.textContent = `
      .abx-refine-layer{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:16px}
      .abx-refine-backdrop{position:absolute;inset:0;background:rgba(2,8,13,.72);backdrop-filter:blur(9px)}
      .abx-refine-dialog{position:relative;width:min(100%,560px);max-height:min(88svh,850px);overflow:auto;border:1px solid rgba(174,202,216,.2);border-radius:22px;background:linear-gradient(145deg,#1a2a37,#101a24);color:#eaf2f7;box-shadow:0 24px 80px rgba(0,0,0,.48)}
      .abx-refine-dialog>header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 21px;border-bottom:1px solid rgba(174,202,216,.13)}
      .abx-refine-dialog>header small{color:#67cbd7;font-size:9px;font-weight:850;letter-spacing:.18em}
      .abx-refine-dialog>header h2{margin:4px 0 0;color:#f1f8fb;font-size:21px}
      .abx-refine-close{width:34px;height:34px;border:1px solid rgba(174,202,216,.16);border-radius:50%;background:rgba(255,255,255,.06);color:#dcebf1;font-size:23px;cursor:pointer}
      .abx-refine-body{padding:18px 21px 22px}
      .abx-refine-body label{display:grid;gap:6px;margin:12px 0 5px;color:#aebfca;font-size:11px;font-weight:750}
      .abx-refine-body input,.abx-refine-body select{width:100%;min-height:43px;padding:10px 12px;border:1px solid rgba(174,202,216,.17);border-radius:11px;background:#0f1a24;color:#edf7fa;font:inherit}
      .abx-refine-body input:focus,.abx-refine-body select:focus{outline:2px solid rgba(98,203,216,.55);outline-offset:1px}
      .abx-gif-drop{display:grid;place-items:center;gap:8px;min-height:138px;margin:13px 0;padding:18px;border:1px dashed rgba(98,203,216,.48);border-radius:17px;background:rgba(98,203,216,.055);text-align:center;cursor:pointer;transition:background .2s,border-color .2s}
      .abx-gif-drop.is-over{border-color:#75dce5;background:rgba(98,203,216,.14)}
      .abx-gif-drop strong{color:#eaf8fb;font-size:13px}
      .abx-gif-drop span{color:#91a8b5;font-size:11px}
      .abx-gif-preview{display:grid;place-items:center;min-height:80px;margin-top:10px;padding:10px;border:1px solid rgba(174,202,216,.12);border-radius:14px;background:rgba(0,0,0,.13)}
      .abx-gif-preview img{display:block;max-width:100%;max-height:180px;object-fit:contain;border-radius:9px}
      .abx-gif-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:15px}
      .abx-gif-actions button{min-height:42px;padding:9px 14px;border:1px solid rgba(174,202,216,.16);border-radius:12px;background:#203341;color:#edf8fb;font-weight:750;cursor:pointer}
      .abx-gif-actions button.primary{border-color:rgba(98,203,216,.4);background:linear-gradient(130deg,#258fa1,#1a6579);color:white}
      .abx-gif-actions button.danger{border-color:rgba(220,98,108,.32);background:rgba(160,45,59,.17);color:#ffb0b8}
      .abx-gif-status{min-height:18px;margin-top:9px;color:#92a9b6;font-size:11px;line-height:1.5}
      .abx-gif-status.error{color:#ff9eaa}.abx-gif-status.success{color:#7edbb7}
      .abx-refine-layer [hidden]{display:none!important}
    `;
    layer.appendChild(layerStyle);
    document.body.appendChild(layer);
    const closeOnEscape = event => {
      if (event.key === 'Escape' && layer.isConnected) closeLayer();
    };
    const closeLayer = () => {
      layer.remove();
      document.removeEventListener('keydown', closeOnEscape);
    };
    layer.addEventListener('click', event => {
      if (event.target.closest('[data-close]')) closeLayer();
    });
    document.addEventListener('keydown', closeOnEscape);
    if (typeof onReady === 'function') onReady(layer);
    return layer;
  }

  function compactMyProfile() {
    const user = typeof window.cu === 'function' ? window.cu() : null;
    if (!user) return;
    const friends = Array.isArray(user.friends) ? user.friends.length : 0;
    const posts = Array.isArray(user.blogs) ? user.blogs.length : 0;
    const streakDays = (() => {
      const days = new Set((user.blogs || []).map(post => new Date(post.t).toDateString()));
      const today = new Date();
      if (!days.has(today.toDateString())) today.setDate(today.getDate() - 1);
      let count = 0;
      while (days.has(today.toDateString())) {
        count += 1;
        today.setDate(today.getDate() - 1);
      }
      return count;
    })();
    const handle = user.tgUsername || user.username || user.handle || '';
    const avatar = typeof window.av === 'function' ? window.av(user, 82) : '';
    const mood = String(user.mood || 'Set your mood').slice(0, 90);
    const bio = String(user.bio || 'Add a short introduction so people know a little about you.').slice(0, 400);
    const body = `
      <div class="abx-myprofile">
        <section class="abx-myprofile-hero">
          <div class="abx-myprofile-top">
            <div class="abx-myprofile-avatar">${avatar}</div>
            <div><div class="abx-myprofile-kicker">Your corner of Apple Book</div><h1 class="abx-myprofile-name">${esc(user.name || 'Member')}</h1><div class="abx-myprofile-handle">${handle ? '@' + esc(handle.replace(/^@/, '')) : 'Add a username in Edit profile'}</div></div>
          </div>
          <div class="abx-myprofile-mood"><i></i><span>${esc(mood)}</span></div>
          <label class="abx-mood-control" for="abx-mood-select">Your atmosphere</label>
          <select class="abx-mood-select" id="abx-mood-select" aria-label="Choose your mood">
            ${['Focused','Relaxed','Creating','Reading','Listening to music','Out and about','Away'].map(value => `<option value="${value}" ${user.mood === value ? 'selected' : ''}>${value}</option>`).join('')}
          </select>
        </section>
        <div class="abx-myprofile-stats">
          <div class="abx-myprofile-stat"><b>${friends}</b><span>Friends</span></div>
          <div class="abx-myprofile-stat"><b>${posts}</b><span>Blog posts</span></div>
          <div class="abx-myprofile-stat"><b>${streakDays}</b><span>Day streak</span></div>
        </div>
        <div class="abx-myprofile-bio">${esc(bio)}</div>
        <div class="abx-myprofile-actions">
          <button type="button" class="primary" data-action="edit">Edit profile</button>
          <button type="button" data-action="public">View public profile</button>
          <button type="button" data-action="sections">Profile sections</button>
          <button type="button" data-action="gif">Upload profile GIF</button>
          <button type="button" data-action="layouts">Profile layouts</button>
        </div>
        <div class="abx-myprofile-foot">A profile that feels like you — without the clutter.</div>
      </div>`;
    const layer = openLayer('My Profile', body);
    const moodSelect = layer.querySelector('#abx-mood-select');
    if (moodSelect) moodSelect.addEventListener('change', () => {
      user.mood = moodSelect.value;
      if (typeof window.save === 'function') window.save();
      if (typeof window.saveCloudNow === 'function') window.saveCloudNow();
      const label = layer.querySelector('.abx-myprofile-mood span');
      if (label) label.textContent = user.mood;
      if (typeof window.toast === 'function') window.toast('Mood updated.');
    });
    layer.querySelectorAll('[data-action]').forEach(button => {
      button.addEventListener('click', () => {
        const action = button.dataset.action;
        layer.remove();
        if (action === 'edit' && window.TG && typeof TG.edit === 'function') TG.edit();
        if (action === 'sections' && window.TG && typeof TG.sections === 'function') TG.sections();
        if (action === 'gif' && window.TG && typeof TG.gif === 'function') TG.gif();
        if (action === 'layouts' && window.TG && typeof TG.layouts === 'function') TG.layouts();
        if (action === 'public' && typeof window.A === 'function') window.A('go', 'prof', user.id);
      });
    });
  }

  function profileDetailsAndGif() {
    const user = typeof window.cu === 'function' ? window.cu() : null;
    const db = window.appleBookSupabase;
    if (!user || !db) {
      notify('Sign in to manage profile media.');
      return;
    }
    const styleOptions = [
      ['card', 'Card'], ['banner', 'Wide banner'], ['sticker', 'Sticker'], ['inline', 'Compact']
    ];
    const body = `
      <p style="margin:0 0 14px;color:#9aabba;font-size:12px;line-height:1.6">Upload an animated GIF from your device. GIF files are stored in your Apple Book profile storage and displayed on your public profile.</p>
      <label>Profile GIF</label>
      <input id="abx-profile-gif-file" type="file" accept=".gif,image/gif" hidden>
      <div class="abx-gif-drop" id="abx-profile-gif-drop" role="button" tabindex="0" aria-label="Choose or drop a GIF file">
        <strong>Drop a GIF here or choose a file</strong><span>GIF only · Maximum file size: 5 MB</span>
        <button type="button" class="primary" id="abx-profile-gif-choose">Choose GIF</button>
      </div>
      <label for="abx-profile-gif-url">Or use an existing direct HTTPS GIF URL</label>
      <input id="abx-profile-gif-url" maxlength="2048" inputmode="url" value="${esc(user.profileGifUrl || '')}" placeholder="https://example.com/animation.gif">
      <label for="abx-profile-gif-style">Display style</label>
      <select id="abx-profile-gif-style">${styleOptions.map(([value,label]) => `<option value="${value}" ${user.profileGifStyle === value ? 'selected' : ''}>${label}</option>`).join('')}</select>
      <div class="abx-gif-preview" id="abx-profile-gif-preview">${user.profileGifUrl ? `<img src="${esc(user.profileGifUrl)}" alt="Current profile GIF" referrerpolicy="no-referrer">` : '<span style="color:#91a8b5;font-size:11px">Your GIF preview will appear here.</span>'}</div>
      <div class="abx-gif-actions"><button type="button" class="primary" id="abx-profile-gif-save">Save GIF</button><button type="button" class="danger" id="abx-profile-gif-remove">Remove GIF</button></div>
      <div class="abx-gif-status" id="abx-profile-gif-status" role="status" aria-live="polite"></div>`;
    const layer = openLayer('Profile GIF', body, root => {
      const fileInput = $('#abx-profile-gif-file', root);
      const drop = $('#abx-profile-gif-drop', root);
      const preview = $('#abx-profile-gif-preview', root);
      const status = $('#abx-profile-gif-status', root);
      const urlInput = $('#abx-profile-gif-url', root);
      const styleInput = $('#abx-profile-gif-style', root);
      let selectedFile = null;

      function setStatus(message, type) {
        status.textContent = message || '';
        status.className = 'abx-gif-status' + (type ? ' ' + type : '');
      }
      function previewUrl(url) {
        preview.replaceChildren();
        if (!url) {
          const note = document.createElement('span');
          note.textContent = 'Your GIF preview will appear here.';
          note.style.cssText = 'color:#91a8b5;font-size:11px';
          preview.appendChild(note);
          return;
        }
        const image = document.createElement('img');
        image.alt = 'Profile GIF preview';
        image.referrerPolicy = 'no-referrer';
        image.src = url;
        image.onerror = () => {
          preview.textContent = 'The GIF preview could not be loaded.';
          setStatus('Check that the URL points directly to a GIF file.', 'error');
        };
        preview.appendChild(image);
      }
      function selectFile(file) {
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
          selectedFile = null;
          fileInput.value = '';
          setStatus('This GIF is larger than 5 MB. Choose a smaller file.', 'error');
          return;
        }
        if (!/\.gif$/i.test(file.name) || (file.type && file.type !== 'image/gif')) {
          selectedFile = null;
          fileInput.value = '';
          setStatus('Only GIF files are accepted.', 'error');
          return;
        }
        selectedFile = file;
        setStatus('Selected: ' + file.name + ' (' + (file.size / 1024 / 1024).toFixed(2) + ' MB). Save to upload.', 'success');
        const localUrl = URL.createObjectURL(file);
        previewUrl(localUrl);
        const img = $('img', preview);
        if (img) img.onload = () => URL.revokeObjectURL(localUrl);
      }
      $('#abx-profile-gif-choose', root).addEventListener('click', () => fileInput.click());
      drop.addEventListener('click', event => {
        if (!event.target.closest('button')) fileInput.click();
      });
      drop.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); fileInput.click(); }
      });
      fileInput.addEventListener('change', () => selectFile(fileInput.files && fileInput.files[0]));
      ['dragenter', 'dragover'].forEach(type => drop.addEventListener(type, event => {
        event.preventDefault(); drop.classList.add('is-over');
      }));
      ['dragleave', 'drop'].forEach(type => drop.addEventListener(type, event => {
        event.preventDefault(); drop.classList.remove('is-over');
      }));
      drop.addEventListener('drop', event => {
        const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
        selectFile(file);
      });
      urlInput.addEventListener('input', () => {
        if (!selectedFile) previewUrl(urlInput.value.trim());
      });

      async function verifyGif(file) {
        const header = new Uint8Array(await file.slice(0, 6).arrayBuffer());
        const signature = String.fromCharCode.apply(null, Array.from(header));
        if (signature !== 'GIF87a' && signature !== 'GIF89a') {
          throw new Error('The selected file does not contain a valid GIF signature.');
        }
      }
      async function saveProfile() {
        const oldUrl = user.profileGifUrl || '';
        const oldPath = user.profileGifStoragePath || '';
        const oldStyle = user.profileGifStyle || 'card';
        const rawUrl = urlInput.value.trim();
        let nextUrl = rawUrl;
        let nextPath = oldPath;
        if (selectedFile) {
          await verifyGif(selectedFile);
          const ext = selectedFile.name.toLowerCase().slice(-4);
          if (ext !== '.gif') throw new Error('The selected file must use the .gif extension.');
          const suffix = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
          const path = user.id + '/' + suffix + '.gif';
          const { error: uploadError } = await db.storage.from('profile-gifs').upload(path, selectedFile, {
            cacheControl: '31536000', contentType: 'image/gif', upsert: false
          });
          if (uploadError) throw uploadError;
          const { data } = db.storage.from('profile-gifs').getPublicUrl(path);
          if (!data || !data.publicUrl) {
            await db.storage.from('profile-gifs').remove([path]);
            throw new Error('Supabase did not return a public GIF URL.');
          }
          nextUrl = data.publicUrl;
          nextPath = path;
        } else if (rawUrl) {
          let parsed;
          try { parsed = new URL(rawUrl); } catch (_) { throw new Error('Enter a valid HTTPS GIF URL.'); }
          const host = parsed.hostname.toLowerCase();
          const ipv4 = /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) ? host.split('.').map(Number) : null;
          const privateV4 = ipv4 && (ipv4.some(part => part < 0 || part > 255) || ipv4[0] === 10 || ipv4[0] === 127 || ipv4[0] === 0 || (ipv4[0] === 169 && ipv4[1] === 254) || (ipv4[0] === 192 && ipv4[1] === 168) || (ipv4[0] === 172 && ipv4[1] >= 16 && ipv4[1] <= 31));
          const privateV6 = /^f[cd][0-9a-f:]*$/i.test(host) || /^fe[89ab][0-9a-f:]*$/i.test(host) || host === '::1' || host === '::';
          if (parsed.protocol !== 'https:' || parsed.username || parsed.password || !/\.gif$/i.test(parsed.pathname) || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal') || privateV4 || privateV6) {
            throw new Error('Use a direct public HTTPS URL ending in .gif. Local and private network addresses are not allowed.');
          }
          nextPath = rawUrl === oldUrl ? oldPath : '';
        } else {
          nextPath = '';
        }
        user.profileGifUrl = nextUrl;
        user.profileGifStoragePath = nextPath;
        user.profileGifStyle = styleInput.value;
        try {
          if (typeof window.appleBookCloudFlush !== 'function') throw new Error('Cloud profile saving is not available. Reload the page and try again.');
          await window.appleBookCloudFlush();
        } catch (error) {
          user.profileGifUrl = oldUrl;
          user.profileGifStoragePath = oldPath;
          user.profileGifStyle = oldStyle;
          if (selectedFile && nextPath) db.storage.from('profile-gifs').remove([nextPath]).catch(() => {});
          throw error;
        }
        if (oldPath && oldPath !== nextPath) {
          db.storage.from('profile-gifs').remove([oldPath]).then(({ error }) => {
            if (error) console.warn('Old profile GIF could not be removed:', error.message);
          });
        }
        selectedFile = null;
        notify('Profile GIF saved.');
        layer.remove();
        if (typeof window.render === 'function') window.render();
      }
      $('#abx-profile-gif-save', root).addEventListener('click', async () => {
        const button = $('#abx-profile-gif-save', root);
        button.disabled = true;
        setStatus('Saving your profile…');
        try { await saveProfile(); }
        catch (error) { setStatus(error.message || 'Could not save profile media.', 'error'); }
        finally { if (button.isConnected) button.disabled = false; }
      });
      $('#abx-profile-gif-remove', root).addEventListener('click', async () => {
        const oldPath = user.profileGifStoragePath || '';
        const oldUrl = user.profileGifUrl || '';
        user.profileGifStoragePath = '';
        user.profileGifUrl = '';
        selectedFile = null;
        fileInput.value = '';
        urlInput.value = '';
        previewUrl('');
        try {
          await window.appleBookCloudFlush();
          if (oldPath) {
            const { error } = await db.storage.from('profile-gifs').remove([oldPath]);
            if (error) console.warn('Could not remove old GIF object:', error.message);
          }
          setStatus(oldUrl ? 'Profile GIF removed.' : 'No profile GIF was set.', 'success');
          if (typeof window.render === 'function') window.render();
        } catch (error) {
          user.profileGifUrl = oldUrl;
          user.profileGifStoragePath = oldPath;
          previewUrl(oldUrl);
          setStatus(error.message || 'Could not remove the GIF.', 'error');
        }
      });
    });
    return layer;
  }

  function install() {
    if (!window.TG) return;
    window.TG.my = compactMyProfile;
    window.TG.gif = profileDetailsAndGif;
    if (document.documentElement.classList.contains('tg-auth')) return;
    const savedAccent = (() => { try { return localStorage.getItem('abx-accent') || ''; } catch (_) { return ''; } })();
    if (['#762b40', '#70263a', '#641b2b', '#4d1422', '#e3a3b6', '#713149'].includes(savedAccent.toLowerCase())) {
      try { localStorage.setItem('abx-accent', '#278fa2'); } catch (_) {}
      document.documentElement.style.setProperty('--bl', '#278fa2');
      document.documentElement.style.setProperty('--bl2', '#176b7c');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once: true });
  else install();
  window.addEventListener('load', install, { once: true });
})();
