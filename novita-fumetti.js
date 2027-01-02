/* MatematicaOro — elenco delle collane e novità di tutte le collane. */
(() => {
  'use strict';
  const base = new URL('fumetti/', document.currentScript.src);
  const news = Array.from(document.querySelectorAll('[data-mo-news-comics]'));
  const grid = document.querySelector('[data-mo-collane]');
  if (!news.length && !grid) return;
  const local = path => new URL(path, base).href;
  const load = async path => {
    const url = new URL(path, base);
    url.searchParams.set('v', Math.floor(Date.now()/300000));
    const res = await fetch(url, {cache:'no-store'});
    if (!res.ok) throw new Error('Catalogo non disponibile');
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error('Catalogo non valido');
    return data;
  };
  const el = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value) node.textContent = value;
    return node;
  };
  const strip = str => String(str || '').replace(/^Matematica\s*Oro\s*(?:[-–—|·:]\s*)?/i,'').replace(/\s*[-–—|·:]\s*Matematica\s*Oro$/i,'').trim();
  const dateOK = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
  function collection(c) {
    const a=el('a','collection-card'); a.href=local(c.href);
    a.setAttribute('aria-label','Apri la collana '+c.title);
    const img=el('img','collection-cover'); img.src=local(c.cover); img.alt='Copertina: '+c.title; img.width=1024; img.height=1536; img.loading='lazy';
    const copy=el('div','collection-copy');
    copy.append(el('span','audience',c.audience),el('h2','',c.title),el('p','',c.subtitle),el('span','collection-button','Apri la collana →'));
    a.append(img,copy); return a;
  }
  load('collane.json').then(async collane => {
    collane = collane.filter(c => c.title && c.href && c.cover && c.catalog && c.viewer);
    if (grid && collane.length) grid.replaceChildren(...collane.map(collection));
    if (!news.length) return;
    // One unreadable catalog must not hide valid news from other series.
    const results=await Promise.allSettled(collane.map(async c => (await load(c.catalog)).filter(t=>t.id && t.title).map(t=>({t,c}))));
    const rows=results.flatMap(r=>r.status==='fulfilled'?r.value:[]);
    if (!rows.length) return;
    const pending = x => !dateOK(x.t.published_at);
    rows.sort((a,b)=>Number(pending(b))-Number(pending(a)) || String(b.t.published_at||'').localeCompare(String(a.t.published_at||'')) || String(b.t.id).localeCompare(String(a.t.id)) || a.c.title.localeCompare(b.c.title));
    for (const box of news) {
      const heading=el('strong','','Novità');
      const links=el('div','news-items');
      for (const {t,c} of rows.slice(0,3)) {
        const a=el('a','',c.title+' · '+strip(t.news_title||t.title)+' →');
        a.href=local(c.viewer)+'#'+encodeURIComponent(t.id);
        a.title=dateOK(t.published_at)?'Pubblicata il '+new Date(t.published_at+'T12:00:00').toLocaleDateString('it-IT'):'Data di pubblicazione in aggiornamento';
        links.append(a);
      }
      box.replaceChildren(heading,links);
    }
  }).catch(()=>{/* mantieni i contenuti statici se il catalogo non è disponibile */});
})();
