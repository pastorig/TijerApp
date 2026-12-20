/**
 * Le avisa al CRM (crmsaas) que se registró una barbería, para que la notificación
 * de cuenta nueva le llegue a Bautista en el momento y no en la próxima
 * lectura programada (cada 15 minutos).
 *
 * - **No manda datos de nadie.** Sólo dice "soy TijerApp, leeme". El CRM lee
 *   lo nuevo por el exportador de siempre (`/api/crm/export`).
 * - Se autentica con `CRM_EXPORT_TOKEN`, el mismo token con el que el CRM lee
 *   esta app: ya está cargado de los dos lados, no hace falta una clave nueva.
 * - **Nunca tira ni frena el registro.** Sin token no hace nada; si el CRM no
 *   contesta en 5 segundos, se corta y se loguea. La lectura programada lo
 *   levanta igual.
 */

const DEFAULT_CRM_URL = "https://crmsaas-six-alpha.vercel.app";
const TIMEOUT_MS = 5_000;

export async function pingCrm(
  options: {
    env?: Record<string, string | undefined>;
    fetchImpl?: typeof fetch;
  } = {},
): Promise<boolean> {
  const env = options.env ?? process.env;
  const token = env.CRM_EXPORT_TOKEN?.trim();
  if (!token) return false;

  const base = (env.CRM_URL?.trim() || DEFAULT_CRM_URL).replace(/\/$/, "");
  const fetchImpl = options.fetchImpl ?? fetch;

  try {
    const response = await fetchImpl(`${base}/api/webhooks/app-ping`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ product: "tijerapp" }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) console.error("[crm-ping] el CRM respondió", response.status);
    return response.ok;
  } catch (error) {
    console.error("[crm-ping] no se pudo avisar al CRM", error instanceof Error ? error.message : error);
    return false;
  }
}
