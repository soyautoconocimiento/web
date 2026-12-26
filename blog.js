// El blog: 1C Capítulos con rama (destacada + rieles por tema + Seguir leyendo).
// En escritorio panel editorial amplio; en móvil pantalla crema completa con barra al pulgar.
// Solo transiciones de CSS: sin view transitions, nada se escala ni rebota.
(() => {
const pluma = document.querySelector('.blog-open');
const lectura = document.querySelector('.lectura');
const velo = document.querySelector('.lectura-velo');
if (!pluma || !lectura) return;

// el glifo del Blog: un libro abierto, trazado a mano, con dos líneas de texto en cada página
const LIBRO = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M12 7.3C9.6 5.7 6.6 5.2 3.6 5.8V18.6C6.6 18 9.6 18.4 12 20"/>' +
  '<path d="M12 7.3C14.4 5.7 17.4 5.2 20.4 5.8V18.6C17.4 18 14.4 18.4 12 20"/>' +
  '<path d="M12 7.3V20"/>' +
  '<path d="M6.2 9.6C7.4 9.2 8.6 9.3 9.6 9.8M6.2 12.6C7.4 12.2 8.6 12.3 9.6 12.8"/>' +
  '<path d="M14.4 9.8C15.4 9.3 16.6 9.2 17.8 9.6M14.4 12.8C15.4 12.3 16.6 12.2 17.8 12.6"/></svg>';
// el aviso de entrada nueva: un punto dorado sobre el libro; se enciende con la fecha y se apaga solo a las tres semanas
const DIAS_NUEVA = 21;
const LIBRO_NUEVO = LIBRO.replace('<svg ', '<svg style="overflow:visible" ')
  .replace('</svg>', '<circle cx="22.4" cy="2.4" r="7" fill="#e3b95c" stroke="#14283c" stroke-width="2.6"/></svg>');
const hayNueva = () => E.some(e => {
  const dias = (Date.now() - Date.parse(`${e.fecha}T00:00:00-03:00`)) / 864e5;
  return dias >= 0 && dias < DIAS_NUEVA;
});
const RAMA = '<svg class="lectura-rama" viewBox="0 0 42 14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round">' +
  '<path d="M2 7h36M11 7c-2.5-3.2-6-4.5-8.5-4.5M20 7c-2.5-3.2-6-4.5-8.5-4.5M29 7c-2.5-3.2-6-4.5-8.5-4.5M14 7c-2.5 3.2-6 4.5-8.5 4.5M23 7c-2.5 3.2-6 4.5-8.5 4.5M32 7c-2.5 3.2-6 4.5-8.5 4.5"/></svg>';
const RAMA_R = RAMA.replace('class="lectura-rama"', 'class="lectura-rama lectura-rama-r"');
const VOLVER = '<img src="assets/blog/volver.svg" alt="">';
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const CONSENT_KEY = 'soyautoconocimiento.analytics-consent.v1';

const esc = s => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const fmtFecha = iso => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!m) return '';
  const mes = MESES[Number(m[2]) - 1];
  return mes ? `${Number(m[3])} ${mes} ${m[1]}` : '';
};

const track = (name, params = {}) => {
  try {
    if (localStorage.getItem(CONSENT_KEY) === 'accepted' && typeof window.gtag === 'function') {
      window.gtag('event', name, params);
    }
  } catch {}
};

const img = (src, alt = '', cls = '') => src
  ? `<img src="${esc(src)}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''} loading="lazy">`
  : '';

const meta = e => {
  const parts = [];
  const f = fmtFecha(e.fecha);
  if (f) parts.push(`<time datetime="${esc(e.fecha)}">${esc(f)}</time>`);
  if (e.minutos) parts.push(`${esc(e.minutos)} min`);
  if (e.tema) parts.push(esc(e.tema));
  return `<span class="lectura-meta">${parts.join(' · ')}</span>`;
};

const inline = (partes, texto) => {
  if (!Array.isArray(partes) || !partes.length) return esc(texto);
  return partes.map(seg => {
    if (seg.bi) return `<strong><em>${esc(seg.bi)}</em></strong>`;
    if (seg.b) return `<strong>${esc(seg.b)}</strong>`;
    if (seg.i) return `<em>${esc(seg.i)}</em>`;
    return esc(seg.t ?? '');
  }).join('');
};

const bloque = b => {
  if (!b || !b.tipo) return '';
  if (b.tipo === 'h3') return `<h3>${esc(b.texto)}</h3>`;
  if (b.tipo === 'cita') return `<blockquote>${esc(b.texto)}</blockquote>`;
  if (b.tipo === 'lista') {
    const items = Array.isArray(b.items) ? b.items.map(it => `<li>${esc(it)}</li>`).join('') : '';
    return items ? `<ul>${items}</ul>` : '';
  }
  if (b.tipo === 'img' && b.src) {
    const cap = b.pie ? `<figcaption>${esc(b.pie)}</figcaption>` : '';
    return `<figure class="lectura-fig"><img src="${esc(b.src)}" alt="${esc(b.alt || '')}" loading="lazy">${cap}</figure>`;
  }
  return `<p>${inline(b.partes, b.texto)}</p>`;
};

const cuerpo = e => (Array.isArray(e.bloques) && e.bloques.length)
  ? e.bloques.map(bloque).join('')
  : (Array.isArray(e.texto) ? e.texto.map(p => `<p>${esc(p)}</p>`).join('') : '');

const ctaDe = e => {
  if (e.cta && e.cta.texto && e.cta.destino) {
    const dest = String(e.cta.destino);
    const isExt = /^https?:\/\//i.test(dest);
    const attrs = isExt
      ? ' target="_blank" rel="noopener noreferrer"'
      : (dest === '#tucontu' ? ' data-tienda' : ` data-cta="${esc(dest)}"`);
    return `<a class="text-link" href="${esc(dest)}"${attrs}>${esc(e.cta.texto)}<span aria-hidden="true">→</span></a>`;
  }
  return '<a class="text-link" href="#tucontu" data-tienda>Ver TuconTu<span aria-hidden="true">→</span></a>';
};

const agruparCapitulos = entries => {
  const byTopic = new Map();
  for (const e of entries) {
    const t = (e.tema || 'Lecturas').trim();
    if (!byTopic.has(t)) byTopic.set(t, []);
    byTopic.get(t).push(e);
  }
  const grupos = [];
  const sueltas = [];
  for (const [tema, items] of byTopic.entries()) {
    if (items.length >= 2) grupos.push({ titulo: `${tema} · ${items.length}`, items, mostrarTema: false });
    else sueltas.push(...items);
  }
  if (grupos.length && sueltas.length) {
    grupos.push({ titulo: `Otros caminos · ${sueltas.length}`, items: sueltas, mostrarTema: true });
  } else if (!grupos.length && entries.length) {
    grupos.push({ titulo: `Lecturas · ${entries.length}`, items: entries, mostrarTema: true });
  }
  return { grupos, nTemas: byTopic.size };
};

const tarjetaRiel = (e, mostrarTema) => `<button type="button" class="lectura-card" data-leer="${esc(e.id)}">
  <span class="lectura-card-img">${img(e.imagen)}</span>
  <span class="lectura-card-copy">
    ${mostrarTema && e.tema ? `<span class="lectura-meta">${esc(e.tema)}</span>` : ''}
    <h4>${esc(e.titulo)}</h4>
    <span class="lectura-card-min">${esc(e.minutos || 1)} min</span>
  </span></button>`;

const seguirLeyendo = actual => {
  if (E.length <= 1) return '';
  const idx = E.findIndex(x => x.id === actual.id);
  const picks = [];
  const sameTopic = E.find(x => x.id !== actual.id && x.tema && x.tema === actual.tema);
  if (sameTopic) picks.push(sameTopic);
  for (let off = 1; off < E.length && picks.length < 2; off++) {
    const cand = E[(idx + off) % E.length];
    if (cand && cand.id !== actual.id && !picks.some(p => p.id === cand.id)) picks.push(cand);
  }
  if (!picks.length) return '';
  return `<section class="lectura-sigue" aria-label="Seguir leyendo">
    <h3 class="lectura-cap-titulo">${RAMA}<span>Seguir leyendo</span>${RAMA_R}</h3>
    <div class="lectura-riel">${picks.map(p => tarjetaRiel(p, true)).join('')}</div></section>`;
};

let E = [], cierre = 0, ultimaVista = '';

const lista = () => {
  if (!E.length) return '<h2>Blog</h2>';
  const lead = E[0];
  const { grupos, nTemas } = agruparCapitulos(E);
  const top = `<header class="lectura-top"><h2>Blog</h2><span class="lectura-meta">${nTemas} ${nTemas === 1 ? 'tema' : 'temas'} · ${E.length} ${E.length === 1 ? 'lectura' : 'lecturas'}</span></header>`;
  const destacada = `<button type="button" class="lectura-destacada" data-leer="${esc(lead.id)}">
    ${lead.imagen ? `<span class="lectura-dest-media">${img(lead.imagen)}</span>` : ''}
    <span class="lectura-dest-copy">
      <span class="lectura-meta">Destacada · ${esc(lead.tema || 'Blog')} · ${esc(lead.minutos || 1)} min</span>
      <h3>${esc(lead.titulo)}</h3>
      ${lead.resumen ? `<p>${esc(lead.resumen)}</p>` : ''}
    </span></button>`;
  const caps = grupos.map(g => `<section class="lectura-capitulo" aria-label="${esc(g.titulo)}">
    <h3 class="lectura-cap-titulo">${RAMA}<span>${esc(g.titulo)}</span>${RAMA_R}</h3>
    <div class="lectura-riel">${g.items.map(e => tarjetaRiel(e, g.mostrarTema)).join('')}</div></section>`).join('');
  return top + destacada + caps;
};

const entrada = e => `${img(e.imagen, '', 'lectura-hero')}${meta(e)}<h2>${esc(e.titulo)}</h2>${cuerpo(e)}
  <p class="lectura-cierre"><img src="assets/rama.svg" alt="">${ctaDe(e)}
  <button type="button" class="lectura-compartir" data-compartir>Compartir esta entrada</button></p>${seguirLeyendo(e)}`;

const barraLista = () => `<nav class="lectura-barra" aria-label="Navegación del blog">
  <button type="button" class="lectura-bar-btn" data-volver>← Volver al sitio</button>
  <span class="lectura-bar-info">${E.length} ${E.length === 1 ? 'lectura' : 'lecturas'}</span></nav>`;

const barraEntrada = () => `<nav class="lectura-barra" aria-label="Navegación del artículo">
  <button type="button" class="lectura-bar-btn" data-volver>← Blog</button>
  <button type="button" class="lectura-bar-btn lectura-bar-share" data-compartir>Compartir</button>
  <button type="button" class="lectura-bar-btn" data-salir>Salir ✕</button></nav>`;

// la URL lleva la entrada abierta (?blog=id): así se comparte y se abre directo
const urlDe = id => {
  const u = new URL(location.href);
  id ? u.searchParams.set('blog', id) : u.searchParams.delete('blog');
  return u;
};

function lee() {
  const l = history.state?.leer, e = E.find(x => x.id === l);
  document.body.classList.toggle('leyendo', !!l);
  const u = urlDe(l && e ? e.id : null);
  if (u.href !== location.href) history.replaceState(history.state, '', u);
  lectura.dataset.entrada = l && e ? e.id : '';
  // escritorio: ícono + palabra (K081); móvil: barra inferior al pulgar
  const nueva = !l && hayNueva();
  pluma.innerHTML = l ? `${VOLVER}<span>Volver</span>` : `${nueva ? LIBRO_NUEVO : LIBRO}<span>Blog</span>`;
  pluma.setAttribute('aria-label', l ? 'Volver' : (nueva ? 'Blog, hay una entrada nueva' : 'Blog'));
  clearTimeout(cierre);
  if (l) {
    lectura.innerHTML = `<div class="lectura-cuerpo">${e ? entrada(e) : lista()}</div>${e ? barraEntrada() : barraLista()}`;
    lectura.scrollTop = 0;
    const scroller = lectura.querySelector?.('.lectura-cuerpo');
    if (scroller) scroller.scrollTop = 0;
    lectura.hidden = false;
    if (velo) velo.hidden = false;
    if (e && ultimaVista !== e.id) {
      ultimaVista = e.id;
      track('view_blog_post', { post_id: e.id, topic: e.tema || '' });
    } else if (!e) {
      ultimaVista = '';
    }
    // dos cuadros después de mostrarlo: el panel parte fuera de pantalla y entra
    requestAnimationFrame(() => requestAnimationFrame(() => {
      lectura.classList.add('abierto');
      if (velo) velo.classList.add('abierto');
    }));
  } else {
    ultimaVista = '';
    lectura.classList.remove('abierto');
    if (velo) velo.classList.remove('abierto');
    cierre = setTimeout(() => {
      if (!history.state?.leer) {
        lectura.hidden = true;
        if (velo) velo.hidden = true;
      }
    }, 520);
  }
}

// el estado del sitio (sección) se conserva; solo se suma "leer"
const ve = leer => {
  history.pushState({ ...history.state, leer, directo: false }, '');
  lee();
};

const volver = () => {
  const st = history.state;
  if (!st?.leer) return;
  if (st.directo) {
    const siguiente = st.leer === 'lista' ? null : 'lista';
    history.replaceState({ ...st, leer: siguiente, directo: !!siguiente }, '');
    lee();
    return;
  }
  history.back();
};

const cerrarTodo = () => {
  const st = history.state;
  if (!st?.leer) return;
  if (!st.directo && st.leer === 'lista') {
    history.back();
    return;
  }
  history.replaceState({ ...st, leer: null, directo: false }, '');
  lee();
};

const saltarASeccion = hash => {
  const id = hash.replace(/^#/, '');
  const destino = document.getElementById(id);
  cerrarTodo();
  if (destino) destino.scrollIntoView({ behavior: 'instant', block: 'start' });
  if (location.hash === hash) dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
  else location.hash = id;
};

addEventListener('popstate', lee);
pluma.addEventListener('click', () => history.state?.leer ? volver() : ve('lista'));
velo?.addEventListener('click', cerrarTodo);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && history.state?.leer) {
    e.preventDefault();
    cerrarTodo();
  }
});

// Blog vive directamente en el header (escritorio y móvil), sin duplicarse dentro del Menú
lectura.addEventListener('click', e => {
  if (e.target.closest('[data-volver]')) return volver();
  if (e.target.closest('[data-salir]')) return cerrarTodo();

  const b = e.target.closest('[data-leer]');
  if (b) return ve(b.dataset.leer);

  const btnShare = e.target.closest('[data-compartir]');
  if (btnShare) {
    const x = E.find(y => y.id === lectura.dataset.entrada);
    if (!x) return;
    const datos = { title: x.titulo, url: urlDe(x.id).href };
    track('share_blog_post', { post_id: x.id, topic: x.tema || '' });
    if (navigator.share) {
      navigator.share(datos).catch(() => {});
    } else if (navigator.clipboard?.writeText) {
      Promise.resolve(navigator.clipboard.writeText(datos.url)).then(() => {
        const original = btnShare.textContent;
        btnShare.textContent = 'Enlace copiado';
        setTimeout(() => { btnShare.textContent = original || 'Compartir esta entrada'; }, 2200);
      }).catch(() => {});
    }
    return;
  }

  const cta = e.target.closest('[data-cta]');
  if (cta) {
    const dest = cta.dataset.cta || '';
    if (dest.startsWith('#')) {
      e.preventDefault();
      saltarASeccion(dest);
    }
    return;
  }

  if (e.target.closest('[data-tienda]')) {
    e.preventDefault();
    const tienda = document.querySelector('.stage'), destino = document.getElementById('tucontu');
    if (tienda) { tienda.style.transition = 'none'; tienda.style.opacity = '1'; }
    window.SoySaltoDirecto = true;   // preview.js y colores.js: llegada directa, sin animar el trayecto
    history.replaceState({ ...history.state, leer: null, directo: false }, '');
    lee();
    destino?.scrollIntoView({ behavior: 'instant', block: 'start' });
    if (location.hash === '#tucontu') dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
    else location.hash = 'tucontu';
    const c = document.querySelector('.cda-card[data-id="tucontu"]');
    if (c && !c.classList.contains('titulo')) c.click();
    setTimeout(() => {
      window.SoySaltoDirecto = false;
      if (tienda) { tienda.style.transition = ''; tienda.style.opacity = ''; }
    }, 500);
  }
});

fetch('blog/entradas.json')
  .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
  .then(j => {
    E = Array.isArray(j?.entradas) ? j.entradas : [];
    pluma.hidden = !E.length;
    // ?blog=id abre esa entrada: "Volver" lleva a la lista sin sacar a la persona del sitio
    const pedida = new URLSearchParams(location.search).get('blog');
    if (pedida && E.some(x => x.id === pedida) && !history.state?.leer) {
      history.replaceState({ ...history.state, leer: pedida, directo: true }, '', location.href);
    }
    lee();
  })
  .catch(() => { pluma.hidden = true; });
})();
