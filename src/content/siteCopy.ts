export type LocalizedCopy = { es: string; en: string };

const weddingDate = (import.meta.env.VITE_WEDDING_DATE as string | undefined)?.trim();
const formattedWeddingDate = weddingDate
  ? {
      es: new Intl.DateTimeFormat("es-AR", {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(new Date(`${weddingDate}T12:00:00Z`)),
      en: new Intl.DateTimeFormat("en", {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(new Date(`${weddingDate}T12:00:00Z`)),
    }
  : { es: "Fecha por confirmar", en: "Wedding date to be announced" };

export const defaultSiteCopy = {
  pageTitle: { es: "Greg & Pia - Lista de regalos", en: "Greg & Pia - Gift Registry" },
  headerHome: { es: "Inicio", en: "Home" },
  headerBrand: { es: "G & P", en: "G & P" },
  headerWedding: { es: "Nuestra boda", en: "Our wedding" },
  heroEyebrow: { es: "Nos casamos", en: "We’re getting married" },
  heroNames: { es: "Greg & Pia", en: "Greg & Pia" },
  heroDate: formattedWeddingDate,
  heroIntro: {
    es: "Nuestro mejor regalo es compartir este día con ustedes. Si desean hacernos un regalo, preparamos una pequeña lista de cosas que nos harán ilusión.",
    en: "Having you with us on our special day is the greatest gift. If you’d also like to give us something, we’ve put together a little collection of things that would make us happy.",
  },
  heroCta: { es: "Ver regalos", en: "Explore gifts" },
  catalogEyebrow: { es: "Elegidos con cariño", en: "Chosen with love" },
  catalogTitle: { es: "Nuestra lista de regalos", en: "Our gift registry" },
  catalogIntro: {
    es: "Pequeñas cosas para esta nueva etapa juntos.",
    en: "Little things for this next chapter together.",
  },
  catalogError: {
    es: "No se pudo cargar el catálogo del servidor. Se muestra la lista guardada localmente.",
    en: "Could not load the server catalog. Showing the saved local list.",
  },
  giftAvailable: { es: "Disponible", en: "Available" },
  giftSoldOut: { es: "Agotado", en: "Sold out" },
  giftRemaining: { es: "Quedan {count} disponibles", en: "Only {count} remaining" },
  giftAction: { es: "Regalar", en: "Give this gift" },
  checkoutClose: { es: "Cerrar", en: "Close" },
  checkoutContinue: { es: "Continuar", en: "Continue" },
  checkoutTitle: { es: "Un regalo con cariño", en: "A gift with love" },
  checkoutSandboxNotice: {
    es: "Pago de prueba: en Mercado Pago, iniciá sesión con la cuenta compradora de prueba argentina de esta aplicación, no con tu cuenta personal ni la vendedora. El email ingresado acá queda guardado en el pedido; para el pago se usa el email configurado para esa cuenta de prueba.",
    en: "Sandbox payment: sign in to Mercado Pago with this application's Argentina test buyer account, not your personal account or the test seller. The email entered here stays on your order; checkout uses the email configured for that test buyer.",
  },
  checkoutName: { es: "Tu nombre", en: "Your name" },
  checkoutEmail: { es: "Correo electrónico", en: "Email" },
  checkoutMessage: { es: "Mensaje para la pareja", en: "Message for the couple" },
  checkoutMessagePlaceholder: {
    es: "Dejanos unas palabras para recordar este momento…",
    en: "Leave us a few words to remember this moment…",
  },
  checkoutSummary: { es: "{gift} · {price}", en: "{gift} · {price}" },
  checkoutError: {
    es: "No se pudo iniciar el pago: {error}",
    en: "Could not start checkout: {error}",
  },
  checkoutConnectionError: {
    es: "No se pudo conectar con el servidor. Verificá que la API esté en funcionamiento.",
    en: "Could not connect to the server. Check that the API is running.",
  },
  checkoutPayment: { es: "Continuar al pago", en: "Continue to payment" },
  checkoutConnecting: { es: "Conectando…", en: "Connecting…" },
  footerBrand: { es: "G & P", en: "G & P" },
  footerSignoff: { es: "Con cariño, Greg y Pia", en: "With love, Greg and Pia" },
  footerAdmin: { es: "Administración", en: "Administration" },
  footerBack: { es: "Volver a la lista", en: "Back to registry" },
  paymentCheckingTitle: { es: "Confirmando tu regalo", en: "Confirming your gift" },
  paymentCheckingMessage: {
    es: "Estamos verificando el pago. Esta ventana se actualizará en cuanto quede confirmado.",
    en: "We’re verifying the payment. This window will update as soon as it’s confirmed.",
  },
  paymentSuccessTitle: { es: "¡Gracias por tu regalo!", en: "Thank you for your gift!" },
  paymentSuccessMessage: {
    es: "Tu regalo fue recibido. Gracias por acompañarnos y ser parte de este momento.",
    en: "Your gift has been received. Thank you for celebrating with us and being part of this moment.",
  },
  paymentGift: { es: "Tu regalo: {gift}", en: "Your gift: {gift}" },
  paymentPendingTitle: { es: "Pago en proceso", en: "Payment in progress" },
  paymentPendingMessage: {
    es: "Todavía no recibimos la confirmación del pago. Podés cerrar esta ventana; actualizaremos el estado cuando Mercado Pago lo confirme.",
    en: "We haven’t received payment confirmation yet. You can close this window; the status will update when Mercado Pago confirms it.",
  },
  paymentFailedTitle: { es: "El pago no se completó", en: "Payment wasn’t completed" },
  paymentFailedMessage: {
    es: "No se confirmó el pago. Podés volver a la lista e intentarlo nuevamente.",
    en: "The payment wasn’t confirmed. You can return to the registry and try again.",
  },
  paymentErrorTitle: { es: "No pudimos verificar el pago", en: "We couldn’t verify the payment" },
  paymentErrorMessage: {
    es: "No pudimos consultar el estado ahora. Volvé a cargar la página para intentarlo otra vez.",
    en: "We couldn’t check the status right now. Reload the page to try again.",
  },
  paymentClose: { es: "Cerrar", en: "Close" },
} satisfies Record<string, LocalizedCopy>;

export type SiteCopyKey = keyof typeof defaultSiteCopy;
export type SiteCopy = Record<SiteCopyKey, LocalizedCopy>;
export type CopyLanguage = "es" | "en";

export const siteCopySections: {
  title: LocalizedCopy;
  fields: { key: SiteCopyKey; label: LocalizedCopy; multiline?: boolean }[];
}[] = [
  {
    title: { es: "Encabezado y portada", en: "Header and hero" },
    fields: [
      { key: "pageTitle", label: { es: "Título de la pestaña del navegador", en: "Browser tab title" } },
      { key: "headerBrand", label: { es: "Marca del encabezado", en: "Header brand" } },
      { key: "headerHome", label: { es: "Etiqueta de inicio", en: "Home label" } },
      { key: "headerWedding", label: { es: "Texto del encabezado", en: "Header caption" } },
      { key: "heroEyebrow", label: { es: "Antetítulo", en: "Eyebrow" } },
      { key: "heroNames", label: { es: "Nombres de la pareja", en: "Couple names" } },
      { key: "heroDate", label: { es: "Fecha", en: "Date" } },
      { key: "heroIntro", label: { es: "Texto de bienvenida", en: "Welcome text" }, multiline: true },
      { key: "heroCta", label: { es: "Botón de regalos", en: "Gift button" } },
    ],
  },
  {
    title: { es: "Lista y tarjetas de regalos", en: "Registry and gift cards" },
    fields: [
      { key: "catalogEyebrow", label: { es: "Antetítulo de la lista", en: "Registry eyebrow" } },
      { key: "catalogTitle", label: { es: "Título de la lista", en: "Registry title" } },
      { key: "catalogIntro", label: { es: "Introducción de la lista", en: "Registry introduction" } },
      { key: "catalogError", label: { es: "Aviso de error del catálogo", en: "Catalog error notice" } },
      { key: "giftAvailable", label: { es: "Disponible", en: "Available" } },
      { key: "giftSoldOut", label: { es: "Agotado", en: "Sold out" } },
      { key: "giftRemaining", label: { es: "Unidades restantes ({count})", en: "Remaining units ({count})" } },
      { key: "giftAction", label: { es: "Botón de regalo", en: "Gift action button" } },
    ],
  },
  {
    title: { es: "Compra", en: "Checkout" },
    fields: [
      { key: "checkoutClose", label: { es: "Cerrar", en: "Close" } },
      { key: "checkoutContinue", label: { es: "Continuar", en: "Continue" } },
      { key: "checkoutTitle", label: { es: "Título del formulario", en: "Form title" } },
      { key: "checkoutSandboxNotice", label: { es: "Aviso de pago de prueba", en: "Sandbox payment notice" }, multiline: true },
      { key: "checkoutName", label: { es: "Campo de nombre", en: "Name field" } },
      { key: "checkoutEmail", label: { es: "Campo de correo", en: "Email field" } },
      { key: "checkoutMessage", label: { es: "Campo de mensaje", en: "Message field" } },
      { key: "checkoutMessagePlaceholder", label: { es: "Ayuda del mensaje", en: "Message placeholder" }, multiline: true },
      { key: "checkoutSummary", label: { es: "Resumen ({gift}, {price})", en: "Summary ({gift}, {price})" } },
      { key: "checkoutError", label: { es: "Error de pago ({error})", en: "Checkout error ({error})" } },
      { key: "checkoutConnectionError", label: { es: "Error de conexión", en: "Connection error" }, multiline: true },
      { key: "checkoutPayment", label: { es: "Botón de pago", en: "Payment button" } },
      { key: "checkoutConnecting", label: { es: "Estado de conexión", en: "Connecting state" } },
    ],
  },
  {
    title: { es: "Confirmación del pago", en: "Payment confirmation" },
    fields: [
      { key: "paymentCheckingTitle", label: { es: "Título de verificación", en: "Verification title" } },
      { key: "paymentCheckingMessage", label: { es: "Mensaje de verificación", en: "Verification message" }, multiline: true },
      { key: "paymentSuccessTitle", label: { es: "Título de agradecimiento", en: "Thank-you title" } },
      { key: "paymentSuccessMessage", label: { es: "Mensaje de agradecimiento", en: "Thank-you message" }, multiline: true },
      { key: "paymentGift", label: { es: "Nombre del regalo ({gift})", en: "Gift name ({gift})" } },
      { key: "paymentPendingTitle", label: { es: "Título de pago pendiente", en: "Pending payment title" } },
      { key: "paymentPendingMessage", label: { es: "Mensaje de pago pendiente", en: "Pending payment message" }, multiline: true },
      { key: "paymentFailedTitle", label: { es: "Título de pago no completado", en: "Incomplete payment title" } },
      { key: "paymentFailedMessage", label: { es: "Mensaje de pago no completado", en: "Incomplete payment message" }, multiline: true },
      { key: "paymentErrorTitle", label: { es: "Título de error de verificación", en: "Verification error title" } },
      { key: "paymentErrorMessage", label: { es: "Mensaje de error de verificación", en: "Verification error message" }, multiline: true },
      { key: "paymentClose", label: { es: "Cerrar confirmación", en: "Close confirmation" } },
    ],
  },
  {
    title: { es: "Pie de página", en: "Footer" },
    fields: [
      { key: "footerBrand", label: { es: "Marca del pie", en: "Footer brand" } },
      { key: "footerSignoff", label: { es: "Despedida", en: "Sign-off" } },
      { key: "footerAdmin", label: { es: "Acceso de administración", en: "Admin link" } },
      { key: "footerBack", label: { es: "Volver a la lista", en: "Back to registry" } },
    ],
  },
];

export function mergeSiteCopy(value: unknown): SiteCopy {
  const merged = structuredClone(defaultSiteCopy) as SiteCopy;
  if (typeof value !== "object" || value === null || Array.isArray(value)) return merged;

  for (const key of Object.keys(defaultSiteCopy) as SiteCopyKey[]) {
    const localized = (value as Record<string, unknown>)[key];
    if (typeof localized !== "object" || localized === null || Array.isArray(localized)) continue;
    const record = localized as Record<string, unknown>;
    if (typeof record.es === "string") merged[key].es = record.es;
    if (typeof record.en === "string") merged[key].en = record.en;
  }
  return merged;
}

export function getSiteText(copy: SiteCopy, key: SiteCopyKey, language: 0 | 1) {
  return copy[key][language === 0 ? "es" : "en"];
}

export function interpolateCopy(text: string, values: Record<string, string>) {
  return text.replace(/\{([a-zA-Z]+)\}/g, (placeholder, key: string) => values[key] ?? placeholder);
}

export function getGiftAvailability(copy: SiteCopy, quantity: number, language: 0 | 1) {
  if (quantity < 0) return getSiteText(copy, "giftAvailable", language);
  if (quantity === 0) return getSiteText(copy, "giftSoldOut", language);
  return interpolateCopy(getSiteText(copy, "giftRemaining", language), {
    count: String(quantity),
  });
}
