/* VMbridge — interactive terminal (EN default · IT) */
(() => {
  const screen = document.getElementById('screen');
  const form   = document.getElementById('form');
  const input  = document.getElementById('cmd');
  const caret  = document.getElementById('caret');
  const hints  = document.getElementById('hints');
  const term   = document.getElementById('term');
  const langUI = document.getElementById('lang');
  /* owner override: motion stays on even if the OS requests reduced motion */
  const reduce = false;

  let lang = document.documentElement.lang === 'it' ? 'it' : 'en';   /* each language has its own page */

  /* ---------- plant strip — the OT side of the bridge ---------- */
  const ot = (() => {
    const $ = id => document.getElementById(id);
    const strip=$('plant'), flowEl=$('flow'), lvlEl=$('lvl'), pctEl=$('lvlPct'),
          valveEl=$('valve'), almEl=$('almTxt'), txEl=$('txCount'),
          ledB=$('ledB'), linkEl=$('linkTxt');
    let on=false, t=Math.random()*40, tx=0, almBusy=false;
    function tick(){
      if (!on) return;
      t += 0.9;
      const flow = 42.3 + Math.sin(t/6.5)*1.7 + (Math.random()-.5)*.6;
      const lvl  = 66   + Math.sin(t/21)*6.5 + (Math.random()-.5)*.4;
      flowEl.textContent = flow.toFixed(1);
      pctEl.textContent  = lvl.toFixed(1)+'%';
      lvlEl.style.width  = lvl+'%';
      setTimeout(tick, 900);
    }
    function retrigger(el, cls){ el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
    return {
      powerOn(){
        if (on || !strip) return; on = true;
        strip.classList.remove('off');
        linkEl.textContent = 'LINK OK';
        tick();
      },
      pulse(){
        if (!on) return;
        tx++; txEl.textContent = String(tx).padStart(4,'0');
        retrigger(ledB, 'blip'); retrigger(strip, 'tx');
      },
      alarm(){
        if (!on || almBusy) return; almBusy = true;
        strip.classList.add('alarm');
        almEl.textContent = 'ALM-071 UNAUTH WRITE PLC-01'; almEl.className = 'alm-warn';
        valveEl.textContent = 'FAULT'; valveEl.className = 'alm-warn';
        setTimeout(() => {
          almEl.textContent = 'patched · disclosed'; almEl.className = 'alm-ok';
          valveEl.textContent = 'OPEN'; valveEl.className = 'ok-t';
          strip.classList.remove('alarm');
          setTimeout(() => { almEl.textContent = 'none'; almEl.className = 'alm-none'; almBusy = false; }, 3200);
        }, 3000);
      },
      spotlight(){
        if (!strip) return;
        strip.classList.add('hi'); setTimeout(() => strip.classList.remove('hi'), 1600);
      },
    };
  })();

  const BANNER =
` ██╗   ██╗███╗   ███╗
 ██║   ██║████╗ ████║
 ██║   ██║██╔████╔██║
 ╚██╗ ██╔╝██║╚██╔╝██║
  ╚████╔╝ ██║ ╚═╝ ██║
   ╚═══╝  ╚═╝     ╚═╝  bridge`;

  /* ---------- output helpers ---------- */
  const el = (cls, html) => { const d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = html; return d; };
  const out = (html, cls='line') => { screen.appendChild(el(cls, html)); scroll(); };
  const block = (html) => { screen.appendChild(el('line block', html)); scroll(); };
  const scroll = () => { screen.scrollTop = screen.scrollHeight; };
  const escape = s => String(s).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));

  /* ---------- i18n content ---------- */
  const T = {
    en: {
      about:
`<span class="c-bright">VMbridge</span> — security &amp; industrial automation
<span class="c-muted">// IT security · OT/industrial automation · ICS security</span>

A studio pairing offensive security with hands-on industrial automation.
We secure and build systems — from source code and cloud, down to the
PLCs and the plant floor. And we're growing.

<span class="c-muted">type</span> <span class="c-amber2">team</span> <span class="c-muted">to meet us ·</span> <span class="c-amber2">services</span> <span class="c-muted">·</span> <span class="c-amber2">careers</span> <span class="c-muted">we're hiring</span>`,
      team:
`<span class="c-muted"># the team</span>

<span class="tag">VP</span> <span class="c-bright">Valentino Paulon</span> — security &amp; software
   published CVEs, full-stack &amp; AI · <span class="c-amber2">type valentino</span>

<span class="tag">MM</span> <span class="c-bright">Matteo Munafò</span> — industrial automation
   8y PLC/HMI/SCADA across railway, chemical, oil &amp; gas · <span class="c-amber2">type matteo</span>

<span class="c-muted">and growing —</span> <span class="c-amber2">type careers</span>`,
      valentino:
`<span class="c-bright">Valentino Paulon</span> — security researcher &amp; engineer
<span class="c-muted">// privilege escalation · cloud-agent security · source-level research</span>

Finds real, exploitable bugs and reports them responsibly.
Builds AI products and full-stack software.

  <span class="c-muted">published</span>  <span class="c-bright">CVE-2026-11837</span> — ansible.posix LPE, credited by Red Hat
  <span class="c-muted">         </span>  <span class="c-bright">CVE-2026-12080</span> — QEMU guest-agent LPE, credited by Red Hat
  <span class="c-muted">         </span>  <span class="c-bright">CVE-2026-47854</span> — SaltStack Salt LPE, credited by Salt Project
  <span class="c-muted">contrib.</span>   <span class="c-bright">CVE-2026-22874</span> — Gitea SSRF allow-list, contributor credit
  <span class="c-muted">stack</span>      Go · Python · C/C++ · full-stack · AI/LLM

  linkedin  <a href="https://www.linkedin.com/in/valentino-paulon-738356367/" target="_blank" rel="noopener">in/valentino-paulon</a>
  github    <a href="https://github.com/M8seven" target="_blank" rel="noopener">github.com/M8seven</a>
  web       <a href="https://m8seven.github.io/" target="_blank" rel="noopener">m8seven.github.io</a>

<span class="c-muted">more:</span> <span class="c-amber2">research</span> <span class="c-muted">·</span> <span class="c-amber2">cve</span>`,
      matteo:
`<span class="c-bright">Matteo Munafò</span> — automation &amp; controls technician
<span class="c-muted">// PLC · HMI/SCADA · industrial systems</span>

8 years in industrial automation across railway, chemical and oil &amp; gas.
Advanced troubleshooting and on-site commissioning.

  <span class="c-muted">plc</span>        Siemens (S7-1200/1500/400H) · Rockwell · Saia · Selectron · ABB
  <span class="c-muted">hmi</span>        WinCC (Comfort/Advanced/Pro) · TIA Portal · STEP 7
  <span class="c-muted">field</span>      FAT/SAT commissioning · HART instrumentation · ATEX
  <span class="c-muted">langs</span>      IT (native) · EN (B2/C1) · ES (B1/B2)

  linkedin  <a href="https://www.linkedin.com/in/matteo-munafo/" target="_blank" rel="noopener">in/matteo-munafo</a>`,
      research:
`<span class="c-muted"># Valentino — public work</span>

<span class="tag">CVE</span> <span class="c-bright">CVE-2026-11837</span> — ansible.posix LPE (symlink-following chown)
   reported by Valentino · credited by Red Hat · CVSS 3.1: 7.3
   <a href="https://access.redhat.com/security/cve/CVE-2026-11837" target="_blank" rel="noopener">access.redhat.com</a> · <a href="https://github.com/M8seven/cve-2026-11837-ansible-posix-authorized-key" target="_blank" rel="noopener">writeup</a>

<span class="tag">CVE</span> <span class="c-bright">CVE-2026-12080</span> — QEMU guest-agent LPE (symlink-following, qga authorized-keys)
   reported by Valentino · credited by Red Hat · CVSS 3.1: 7.3
   <a href="https://access.redhat.com/security/cve/CVE-2026-12080" target="_blank" rel="noopener">access.redhat.com</a> · <a href="https://github.com/M8seven/cve-2026-12080-qemu-guest-agent-authorized-keys" target="_blank" rel="noopener">writeup</a>

<span class="tag">CVE</span> <span class="c-bright">CVE-2026-47854</span> — SaltStack Salt LPE (symlink-following, ssh.set_auth_key)
   reported by Valentino · credited by Salt Project · CVSS 3.1: 7.8
   <a href="https://saltproject.io/blog/advisory-3006-31-3007-18-3008-6" target="_blank" rel="noopener">saltproject.io</a> · <a href="https://www.cve.org/CVERecord?id=CVE-2026-47854" target="_blank" rel="noopener">cve.org</a>

<span class="tag">CVE</span> <span class="c-bright">CVE-2026-22874</span> — Gitea SSRF (incomplete webhook/migration allow-list)
   contributor credit on the Gitea advisory · CVSS 3.1: 9.6
   <a href="https://github.com/go-gitea/gitea/security/advisories/GHSA-2r5c-gw76-rh3w" target="_blank" rel="noopener">GHSA-2r5c-gw76-rh3w</a> · <a href="https://github.com/M8seven/cve-2026-22874-gitea-ssrf-allowlist" target="_blank" rel="noopener">writeup</a>

<span class="tag doi">DOI</span> <span class="c-bright">Captive Portal Security Analysis</span> — <a href="https://doi.org/10.5281/zenodo.19061528" target="_blank" rel="noopener">10.5281/zenodo.19061528</a>
<span class="tag doi">DOI</span> <span class="c-bright">Cross-Provider Fact Mesh</span> — <a href="https://doi.org/10.5281/zenodo.19061105" target="_blank" rel="noopener">10.5281/zenodo.19061105</a>`,
      cve:
`<span class="c-amber">CVE-2026-11837</span>  <span class="c-muted">— published · credit: Valentino Paulon</span>
<dl class="kv">
  <dt>component</dt><dd>ansible.posix · authorized_key</dd>
  <dt>class</dt><dd>local privilege escalation</dd>
  <dt>cwe</dt><dd>CWE-59 · Improper Link Resolution Before File Access</dd>
  <dt>root cause</dt><dd>symlink-following chown on ~/.ssh/authorized_keys</dd>
  <dt>severity</dt><dd>7.3 HIGH · CVSS:3.1/AV:L/AC:L/PR:L/UI:R/S:U/C:H/I:H/A:H</dd>
  <dt>vendor</dt><dd>Red Hat — credit accepted</dd>
  <dt>record</dt><dd><a href="https://access.redhat.com/security/cve/CVE-2026-11837" target="_blank" rel="noopener">access.redhat.com</a></dd>
</dl>

<span class="c-amber">CVE-2026-12080</span>  <span class="c-muted">— published · credit: Valentino Paulon</span>
<dl class="kv">
  <dt>component</dt><dd>QEMU Guest Agent · guest-ssh-add-authorized-keys</dd>
  <dt>class</dt><dd>local privilege escalation</dd>
  <dt>cwe</dt><dd>CWE-61 · UNIX Symbolic Link (Symlink) Following</dd>
  <dt>root cause</dt><dd>symlink following (dir-symlink + TOCTOU file-symlink race) → root-owned file</dd>
  <dt>severity</dt><dd>7.3 HIGH · CVSS:3.1/AV:L/AC:L/PR:L/UI:R/S:U/C:H/I:H/A:H</dd>
  <dt>vendor</dt><dd>Red Hat — credit accepted</dd>
  <dt>record</dt><dd><a href="https://access.redhat.com/security/cve/CVE-2026-12080" target="_blank" rel="noopener">access.redhat.com</a></dd>
</dl>

<span class="c-amber">CVE-2026-47854</span>  <span class="c-muted">— published · credit: Valentino Paulon</span>
<dl class="kv">
  <dt>component</dt><dd>SaltStack Salt · ssh.set_auth_key</dd>
  <dt>class</dt><dd>local privilege escalation</dd>
  <dt>cwe</dt><dd>CWE-59 · Improper Link Resolution Before File Access</dd>
  <dt>root cause</dt><dd>symlink-following write and chown of authorized_keys by the root-running minion</dd>
  <dt>severity</dt><dd>7.8 HIGH · CVSS:3.1/AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H</dd>
  <dt>fixed in</dt><dd>Salt 3006.31 · 3007.18 · 3008.6</dd>
  <dt>vendor</dt><dd>Salt Project (Broadcom) — credit in the advisory</dd>
  <dt>record</dt><dd><a href="https://saltproject.io/blog/advisory-3006-31-3007-18-3008-6" target="_blank" rel="noopener">saltproject.io</a></dd>
</dl>

<span class="c-amber">CVE-2026-22874</span>  <span class="c-muted">— published · contributor: Valentino Paulon</span>
<dl class="kv">
  <dt>component</dt><dd>Gitea · webhook and migration allow-list</dd>
  <dt>class</dt><dd>server-side request forgery</dd>
  <dt>cwe</dt><dd>CWE-918 · Server-Side Request Forgery (SSRF)</dd>
  <dt>root cause</dt><dd>incomplete default allow-list filter (IPv6 transition addresses, cloud metadata)</dd>
  <dt>severity</dt><dd>9.6 CRITICAL · CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:C/C:H/I:H/A:N</dd>
  <dt>fixed in</dt><dd>Gitea 1.26.3</dd>
  <dt>credit</dt><dd>contributor ("other") on the Gitea advisory</dd>
  <dt>record</dt><dd><a href="https://github.com/go-gitea/gitea/security/advisories/GHSA-2r5c-gw76-rh3w" target="_blank" rel="noopener">GHSA-2r5c-gw76-rh3w</a></dd>
</dl>`,
      services:
`<span class="c-amber">// SECURITY &amp; IT</span>  <span class="c-muted">— Valentino</span>
  · code security review — Go / Python / C / C++
  · cloud &amp; infrastructure assessment
  · vulnerability research · full-stack &amp; AI development

<span class="c-amber">// INDUSTRIAL AUTOMATION — OT</span>  <span class="c-muted">— Matteo</span>
  · PLC programming (Siemens · Rockwell · Saia · Selectron · ABB)
  · HMI/SCADA development · WinCC
  · FAT/SAT commissioning · advanced troubleshooting

<span class="c-amber">// ICS / OT SECURITY</span>  <span class="c-muted">— together</span>
  · security assessment of industrial control systems
  · PLC/SCADA hardening — where IT security meets the plant floor

<span class="c-muted">remote-first · project-based ·</span> type <span class="c-amber2">contact</span>`,
      careers:
`<span class="c-muted"># we're hiring</span>

VMbridge is growing. We want people who are genuinely good at one
of these — and curious about the rest:

  · <span class="c-bright">security</span> / vulnerability research — Go, Python, C/C++
  · <span class="c-bright">software</span> — full-stack &amp; AI engineering
  · <span class="c-bright">industrial automation</span> — PLC, HMI/SCADA, OT

Remote-friendly. Send what you've built or broken — code, CVEs,
projects, anything real — to <a href="mailto:info@vmbridge.dev?subject=VMbridge%20application">info@vmbridge.dev</a>`,
      method:
`<span class="c-muted"># how we work</span>

We don't run a scanner and forward the output. We read code, read
systems, and find what tools miss — from a CVE in source to a fault
on the plant floor.

Findings ship with exact references, a realistic model, a working
proof, and a concrete fix. <span class="c-olive">Verified before we report.</span>`,
      plant:
`<span class="c-muted"># live panel — PLC-01</span>

┌ PLC-01 · S7-1500 (sim)
│  P-07    pump     <span class="c-olive">RUN</span>      FT-101   flow
│  V-12    valve    <span class="c-olive">OPEN</span>     LT-201   level
│  MODE    <span class="c-bright">AUTO</span>              ALM      <span class="c-muted">none</span>
└─

The strip at the bottom is a live loop — the same logic we ship on
real HMIs. <span class="c-bright">We build these panels (WinCC/TIA), and we test their
security (ICS/OT).</span> <span class="c-muted">try</span> <span class="c-amber2">exploit</span> <span class="c-muted">and watch the panel react.</span>`,
      contact:
`<span class="c-bright">Let's talk.</span>

  Studio      <a href="mailto:info@vmbridge.dev">info@vmbridge.dev</a>
  Valentino   <a href="mailto:m87@vmbridge.dev">m87@vmbridge.dev</a>
              <a href="https://www.linkedin.com/in/valentino-paulon-738356367/" target="_blank" rel="noopener">linkedin</a> · <a href="https://github.com/M8seven" target="_blank" rel="noopener">github</a> · <a href="https://m8seven.github.io/" target="_blank" rel="noopener">web</a>
  Matteo      <a href="mailto:m98@vmbridge.dev">m98@vmbridge.dev</a>
              <a href="https://www.linkedin.com/in/matteo-munafo/" target="_blank" rel="noopener">linkedin</a>

<span class="c-muted">remote-first · security · automation · ICS/OT security</span>`,
      help:
`<span class="c-muted">available commands</span>
  <span class="c-amber2">about</span>      what VMbridge is
  <span class="c-amber2">team</span>       who we are
  <span class="c-amber2">valentino</span>  security &amp; software
  <span class="c-amber2">matteo</span>     industrial automation
  <span class="c-amber2">services</span>   what we do
  <span class="c-amber2">plant</span>      live OT panel — we build &amp; break these
  <span class="c-amber2">research</span>   published CVEs &amp; papers
  <span class="c-amber2">careers</span>    we're hiring
  <span class="c-amber2">contact</span>    get in touch
  <span class="c-amber2">lang</span>       switch language — <span class="c-muted">lang en | lang it</span>
  <span class="c-amber2">ls</span> / <span class="c-amber2">cat</span>   browse files · <span class="c-amber2">clear</span> clears the screen
<span class="c-muted">tip: Tab completes · ↑/↓ history · or click a suggestion below</span>`,
      intro:`<span class="c-bright">VMbridge</span> · security &amp; industrial automation
<span class="c-muted">type</span> <span class="c-amber2">help</span> <span class="c-muted">or click a command below ·</span> <span class="c-amber2">lang it</span> <span class="c-muted">for Italian</span>`,
      nofile:f=>`<span class="c-rust">cat: ${escape(f)}: no such file</span> <span class="c-muted">(try ls)</span>`,
      nocat:`<span class="c-rust">cat: missing file — try</span> ls`,
      notfound:n=>`<span class="c-rust">${escape(n)}: command not found</span> <span class="c-muted">— type</span> <span class="c-amber2">help</span>`,
      langset:l=>`<span class="c-muted">language →</span> <span class="c-olive">${l}</span>`,
    },
    it: {
      about:
`<span class="c-bright">VMbridge</span> — sicurezza e automazione industriale
<span class="c-muted">// sicurezza IT · automazione OT/industriale · sicurezza ICS</span>

Uno studio che unisce sicurezza offensiva e automazione industriale
sul campo. Mettiamo in sicurezza e costruiamo sistemi — dal codice e
dal cloud, fino ai PLC e all'impianto. E stiamo crescendo.

<span class="c-muted">scrivi</span> <span class="c-amber2">team</span> <span class="c-muted">per conoscerci ·</span> <span class="c-amber2">services</span> <span class="c-muted">·</span> <span class="c-amber2">careers</span> <span class="c-muted">assumiamo</span>`,
      team:
`<span class="c-muted"># il team</span>

<span class="tag">VP</span> <span class="c-bright">Valentino Paulon</span> — sicurezza e software
   CVE pubbliche, full-stack e AI · <span class="c-amber2">scrivi valentino</span>

<span class="tag">MM</span> <span class="c-bright">Matteo Munafò</span> — automazione industriale
   8 anni PLC/HMI/SCADA tra ferroviario, chimico, oil &amp; gas · <span class="c-amber2">scrivi matteo</span>

<span class="c-muted">e stiamo crescendo —</span> <span class="c-amber2">scrivi careers</span>`,
      valentino:
`<span class="c-bright">Valentino Paulon</span> — ricercatore di sicurezza e ingegnere
<span class="c-muted">// privilege escalation · sicurezza cloud-agent · ricerca sul codice</span>

Trova bug reali e sfruttabili e li segnala responsabilmente.
Costruisce prodotti AI e software full-stack.

  <span class="c-muted">pubblicato</span> <span class="c-bright">CVE-2026-11837</span> — LPE in ansible.posix, accreditata da Red Hat
  <span class="c-muted">          </span> <span class="c-bright">CVE-2026-12080</span> — LPE in QEMU guest-agent, accreditata da Red Hat
  <span class="c-muted">          </span> <span class="c-bright">CVE-2026-47854</span> — LPE in SaltStack Salt, accreditata da Salt Project
  <span class="c-muted">contributo</span> <span class="c-bright">CVE-2026-22874</span> — SSRF nella allow-list di Gitea, credit come contributor
  <span class="c-muted">stack</span>      Go · Python · C/C++ · full-stack · AI/LLM

  linkedin  <a href="https://www.linkedin.com/in/valentino-paulon-738356367/" target="_blank" rel="noopener">in/valentino-paulon</a>
  github    <a href="https://github.com/M8seven" target="_blank" rel="noopener">github.com/M8seven</a>
  web       <a href="https://m8seven.github.io/" target="_blank" rel="noopener">m8seven.github.io</a>

<span class="c-muted">altro:</span> <span class="c-amber2">research</span> <span class="c-muted">·</span> <span class="c-amber2">cve</span>`,
      matteo:
`<span class="c-bright">Matteo Munafò</span> — tecnico automazione e controlli
<span class="c-muted">// PLC · HMI/SCADA · sistemi industriali</span>

8 anni in automazione industriale tra ferroviario, chimico e oil &amp; gas.
Troubleshooting avanzato e messa in servizio sul campo.

  <span class="c-muted">plc</span>        Siemens (S7-1200/1500/400H) · Rockwell · Saia · Selectron · ABB
  <span class="c-muted">hmi</span>        WinCC (Comfort/Advanced/Pro) · TIA Portal · STEP 7
  <span class="c-muted">campo</span>      collaudi FAT/SAT · strumentazione HART · ATEX
  <span class="c-muted">lingue</span>     IT (madrelingua) · EN (B2/C1) · ES (B1/B2)

  linkedin  <a href="https://www.linkedin.com/in/matteo-munafo/" target="_blank" rel="noopener">in/matteo-munafo</a>`,
      research:
`<span class="c-muted"># Valentino — lavoro pubblico</span>

<span class="tag">CVE</span> <span class="c-bright">CVE-2026-11837</span> — LPE in ansible.posix (chown che segue symlink)
   segnalata da Valentino · accreditata da Red Hat · CVSS 3.1: 7.3
   <a href="https://access.redhat.com/security/cve/CVE-2026-11837" target="_blank" rel="noopener">access.redhat.com</a> · <a href="https://github.com/M8seven/cve-2026-11837-ansible-posix-authorized-key" target="_blank" rel="noopener">writeup</a>

<span class="tag">CVE</span> <span class="c-bright">CVE-2026-12080</span> — LPE in QEMU guest-agent (symlink following, authorized-keys qga)
   segnalata da Valentino · accreditata da Red Hat · CVSS 3.1: 7.3
   <a href="https://access.redhat.com/security/cve/CVE-2026-12080" target="_blank" rel="noopener">access.redhat.com</a> · <a href="https://github.com/M8seven/cve-2026-12080-qemu-guest-agent-authorized-keys" target="_blank" rel="noopener">writeup</a>

<span class="tag">CVE</span> <span class="c-bright">CVE-2026-47854</span> — LPE in SaltStack Salt (symlink following, ssh.set_auth_key)
   segnalata da Valentino · accreditata da Salt Project · CVSS 3.1: 7.8
   <a href="https://saltproject.io/blog/advisory-3006-31-3007-18-3008-6" target="_blank" rel="noopener">saltproject.io</a> · <a href="https://www.cve.org/CVERecord?id=CVE-2026-47854" target="_blank" rel="noopener">cve.org</a>

<span class="tag">CVE</span> <span class="c-bright">CVE-2026-22874</span> — SSRF in Gitea (allow-list incompleta per webhook e migrazione)
   credit come contributor nell'advisory di Gitea · CVSS 3.1: 9.6
   <a href="https://github.com/go-gitea/gitea/security/advisories/GHSA-2r5c-gw76-rh3w" target="_blank" rel="noopener">GHSA-2r5c-gw76-rh3w</a> · <a href="https://github.com/M8seven/cve-2026-22874-gitea-ssrf-allowlist" target="_blank" rel="noopener">writeup</a>

<span class="tag doi">DOI</span> <span class="c-bright">Captive Portal Security Analysis</span> — <a href="https://doi.org/10.5281/zenodo.19061528" target="_blank" rel="noopener">10.5281/zenodo.19061528</a>
<span class="tag doi">DOI</span> <span class="c-bright">Cross-Provider Fact Mesh</span> — <a href="https://doi.org/10.5281/zenodo.19061105" target="_blank" rel="noopener">10.5281/zenodo.19061105</a>`,
      cve:
`<span class="c-amber">CVE-2026-11837</span>  <span class="c-muted">— pubblicata · credit: Valentino Paulon</span>
<dl class="kv">
  <dt>componente</dt><dd>ansible.posix · authorized_key</dd>
  <dt>classe</dt><dd>local privilege escalation</dd>
  <dt>cwe</dt><dd>CWE-59 · Improper Link Resolution Before File Access</dd>
  <dt>causa</dt><dd>chown che segue symlink su ~/.ssh/authorized_keys</dd>
  <dt>severità</dt><dd>7.3 HIGH · CVSS:3.1/AV:L/AC:L/PR:L/UI:R/S:U/C:H/I:H/A:H</dd>
  <dt>vendor</dt><dd>Red Hat — credit accettato</dd>
  <dt>record</dt><dd><a href="https://access.redhat.com/security/cve/CVE-2026-11837" target="_blank" rel="noopener">access.redhat.com</a></dd>
</dl>

<span class="c-amber">CVE-2026-12080</span>  <span class="c-muted">— pubblicata · credit: Valentino Paulon</span>
<dl class="kv">
  <dt>componente</dt><dd>QEMU Guest Agent · guest-ssh-add-authorized-keys</dd>
  <dt>classe</dt><dd>local privilege escalation</dd>
  <dt>cwe</dt><dd>CWE-61 · UNIX Symbolic Link (Symlink) Following</dd>
  <dt>causa</dt><dd>symlink following (symlink su dir + race TOCTOU su file) → file di root</dd>
  <dt>severità</dt><dd>7.3 HIGH · CVSS:3.1/AV:L/AC:L/PR:L/UI:R/S:U/C:H/I:H/A:H</dd>
  <dt>vendor</dt><dd>Red Hat — credit accettato</dd>
  <dt>record</dt><dd><a href="https://access.redhat.com/security/cve/CVE-2026-12080" target="_blank" rel="noopener">access.redhat.com</a></dd>
</dl>

<span class="c-amber">CVE-2026-47854</span>  <span class="c-muted">— pubblicata · credit: Valentino Paulon</span>
<dl class="kv">
  <dt>componente</dt><dd>SaltStack Salt · ssh.set_auth_key</dd>
  <dt>classe</dt><dd>local privilege escalation</dd>
  <dt>cwe</dt><dd>CWE-59 · Improper Link Resolution Before File Access</dd>
  <dt>causa</dt><dd>scrittura e chown di authorized_keys che seguono symlink, eseguiti dal minion come root</dd>
  <dt>severità</dt><dd>7.8 HIGH · CVSS:3.1/AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H</dd>
  <dt>corretta in</dt><dd>Salt 3006.31 · 3007.18 · 3008.6</dd>
  <dt>vendor</dt><dd>Salt Project (Broadcom) — credit nell'advisory</dd>
  <dt>record</dt><dd><a href="https://saltproject.io/blog/advisory-3006-31-3007-18-3008-6" target="_blank" rel="noopener">saltproject.io</a></dd>
</dl>

<span class="c-amber">CVE-2026-22874</span>  <span class="c-muted">— pubblicata · contributor: Valentino Paulon</span>
<dl class="kv">
  <dt>componente</dt><dd>Gitea · allow-list di webhook e migrazione</dd>
  <dt>classe</dt><dd>server-side request forgery</dd>
  <dt>cwe</dt><dd>CWE-918 · Server-Side Request Forgery (SSRF)</dd>
  <dt>causa</dt><dd>filtro di default incompleto (indirizzi di transizione IPv6, metadata cloud)</dd>
  <dt>severità</dt><dd>9.6 CRITICAL · CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:C/C:H/I:H/A:N</dd>
  <dt>corretta in</dt><dd>Gitea 1.26.3</dd>
  <dt>credit</dt><dd>contributor ("other") nell'advisory di Gitea</dd>
  <dt>record</dt><dd><a href="https://github.com/go-gitea/gitea/security/advisories/GHSA-2r5c-gw76-rh3w" target="_blank" rel="noopener">GHSA-2r5c-gw76-rh3w</a></dd>
</dl>`,
      services:
`<span class="c-amber">// SICUREZZA &amp; IT</span>  <span class="c-muted">— Valentino</span>
  · code review di sicurezza — Go / Python / C / C++
  · assessment cloud e infrastruttura
  · vulnerability research · sviluppo full-stack e AI

<span class="c-amber">// AUTOMAZIONE INDUSTRIALE — OT</span>  <span class="c-muted">— Matteo</span>
  · programmazione PLC (Siemens · Rockwell · Saia · Selectron · ABB)
  · sviluppo HMI/SCADA · WinCC
  · collaudi FAT/SAT · troubleshooting avanzato

<span class="c-amber">// SICUREZZA ICS / OT</span>  <span class="c-muted">— insieme</span>
  · assessment di sicurezza su sistemi di controllo industriale
  · hardening PLC/SCADA — dove la sicurezza IT incontra l'impianto

<span class="c-muted">da remoto · a progetto ·</span> scrivi <span class="c-amber2">contact</span>`,
      careers:
`<span class="c-muted"># stiamo assumendo</span>

VMbridge cresce. Cerchiamo persone davvero brave in una di queste
aree — e curiose verso le altre:

  · <span class="c-bright">sicurezza</span> / vulnerability research — Go, Python, C/C++
  · <span class="c-bright">software</span> — sviluppo full-stack e AI
  · <span class="c-bright">automazione industriale</span> — PLC, HMI/SCADA, OT

Da remoto. Mandaci cosa hai costruito o bucato — codice, CVE,
progetti, roba concreta — a <a href="mailto:info@vmbridge.dev?subject=VMbridge%20candidatura">info@vmbridge.dev</a>`,
      method:
`<span class="c-muted"># come lavoriamo</span>

Non lanciamo uno scanner e inoltriamo l'output. Leggiamo il codice,
leggiamo i sistemi, e troviamo ciò che i tool si perdono — da una CVE
nel sorgente a un guasto sull'impianto.

Ogni finding arriva con riferimenti esatti, un modello realistico, un
PoC funzionante e un fix concreto. <span class="c-olive">Verificato prima di segnalare.</span>`,
      plant:
`<span class="c-muted"># pannello live — PLC-01</span>

┌ PLC-01 · S7-1500 (sim)
│  P-07    pompa    <span class="c-olive">RUN</span>      FT-101   portata
│  V-12    valvola  <span class="c-olive">OPEN</span>     LT-201   livello
│  MODE    <span class="c-bright">AUTO</span>              ALM      <span class="c-muted">none</span>
└─

La barra in basso è un loop vivo — la stessa logica che mettiamo
sugli HMI veri. <span class="c-bright">Questi pannelli li costruiamo (WinCC/TIA) e ne
testiamo la sicurezza (ICS/OT).</span> <span class="c-muted">prova</span> <span class="c-amber2">exploit</span> <span class="c-muted">e guarda il pannello.</span>`,
      contact:
`<span class="c-bright">Parliamone.</span>

  Studio      <a href="mailto:info@vmbridge.dev">info@vmbridge.dev</a>
  Valentino   <a href="mailto:m87@vmbridge.dev">m87@vmbridge.dev</a>
              <a href="https://www.linkedin.com/in/valentino-paulon-738356367/" target="_blank" rel="noopener">linkedin</a> · <a href="https://github.com/M8seven" target="_blank" rel="noopener">github</a> · <a href="https://m8seven.github.io/" target="_blank" rel="noopener">web</a>
  Matteo      <a href="mailto:m98@vmbridge.dev">m98@vmbridge.dev</a>
              <a href="https://www.linkedin.com/in/matteo-munafo/" target="_blank" rel="noopener">linkedin</a>

<span class="c-muted">da remoto · sicurezza · automazione · sicurezza ICS/OT</span>`,
      help:
`<span class="c-muted">comandi disponibili</span>
  <span class="c-amber2">about</span>      cos'è VMbridge
  <span class="c-amber2">team</span>       chi siamo
  <span class="c-amber2">valentino</span>  sicurezza e software
  <span class="c-amber2">matteo</span>     automazione industriale
  <span class="c-amber2">services</span>   cosa facciamo
  <span class="c-amber2">plant</span>      pannello OT live — li costruiamo e li testiamo
  <span class="c-amber2">research</span>   CVE e paper pubblicati
  <span class="c-amber2">careers</span>    stiamo assumendo
  <span class="c-amber2">contact</span>    contatti
  <span class="c-amber2">lang</span>       cambia lingua — <span class="c-muted">lang en | lang it</span>
  <span class="c-amber2">ls</span> / <span class="c-amber2">cat</span>   sfoglia i file · <span class="c-amber2">clear</span> pulisce lo schermo
<span class="c-muted">suggerimento: Tab completa · ↑/↓ cronologia · o clicca un comando sotto</span>`,
      intro:`<span class="c-bright">VMbridge</span> · sicurezza e automazione industriale
<span class="c-muted">scrivi</span> <span class="c-amber2">help</span> <span class="c-muted">o clicca un comando qui sotto ·</span> <span class="c-amber2">lang en</span> <span class="c-muted">for English</span>`,
      nofile:f=>`<span class="c-rust">cat: ${escape(f)}: file inesistente</span> <span class="c-muted">(prova ls)</span>`,
      nocat:`<span class="c-rust">cat: manca il file — prova</span> ls`,
      notfound:n=>`<span class="c-rust">${escape(n)}: comando non trovato</span> <span class="c-muted">— scrivi</span> <span class="c-amber2">help</span>`,
      langset:l=>`<span class="c-muted">lingua →</span> <span class="c-olive">${l}</span>`,
    },
  };
  const t = k => T[lang][k];
  window.VMB = { T, getLang: () => lang };

  const FILE_KEYS = { 'about.txt':'about','team.txt':'team','valentino.txt':'valentino','matteo.txt':'matteo','services.txt':'services','careers.txt':'careers','contact.txt':'contact','cve-2026-11837.md':'cve','cve-2026-12080.md':'cve' };

  /* ---------- commands ---------- */
  const COMMANDS = {
    help(){ block(t('help')); },
    about(){ block(t('about')); }, whoami(){ block(t('about')); },
    team(){ block(t('team')); },
    valentino(){ block(t('valentino')); }, vp(){ block(t('valentino')); },
    matteo(){ block(t('matteo')); }, mm(){ block(t('matteo')); },
    research(){ block(t('research')); },
    cve(){ block(t('cve')); },
    services(){ block(t('services')); },
    careers(){ block(t('careers')); }, jobs(){ block(t('careers')); }, hiring(){ block(t('careers')); }, join(){ block(t('careers')); },
    plant(){ block(t('plant')); ot.spotlight(); },
    hmi(){ block(t('plant')); ot.spotlight(); }, scada(){ block(t('plant')); ot.spotlight(); },
    method(){ block(t('method')); },
    contact(){ block(t('contact')); },
    banner(){ out(`<pre class="banner">${BANNER}</pre>`); },
    ls(){ block(`<span class="c-olive">${Object.keys(FILE_KEYS).join('   ')}</span>`); },
    cat(args){ const f=args[0];
      if (!f) return out(t('nocat'));
      if (FILE_KEYS[f]) return block(t(FILE_KEYS[f]));
      out(t('nofile')(f)); },
    lang(args){ const l=(args[0]||'').toLowerCase();
      if (l==='en'||l==='it'){ setLang(l, true); }
      else out(`<span class="c-muted">lang:</span> <span class="c-olive">${lang}</span> <span class="c-muted">· usage: lang en | lang it</span>`); },
    id(){ out(`<span class="c-muted">uid=0(root) gid=0(root)</span> <span class="c-amber">— privilege escalation is the job</span>`); },
    sudo(){ out(`<span class="c-rust">guest is not in the sudoers file.</span> <span class="c-muted">This incident will be reported. ;)</span>`); },
    exploit(){ ot.alarm(); block(
`<span class="c-muted">running exploit chain…</span>
  [*] enumerating symlinks            <span class="c-olive">ok</span>
  [*] racing chown(2)                 <span class="c-olive">ok</span>
  [+] root shell                      <span class="c-amber">got it</span>
<span class="c-muted">…responsibly disclosed, of course. type</span> <span class="c-amber2">research</span>`); },
    date(){ out(`<span class="c-muted">${new Date().toString()}</span>`); },
    clear(){ screen.innerHTML=''; },
  };
  const NAMES = Object.keys(COMMANDS);
  const COMPLETIONS = [...NAMES, ...Object.keys(FILE_KEYS)];

  function run(raw){
    const line = raw.trim();
    out(`<span class="cmd-echo"><span class="ps">guest@vm</span><span class="pp">:~</span>$ ${escape(line)}</span>`);
    if (!line) return;
    const [name, ...args] = line.split(/\s+/);
    const fn = COMMANDS[name.toLowerCase()];
    if (fn) fn(args); else out(t('notfound')(name));
    ot.pulse();
  }

  /* ---------- language ---------- */
  function setLang(l, announce){
    lang = l; document.documentElement.lang = l;
    [...langUI.querySelectorAll('button')].forEach(b => b.classList.toggle('on', b.dataset.l===l));
    if (announce){
      screen.innerHTML='';
      out(`<pre class="banner">${BANNER}</pre>`);
      out(t('langset')(l));
      block(t('intro'));
      input.focus({ preventScroll: true }); placeCaret();
    }
    document.dispatchEvent(new CustomEvent('vmb:lang'));
  }
  langUI.querySelectorAll('button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.l, true)));
  if (lang !== 'en') setLang(lang, false);   /* initial language from <html lang> */

  /* ---------- history ---------- */
  const hist = []; let hi = -1;

  /* ---------- caret tracking ---------- */
  const meas = document.createElement('canvas').getContext('2d');
  function placeCaret(){
    const cs = getComputedStyle(input); meas.font = `${cs.fontSize} ${cs.fontFamily}`;
    const w = meas.measureText(input.value.slice(0, input.selectionStart || 0)).width;
    caret.style.left = (input.offsetLeft + w) + 'px';
  }
  ['input','keyup','click','focus'].forEach(e => input.addEventListener(e, placeCaret));
  input.addEventListener('focus', () => caret.classList.add('show'));
  input.addEventListener('blur',  () => caret.classList.remove('show'));

  /* ---------- suggested chips ---------- */
  ['about','team','services','plant','research','careers','contact'].forEach(cmd => {
    const b = document.createElement('button');
    b.innerHTML = `<span class="k">▸</span>${cmd}`;
    b.addEventListener('click', () => { input.focus(); typeAndRun(cmd); });
    hints.appendChild(b);
  });
  function typeAndRun(cmd){
    let i=0; input.value=''; placeCaret();
    const iv=setInterval(()=>{ input.value=cmd.slice(0,++i); placeCaret();
      if (i>=cmd.length){ clearInterval(iv); setTimeout(()=>{ run(cmd); resetInput(); }, 130); } }, 32);
  }
  const resetInput = () => { input.value=''; placeCaret(); };

  /* ---------- input handling ---------- */
  form.addEventListener('submit', e => { e.preventDefault();
    const v=input.value; if (v.trim()){ hist.push(v); hi=hist.length; } run(v); resetInput(); });
  input.addEventListener('keydown', e => {
    if (e.key==='ArrowUp'){ e.preventDefault(); if (hi>0){ input.value=hist[--hi]; placeCaret(); } }
    else if (e.key==='ArrowDown'){ e.preventDefault(); if (hi<hist.length-1){ input.value=hist[++hi]; } else { hi=hist.length; input.value=''; } placeCaret(); }
    else if (e.key==='Tab'){
      if (!input.value) return;               /* empty prompt: let Tab move focus away */
      e.preventDefault();
      const parts=input.value.split(/\s+/); const frag=parts[parts.length-1];
      const pool = (parts[0]==='cat' && parts.length>1) ? Object.keys(FILE_KEYS) : COMPLETIONS;
      const hit=pool.filter(c=>c.startsWith(frag));
      if (hit.length===1){ parts[parts.length-1]=hit[0]; input.value=parts.join(' '); placeCaret(); }
      else if (hit.length>1){ out(`<span class="c-muted">${hit.join('   ')}</span>`); }
    }
  });
  document.addEventListener('click', e => {
    const el = e.target;
    if (!el || !el.closest) return;
    if (el.closest('#plain, a, button')) return;                 /* plain view, links, buttons: leave alone */
    if (window.scrollY > 0 && !el.closest('#term')) return;      /* reading further down: don't jump back */
    input.focus({ preventScroll: true });
  });

  /* clock */
  const clock=document.getElementById('clock');
  const tick=()=>{ clock.textContent=new Date().toTimeString().slice(0,8); };
  tick(); setInterval(tick,1000);

  /* ---------- boot ---------- */
  const BOOT = [
    ['vmbridge — secure session','c-muted'],
    ['[0.00] init','ok'],['[0.21] mod variant-analysis.ko','ok'],
    ['[0.39] link OT/IT bridge','ok'],['[0.52] PLC-01 heartbeat — plant online','ok'],
    ['[0.60] arm cve-2026-11837 (symlink→chown)','armed'],
    ['[0.64] arm cve-2026-12080 (qga symlink race)','armed'],
    ['[0.84] escalating privileges','root'],['[1.10] session ready','ok'],
  ];
  const STAT = { ok:'<span class="c-olive">ok</span>', armed:'<span class="c-amber2">armed</span>', root:'<span class="c-amber">root</span>' };
  function bootLine([txt,st]){ const pad='.'.repeat(Math.max(2,44-txt.length));
    out(st in STAT ? `<span class="c-muted">${txt}</span> <span class="c-muted">${pad}</span> ${STAT[st]}` : `<span class="${st}">${txt}</span>`); }
  let bootDone=false;
  function finish(){
    if (bootDone) return;
    screen.innerHTML='';
    out(`<pre class="banner">${BANNER}</pre>`);
    block(t('intro')); input.focus({ preventScroll: true }); placeCaret();
    ot.powerOn();
    bootDone=true;
  }
  let booted=false;
  function boot(){ if (booted) return; booted=true;
    let i=0; (function step(){ if (bootDone) return; if (i<BOOT.length){ bootLine(BOOT[i++]); setTimeout(step,150+Math.random()*120); } else setTimeout(finish,360); })();
  }
  /* skip the boot animation with any key / click; inert once the boot has finished */
  const skip=()=>{ if (!bootDone) finish(); };
  addEventListener('keydown', e => { if (!bootDone){ e.preventDefault(); skip(); } });
  screen.addEventListener('click', skip);

  boot();
})();
