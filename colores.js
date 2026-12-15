// Colores del Alma, la tienda entera, en una sola escena.
// Tocar una tarjeta la vuelve título, entra lo suyo y las otras
// quedan chicas abajo; tocar el título vuelve. Nada sale de aquí.
// Se monta en .cda; lo usa index.html. Datos: data.js,
// tienda/lineas.json y tienda/bienvenida.json.
(() => {
const root = document.querySelector('.cda'); if (!root) return;
const S = SITE_DATA, svc = id => S.services.concat(S.courses).find(s => s.id === id);
// la foto de cada servicio, la misma que en todo el sitio
const foto = s => window.offerImage ? offerImage(s) : s.image;
let T, A, foco = null;

// la historia de TuconTu: una lectura aparte, a pantalla completa, de
// lado, en tres páginas: la historia, la galería (todas las fotos en
// una página; tocada, una se ve de cerca) y el video. El botón dice
// adónde lleva: «Ver galería», «Ver video». ✕ o Esc la cierran y el
// video se detiene
const leer = document.body.appendChild(document.createElement('dialog'));
leer.className = 'cda-leer'; leer.setAttribute('aria-label', 'Historia de TuconTu');
function historia(h) {
  const g = h.galeria || [], sigue = ['Ver galería', 'Ver video'];
  leer.innerHTML = `<button class="cda-cerrar" aria-label="Cerrar">✕</button><div class="cda-pags">
    <div><h2>${h.titulo}</h2><p class="cda-lema">${h.lema}</p><p>${h.intro}</p>
      ${h.partes.map(p => `<p><b>${p.nombre}</b><br>${p.texto}</p>`).join('')}<p class="cda-lema">${h.cierre}</p></div>
    <div class="cda-galeria"><div>${g.map((f, i) => `<img src="${f}" alt="TuconTu, foto ${i + 1} de ${g.length}" loading="lazy">`).join('')}</div></div>
    <div><video src="${h.video}" poster="${h.portada}" controls playsinline preload="none"></video></div></div>
    <div class="cda-pie"><i class="on"></i><i></i><i></i><button class="cda-sigue">${sigue[0]} →</button></div>`;
  const pags = leer.querySelector('.cda-pags'), boton = leer.querySelector('.cda-sigue');
  pags.addEventListener('scroll', () => { const i = Math.round(pags.scrollLeft / pags.clientWidth);
    leer.querySelectorAll('.cda-pie i').forEach((p, k) => p.classList.toggle('on', k === i));
    boton.hidden = i > 1; if (i < 2) boton.textContent = sigue[i] + ' →'; }, { passive: true });
  leer.addEventListener('click', e => {
    if (e.target.closest('.cda-cerrar')) leer.close();
    if (e.target.closest('.cda-sigue')) pags.scrollBy({ left: pags.clientWidth, behavior: 'smooth' });
    const im = e.target.closest('.cda-galeria img'); if (im) { zImg.src = im.src; zImg.alt = im.alt; zoom.showModal(); } });
  leer.addEventListener('close', () => leer.querySelector('video').pause());
}

// el manual: la misma lectura, hacia abajo. Las páginas del PDF, una tras otra (en el teléfono, sin sus márgenes
// blancos); tocada, una se ve de cerca, a la altura donde se tocó. Descargar queda siempre a la vista y baja el PDF
const manual = document.body.appendChild(document.createElement('dialog'));
manual.className = 'cda-leer cda-manual'; manual.setAttribute('aria-label', 'Manual de TuconTu');
function hojas(m) {
  manual.innerHTML = `<button class="cda-cerrar" aria-label="Cerrar">✕</button><div class="cda-hojas" tabindex="0">
    <header><h2>${m.titulo}</h2><p class="cda-lema">${m.lema}</p><p>${m.intro}</p><p class="cda-autora">${m.firma}</p></header>
    ${m.paginas.map((p, i) => `<figure><img src="${p.foto}" width="1600" height="2071" loading="lazy" alt="Página ${i + 1} de ${m.paginas.length}. ${p.dice}"></figure>`).join('')}</div>
    <div class="cda-barra"><a class="cda-baja" href="${m.pdf}" download="${m.descarga}">Descargar PDF</a></div>`;
  manual.addEventListener('click', async e => {
    if (e.target.closest('.cda-cerrar')) return manual.close();
    const im = e.target.closest('.cda-hojas img'); if (!im) return;
    const r = im.getBoundingClientRect(), y = (e.clientY - r.top) / r.height;
    zImg.src = im.src; zImg.alt = im.alt; zoom.classList.add('hoja', 'cerca'); zoom.showModal();
    await zImg.decode().catch(() => {});
    // a lo ancho, desde donde empieza la letra (el margen de la hoja es el 14 %): ninguna línea parte cortada
    zCaja.scrollLeft = .12 * zCaja.scrollWidth; zCaja.scrollTop = y * zCaja.scrollHeight - zCaja.clientHeight / 2; });
}
const leeManual = () => { manual.showModal(); manual.querySelector('.cda-hojas').scrollTop = 0; };
const lee = () => { leer.showModal(); leer.querySelector('.cda-pags').scrollLeft = 0; };

function arma([{ bienvenida: b }, { lineas, historia: h, manual: m }, alg]) {
  A = alg;
  historia(h); hojas(m);
  // cada tarjeta y lo que trae adentro; abre: lo que hace tocar un ítem
  T = [
    // Terapia Floral vive en el Inicio: aquí no se repite
    { id: 'acompanamientos', n: 'Encuentros', n2: 'con sentido', l: 'Constelaciones, Tarot y Carta Astral', f: 'assets/tarjeta-consultas.jpg',
      items: S.services.filter(s => s.id !== S.hero).map(s => ({ id: s.id, n: s.title, l: s.format + ' · ' + s.duration, f: foto(s), abre: s })) },
    { id: 'cursos', n: 'Cursos', n2: 'para explorar', l: 'Astrología y Tarot', f: 'assets/tarjeta-cursos.jpg',
      items: S.courses.map(s => ({ id: s.id, n: s.title, l: s.format + ' · ' + s.requirement, f: foto(s), abre: s })) },
    { id: 'tucontu', n: 'TuconTu', n2: 'sé tú', pronto: false, l: 'Accesorios artesanales para el cabello', f: 'assets/tucontu/tarjeta-tucontu.jpg',
      items: lineas.map(x => ({ id: x.id, n: x.nombre, l: x.largo + ' cm · ' + x.linea, f: x.fotos[0],
        abre: { id: 'tucontu-' + x.id, title: 'TuconTu ' + x.nombre, heroTitle: x.nombre, description: x.arquetipo + '\n' + x.valores.join(' · '),
          format: x.largo + ' cm', duration: x.linea, image: x.fotos[0], fotos: x.fotos.slice(1), foto: true, urlAgenda: null } })) },
    { id: 'gift', n: 'Regala', n2: 'algo especial', l: 'Regala un tiempo para conocerse', f: 'assets/gift/gift-card.jpg',
      items: ['tarot', 'carta-astral', 'constelaciones'].map(id => [id, `assets/gift/gift-${id}.jpg`])
        .map(([id, f]) => ({ id: 'gift-' + id, n: svc(id).title, l: svc(id).format + ' · ' + svc(id).duration, f,
          abre: { ...svc(id), description: svc(id).regalo || svc(id).description, heroTitle: 'Regala · ' + svc(id).title, image: f, foto: true, urlAgenda: null } })) }
  ];
  // la bienvenida: una imagen quieta, sin marco ni sombra, que se funde
  // con la página; no es tarjeta ni botón, nada en ella invita a tocar
  // lo que dicen todas las tarjetas de una sección sube al título, una vez; si difieren, cada tarjeta guarda lo suyo
  T.forEach(t => { const ls = [...new Set(t.items.map(x => x.l))];
    if (t.items.length > 1 && ls.length === 1 && ls[0]) { t.d = ls[0]; t.items.forEach(x => x.l = ''); } });
  // los textos de la bienvenida que se turnan: la bajada, la pregunta y la cita con su firma
  const frases = [b.bajada, b.pregunta, b.cita && `“${b.cita}” <em class="cda-firma">${b.firma}</em>`].filter(Boolean);
  root.innerHTML = `<div class="cda-esc"><header class="cda-p cda-dest"><div class="cda-slide">
    <i class="cda-fondo"><img src="${b.foto}"${b.foto_chica ? ` srcset="${b.foto_chica} 900w, ${b.foto} 1600w" sizes="(max-width: 600px) 100vw, 1200px"` : ''} alt=""></i>
    <small>${b.antetitulo}</small><h2>${b.titulo}</h2>${frases.length > 1 ? `<p class="cda-turnos">${frases.map(f => `<span>${f}</span>`).join('')}</p>` : `<p>${b.bajada}</p>`}</div></header>
  ${rama('Autoconocimiento', 31)}${rama('La Tienda', 70)}
  <button class="cda-p cda-historia" data-historia="1"><img src="assets/rama.svg" alt="">Historia</button>
  <button class="cda-p cda-historia cda-ve-manual" data-manual="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6Z"/><path d="M14 3v4h4"/><path d="M9 11.5h6M9 14.5h6M9 17.5h4"/></svg>Manual</button>
  ${T.map(t => `<button class="cda-p cda-card${t.pronto ? ' pronto' : ''}" data-id="${t.id}"${t.pronto ? ' aria-disabled="true"' : ''} style="--f:url('${t.f}')"><img src="${t.f}" alt="">${t.pronto ? '<span class="cda-pronto" aria-hidden="true">Pronto</span>' : ''}<b>${t.n}${t.n2 ? `<em class="cda-n2"> ${t.n2}</em>` : ''}</b>${t.d ? `<small class="cda-dato">${t.d}</small>` : ''}</button>
    <div class="cda-p cda-escena" data-escena="${t.id}">${t.items.map(x => `
      <button class="cda-item" data-item="${x.id}"><img src="${x.f}" alt=""><span class="cda-sello"><b>${x.n}</b>${x.l ? `<span>${x.l}</span>` : ''}</span></button>`).join('')}</div>`).join('')}</div>`;
  // las dos frases de la bienvenida se turnan en el mismo lugar, con calma: así la bienvenida guarda alto para una
  // sola, también con el zoom de Safari. Ambas quedan para lectores de pantalla; se detiene mientras el puntero está encima
  const turnos = root.querySelector('.cda-turnos');
  // tocar el texto pasa al siguiente; también pasa solo cada 7 s
  if (turnos) { let k = 0, quieto = false; turnos.addEventListener('pointerenter', () => quieto = true); turnos.addEventListener('pointerleave', () => quieto = false);
    turnos.children[0].classList.add('on');
    const pasa = () => { turnos.children[k].classList.remove('on'); k = (k + 1) % turnos.children.length; turnos.children[k].classList.add('on'); };
    turnos.addEventListener('click', pasa);
    setInterval(() => { if (quieto || document.hidden || foco) return; pasa(); }, 7000); }
  // ?abre=cursos&item=curso-tarot-2026 llega con esa tarjeta abierta (un QR, un enlace)
  const q = new URLSearchParams(location.search);
  coloca(T.some(t => t.id === q.get('abre') && !t.pronto) ? q.get('abre') : null, q.get('item'));
}

// una rama de olivo a cada lado del nombre de una fila
const rama = (t, top) => `<p class="cda-p cda-rama" style="top:${top}%"><img src="assets/rama.svg" alt="">${t}<img src="assets/rama.svg" alt=""></p>`;

// dónde está cada tarjeta: en reposo, o con una abierta
const reposo = { acompanamientos: [38, 0, 49.3, 32], cursos: [38, 50.7, 49.3, 32], tucontu: [77, 0, 49.3, 23], gift: [77, 50.7, 49.3, 23] };
// cambiar de vista: ninguna tarjeta viaja, ni la tocada; todas se
// apagan en su lugar y aparecen ya en el suyo: nada pasa por encima
let muda;
function pon(f, item) {
  const cs = [...root.querySelectorAll('.cda-card')], otras = cs;
  clearTimeout(muda); cs.forEach(c => c.classList.remove('apaga', 'quieta', 'llega'));
  // llegada directa desde el blog: la tarjeta queda abierta de una vez, sin pasar por la tienda
  if (window.SoySaltoDirecto) { coloca(f, item); return; }
  otras.forEach(c => c.classList.add('apaga'));
  muda = setTimeout(() => { otras.forEach(c => c.classList.add('quieta')); coloca(f, item); root.offsetWidth;
    otras.forEach(c => { c.classList.remove('quieta', 'apaga'); c.classList.add('llega'); });
    muda = setTimeout(() => otras.forEach(c => c.classList.remove('llega')), 300); }, 120);
}
function coloca(f, item) {
  foco = f; root.classList.toggle('abierta', !!f); root.dataset.foco = f || '';
  const hist = [...root.querySelectorAll('.cda-historia')];
  hist.forEach(h => h.inert = f !== 'tucontu');
  // Historia y Manual viven bajo las piezas de TuconTu, al centro del aire entre ellas y las tarjetas chicas: se mide al abrir
  // no aparece hasta estar en su lugar: se mide, se pone ahí sin viajar y recién entonces aparece, suave
  hist.forEach(h => h.classList.remove('colocada'));
  if (f === 'tucontu') requestAnimationFrame(() => setTimeout(() => {
    const base = hist[0].offsetParent.getBoundingClientRect();   // su caja de referencia
    const bajo = Math.max(...[...root.querySelectorAll('[data-escena="tucontu"] .cda-item')].map(x => x.getBoundingClientRect().bottom));
    const chicas = Math.min(...[...root.querySelectorAll('.cda-card.chica')].map(x => x.getBoundingClientRect().top));
    hist.forEach(h => { h.style.transition = 'none'; h.style.top = ((bajo + chicas) / 2 - base.top) + 'px'; h.offsetWidth;
      h.style.transition = ''; h.classList.add('colocada'); }); }, 650));
  const otros = T.map(t => t.id).filter(i => i !== f);
  root.querySelectorAll('.cda-card').forEach(c => { const i = c.dataset.id;
    const r = !f ? reposo[i] : i === f ? [0, 0, 100, 9] : [83, otros.indexOf(i) * 33.8, 32.4, 17];
    c.classList.toggle('titulo', i === f); c.classList.toggle('chica', !!f && i !== f);
    c.setAttribute('aria-label', i === f ? 'Volver a Colores del Alma' : (t => t.pronto ? 'Pronto' : t.n + (t.n2 ? ' ' + t.n2 : ''))(T.find(t => t.id === i)));
    Object.assign(c.style, { top: r[0] + '%', left: r[1] + '%', width: r[2] + '%', height: r[3] + '%' }); });
  root.querySelectorAll('.cda-escena').forEach(e => { e.classList.toggle('on', e.dataset.escena === f); e.inert = e.dataset.escena !== f; });
  root.querySelector('.cda-dest').inert = !!f;
  root.querySelectorAll('.cda-item').forEach(x => x.classList.toggle('luz', !!item && x.dataset.item === item));
  // lo destacado queda al centro de su fila
  const x = item && root.querySelector(`[data-escena="${f}"] [data-item="${item}"]`);
  if (x) x.parentElement.scrollLeft = x.offsetLeft - (x.parentElement.clientWidth - x.offsetWidth) / 2;
}

root.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.historia) lee();
  else if (b.dataset.manual) leeManual();
  else if (b.dataset.abre) pon(b.dataset.abre, b.dataset.item);
  else if (b.classList.contains('pronto')) return;   // una sección que aún no abre: su cortina dice Pronto
  else if (b.dataset.id) pon(foco === b.dataset.id ? null : b.dataset.id);
  else if (b.dataset.item) { const x = T.find(t => t.id === foco).items.find(x => x.id === b.dataset.item);
    if (window.openOffer) { openOffer(x.abre, b); if (foco === 'tucontu') elige(x.abre); } }
});
// pedir un TuconTu: en su modal se eligen exactamente sus colores
// (max_colores de colores-algodon.json); recién entonces el botón
// de WhatsApp lleva el pedido. Una sola fila: el color tocado salta
// al principio y ahí se queda aunque el resto se deslice; tocado otra
// vez, vuelve a su lugar.
const caja = document.getElementById('dialog-colores'), wa = document.getElementById('dialog-whatsapp');
const claro = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 150; };
let pieza, elegidos = [];
function elige(p) { pieza = p; elegidos = []; caja.hidden = false; fotos(p); pinta(); }
// una foto de cerca: tocada, se abre a pantalla completa; tocada otra
// vez, se acerca al doble donde se tocó y se recorre con el dedo; la ×
// va en su franja, nunca sobre la foto
const zoom = document.body.appendChild(document.createElement('dialog'));
zoom.className = 'dc-zoom'; zoom.setAttribute('aria-label', 'Foto de cerca');
zoom.innerHTML = '<div class="dc-zoom-barra"><button type="button" aria-label="Cerrar">✕</button></div><div class="dc-zoom-foto"><img alt=""></div>';
const zImg = zoom.querySelector('img'), zCaja = zoom.querySelector('.dc-zoom-foto');
zoom.querySelector('button').addEventListener('click', () => zoom.close());
zImg.addEventListener('click', e => { const r = zImg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  if (!zoom.classList.toggle('cerca')) return;
  zCaja.scrollLeft = x * zCaja.scrollWidth - zCaja.clientWidth / 2; zCaja.scrollTop = y * zCaja.scrollHeight - zCaja.clientHeight / 2; });
zoom.addEventListener('close', () => zoom.classList.remove('cerca', 'hoja'));
// sus fotos: una por vista, en un marco cuadrado, se deslizan; los puntos, debajo
function fotos(p) {
  const d = caja.closest('dialog'), sitio = d.querySelector('.dialog-image'), fs = p.fotos.length ? p.fotos : [p.image];
  d.classList.add('es-tucontu');
  sitio.insertAdjacentHTML('beforeend', `<div class="dc-fotos">${fs.map((f, i) => `<div class="dc-foto" style="--f:url('${f}')"><img src="${f}" alt="${p.heroTitle}, foto ${i + 1} de ${fs.length}"></div>`).join('')}</div>`
    + (fs.length > 1 ? `<div class="dc-fotos-puntos">${fs.map((_, i) => `<button type="button" aria-label="Foto ${i + 1}"></button>`).join('')}</div>` : ''));
  const tira = sitio.querySelector('.dc-fotos'), ps = [...sitio.querySelectorAll('.dc-fotos-puntos button')];
  const marca = () => { const i = Math.round(tira.scrollLeft / (tira.clientWidth || 1)); ps.forEach((b, j) => b.setAttribute('aria-current', String(j === i))); };
  tira.addEventListener('scroll', marca, { passive: true }); marca();
  ps.forEach((b, j) => b.addEventListener('click', () => tira.scrollTo({ left: j * tira.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })));
  tira.addEventListener('click', e => { const im = e.target.closest('img'); if (!im) return; zImg.src = im.src; zImg.alt = im.alt; zoom.showModal(); });
}
function pinta() {
  const n = A.max_colores, cs = A.colores.filter(c => c.publicado !== false), lleno = elegidos.length === n;
  const col = k => A.colores.find(c => c.codigo === k), x = caja.querySelector('.dc-puntos')?.scrollLeft || 0;
  const punto = (c, i) => `<button type="button" class="dc-punto${claro(c.hex) ? ' dc-claro' : ''}" style="--c:${c.hex}" data-color="${c.codigo}"
      aria-pressed="${i >= 0}"${lleno && i < 0 ? ' aria-disabled="true"' : ''} aria-label="${i >= 0 ? 'Quitar ' : ''}${c.nombre}" title="${c.nombre}">${i >= 0 ? i + 1 : ''}</button>`;
  caja.innerHTML = `<p class="dc-pide">Elige ${n} colores <b>${elegidos.length}/${n}</b></p>
    <div class="dc-fila">${elegidos.length ? `<div class="dc-elegidos" role="group" aria-label="Elegidos">${elegidos.map((k, i) => punto(col(k), i)).join('')}</div>` : ''}
      <div class="dc-puntos" role="group" aria-label="Colores">${cs.filter(c => !elegidos.includes(c.codigo)).map(c => punto(c, -1)).join('')}</div></div>
    <p class="dc-nombres">${elegidos.map(k => col(k).nombre).join(' · ')}</p>`;
  caja.querySelector('.dc-puntos').scrollLeft = x;
  const nombres = elegidos.map(col).map(c => `${c.nombre} (${c.codigo})`).join(', ');
  wa.firstChild.textContent = 'Pedir ';
  if (lleno) { wa.href = SoyContactLinks.whatsAppHref(`Hola Marcela, quiero un ${pieza.title} de ${pieza.format} en estos colores: ${nombres}.`); wa.removeAttribute('aria-disabled'); }
  else { wa.removeAttribute('href'); wa.setAttribute('aria-disabled', 'true'); }
  wa.setAttribute('aria-label', lleno ? `Pedir ${pieza.title} por WhatsApp` : `Elige ${n} colores para pedir`);
}
caja.addEventListener('click', e => { const b = e.target.closest('[data-color]'); if (!b) return;
  const k = b.dataset.color, i = elegidos.indexOf(k);
  if (i >= 0) elegidos.splice(i, 1); else if (elegidos.length < A.max_colores) elegidos.push(k); else return;
  pinta(); caja.querySelector(`[data-color="${k}"]`)?.focus({ preventScroll: true }); });
// al cerrar, el modal vuelve a ser el de siempre
caja.closest('dialog').addEventListener('close', () => { if (caja.hidden) return;
  caja.hidden = true; caja.innerHTML = ''; wa.firstChild.textContent = 'Conversar '; wa.removeAttribute('aria-disabled');
  const d = caja.closest('dialog'); d.classList.remove('es-tucontu'); d.querySelectorAll('.dc-fotos, .dc-fotos-puntos').forEach(e => e.remove()); });
addEventListener('keydown', e => { if (e.key === 'Escape' && foco && !document.querySelector('dialog[open]')) pon(null); });
// al irse de la sección, todo vuelve a su lugar
new IntersectionObserver(([e]) => { if (T && !e.isIntersecting) coloca(null); })
  .observe(root.closest('section') || root);

Promise.all(['tienda/bienvenida.json', 'tienda/lineas.json', 'tienda/colores-algodon.json'].map(u => fetch(u).then(r => r.json()))).then(arma);
})();
