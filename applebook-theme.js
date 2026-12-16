/* Apple Book — theme-aware visual system. Keeps profile layouts in control of their own palette. */
(function () {
  'use strict';
  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const clean = value => String(value || '').trim();
  const validColor = value => {
    const v = clean(value);
    if (!v || /url\s*\(|var\s*\(|expression|javascript/i.test(v)) return '';
    const probe = document.createElement('span');
    probe.style.color = '';
    probe.style.color = v;
    return probe.style.color ? v : '';
  };
  const pickColor = (styles, names) => {
    for (const name of names) {
      const value = validColor(styles.getPropertyValue(name));
      if (value) return value;
    }
    return '';
  };
  const css = document.createElement('style');
  css.id = 'applebook-theme-system';
  css.textContent = `
    :root {
      --bl:#8f2947; --bl2:#702039; --ab-accent:#8f2947; --ab-accent-2:#702039;
      --abx-ice:#a94b65; --abx-ice-deep:#702039;
      --tga:#a94b65; --tgb:#100d12; --tgc:#1d1720; --tgc2:#281e29;
      --tgt:#f4edf0; --tgm:#b5a5ad; --ab-theme-glow:rgba(143,41,71,.22);
      accent-color:#8f2947;
    }
    body { background:radial-gradient(ellipse at 50% -20%,rgba(143,41,71,.10),transparent 48%),var(--bg); }
    a,h2,.abx-section-title,.abx-chronicle-page h1 { color:var(--ab-accent)!important; }
    #hd { background:linear-gradient(120deg,#321923,#1b151b 72%,#261720)!important; }
    #lg .i { display:none!important; }
    .b,.tb a.on,.n2,.tg.b,.abx-chronicle .abx-action,.abx-action {
      background:linear-gradient(135deg,var(--ab-accent),var(--ab-accent-2))!important;
      border-color:var(--ab-accent-2)!important;color:#fff!important;
    }
    .b:hover,.abx-action:hover { filter:brightness(1.08); }
    html.tg-on .tghi,html.tg-on .tgletter,html.tg-on .tgdc::after { color:var(--ab-accent)!important; }
    html.tg-on .tgsearch:focus-within { border-color:color-mix(in srgb,var(--ab-accent) 65%,transparent)!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--ab-accent) 14%,transparent)!important; }
    html.tg-on .chip.on { color:#fff!important;border-color:var(--ab-accent)!important;background:linear-gradient(135deg,color-mix(in srgb,var(--ab-accent) 34%,transparent),color-mix(in srgb,var(--ab-accent-2) 25%,transparent))!important;box-shadow:0 5px 16px var(--ab-theme-glow)!important; }
    html.tg-on .tgdc,html.tg-on .tgrow { border-color:color-mix(in srgb,var(--ab-accent) 18%,var(--ln))!important; }
    html.tg-on .tgdc:hover,html.tg-on .tgrow:hover,html.tg-on .tgrow.unr { border-color:color-mix(in srgb,var(--ab-accent) 48%,transparent)!important;background:color-mix(in srgb,var(--ab-accent) 10%,var(--tgc))!important; }
    html.tg-on .tgdc .tgdc-status { color:color-mix(in srgb,var(--ab-accent) 75%,white)!important; }
    html.tg-on .tgun,html.tg-on .tgdown { background:var(--ab-accent)!important;color:#fff!important; }
    html.tg-on .tgempty .big { color:var(--ab-accent)!important;background:color-mix(in srgb,var(--ab-accent) 13%,transparent)!important; }
    .b.g { background:var(--sd)!important;color:var(--tx)!important;border-color:var(--ln)!important; }
    input[type=range],input[type=checkbox],input[type=radio],progress { accent-color:var(--ab-accent); }
    button:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible { outline-color:var(--ab-accent)!important; }
    .bm.me,.abx-bubble.mine,.ab-chat-send,.abx-chronicle .abx-action {
      background:linear-gradient(140deg,var(--ab-accent),var(--ab-accent-2))!important;
      border-color:color-mix(in srgb,var(--ab-accent) 48%,transparent)!important;
    }
    .ab-chat-send { color:#fff!important;box-shadow:0 5px 15px var(--ab-theme-glow)!important; }
    .ab-chat-icon:hover,.ab-sticker:hover,.abx-inline-actions button:hover { background:color-mix(in srgb,var(--ab-accent) 12%,var(--cd))!important;border-color:var(--ab-accent)!important; }
    .abx-ticks.read,.ab-ticks.read,.abx-message-status.is-read { color:var(--ab-accent)!important;filter:none!important; }
    .abx-chronicle .abx-record::after { background:radial-gradient(circle,#f1dbe2 0 3px,#9c3e5c 4px 14px,#4a1a2b 15px)!important; }
    .abx-chronicle .abx-bulletin h3 { color:var(--ab-accent)!important; }
    .abx-chronicle .abx-wall-post,.abx-chronicle .abx-bulletin { box-shadow:0 9px 26px rgba(0,0,0,.08); }
    .abx-mood-control { display:block;margin:16px 0 6px;color:#c7aeb9;font-size:9px;font-weight:850;letter-spacing:.16em;text-transform:uppercase; }
    .abx-mood-select { width:auto;min-width:190px;max-width:100%;margin:0;padding:9px 34px 9px 12px;border:1px solid rgba(207,158,178,.2);border-radius:999px;background:rgba(14,10,14,.48);color:#f4e8ed;font:600 12px system-ui; }
    .abx-mood-select:focus-visible { outline:2px solid var(--ab-accent);outline-offset:3px; }
    /* Premium edit profile sheet */
    .tgp { background:radial-gradient(ellipse at 100% 0,rgba(143,41,71,.14),transparent 42%),#100d12!important; }
    .tgp-top { background:rgba(28,19,26,.94)!important;border-bottom:1px solid rgba(218,171,188,.12)!important; }
    .tgp-back { border-color:rgba(218,171,188,.18)!important;background:rgba(143,41,71,.14)!important; }
    .tgfield:focus-within { border-color:rgba(194,105,139,.58)!important;box-shadow:0 0 0 3px rgba(143,41,71,.13)!important; }
    .tgchange { color:#e0a0b5!important; }
    .tgp-title { letter-spacing:-.025em!important;font-weight:800!important; }
    .tgp-body { padding:20px clamp(16px,4vw,30px) 36px!important; }
    #tge-av { display:grid;place-items:center;margin:8px auto 12px; }
    #tge-av .tgava { box-shadow:0 0 0 7px rgba(143,41,71,.12),0 12px 30px rgba(0,0,0,.28); }
    #tge-ph { border:1px solid rgba(194,118,145,.35)!important;background:rgba(143,41,71,.14)!important;color:#f2dce4!important;border-radius:999px!important;padding:9px 16px!important; }
    .tgp-body .tgfield { border:1px solid rgba(205,171,185,.13)!important;border-radius:15px!important;background:linear-gradient(145deg,rgba(255,255,255,.045),rgba(255,255,255,.018))!important;padding:5px 12px!important; }
    .tgp-body .tgfield input,.tgp-body .tgfield textarea { background:transparent!important;color:#f4edf0!important;border:0!important;box-shadow:none!important; }
    .tgp-body .tgfield input::placeholder,.tgp-body .tgfield textarea::placeholder { color:#8f7e87!important; }
    .tgp-body .tgcap { color:#b99eaa!important;letter-spacing:.13em!important;font-size:9px!important; }
    .tgp-body .tgdr { border-bottom:1px solid rgba(205,171,185,.1)!important; }
    .tgp-body .tgdr .ic,.tgp-body .tgdr .tgat { color:#c77a94!important; }
    .tgp-body .tgbtn:not(.red) { background:linear-gradient(135deg,#8f2947,#642037)!important;color:#fff!important;border:1px solid rgba(221,157,178,.22)!important; }
    .tgp-body .tgbtn.red { background:rgba(145,45,58,.15)!important;border:1px solid rgba(220,98,108,.28)!important; }
    .abx-myprofile { color:#f2e9ed!important; }
    .abx-myprofile-hero { background:radial-gradient(circle at 90% 0,rgba(143,41,71,.23),transparent 42%),linear-gradient(145deg,#30202a,#171219 68%)!important;border-color:rgba(203,150,171,.18)!important; }
    .abx-myprofile-hero::after { border-color:rgba(198,112,145,.18)!important;box-shadow:0 0 0 22px rgba(143,41,71,.045),0 0 0 46px rgba(143,41,71,.025)!important; }
    .abx-myprofile-kicker { color:#d58da5!important; }
    .abx-myprofile-name { color:#fff1f5!important; }
    .abx-myprofile-handle,.abx-myprofile-foot { color:#b7a3ad!important; }
    .abx-myprofile-mood { border-color:rgba(198,112,145,.25)!important;background:rgba(143,41,71,.12)!important;color:#f0d9e2!important; }
    .abx-myprofile-stat { border-color:rgba(203,150,171,.15)!important;background:linear-gradient(145deg,#2a1c26,#1a141b)!important; }
    .abx-myprofile-stat b { color:#fff0f4!important; }
    .abx-myprofile-stat span { color:#b59eaa!important; }
    .abx-myprofile-bio { border-color:rgba(203,150,171,.15)!important;background:#211720!important;color:#e4d4dc!important; }
    .abx-myprofile-actions button { border-color:rgba(203,150,171,.18)!important;background:#281c25!important;color:#f3e8ed!important; }
    .abx-myprofile-actions button.primary { border-color:rgba(211,132,158,.34)!important;background:linear-gradient(135deg,#8f2947,#642037)!important; }
    /* Login and registration: warm, editorial, no icon badge or tech-blue accents. */
    .ab-auth { color:#f5edf0!important;background:radial-gradient(ellipse at 18% 18%,rgba(143,41,71,.25),transparent 42%),radial-gradient(ellipse at 85% 85%,rgba(104,48,67,.17),transparent 42%),linear-gradient(145deg,#100c11,#21151d 55%,#100d12)!important; }
    .ab-auth::before { opacity:.18!important;background-image:linear-gradient(rgba(226,190,204,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(226,190,204,.07) 1px,transparent 1px)!important; }
    .ab-auth-orbit { border-color:rgba(193,106,137,.16)!important;box-shadow:0 0 0 35px rgba(143,41,71,.025),0 0 0 72px rgba(143,41,71,.018)!important; }
    .ab-auth-brand { color:#f7eaf0!important;letter-spacing:.2em!important; }
    .ab-auth-mark,.ab-auth-brand small { display:none!important; }
    .ab-auth-copy { margin-top:clamp(42px,7vw,72px)!important; }
    .ab-auth-kicker,.ab-auth-aside>span { color:#d28aa2!important; }
    .ab-auth-copy h1 { color:#fff5f8!important;letter-spacing:-.06em!important; }
    .ab-auth-copy p,.ab-auth-aside p { color:#bbaab2!important; }
    .ab-auth-form label { color:#d4c0c9!important; }
    .ab-auth-form input,.ab-auth-form select { background:rgba(15,10,15,.64)!important;border-color:rgba(207,158,178,.2)!important;color:#fff3f7!important; }
    .ab-auth-form input:focus,.ab-auth-form select:focus { border-color:rgba(196,103,137,.72)!important;box-shadow:0 0 0 3px rgba(143,41,71,.16)!important; }
    .ab-auth-primary { background:linear-gradient(120deg,#96304f,#622038)!important;border-color:rgba(221,157,178,.35)!important;box-shadow:0 10px 28px rgba(94,26,50,.3)!important; }
    .ab-auth-switch button,.ab-auth-legal a,.ab-auth-consent a { color:#e1a4b8!important; }
    .ab-auth-consent input { accent-color:#96304f!important; }
    .ab-auth-aside { border-left-color:rgba(207,158,178,.13)!important;background:radial-gradient(circle at 60% 25%,rgba(143,41,71,.18),transparent 40%),linear-gradient(160deg,rgba(47,27,38,.5),rgba(13,10,14,.25))!important; }
    .ab-auth-aside-line { background:linear-gradient(90deg,#c46b89,transparent)!important; }
    /* Glass navigation: no cyan flash or permanent blue glow. */
    html.tg-on .tg-bar { background:linear-gradient(145deg,rgba(49,29,39,.88),rgba(17,12,17,.91))!important;border-color:rgba(224,184,199,.2)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 18px 48px rgba(0,0,0,.46)!important; }
    html.tg-on .tg-thumb { background:linear-gradient(155deg,rgba(191,91,125,.27),rgba(107,39,65,.24))!important;border-color:rgba(211,132,158,.32)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 5px 16px rgba(92,26,51,.18)!important; }
    html.tg-on .tg-tab.on .tgi { filter:drop-shadow(0 0 5px rgba(195,111,142,.26))!important; }
    html.tg-on .tg-tab.on { color:#fff1f5!important; }
    html.tg-on .tg-badge { box-shadow:0 0 0 2px #24151e!important; }
    /* Bulletin pages inherit the active profile layout palette; never force burgundy over a layout. */
    #chronicle-bulletin-page,#chronicle-home-page { --ab-accent:var(--ab-layout-accent,var(--bl));--ab-accent-2:var(--ab-layout-accent-2,var(--bl2)); }
    #chronicle-bulletin-page .abx-card.c,#chronicle-bulletin-page .abx-bulletin { background:var(--cd)!important;border-color:var(--ln)!important; }
    #chronicle-bulletin-page .abx-action { background:linear-gradient(135deg,var(--ab-accent),var(--ab-accent-2))!important;border-color:var(--ab-accent-2)!important; }
    @media(max-width:700px){.ab-auth{display:block!important;min-height:100svh}.ab-auth-panel{padding:34px 23px 40px!important}.ab-auth-aside{display:none!important}.tgp-body{padding-bottom:calc(32px + env(safe-area-inset-bottom))!important}}
    @media(prefers-reduced-motion:reduce){.tg-bar,.tg-thumb,.ab-auth *,.tgp *{transition-duration:.01ms!important;animation-duration:.01ms!important}}
  `;
  document.head.appendChild(css);

  function getLayoutRoot() {
    return $('#lay') || $('#chronicle-bulletin-page') || $('#chronicle-home-page');
  }
  function deriveAccent(scope) {
    if (!scope) return null;
    const styles = getComputedStyle(scope);
    let accent = pickColor(styles, ['--accent','--primary','--theme-accent','--color-accent','--link-color','--ab-accent']);
    if (!accent && window.R && window.R.a && typeof window.U === 'function') {
      const profile = window.U(window.R.a);
      const source = profile && profile.layout && typeof profile.layout.css === 'string' ? profile.layout.css : '';
      const colorToken = '(#[0-9a-f]{3,8}|rgba?\\([^)]{1,80}\\)|hsla?\\([^)]{1,100}\\)|[a-z]{3,20})';
      const variable = source.match(new RegExp('--(?:accent|primary|theme-accent|color-accent)\\s*:\\s*' + colorToken, 'i'));
      let themedColor = '';
      const blocks = source.matchAll(/([^{}]+)\{([^{}]*)\}/g);
      for (const block of blocks) {
        if (!/(^|[,\s>])(?:a|h1|h2|h3|button|\.accent|\.title)(?=$|[,\s.#:[>])/i.test(block[1])) continue;
        const match = block[2].match(new RegExp('(?:^|;)\\s*color\\s*:\\s*' + colorToken, 'i'));
        if (match) { themedColor = match[1]; break; }
      }
      const declaration = source.match(new RegExp('(?:^|[;}])\\s*color\\s*:\\s*' + colorToken, 'i'));
      accent = validColor(variable && variable[1]) || validColor(themedColor) || validColor(declaration && declaration[1]);
    }
    if (!accent) {
      const candidates = [$( 'a', scope), $('h1', scope), $('h2', scope), $('.abx-section-title', scope), $('button', scope)].filter(Boolean);
      for (const node of candidates) {
        const value = validColor(getComputedStyle(node).color);
        if (value && value !== 'rgb(23, 35, 45)' && value !== 'rgb(234, 241, 247)') { accent = value; break; }
      }
    }
    if (!accent) return null;
    const secondary = pickColor(styles, ['--accent-dark','--primary-dark','--theme-accent-2','--color-accent-dark']) || accent;
    return { accent, secondary };
  }
  function setRootVar(name, value) {
    const next = String(value);
    if (root.style.getPropertyValue(name).trim() !== next.trim()) root.style.setProperty(name, next);
  }
  function applyPalette() {
    const scope = getLayoutRoot();
    const palette = deriveAccent(scope);
    if (palette) {
      setRootVar('--ab-layout-accent', palette.accent);
      setRootVar('--ab-layout-accent-2', palette.secondary);
      setRootVar('--ab-accent', palette.accent);
      setRootVar('--ab-accent-2', palette.secondary);
      setRootVar('--bl', palette.accent);
      setRootVar('--bl2', palette.secondary);
      setRootVar('--tga', palette.accent);
      setRootVar('--ab-theme-glow', 'color-mix(in srgb,' + palette.accent + ' 24%,transparent)');
    } else {
      setRootVar('--ab-layout-accent', 'var(--bl)');
      setRootVar('--ab-layout-accent-2', 'var(--bl2)');
      setRootVar('--ab-accent', '#8f2947');
      setRootVar('--ab-accent-2', '#702039');
      setRootVar('--bl', '#8f2947');
      setRootVar('--bl2', '#702039');
      setRootVar('--tga', '#a94b65');
      setRootVar('--ab-theme-glow', 'rgba(143,41,71,.22)');
    }
  }
  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; applyPalette(); });
  }
  const observer = new MutationObserver(schedule);
  observer.observe(document.documentElement, { childList:true, subtree:true, attributes:true, attributeFilter:['class','style','data-theme'] });
  document.addEventListener('DOMContentLoaded', schedule);
  window.addEventListener('load', schedule);
  window.addEventListener('pageshow', schedule);
  schedule();
})();
