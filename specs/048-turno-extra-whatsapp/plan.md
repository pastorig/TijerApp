# Implementation Plan: Turno extra por WhatsApp

**Branch**: `048-turno-extra-whatsapp` | **Date**: 2026-12-07 | **Spec**: [spec.md](./spec.md)

## Summary

Si el cliente no encuentra un horario que le sirva, la reserva pública le ofrece
escribirle al barbero por WhatsApp con el mensaje ya armado. No toca la base ni
las APIs: es un link `api.whatsapp.com/send`, igual que los demás avisos que
manda el cliente.

## Technical Context

- Next.js 16 (App Router), React 19, TypeScript y Tailwind v4.
- Pantalla: `src/components/BookingForm.tsx`, en el paso "Horario". Los datos
  que hacen falta ya están en el cliente: `barbershop.whatsapp`,
  `selectedBarber.whatsapp`, `selectedBarberName`, `selectedService.name`,
  `selectedDate` y `availabilitySlots` (con `isAvailable`).
- La lógica pura va en `src/lib/turno-extra.ts` y se testea con un script en
  `scripts/` (la convención de `test:unit`).

## Diseño

**`src/lib/turno-extra.ts`**
- `telefonoParaTurnoExtra(barbero, barberia)`:
  - Usa el número del barbero si tiene 8 dígitos o más; si no, el de la
    barbería; si ninguno sirve, devuelve `null`.
  - Un celular argentino de 10 dígitos sin el 54 recibe el `549` adelante.
    Así anda aunque lo hayan cargado como "2664 23-8404".
- `mensajeDeTurnoExtra({ barbero, servicio, fecha, aLaBarberia })`:
  - Saluda al barbero por su nombre. Si el número es el de la barbería, dice
    "con {barbero}".
  - La fecha va con `formatDateWithWeekday`.
- `linkDeTurnoExtra(...)`: devuelve la URL de `api.whatsapp.com/send`, o
  `null`.

**UI en `BookingForm`**, solo con barbero y servicio elegidos y la carga de
horarios terminada:
- **Sin ningún horario libre** (ninguno en la grilla, o todos tachados):
  - Botón de 44 px "Consultar por un turno extra" con el ícono de WhatsApp,
    estilo secundario (borde dorado), debajo del aviso.
  - Convive con la lista de espera, que sigue siendo el primer botón.
  - Con la lista de espera apagada, va dentro de la tarjeta de "No hay turnos".
- **Con horarios libres:** link de texto chico debajo de la grilla, "¿Ninguno
  te sirve? Consultá por WhatsApp", de 44 px de alto para tocarlo cómodo.
- Los dos son un `<a target="_blank" rel="noopener noreferrer">`.
- Si el link da `null`, no se muestra nada.

## Constitution Check

- Multi-barbería: aplica a todas sin configuración. No hay nada atado a SV.
- Mobile-first: cumple con controles de 44 px y la prueba a 390 px.
- No suma dependencias ni migraciones.

## Fuera de alcance

- El interruptor en Configuración, porque necesita una migración.
- Contar cuántas veces se toca el botón.
