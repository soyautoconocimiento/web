// El blog: un panel que se despliega desde la derecha. ✎ en el header lo abre;
// ← o el "atrás" del teléfono vuelve (entrada → lista → el sitio, donde se estaba).
// Solo transiciones de CSS: el panel entra y sale, y la tienda se apaga y enciende
// en su lugar. Sin view transitions: nada se escala ni rebota.
(() => {
const pluma = document.querySelector('.blog-open'), lectura = document.querySelector('.lectura');
// el glifo del Blog: un libro abierto, trazado a mano, con dos líneas de texto en cada página
const LIBRO = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M12 7.3C9.6 5.7 6.6 5.2 3.6 5.8V18.6C6.6 18 9.6 18.4 12 20"/>' +
  '<path d="M12 7.3C14.4 5.7 17.4 5.2 20.4 5.8V18.6C17.4 18 14.4 18.4 12 20"/>' +
  '<path d="M12 7.3V20"/>' +
  '<path d="M6.2 9.6C7.4 9.2 8.6 9.3 9.6 9.8M6.2 12.6C7.4 12.2 8.6 12.3 9.6 12.8"/>' +
  '<path d="M14.4 9.8C15.4 9.3 16.6 9.2 17.8 9.6M14.4 12.8C15.4 12.3 16.6 12.2 17.8 12.6"/></svg>';
const img = src => src ? `<img src="${src}" alt="">` : '';
const meta = e => `<span class="lectura-meta">${e.minutos} min · ${e.tema}</span>`;
let E = [], cierre = 0;

const lista = () => '<h2>Blog</h2>' + E.map(e => `<button class="lectura-entrada" data-leer="${e.id}">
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
  // el libro: el mismo trazo que los símbolos del menú (color del encabezado)
  pluma.innerHTML = l ? '<img src="assets/blog/volver.svg" alt="">' : LIBRO;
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
    // un solo paso, sin etapas: la tienda ya está en TuconTu, con su tarjeta abierta, cuando el panel se retira.
    // Sin fundidos ni desplazamiento suave: nada intermedio se ve
    const tienda = document.querySelector('.stage'), destino = document.getElementById('tucontu');
    tienda.style.transition = 'none'; tienda.style.opacity = '1';
    window.SoySaltoDirecto = true;   // preview.js y colores.js: llegada directa, sin animar el trayecto
    history.replaceState({ ...history.state, leer: null }, '');
    lee();
    destino.scrollIntoView({ behavior: 'instant', block: 'start' });
    // si el hash ya es #colores, asignarlo no dispara nada: se avisa como si fuera un cambio de historia
    if (location.hash === '#colores') dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
    else location.hash = 'colores';
    const c = document.querySelector('.cda-card[data-id="tucontu"]'); if (c && !c.classList.contains('titulo')) c.click();
    setTimeout(() => { window.SoySaltoDirecto = false; tienda.style.transition = ''; tienda.style.opacity = ''; }, 500);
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
