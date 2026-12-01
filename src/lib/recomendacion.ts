/**
 * Recomendá TijerApp: una barbería le pasa su link a otra y las dos tienen
 * descuento.
 *
 * El "código" es el slug de la barbería que recomienda:
 * `tijerapp.com/registro?ref=olgiati`. No hace falta tabla nueva: quién trajo
 * a quién queda anotado en las notas de la suscripción de la nueva, que se ven
 * y se editan en /owner/planes. El descuento se aplica a mano al registrar el
 * pago, como el resto de los cobros.
 */

export const COOKIE_RECOMENDACION = "tj-ref";
export const DIAS_COOKIE_RECOMENDACION = 30;

/** Lo que gana cada una, en porcentaje sobre un mes de su plan. */
export const DESCUENTO_RECOMENDACION = 50;

/** Un slug posible. Lo que no tenga esta forma ni se busca en la base. */
export function limpiarRef(valor: string | null | undefined): string | null {
  const ref = (valor ?? "").trim().toLowerCase();
  return /^[a-z0-9][a-z0-9-]{0,62}$/.test(ref) ? ref : null;
}

export function linkDeRecomendacion(slug: string, siteUrl = "https://tijerapp.com"): string {
  return `${siteUrl.replace(/\/$/, "")}/registro?ref=${encodeURIComponent(slug)}`;
}

/** Lo que queda escrito en la suscripción de la barbería nueva. */
export function notaDeRecomendacion(slug: string, nombre: string): string {
  return (
    `Recomendada por ${nombre} (${slug}). ` +
    `${DESCUENTO_RECOMENDACION}% off en su primer mes pago; ` +
    `cuando pague, ${nombre} tiene ${DESCUENTO_RECOMENDACION}% off en un mes.`
  );
}
