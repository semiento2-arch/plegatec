/**
 * ============================================================
 * CONFIGURACIÓN DEL PROYECTO — RELLENA ESTOS CAMPOS
 * ============================================================
 * Este es el ÚNICO archivo que necesitas editar para conectar
 * la landing a tu WhatsApp de ventas y a tus pixels.
 * No necesitas tocar ningún otro archivo .js para que funcione.
 * ============================================================
 */

const CONFIG = {

  // ----------------------------------------------------------
  // 0. IDENTIFICADOR DE TIENDA (multi-tienda)
  // ----------------------------------------------------------
  // Este es el ÚNICO valor que cambia entre una landing y otra
  // cuando dupliques este proyecto para una tienda nueva.
  // Se usa como content_id en los eventos de los pixels.
  // ----------------------------------------------------------
  TIENDA_SLUG: "plegatecrack",

  // ----------------------------------------------------------
  // 2. WHATSAPP DE VENTAS
  // ----------------------------------------------------------
  // Número de WhatsApp Business donde llegan los pedidos. Al
  // confirmar el formulario, el cliente es redirigido a este chat
  // con el resumen completo de su pedido ya escrito.
  // Formato: código de país + número, SIN signos "+", espacios
  // ni guiones. Ejemplo para Perú: 51987654321
  // ----------------------------------------------------------
  WHATSAPP_NUMERO: "51928832664",

  // ----------------------------------------------------------
  // 3. DATOS DEL PRODUCTO Y PRECIOS
  // ----------------------------------------------------------
  PRODUCTO_NOMBRE: "Tendedero Plegable 6 Filas",
  PRECIO_REGULAR: 150.00,
  PRECIO_TACHADO: 200.00,
  COSTO_INSTALACION_LIMA: 50.00,

  // Costo de delivery para Lima (se suma al total). Con 0 el
  // delivery es gratis: "Gratis" aparece SOLO en el resumen final
  // del formulario y en el mensaje de WhatsApp, en ningún otro lado.
  COSTO_DELIVERY_LIMA: 0,

  // Precios por cantidad (usado en la sección de descuentos por volumen)
  PRECIO_X2_UNIDAD: 140,   // -20% dscto. (precio por unidad llevando 2)
  PRECIO_X3_UNIDAD: 135,   // -25% dscto. (precio por unidad llevando 3)

  // ----------------------------------------------------------
  // 4. STOCK / URGENCIA
  // ----------------------------------------------------------
  // El contador de "unidades restantes" en la landing es 100%
  // SIMULADO (decorativo) — no se lee de
  // ninguna base de datos. Arranca en 32 y fluctúa solo de a poquitos para
  // generar sensación de escasez, sin depender del inventario real.
  // Si quieres ajustar el valor inicial, el mínimo o el máximo,
  // edita las constantes STOCK_SIMULADO_* directamente en
  // js/landing.js (función iniciarContadorStockSimulado).
  // ----------------------------------------------------------

  // ----------------------------------------------------------
  // 5. PIXEL DE TIKTOK ADS
  // ----------------------------------------------------------
  // Pega aquí SOLO el ID de tu pixel de TikTok (lo encuentras en
  // TikTok Ads Manager → Herramientas → Eventos → Web → tu pixel).
  // Tiene 20 caracteres, letras y números. Ejemplo: "C1A2B3C4D5E6F7G8H9I0"
  //
  // Con el ID puesto, se disparan solos estos eventos:
  //   ViewContent      → al cargar la landing
  //   AddToCart        → al tocar "Pedir y pagar al recibir"
  //   InitiateCheckout → al abrir el formulario
  //   Contact          → al tocar el botón flotante de WhatsApp
  //   CompletePayment  → al confirmar el pedido (antes de abrir WhatsApp)
  //
  // Mientras esté vacío (""), no se carga ningún pixel.
  // ----------------------------------------------------------
  TIKTOK_PIXEL_ID: "",

};