/**
 * ============================================================
 * MODAL DE CHECKOUT — Lima / Provincia
 * ============================================================
 * Controla la apertura/cierre del modal, el cambio entre las
 * dos variantes de envío, las validaciones de campos, el cálculo
 * del resumen de pedido y la redirección final al WhatsApp
 * Business de la tienda con el resumen completo del pedido.
 *
 * Flujo: 1) pantalla "¿A dónde enviamos tu pedido?" (Lima /
 * Provincia)  →  2) formulario de datos + resumen  →  3) pixel
 * de conversión + redirección a WhatsApp.
 * ============================================================
 */

const CheckoutModal = (function () {

  let tipoEnvioActual = "lima";
  let cantidadActual = 1;
  let enviando = false;

  // ----------------------------------------------------------
  // Helpers de DOM
  // ----------------------------------------------------------
  function $(selector, contexto) {
    return (contexto || document).querySelector(selector);
  }
  function $all(selector, contexto) {
    return Array.from((contexto || document).querySelectorAll(selector));
  }

  function formatearMoneda(numero) {
    return "S/ " + numero.toFixed(2);
  }

  function colorElegido() {
    // Lo setea landing.js según el selector de color (por defecto "negro")
    return window.colorSeleccionadoGlobal === "blanco" ? "Blanco" : "Negro";
  }

  function obtenerPrecioUnitarioPorCantidad(cantidad) {
    if (cantidad === 2) return CONFIG.PRECIO_X2_UNIDAD;
    if (cantidad === 3) return CONFIG.PRECIO_X3_UNIDAD;
    return CONFIG.PRECIO_REGULAR;
  }

  // ----------------------------------------------------------
  // Abrir / cerrar modal
  // ----------------------------------------------------------
  function abrir(cantidad) {
    cantidadActual = cantidad || 1;
    const overlay = document.getElementById("modal-checkout-overlay");
    if (!overlay) return;

    overlay.classList.add("abierto");
    document.body.style.overflow = "hidden";

    pintarTarjetasDestino();
    mostrarPasoDestino();
  }

  function cerrar() {
    const overlay = document.getElementById("modal-checkout-overlay");
    if (!overlay) return;
    overlay.classList.remove("abierto");
    document.body.style.overflow = "";
  }

  // Paso 1: pantalla superpuesta para elegir Lima / Provincia
  function mostrarPasoDestino() {
    $("#modal-checkout-destino").style.display = "block";
    $("#modal-checkout-formulario").style.display = "none";
    $("#modal-checkout-exito").classList.remove("visible");
    modoTarjeta(true);
  }

  // Paso 2: formulario de datos para el destino elegido
  function mostrarFormulario() {
    $("#modal-checkout-destino").style.display = "none";
    $("#modal-checkout-formulario").style.display = "block";
    $("#modal-checkout-exito").classList.remove("visible");
    modoTarjeta(false);
  }

  function mostrarExito() {
    $("#modal-checkout-destino").style.display = "none";
    $("#modal-checkout-formulario").style.display = "none";
    $("#modal-checkout-exito").classList.add("visible");
    modoTarjeta(true);
  }

  // Pasos cortos (destino / éxito) se ven como tarjeta centrada
  // sobre la landing; el formulario usa la pantalla completa en mobile.
  function modoTarjeta(activo) {
    const overlay = document.getElementById("modal-checkout-overlay");
    const modal = $(".modal-checkout");
    if (overlay) overlay.classList.toggle("modal-overlay--tarjeta", activo);
    if (modal) {
      modal.classList.toggle("modal-checkout--tarjeta", activo);
      modal.scrollTop = 0;
    }
  }

  function costoDeliveryLima() {
    return Number(CONFIG.COSTO_DELIVERY_LIMA) || 0;
  }

  // Textos de las tarjetas de destino según config.js
  function pintarTarjetasDestino() {
    const sub = $("#destino-lima-subtitulo");
    if (!sub) return;
    const costo = costoDeliveryLima();
    sub.textContent = costo > 0
      ? "Delivery S/ " + costo.toFixed(costo % 1 ? 2 : 0) + " · pagas cuando recibes"
      : "Te lo llevamos a tu casa · pagas cuando recibes";
  }

  function elegirDestino(tipo) {
    mostrarFormulario();
    seleccionarTipoEnvio(tipo);
    const primerCampo = document.getElementById(tipo === "lima" ? "campo-nombre-lima" : "campo-nombre-provincia");
    // En desktop enfocamos el primer campo; en mobile no (abriría el teclado tapando todo)
    if (primerCampo && window.matchMedia("(min-width: 760px)").matches) primerCampo.focus();
  }

  // ----------------------------------------------------------
  // Cambiar entre envío a Lima / Provincia
  // ----------------------------------------------------------
  function seleccionarTipoEnvio(tipo) {
    tipoEnvioActual = tipo;

    $all(".selector-envio__opcion").forEach(function (boton) {
      boton.classList.toggle("activa", boton.getAttribute("data-tipo-envio") === tipo);
    });

    $all("[data-seccion-envio]").forEach(function (seccion) {
      seccion.classList.toggle("activa", seccion.getAttribute("data-seccion-envio") === tipo);
    });

    $("#modal-checkout-titulo-paso2").textContent =
      tipo === "lima" ? "Ingresa tus datos de entrega" : "Ingresa tus datos para envío a provincia";

    const chipTitulo = $("#destino-elegido-titulo");
    const chipIcono = $("#destino-elegido-icono");
    if (chipTitulo) chipTitulo.textContent = tipo === "lima" ? "Lima - Paga en casa" : "Provincia - Envío por Shalom";
    if (chipIcono) chipIcono.textContent = tipo === "lima" ? "🏠" : "📦";

    actualizarResumen();
    if (tipo === "lima") prepararMapaEntrega();
  }

  // ----------------------------------------------------------
  // Resumen del pedido (columna derecha del modal)
  // ----------------------------------------------------------
  function actualizarResumen() {
    const precioUnitario = obtenerPrecioUnitarioPorCantidad(cantidadActual);
    const subtotalProducto = precioUnitario * cantidadActual;

    const checkboxInstalacion = $("#campo-agrega-instalacion");
    const quiereInstalacion =
      tipoEnvioActual === "lima" && checkboxInstalacion && checkboxInstalacion.checked;
    const costoInstalacion = quiereInstalacion ? CONFIG.COSTO_INSTALACION_LIMA : 0;

    const costoDelivery = tipoEnvioActual === "lima" ? costoDeliveryLima() : 0;
    const total = subtotalProducto + costoInstalacion + costoDelivery;

    // Actualizar nombre del producto en la cabecera del resumen
    const nombreResumen = $("#resumen-producto-nombre");
    if (nombreResumen) {
      nombreResumen.textContent = CONFIG.PRODUCTO_NOMBRE;
    }

    // Actualizar precio unitario grande (el que aparece destacado arriba del resumen)
    const precioResumen = $("#resumen-producto-precio-unitario");
    if (precioResumen) {
      if (cantidadActual === 1) {
        precioResumen.textContent = formatearMoneda(precioUnitario);
      } else {
        precioResumen.textContent = formatearMoneda(precioUnitario) + " c/u";
      }
    }

    $("#resumen-linea-producto-cantidad").textContent =
      CONFIG.PRODUCTO_NOMBRE + " (" + cantidadActual + (cantidadActual === 1 ? " unidad)" : " unidades)");
    $("#resumen-linea-producto-precio").textContent = formatearMoneda(subtotalProducto);

    const lineaColor = $("#resumen-linea-color");
    if (lineaColor) {
      lineaColor.textContent = colorElegido();
    }

    const lineaInstalacion = $("#resumen-linea-instalacion");
    if (tipoEnvioActual === "lima") {
      lineaInstalacion.style.display = "flex";
      $("#resumen-linea-instalacion-precio").textContent = quiereInstalacion
        ? formatearMoneda(CONFIG.COSTO_INSTALACION_LIMA)
        : "No agregado";
    } else {
      lineaInstalacion.style.display = "none";
    }

    const lineaEnvio = $("#resumen-linea-envio-texto");
    if (tipoEnvioActual === "lima") {
      lineaEnvio.textContent = costoDelivery > 0 ? formatearMoneda(costoDelivery) : "Gratis";
    } else {
      lineaEnvio.textContent = "Pago contraentrega";
    }

    $("#resumen-total-valor").textContent = formatearMoneda(total);

    return { precioUnitario, subtotalProducto, costoInstalacion, costoDelivery, total, quiereInstalacion };
  }

  // ----------------------------------------------------------
  // Validación de campos
  // ----------------------------------------------------------
  function marcarError(input, mensaje) {
    input.classList.add("campo--error");
    const errorEl = document.querySelector('[data-error-de="' + input.id + '"]');
    if (errorEl) {
      errorEl.textContent = mensaje;
      errorEl.classList.add("visible");
    }
  }

  function limpiarError(input) {
    input.classList.remove("campo--error");
    const errorEl = document.querySelector('[data-error-de="' + input.id + '"]');
    if (errorEl) {
      errorEl.classList.remove("visible");
    }
  }

  function validarCampoRequerido(id, mensaje) {
    const input = document.getElementById(id);
    if (!input) return true;
    const valor = input.value.trim();
    if (!valor) {
      marcarError(input, mensaje || "Este campo es obligatorio");
      return false;
    }
    limpiarError(input);
    return true;
  }

  function validarWhatsapp(id) {
    const input = document.getElementById(id);
    if (!input) return true;
    const valor = input.value.trim().replace(/\s|-/g, "");
    if (!/^[0-9]{9}$/.test(valor) && !/^[0-9]{9,12}$/.test(valor)) {
      marcarError(input, "Ingresa un número de WhatsApp válido (9 dígitos)");
      return false;
    }
    limpiarError(input);
    return true;
  }

  function validarFormulario() {
    let valido = true;

    if (tipoEnvioActual === "lima") {
      if (!validarCampoRequerido("campo-nombre-lima", "Ingresa tu nombre completo")) valido = false;
      if (!validarWhatsapp("campo-whatsapp-lima")) valido = false;
      if (!validarCampoRequerido("campo-distrito", "Ingresa tu distrito")) valido = false;
      if (!validarCampoRequerido("campo-direccion", "Ingresa tu dirección exacta")) valido = false;
    } else {
      if (!validarCampoRequerido("campo-nombre-provincia", "Ingresa tu nombre completo")) valido = false;
      if (!validarCampoRequerido("campo-dni", "Ingresa tu DNI")) valido = false;
      if (!validarWhatsapp("campo-whatsapp-provincia")) valido = false;
      if (!validarCampoRequerido("campo-departamento", "Selecciona tu departamento")) valido = false;
      if (!validarCampoRequerido("campo-ciudad-destino", "Ingresa tu ciudad de destino")) valido = false;
      if (!validarCampoRequerido("campo-sede-shalom", "Ingresa la sede de Shalom más cercana")) valido = false;
    }

    return valido;
  }

  // ----------------------------------------------------------
  // Mensaje que el cliente envía al WhatsApp Business de la
  // tienda: lleva el resumen completo del pedido para que solo
  // tengas que confirmar y despachar.
  // ----------------------------------------------------------
  function armarMensajeWhatsapp(datos, resumen) {
    const lineas = [];
    lineas.push("¡Hola Plegatec Rack! 👋 Quiero confirmar mi pedido:");
    lineas.push("");
    lineas.push("🧺 *" + CONFIG.PRODUCTO_NOMBRE + "*");
    lineas.push("• Cantidad: " + cantidadActual + (cantidadActual === 1 ? " unidad" : " unidades"));
    lineas.push("• Color: " + colorElegido());
    lineas.push("• Precio: " + formatearMoneda(resumen.precioUnitario) + (cantidadActual > 1 ? " c/u" : ""));
    lineas.push("• Subtotal: " + formatearMoneda(resumen.subtotalProducto));

    if (tipoEnvioActual === "lima") {
      lineas.push("• Instalación: " +
        (resumen.quiereInstalacion ? "Sí (" + formatearMoneda(resumen.costoInstalacion) + ")" : "No"));
      lineas.push("• Delivery Lima: " +
        (resumen.costoDelivery > 0 ? formatearMoneda(resumen.costoDelivery) : "Gratis"));
      lineas.push("");
      lineas.push("🏠 *Envío a LIMA*");
      lineas.push("Nombre: " + datos.nombreCompleto);
      lineas.push("WhatsApp: " + datos.whatsapp);
      lineas.push("Distrito: " + datos.distrito);
      lineas.push("Dirección: " + datos.direccionExacta);
      if (ubicacionMaps) {
        lineas.push("Ubicación GPS: " + ubicacionMaps);
      }
    } else {
      lineas.push("");
      lineas.push("📦 *Envío a PROVINCIA (Shalom)*");
      lineas.push("Nombre: " + datos.nombreCompleto);
      lineas.push("DNI: " + datos.dni);
      lineas.push("WhatsApp: " + datos.whatsapp);
      lineas.push("Departamento: " + datos.departamento);
      lineas.push("Ciudad/Destino: " + datos.ciudadDestino);
      lineas.push("Sede Shalom: " + datos.sedeShalom);
    }

    lineas.push("");
    lineas.push("💰 *TOTAL A PAGAR: " + formatearMoneda(resumen.total) + "*");
    lineas.push("Pago contra entrega ✅");

    return lineas.join("\n");
  }

  function urlWhatsapp(mensaje) {
    // api.whatsapp.com conserva mejor los emojis que wa.me en algunos celulares
    return "https://api.whatsapp.com/send?phone=" + CONFIG.WHATSAPP_NUMERO +
      "&text=" + encodeURIComponent(mensaje);
  }

  // ----------------------------------------------------------
  // Envío del formulario
  // ----------------------------------------------------------
  function confirmarPedido() {
    if (enviando) return;

    if (!validarFormulario()) return;

    enviando = true;
    const boton = $("#btn-confirmar-pedido");
    const textoOriginal = boton.innerHTML;
    boton.disabled = true;
    boton.innerHTML = '<span>Procesando tu pedido...</span>';

    const resumen = actualizarResumen();

    let datos;
    if (tipoEnvioActual === "lima") {
      datos = {
        tipoEnvio: "lima",
        nombreCompleto: $("#campo-nombre-lima").value.trim(),
        whatsapp: $("#campo-whatsapp-lima").value.trim(),
        distrito: $("#campo-distrito").value.trim(),
        direccionExacta: $("#campo-direccion").value.trim(),
        agregaInstalacion: resumen.quiereInstalacion,
      };
    } else {
      datos = {
        tipoEnvio: "provincia",
        nombreCompleto: $("#campo-nombre-provincia").value.trim(),
        dni: $("#campo-dni").value.trim(),
        whatsapp: $("#campo-whatsapp-provincia").value.trim(),
        departamento: $("#campo-departamento").value,
        ciudadDestino: $("#campo-ciudad-destino").value.trim(),
        sedeShalom: $("#campo-sede-shalom").value.trim(),
      };
    }

    datos.cantidad = cantidadActual;
    datos.precioUnitario = resumen.precioUnitario;
    datos.costoInstalacion = resumen.costoInstalacion;
    datos.totalPagar = resumen.total;
    datos.color = colorElegido();
    datos.ubicacionMaps = (tipoEnvioActual === "lima") ? ubicacionMaps : null;

    const mensaje = armarMensajeWhatsapp(datos, resumen);
    const url = urlWhatsapp(mensaje);

    // Advanced Matching: enviar teléfono para mejorar atribución
    Pixels.identificarUsuario({ telefono: datos.whatsapp });

    // Evento de conversión en TikTok (se dispara ANTES de salir a WhatsApp)
    Pixels.dispararEvento("CompletePayment", {
      content_id: CONFIG.TIENDA_SLUG,
      content_name: CONFIG.PRODUCTO_NOMBRE,
      content_type: "product",
      quantity: cantidadActual,
      value: resumen.total,
      currency: "PEN",
    });

    // Pantalla de "te llevamos a WhatsApp" con botón de respaldo
    const linkRespaldo = document.getElementById("btn-abrir-whatsapp");
    if (linkRespaldo) linkRespaldo.href = url;
    mostrarExito();

    // Pequeña pausa para que los pixels alcancen a enviar el evento
    // antes de salir de la página, luego abrimos WhatsApp.
    setTimeout(function () {
      window.location.href = url;
      enviando = false;
      boton.disabled = false;
      boton.innerHTML = textoOriginal;
    }, 900);
  }

  // ----------------------------------------------------------
  // Inicialización de listeners (se llama una sola vez)
  // ----------------------------------------------------------
  function inicializar() {
    const overlay = document.getElementById("modal-checkout-overlay");
    if (!overlay) return;

    // Cerrar con la X
    $all("[data-cerrar-checkout]").forEach(function (el) {
      el.addEventListener("click", cerrar);
    });

    // Cerrar al hacer click fuera del modal
    overlay.addEventListener("click", function (evento) {
      if (evento.target === overlay) cerrar();
    });

    // Cerrar con tecla Escape
    document.addEventListener("keydown", function (evento) {
      if (evento.key === "Escape" && overlay.classList.contains("abierto")) {
        cerrar();
      }
    });

    // Pantalla de destino: Lima / Provincia
    $all("[data-elegir-destino]").forEach(function (tarjeta) {
      tarjeta.addEventListener("click", function () {
        elegirDestino(tarjeta.getAttribute("data-elegir-destino"));
      });
    });

    // "Cambiar" destino: vuelve a la pantalla de elección
    const btnCambiar = document.getElementById("btn-cambiar-destino");
    if (btnCambiar) btnCambiar.addEventListener("click", mostrarPasoDestino);

    // Checkbox de instalación recalcula el resumen
    const checkboxInstalacion = document.getElementById("campo-agrega-instalacion");
    if (checkboxInstalacion) {
      checkboxInstalacion.addEventListener("change", actualizarResumen);
    }

    // Checkbox "vista" de la tarjeta de instalación (fuera del formulario):
    // se mantiene sincronizado con el checkbox real del formulario en ambas
    // direcciones, para que marcar cualquiera de los dos actualice el otro.
    const checkboxInstalacionVista = document.getElementById("campo-agrega-instalacion-vista");
    if (checkboxInstalacionVista && checkboxInstalacion) {
      checkboxInstalacionVista.addEventListener("change", function () {
        checkboxInstalacion.checked = checkboxInstalacionVista.checked;
        actualizarResumen();
      });
      checkboxInstalacion.addEventListener("change", function () {
        checkboxInstalacionVista.checked = checkboxInstalacion.checked;
      });
    }

    // Botón confirmar
    const botonConfirmar = document.getElementById("btn-confirmar-pedido");
    if (botonConfirmar) {
      botonConfirmar.addEventListener("click", function (evento) {
        evento.preventDefault();
        confirmarPedido();
      });
    }

    // Quitar el error de un campo en cuanto el usuario empieza a corregirlo
    $all(".campo input, .campo select").forEach(function (input) {
      input.addEventListener("input", function () {
        limpiarError(input);
      });
    });

    // ---- Ubicación GPS (checkout de Lima) ----
    inicializarUbicacionGPS();
  }

  // Guarda el link de Google Maps de la ubicación de entrega (o null)
  let ubicacionMaps = null;
  let mapaLeaflet = null;
  let marcadorLeaflet = null;
  const LIMA_CENTRO = [-12.0464, -77.0428];

  // Link pendiente (pin movido pero NO confirmado todavía)
  let ubicacionPendiente = null;

  function actualizarUbicacionDesdeMarcador() {
    if (!marcadorLeaflet) return;
    const pos = marcadorLeaflet.getLatLng();
    const lat = pos.lat.toFixed(6);
    const lng = pos.lng.toFixed(6);
    ubicacionPendiente = "https://www.google.com/maps?q=" + lat + "," + lng;
    // Mover el pin "des-confirma": hay que confirmar de nuevo
    ubicacionMaps = null;
    const estado = document.getElementById("mapa-estado");
    const btnConf = document.getElementById("btn-confirmar-ubicacion");
    if (estado) {
      estado.textContent = "Ubicación lista — toca Confirmar";
      estado.classList.remove("mapa-entrega__estado--ok");
    }
    if (btnConf) btnConf.classList.add("mapa-entrega__confirmar--activo");
  }

  function confirmarUbicacion() {
    if (!ubicacionPendiente) {
      const estado = document.getElementById("mapa-estado");
      if (estado) estado.textContent = "Primero marca un punto en el mapa";
      return;
    }
    ubicacionMaps = ubicacionPendiente;
    const estado = document.getElementById("mapa-estado");
    const btnConf = document.getElementById("btn-confirmar-ubicacion");
    if (estado) {
      estado.textContent = "✓ Ubicación confirmada";
      estado.classList.add("mapa-entrega__estado--ok");
    }
    if (btnConf) btnConf.classList.remove("mapa-entrega__confirmar--activo");
  }

  function crearMapaEntrega() {
    const cont = document.getElementById("mapa-leaflet");
    if (!cont || mapaLeaflet || typeof L === "undefined") return;

    mapaLeaflet = L.map(cont, { attributionControl: false }).setView(LIMA_CENTRO, 12);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(mapaLeaflet);

    marcadorLeaflet = L.marker(LIMA_CENTRO, { draggable: true }).addTo(mapaLeaflet);
    marcadorLeaflet.on("dragend", actualizarUbicacionDesdeMarcador);

    // Tocar el mapa mueve el pin
    mapaLeaflet.on("click", function (e) {
      marcadorLeaflet.setLatLng(e.latlng);
      actualizarUbicacionDesdeMarcador();
    });
  }

  // Se llama al abrir el modal / entrar a Lima: crea el mapa y ajusta su tamaño
  function prepararMapaEntrega() {
    crearMapaEntrega();
    if (mapaLeaflet) {
      setTimeout(function () { mapaLeaflet.invalidateSize(); }, 200);
    }
  }

  function seleccionarResultadoBusqueda(lat, lng) {
    mapaLeaflet.setView([lat, lng], 17);
    marcadorLeaflet.setLatLng([lat, lng]);
    actualizarUbicacionDesdeMarcador();
    const lista = document.getElementById("mapa-resultados");
    if (lista) { lista.style.display = "none"; lista.innerHTML = ""; }

    // Copiar lo que el cliente tecleó en el buscador al campo "Dirección exacta"
    // SOLO si ese campo está vacío (para no pisar lo que ya haya escrito).
    const inputBuscar = document.getElementById("mapa-buscar");
    const campoDireccion = document.getElementById("campo-direccion");
    if (campoDireccion && inputBuscar && !campoDireccion.value.trim()) {
      campoDireccion.value = inputBuscar.value.trim();
      limpiarError(campoDireccion);
    }

    const estado = document.getElementById("mapa-estado");
    if (estado) estado.textContent = "Ahora ajusta el pin a tu puerta y toca Confirmar";
  }

  function buscarDireccionEnMapa() {
    const input = document.getElementById("mapa-buscar");
    const lista = document.getElementById("mapa-resultados");
    const estado = document.getElementById("mapa-estado");
    if (!input || !input.value.trim() || !mapaLeaflet) return;

    const q = encodeURIComponent(input.value.trim());
    if (estado) estado.textContent = "Buscando...";

    // Sesgo a Perú (countrycodes=pe) y priorizando Lima (viewbox),
    // varios resultados (limit=6) y direcciones detalladas (addressdetails=1).
    const viewboxLima = "&viewbox=-77.30,-11.70,-76.70,-12.40&bounded=0";
    const url =
      "https://nominatim.openstreetmap.org/search?format=json&addressdetails=1" +
      "&countrycodes=pe&limit=6" + viewboxLima + "&q=" + q;

    fetch(url, { headers: { "Accept-Language": "es" } })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (!lista) return;
        if (!data || data.length === 0) {
          lista.style.display = "none";
          lista.innerHTML = "";
          if (estado) estado.textContent = "No aparece. Busca solo la calle/distrito, o arrastra el pin a mano.";
          return;
        }
        lista.innerHTML = "";
        data.forEach(function (item) {
          const li = document.createElement("li");
          li.className = "mapa-entrega__resultado";
          li.textContent = item.display_name;
          li.addEventListener("click", function () {
            seleccionarResultadoBusqueda(parseFloat(item.lat), parseFloat(item.lon));
          });
          lista.appendChild(li);
        });
        lista.style.display = "block";
        if (estado) estado.textContent = "Toca la dirección correcta de la lista";
      })
      .catch(function () {
        if (estado) estado.textContent = "No se pudo buscar";
      });
  }

  function inicializarUbicacionGPS() {
    const btnGps = document.getElementById("btn-ubicacion-gps");
    const btnBuscar = document.getElementById("mapa-btn-buscar");
    const inputBuscar = document.getElementById("mapa-buscar");
    const estado = document.getElementById("mapa-estado");

    if (btnGps) {
      btnGps.addEventListener("click", function () {
        if (!navigator.geolocation || !mapaLeaflet) return;
        if (estado) estado.textContent = "Obteniendo tu ubicación...";
        navigator.geolocation.getCurrentPosition(
          function (pos) {
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            mapaLeaflet.setView([lat, lng], 16);
            marcadorLeaflet.setLatLng([lat, lng]);
            actualizarUbicacionDesdeMarcador();
          },
          function () {
            if (estado) estado.textContent = "No se pudo obtener (permite el acceso)";
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
      });
    }

    const btnConfirmar = document.getElementById("btn-confirmar-ubicacion");
    if (btnConfirmar) btnConfirmar.addEventListener("click", confirmarUbicacion);

    if (btnBuscar) btnBuscar.addEventListener("click", buscarDireccionEnMapa);
    if (inputBuscar) {
      inputBuscar.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); buscarDireccionEnMapa(); }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", inicializar);

  return { abrir, cerrar };
})();

window.CheckoutModal = CheckoutModal;