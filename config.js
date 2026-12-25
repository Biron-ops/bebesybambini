/* ============================================================
   DATOS EDITABLES — Bebesybambini
   Cambiá solo lo que está entre comillas.
   ============================================================ */
window.BB = {
  // Link de pago (Hotmart, Mercado Pago, Stripe, Gumroad...).
  // Mientras esté vacío, los botones de compra abren un mensaje por Instagram.
  linkCompra: "https://checkout.dlocalgo.com/validate/recurring/9tR2Ef7AReu3dNGmoje60WA5JrmJVSEZ",

  // Link de pago según la moneda del visitante (le gana a linkCompra).
  // Ejemplo: Mercado Pago para Argentina, y dLocal Go en linkCompra para el resto.
  //   ARS: "https://mpago.la/xxxxxx",
  linksPorMoneda: {
    ARS: "https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=63439468-76e872c3-d6c9-4dfc-bf3d-1175cdbc30e3"
  },

  // Usuario de Instagram, sin @
  instagram: "bebesybambini",

  // Precios en dólares
  precioOferta: 12,
  precioNormal: 19,

  // Último momento del precio de Reyes (hora de quien mira la web)
  finOferta: "2027-01-06T23:59:59",

  // ---------- Moneda de cada país ----------
  // La web detecta el país de quien la abre y muestra el precio convertido
  // con la cotización del día. Ponelo en false para mostrar siempre dólares.
  monedaLocal: true,

  // Opcional: precio exacto en una moneda (por ejemplo si cobrás en pesos
  // con Mercado Pago). Si está cargado, se muestra este y no el convertido.
  // Ejemplo:  ARS: { oferta: 19900, normal: 29900 },
  preciosFijos: {
    ARS: { oferta: 21102, normal: 33400 }
  },

  // Cotizaciones de respaldo (1 dólar = ...), por si no se puede bajar la del día.
  // Del 25/12/2026.
  tasasRespaldo: {
    eur: 0.934, gbp: 0.782, ars: 1630, mxn: 19.85, clp: 1014, cop: 3399,
    uyu: 41.47, pen: 3.49, brl: 5.65, pyg: 6185, bob: 11.66, crc: 443,
    dop: 60.74, gtq: 7.66
  }
};
