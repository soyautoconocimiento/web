// El blog: un panel que se despliega desde la derecha. ✎ en el header lo abre;
// ← o el "atrás" del teléfono vuelve (entrada → lista → el sitio, donde se estaba).
// Solo transiciones de CSS: el panel entra y sale, y la tienda se apaga y enciende
// en su lugar. Sin view transitions: nada se escala ni rebota.
(() => {
const pluma = document.querySelector('.blog-open'), lectura = document.querySelector('.lectura');
const img = src => src ? `<img src="${src}" alt="">` : '';
const meta = e => `<span class="lectura-meta">${e.minutos} min · ${e.tema}</span>`;
let E = [], cierre = 0;

const lista = () => '<h2>Lecturas</h2>' + E.map(e => `<button class="lectura-entrada" data-leer="${e.id}">
  ${img(e.imagen)}<h3>${e.titulo}</h3>${meta(e)}<p>${e.resumen}</p></button>`).join('');
// al final, el enlace a la tienda: vuelve a la sección de TuconTu (Colores del Alma)
const entrada = e => `${img(e.imagen)}${meta(e)}<h2>${e.titulo}</h2>${e.texto.map(p => `<p>${p}</p>`).join('')}
  <p class="lectura-cierre"><img src="assets/rama.svg" alt=""><a class="text-link" href="#colores" data-tienda>Ver TuconTu<span aria-hidden="true">→</span></a>
  <button type="button" class="lectura-compartir" data-compartir>Compartir esta entrada</button></p>`;

// la URL lleva la entrada abierta (?blog=id): así se comparte y se abre directo
const urlDe = id => { const u = new URL(location.href); id ? u.searchParams.set('blog', id) : u.searchParams.delete('blog'); return u; };

function lee() {
  const l = history.state?.leer, e = E.find(x => x.id === l);
  document.body.classList.toggle('leyendo', !!l);
  const u = urlDe(l && e ? e.id : null);
  if (u.href !== location.href) history.replaceState(history.state, '', u);
  lectura.dataset.entrada = l && e ? e.id : '';
  // el encabezado solo lleva glifos: la pluma, o la flecha para volver
  pluma.innerHTML = l ? '<img src="assets/blog/volver.svg" alt="">' : '<img src="assets/blog/pluma.svg" alt="">';
  pluma.setAttribute('aria-label', l ? 'Volver' : 'Blog');
  clearTimeout(cierre);
  if (l) {
    lectura.innerHTML = e ? entrada(e) : lista(); lectura.scrollTop = 0; lectura.hidden = false;
    // dos cuadros después de mostrarlo: el panel parte fuera de pantalla y entra
    requestAnimationFrame(() => requestAnimationFrame(() => lectura.classList.add('abierto')));
  } else {
    lectura.classList.remove('abierto');
    cierre = setTimeout(() => { if (!history.state?.leer) lectura.hidden = true; }, 520);
  }
}
// el estado del sitio (sección) se conserva; solo se suma "leer"
const ve = leer => { history.pushState({ ...history.state, leer }, ''); lee(); };
addEventListener('popstate', lee);
pluma.addEventListener('click', () => history.state?.leer ? history.back() : ve('lista'));
// en el teléfono el encabezado solo lleva Menú: Lecturas vive dentro del menú, que se cierra al abrir la lista
document.querySelector('.nav-lecturas')?.addEventListener('click', () => {
  const t = document.getElementById('menu-toggle');
  if (t?.getAttribute('aria-expanded') === 'true') t.click();
  ve('lista');
});
lectura.addEventListener('click', e => {
  const b = e.target.closest('[data-leer]'); if (b) return ve(b.dataset.leer);
  if (e.target.closest('[data-compartir]')) {
    // en el teléfono, la hoja del sistema; si no hay, se copia el enlace
    const x = E.find(y => y.id === lectura.dataset.entrada); if (!x) return;
    const datos = { title: x.titulo, url: urlDe(x.id).href };
    if (navigator.share) navigator.share(datos).catch(() => {});
    else navigator.clipboard?.writeText(datos.url);
    return;
  }
  if (e.target.closest('[data-tienda]')) {
    e.preventDefault();
    // cierra el panel sin sumar historia, y luego lleva a la sección de la tienda
    history.replaceState({ ...history.state, leer: null }, '');
    lee();
    // un solo movimiento: la tienda se desvanece, salta directo a TuconTu (sin recorrer las secciones) y vuelve
    const tienda = document.querySelector('.stage'), destino = document.getElementById('tucontu');
    tienda.style.transition = 'opacity .25s ease'; tienda.style.opacity = '0';
    setTimeout(() => {
      destino.scrollIntoView({ behavior: 'instant', block: 'start' });
      // si el hash ya es #colores, asignarlo no dispara nada: se avisa como si fuera un cambio de historia
      if (location.hash === '#colores') dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
      else location.hash = 'colores';
      requestAnimationFrame(() => { tienda.style.opacity = '1'; });
      setTimeout(() => { tienda.style.transition = ''; tienda.style.opacity = ''; }, 400);
    }, 260);
    // y abre la tarjeta TuconTu, como si se hubiera tocado en Colores del Alma (si ya está abierta, no se cierra)
    setTimeout(() => { const c = document.querySelector('.cda-card[data-id="tucontu"]'); if (c && !c.classList.contains('titulo')) c.click(); }, 700);
  }
});

fetch('blog/entradas.json').then(r => r.json()).then(j => {
  E = j.entradas; pluma.hidden = !E.length;
  // ?blog=id abre esa entrada: el estado previo se conserva y "Volver" lleva a la lista
  const pedida = new URLSearchParams(location.search).get('blog');
  if (pedida && E.some(x => x.id === pedida) && !history.state?.leer) history.replaceState({ ...history.state, leer: pedida }, '', location.href);
  lee();
});
})();
