/**
 * Consulta por un turno extra (feature 048).
 *
 * ── De dónde sale ───────────────────────────────────────────────────────────
 * Santi (SV Barber), 07/12/2026: hay días en que trabaja horas extra, más
 * tarde o a la mañana, pero no las publica en la página. Si no llega a
 * llenarlas, el día le queda disperso. Los clientes entran, no ven turno y se
 * van sin preguntarle. Con esto, el que no encuentra un horario que le sirva
 * le escribe por WhatsApp con el mensaje ya armado.
 *
 * Mismo mecanismo que la reserva: el WhatsApp lo manda el cliente desde su
 * celular, al número del barbero elegido si tiene uno propio y, si no, al de
 * la barbería.
 */
import { formatDateWithWeekday } from "@/lib/format";

/**
 * Deja el número listo para WhatsApp. Lo cargan como se lo dicen a un cliente
 * ("2664 23-8404"), sin el código de país, y así WhatsApp no encuentra el
 * chat. Diez dígitos sueltos son un celular argentino: les falta el 549. Si
 * ya trae el 54, se respeta. Con menos de 8 dígitos no es un número: `null`.
 */
function numeroParaWhatsApp(valor: string | null | undefined): string | null {
  const digitos = (valor ?? "").replace(/\D/g, "");
  // Puros ceros es un relleno ("00000000000", como el de la demo), no un número.
  if (digitos.length < 8 || /^0+$/.test(digitos)) return null;
  if (digitos.length === 10 && !digitos.startsWith("54")) return `549${digitos}`;
  return digitos;
}

/** A dónde va la consulta: al barbero si tiene número propio, si no a la barbería. */
export function telefonoParaTurnoExtra(
  whatsappDelBarbero: string | null | undefined,
  whatsappDeLaBarberia: string | null | undefined,
): { numero: string; esDeLaBarberia: boolean } | null {
  const propio = numeroParaWhatsApp(whatsappDelBarbero);
  if (propio) return { numero: propio, esDeLaBarberia: false };
  const general = numeroParaWhatsApp(whatsappDeLaBarberia);
  return general ? { numero: general, esDeLaBarberia: true } : null;
}

export function mensajeDeTurnoExtra(params: {
  barbero: string;
  servicio: string;
  /** YYYY-MM-DD */
  fecha: string;
  /** El número es el general: hay que decir con quién es el turno. */
  aLaBarberia: boolean;
}): string {
  const barbero = params.barbero.trim();
  const dia = formatDateWithWeekday(params.fecha);
  const saludo = !params.aLaBarberia && barbero ? `Hola ${barbero}!` : "Hola!";
  const conQuien = params.aLaBarberia && barbero ? ` con ${barbero}` : "";
  return (
    `${saludo} Quería un turno de ${params.servicio}${conQuien} para el ${dia}, ` +
    "pero no encontré un horario que me sirva en la página. ¿Tenés algún horario extra?"
  );
}

/** Link listo para el botón, o `null` si no hay a qué número escribir. */
export function linkDeTurnoExtra(params: {
  whatsappDelBarbero: string | null | undefined;
  whatsappDeLaBarberia: string | null | undefined;
  barbero: string;
  servicio: string;
  fecha: string;
}): string | null {
  const destino = telefonoParaTurnoExtra(
    params.whatsappDelBarbero,
    params.whatsappDeLaBarberia,
  );
  if (!destino) return null;
  const mensaje = mensajeDeTurnoExtra({
    barbero: params.barbero,
    servicio: params.servicio,
    fecha: params.fecha,
    aLaBarberia: destino.esDeLaBarberia,
  });
  // Directo a `api.whatsapp.com/send`, como la reserva: `wa.me` solo
  // redirige ahí y le suma una espera con la pestaña en blanco.
  return `https://api.whatsapp.com/send/?phone=${destino.numero}&text=${encodeURIComponent(
    mensaje,
  )}&type=phone_number&app_absent=0`;
}
