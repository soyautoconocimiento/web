(function (root, factory) {
  const helpers = factory();
  if (typeof module === 'object' && module.exports) module.exports = helpers;
  else root.SoyContactLinks = helpers;
})(globalThis, function () {
  const phone = '56962391328';

  function serviceWhatsAppHref(serviceName) {
    const message = `Hola, me interesa saber más sobre: ${serviceName}`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  // Any message to Marcela's one number (used by the store, tucontu-store.js).
  function whatsAppHref(message) {
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  // the one place the number lives: any <a data-wa="message"> in a page takes its link from here
  if (typeof document === 'object') {
    const fill = () => document.querySelectorAll('a[data-wa]').forEach(a => { a.href = whatsAppHref(a.dataset.wa); });
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fill) : fill();
  }

  return { serviceWhatsAppHref, whatsAppHref };
});
