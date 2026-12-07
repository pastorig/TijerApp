/**
 * Tests de la consulta por un turno extra (feature 048).
 *
 * Correr: node --experimental-strip-types --import ./scripts/register-alias.mjs scripts/test-turno-extra.ts
 */
import {
  linkDeTurnoExtra,
  mensajeDeTurnoExtra,
  telefonoParaTurnoExtra,
} from "../src/lib/turno-extra.ts";

let passed = 0;
let failed = 0;
function check(name: string, got: unknown, expected: unknown) {
  const ok = JSON.stringify(got) === JSON.stringify(expected);
  console.log(`${ok ? "✓" : "✗"} ${name}${ok ? "" : ` → esperado ${JSON.stringify(expected)}, obtenido ${JSON.stringify(got)}`}`);
  if (ok) passed++;
  else failed++;
}

// ── A qué número ───────────────────────────────────────────────────────────
check("al barbero si tiene número", telefonoParaTurnoExtra("+54 9 351 600-1111", "3571 566221"), { numero: "5493516001111", esDeLaBarberia: false });
check("a la barbería si el barbero no tiene", telefonoParaTurnoExtra("", "+5492664563745"), { numero: "5492664563745", esDeLaBarberia: true });
check("barbero con basura cae a la barbería", telefonoParaTurnoExtra("123", "+5492664563745"), { numero: "5492664563745", esDeLaBarberia: true });
check("puros ceros no es un número", telefonoParaTurnoExtra("00000000000", "+5492664563745"), { numero: "5492664563745", esDeLaBarberia: true });
check("10 dígitos sin código de país → 549", telefonoParaTurnoExtra("2664 23-8404", null), { numero: "5492664238404", esDeLaBarberia: false });
check("ninguno sirve → null", telefonoParaTurnoExtra(null, ""), null);

// ── Mensaje ───────────────────────────────────────────────────────────────
check(
  "al barbero lo saluda por el nombre",
  mensajeDeTurnoExtra({ barbero: "Santi", servicio: "Corte y barba", fecha: "2026-12-10", aLaBarberia: false }),
  "Hola Santi! Quería un turno de Corte y barba para el jueves 10/12, pero no encontré un horario que me sirva en la página. ¿Tenés algún horario extra?",
);
check(
  "a la barbería le dice con quién",
  mensajeDeTurnoExtra({ barbero: "Santi", servicio: "Corte", fecha: "2026-12-10", aLaBarberia: true }),
  "Hola! Quería un turno de Corte con Santi para el jueves 10/12, pero no encontré un horario que me sirva en la página. ¿Tenés algún horario extra?",
);

// ── Link ──────────────────────────────────────────────────────────────────
const link = linkDeTurnoExtra({ whatsappDelBarbero: "3516001111", whatsappDeLaBarberia: "", barbero: "Santi", servicio: "Corte", fecha: "2026-12-10" });
check("link a api.whatsapp.com con el número", link?.startsWith("https://api.whatsapp.com/send/?phone=5493516001111&text="), true);
check("el texto viaja codificado", decodeURIComponent(new URL(link ?? "https://x").searchParams.get("text") ?? "").includes("jueves 10/12"), true);
check("sin número → sin link", linkDeTurnoExtra({ whatsappDelBarbero: "", whatsappDeLaBarberia: null, barbero: "Santi", servicio: "Corte", fecha: "2026-12-10" }), null);

console.log(`\n${passed} ok, ${failed} fallaron`);
if (failed > 0) process.exit(1);
