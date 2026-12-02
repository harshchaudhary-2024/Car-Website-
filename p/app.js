(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const C = window.CARS || [], by = Object.fromEntries(C.map(c => [c.slug, c]));
const KEY = 'autopulse-favs', page = location.pathname.split('/').pop() || 'index.html';
const get = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
const set = f => { try { localStorage.setItem(KEY, JSON.stringify(f)); } catch (e) {} };
document.documentElement.classList.add('js');

/* Navigation */
const tg = $('.nav-toggle'), nav = $('#nav');
tg?.addEventListener('click', () => tg.setAttribute('aria-expanded', nav.classList.toggle('open')));
$$('.caret').forEach(b => b.addEventListener('click', () => b.parentElement.classList.toggle('open')));
$$('.nav-link').forEach(a => { const h = a.getAttribute('href'); if (h === page) a.classList.add('active'); });
$$('.dropdown').forEach(d => { if ($$('.dropdown-content a', d).some(a => a.getAttribute('href') === page)) $('.nav-link', d).classList.add('active'); });

/* Cards, favourites */
const heart = s => `<button class="fav-btn" type="button" data-fav="${s}" aria-label="Save to favourites" aria-pressed="false">♥</button>`;
const card = c => `<article class="car-card">${heart(c.slug)}<a class="card-img" href="${c.slug}.html"><img src="${c.img}" alt="${c.name}" loading="lazy"></a><div class="car-info"><span class="car-category">${c.type}</span><h3>${c.name}</h3><a class="btn" href="${c.slug}.html">View Details</a></div></article>`;
const favGrid = $('#fav-grid');
const paint = () => {
  const f = get().filter(s => by[s]);
  if (favGrid) favGrid.innerHTML = f.length ? f.map(s => card(by[s])).join('') : '<p class="empty">No favourites yet — tap the heart on any car to save it here.</p>';
  $$('.fav-btn').forEach(b => { const on = f.includes(b.dataset.fav); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $$('.fav-count').forEach(e => e.textContent = f.length || '');
  const t = $('.fav-toggle'); if (t) t.textContent = f.includes(t.dataset.fav) ? '♥ Saved to favourites' : '♡ Save to favourites';
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fav]'); if (!b) return;
  e.preventDefault(); const s = b.dataset.fav, f = get();
  set(f.includes(s) ? f.filter(x => x !== s) : [...f, s]); paint();
});
$$('.car-card').forEach(c => { const a = $('a[href$=".html"]', c); if (a) c.insertAdjacentHTML('afterbegin', heart(a.getAttribute('href').replace('.html', ''))); });
const slug = document.body.dataset.slug;
if (slug) $('.page-header .container')?.insertAdjacentHTML('beforeend', `<button class="btn btn-outline fav-toggle" type="button" data-fav="${slug}"></button>`);
const feat = $('#featured-grid');
if (feat) feat.innerHTML = ['nexon', 'creta', 'windsor-ev', 'bmw-m4', 'mercedes-s-class', 'scorpio-n'].map(s => card(by[s])).join('');
paint();

/* Search on collection pages */
const grid = $('.car-grid');
if (grid && (page === 'regular.html' || page === 'luxury.html')) {
  const cards = $$('.car-card', grid);
  grid.insertAdjacentHTML('beforebegin', '<div class="toolbar"><input type="search" placeholder="Search models…" aria-label="Search models"><span class="results" aria-live="polite"></span></div>');
  const inp = $('.toolbar input'), out = $('.toolbar .results');
  const run = () => { const q = inp.value.trim().toLowerCase(); let n = 0; cards.forEach(c => { const m = c.textContent.toLowerCase().includes(q); c.hidden = !m; n += m; }); out.textContent = `${n} of ${cards.length} models`; };
  inp.addEventListener('input', run); run();
}

/* Compare */
const out = $('#cmp-out');
if (out) {
  const sa = $('#cmp-a'), sb = $('#cmp-b');
  const opts = ['regular', 'luxury'].map(g => `<optgroup label="${g == 'regular' ? 'Regular Cars' : 'Luxury Cars'}">${C.filter(c => c.group == g).map(c => `<option value="${c.slug}">${c.name}</option>`).join('')}</optgroup>`).join('');
  [sa, sb].forEach(s => s.innerHTML = '<option value="">Select a car…</option>' + opts);
  const q = new URLSearchParams(location.search); sa.value = q.get('a') || ''; sb.value = q.get('b') || '';
  const specs = async s => { const d = new DOMParser().parseFromString(await (await fetch(s + '.html')).text(), 'text/html'), o = {}; $$('.spec-table tr', d).forEach(tr => { const t = [...tr.children]; if (t.length == 2 && t[0].tagName == 'TD') o[t[0].textContent.trim()] = t[1].textContent.trim(); }); return o; };
  const run = async () => {
    history.replaceState(null, '', `?a=${sa.value}&b=${sb.value}`);
    const a = by[sa.value], b = by[sb.value];
    if (!a || !b) { out.innerHTML = '<p class="empty">Choose two cars to see them side by side.</p>'; return; }
    out.innerHTML = '<p class="empty">Loading…</p>';
    try {
      const [x, y] = await Promise.all([specs(a.slug), specs(b.slug)]), keys = [...new Set([...Object.keys(x), ...Object.keys(y)])];
      const h = c => `<th><img src="${c.img}" alt=""><a href="${c.slug}.html">${c.name}</a><small>${c.type}</small></th>`;
      out.innerHTML = `<div class="table-wrap"><table class="spec-table cmp"><thead><tr><th>Specification</th>${h(a)}${h(b)}</tr></thead><tbody>${keys.map(k => `<tr><td>${k}</td><td>${x[k] || '—'}</td><td>${y[k] || '—'}</td></tr>`).join('')}</tbody></table></div>`;
    } catch (e) { out.innerHTML = '<p class="empty">Couldn’t load specifications. Open the site through a web server or check your connection.</p>'; }
  };
  sa.addEventListener('change', run); sb.addEventListener('change', run); run();
}

/* Scroll reveal */
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 });
  $$('.car-card,.category-card,.info-card,.news-grid article').forEach(e => { e.classList.add('reveal'); io.observe(e); });
}

/* PWA: service worker + install button */
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('../sw.js').catch(() => {}));
let dp; addEventListener('beforeinstallprompt', e => { e.preventDefault(); dp = e; $$('.install-btn').forEach(b => b.hidden = false); });
$$('.install-btn').forEach(b => b.addEventListener('click', async () => { if (!dp) return; dp.prompt(); await dp.userChoice; dp = null; b.hidden = true; }));
})();
