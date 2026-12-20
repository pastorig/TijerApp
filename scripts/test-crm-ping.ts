/** Tests del aviso al CRM (sin red). Correr: node --experimental-strip-types --import ./scripts/register-alias.mjs scripts/test-crm-ping.ts */
import assert from "node:assert/strict";
import { pingCrm } from "../src/lib/crm-ping.ts";

type Call = { url: string; init: RequestInit };

function fakeFetch(calls: Call[], result: Response | Error): typeof fetch {
  return (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    if (result instanceof Error) throw result;
    return result;
  }) as typeof fetch;
}

// 1) Sin token no llama a nadie: no hay CRM conectado.
{
  const calls: Call[] = [];
  const ok = await pingCrm({ env: {}, fetchImpl: fakeFetch(calls, new Response(null, { status: 202 })) });
  assert.equal(ok, false);
  assert.equal(calls.length, 0);
}

// 2) Con token: POST al CRM con el token en el header y SÓLO el nombre de la
//    app en el cuerpo. Ningún dato de quien se registró.
{
  const calls: Call[] = [];
  const ok = await pingCrm({
    env: { CRM_EXPORT_TOKEN: "secreto", CRM_URL: "https://crm.test/" },
    fetchImpl: fakeFetch(calls, new Response(null, { status: 202 })),
  });
  assert.equal(ok, true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0]!.url, "https://crm.test/api/webhooks/app-ping");
  assert.equal(calls[0]!.init.method, "POST");
  assert.equal((calls[0]!.init.headers as Record<string, string>).authorization, "Bearer secreto");
  assert.deepEqual(JSON.parse(String(calls[0]!.init.body)), { product: "tijerapp" });
}

// 3) Si el CRM falla o no responde, devuelve false y NO tira: el registro no
//    puede romperse por el CRM.
{
  const originalError = console.error;
  console.error = () => {};
  try {
    const caido = await pingCrm({
      env: { CRM_EXPORT_TOKEN: "secreto" },
      fetchImpl: fakeFetch([], new Error("timeout")),
    });
    assert.equal(caido, false);
    const rechazado = await pingCrm({
      env: { CRM_EXPORT_TOKEN: "secreto" },
      fetchImpl: fakeFetch([], new Response(null, { status: 401 })),
    });
    assert.equal(rechazado, false);
  } finally {
    console.error = originalError;
  }
}

console.log("crm-ping self-test OK");
