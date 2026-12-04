/**
 * ============================================================
 * PIXEL DE TIKTOK ADS
 * ============================================================
 * Lee CONFIG.TIKTOK_PIXEL_ID (js/config.js), carga el código
 * oficial del pixel de TikTok y expone `dispararEvento()` para
 * mandar eventos estándar (ViewContent, AddToCart,
 * InitiateCheckout, Contact, CompletePayment).
 *
 * Si el ID está vacío, este archivo no hace nada: no carga
 * scripts externos ni ensucia la consola.
 * ============================================================
 */

const Pixels = (function () {

  function pixelActivo() {
    return Boolean(CONFIG.TIKTOK_PIXEL_ID && String(CONFIG.TIKTOK_PIXEL_ID).trim());
  }

  function inicializar() {
    if (!pixelActivo()) return;

    /* eslint-disable */
    !function (w, d, t) {
      w.TiktokAnalyticsObject = t;
      var ttq = w[t] = w[t] || [];
      ttq.methods = ["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"];
      ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))) } };
      for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
      ttq.instance = function (t) { var e = ttq._i[t] || []; for (var n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n]); return e };
      ttq.load = function (e, n) {
        var r = "https://analytics.tiktok.com/i18n/pixel/events.js";
        ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = r;
        ttq._t = ttq._t || {}; ttq._t[e] = +new Date;
        ttq._o = ttq._o || {}; ttq._o[e] = n || {};
        var o = d.createElement("script");
        o.type = "text/javascript"; o.async = !0; o.src = r + "?sdkid=" + e + "&lib=" + t;
        var a = d.getElementsByTagName("script")[0];
        a.parentNode.insertBefore(o, a)
      };
      ttq.load(String(CONFIG.TIKTOK_PIXEL_ID).trim());
      ttq.page();
    }(window, document, "ttq");
    /* eslint-enable */
  }

  /**
   * Advanced Matching: envía el teléfono del cliente a TikTok
   * (TikTok lo cifra) para mejorar la atribución de conversiones.
   */
  function identificarUsuario(datos) {
    try {
      if (!pixelActivo() || !window.ttq || !datos || !datos.telefono) return;
      var soloDigitos = String(datos.telefono).replace(/\D/g, "");
      // 9 dígitos = celular peruano sin código de país → se agrega 51
      if (soloDigitos.length === 9) soloDigitos = "51" + soloDigitos;
      window.ttq.identify({ phone_number: "+" + soloDigitos });
    } catch (e) {
      console.warn("[Pixel TikTok] No se pudo identificar usuario:", e);
    }
  }

  /** Dispara un evento estándar de TikTok. */
  function dispararEvento(nombreEvento, datos) {
    try {
      if (!pixelActivo() || !window.ttq) return;
      var payload = Object.assign({ content_type: "product" }, datos || {});
      window.ttq.track(nombreEvento, payload);
    } catch (e) {
      console.warn("[Pixel TikTok] No se pudo disparar evento:", nombreEvento, e);
    }
  }

  return {
    inicializar,
    dispararEvento,
    identificarUsuario,
  };
})();
