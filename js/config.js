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
  TIENDA_SLUG: "mrbarril",

  // ----------------------------------------------------------
  // 2. WHATSAPP DE VENTAS
  // ----------------------------------------------------------
  // Número de WhatsApp Business donde llegan los pedidos. Al
  // confirmar el formulario, el cliente es redirigido a este chat
  // con el resumen completo de su pedido ya escrito.
  // Formato: código de país + número, SIN signos "+", espacios
  // ni guiones. Ejemplo para Perú: 51987654321
  // ----------------------------------------------------------
  WHATSAPP_NUMERO: "51923757221",

  // ----------------------------------------------------------
  // 3. DATOS DEL PRODUCTO Y PRECIOS
  // ----------------------------------------------------------
  PRODUCTO_NOMBRE: "Tendedero Plegable 6 Filas",
  PRECIO_REGULAR: 150.00,
  PRECIO_TACHADO: 200.00,
  COSTO_INSTALACION_LIMA: 50.00,

  // Costo de delivery para Lima (se suma al total). Pon 0 si el
  // delivery en Lima es gratis: la tarjeta dirá "Delivery gratis".
  COSTO_DELIVERY_LIMA: 10.00,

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
  // 5. ANALYTICS / TRACKING (opcional)
  // ----------------------------------------------------------
  // Si tienes Pixel de Meta o de TikTok, pégalos aquí y se
  // dispararán automáticamente en los eventos clave (vista de
  // página, click en CTA, pedido confirmado). Déjalos vacíos
  // ("") si no los vas a usar todavía.
  META_PIXEL_ID: "2283061199194039",       // Ejemplo: "1234567890123456"
  TIKTOK_PIXEL_ID: "D97EJ73C77U29TKO6ETG",

};