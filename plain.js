/* VMbridge — plain view: the full content as normal, readable document flow.
   Text comes from T (terminal.js, exposed as window.VMB); only headings live here. */
(() => {
  const VMB = window.VMB;
  if (!VMB) return;

  const ORDER = ['about','team','valentino','matteo','services','research','cve','careers','method','contact'];
  const UI = {
    en: {
      h1: 'VMbridge — security & industrial automation',
      link: 'plain view',
      label: 'VMbridge — full content',
      h: { about:'About', team:'Team', valentino:'Valentino Paulon', matteo:'Matteo Munafò',
           services:'Services', research:'Research', cve:'CVE', careers:'Careers',
           method:'Method', contact:'Contact' },
    },
    it: {
      h1: 'VMbridge — sicurezza e automazione industriale',
      link: 'versione testuale',
      label: 'VMbridge — contenuto completo',
      h: { about:'Chi siamo', team:'Team', valentino:'Valentino Paulon', matteo:'Matteo Munafò',
           services:'Servizi', research:'Ricerca', cve:'CVE', careers:'Lavora con noi',
           method:'Metodo', contact:'Contatti' },
    },
  };

  const root = document.createElement('section');
  root.id = 'plain';
  root.setAttribute('aria-label', UI.en.label);

  const term = document.getElementById('term');
  if (term && term.parentNode) term.parentNode.insertBefore(root, term.nextSibling);
  else document.body.appendChild(root);

  /* link to the plain view: last child of #hints, so DOM order = visual order */
  const link = document.createElement('a');
  link.className = 'plain-link';
  link.id = 'plainlink';
  link.href = '#plain';
  const hints = document.getElementById('hints');
  if (hints) hints.appendChild(link);

  function render(){
    const lang = VMB.getLang() === 'it' ? 'it' : 'en';
    const ui = UI[lang], texts = VMB.T[lang];
    root.setAttribute('aria-label', ui.label);
    link.textContent = ui.link;
    document.title = ui.h1;

    const frag = document.createDocumentFragment();
    const h1 = document.createElement('h1');
    h1.textContent = ui.h1;
    frag.appendChild(h1);

    ORDER.forEach(key => {
      if (typeof texts[key] !== 'string') return;
      const sec = document.createElement('section');
      sec.id = 'plain-' + key;
      const h2 = document.createElement('h2');
      h2.textContent = ui.h[key];
      const body = document.createElement('div');
      body.className = 'line block';          /* same classes terminal.js block() uses */
      body.innerHTML = texts[key];
      sec.append(h2, body);
      frag.appendChild(sec);
    });

    root.replaceChildren(frag);
  }

  render();
  document.addEventListener('vmb:lang', render);
})();
