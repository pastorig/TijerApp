# Feature Specification: Turno extra por WhatsApp

**Feature Branch**: `048-turno-extra-whatsapp`
**Created**: 2026-12-07
**Status**: Draft
**Input**: Pedido de Santi (SV Barber). A veces trabaja horas extra (más tarde o a la mañana), pero no las publica en la página: si no llena esas horas, el día le queda disperso. Los clientes entran, no ven turno y se van sin preguntarle.

## User Scenarios & Testing

### User Story 1 - Día lleno: consultar por un turno extra (Priority: P1)

Un cliente entra a la reserva y elige barbero, servicio y fecha. Ese día no queda ningún horario. Hoy lo único que puede hacer es anotarse en la lista de espera, si la barbería la tiene prendida. Si no, se va. Con esta función ve además un botón "Consultar por un turno extra". El botón le abre WhatsApp con el barbero y el mensaje ya escrito.

**Why this priority**: es exactamente el caso que contó Santi: el cliente no ve turno y no pregunta.

**Independent Test**: en la demo, elegir un día sin horarios, tocar el botón y comprobar que se abre WhatsApp con el número y el mensaje correctos.

**Acceptance Scenarios**:

1. **Given** un día sin horarios y un barbero con WhatsApp cargado, **When** el cliente toca "Consultar por un turno extra", **Then** se abre WhatsApp con ese barbero y el mensaje dice la fecha, el servicio y el barbero.
2. **Given** un día sin horarios y un barbero sin WhatsApp, **When** el cliente toca el botón, **Then** el WhatsApp se abre con el número de la barbería.
3. **Given** un día sin horarios y la lista de espera prendida, **When** el cliente mira el paso de horarios, **Then** ve los dos botones: lista de espera y consulta por WhatsApp.
4. **Given** un día sin horarios y la lista de espera apagada, **When** el cliente mira el paso de horarios, **Then** ve el aviso de que no hay horarios y el botón de consulta.

---

### User Story 2 - Hay horarios, pero ninguno le sirve (Priority: P2)

El día tiene horarios libres, pero el cliente necesita otro horario: más temprano o más tarde. Debajo de los horarios ve un link chico: "¿Ninguno te sirve? Consultá por WhatsApp". Lleva al mismo destino que el botón, con el mismo mensaje.

**Why this priority**: es el caso de "a la mañana también" que contó Santi. Va en segundo lugar porque el cliente ya tiene opciones para reservar.

**Independent Test**: en la demo, elegir un día con horarios y tocar el link. Tiene que abrir WhatsApp con el mensaje correcto, sin elegir antes un horario.

**Acceptance Scenarios**:

1. **Given** un día con horarios, **When** el cliente mira la grilla, **Then** debajo ve el link. Tiene que ser discreto y no competir con los horarios.
2. **Given** el link visible, **When** el cliente lo toca, **Then** se abre WhatsApp con el barbero (o la barbería) y el mensaje dice la fecha, el servicio y el barbero.

### Edge Cases

- **Ni el barbero ni la barbería tienen WhatsApp:** no se muestra ni el botón ni el link.
- **El cliente no eligió barbero o servicio:** la grilla de horarios todavía no aparece, así que tampoco aparece la consulta.
- **"Cualquier barbero" / sin preferencia** (si la barbería lo ofrece): el mensaje va al WhatsApp de la barbería y no nombra a ningún barbero.
- **Números cargados de cualquier forma** ("2664 23-8404", "+54 9 …"): el link tiene que abrir el chat igual.
- **Barbería en modo lectura** (plan vencido), donde la reserva no toma turnos: no se ofrece la consulta. La página ya muestra que no toma turnos.

## Requirements

### Functional Requirements

- **FR-001**: Cuando el día elegido no tiene horarios disponibles, la reserva pública MUST mostrar el botón "Consultar por un turno extra". El botón aparece junto con la lista de espera, sin reemplazarla.
- **FR-002**: Cuando el día elegido tiene horarios, la reserva MUST mostrar debajo de la grilla el link "¿Ninguno te sirve? Consultá por WhatsApp", con menos peso visual que los horarios.
- **FR-003**: Los dos MUST abrir un chat de WhatsApp con el barbero elegido, o con el número de la barbería si el barbero no tiene uno.
- **FR-004**: El mensaje MUST venir escrito con la fecha (día de la semana y número), el servicio y el barbero elegidos, en castellano rioplatense y con tono cordial.
- **FR-005**: Si no hay ningún número disponible, el sistema MUST ocultar el botón y el link.
- **FR-006**: La función MUST valer para todas las barberías, sin configuración y sin cambios en la base de datos.
- **FR-007**: El botón MUST ser cómodo de tocar en el celular, con un alto mínimo de 44 px.

### Key Entities

- No hay entidades nuevas. Usa el WhatsApp del barbero, el WhatsApp de la barbería, y la fecha, el servicio y el barbero que ya eligió el cliente.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Un cliente que no encuentra horario llega al chat con el barbero en un toque, sin escribir nada.
- **SC-002**: El mensaje que recibe el barbero alcanza para contestar sin preguntar nada más: trae la fecha, el servicio y el barbero.
- **SC-003**: En un celular de 390 px, el botón y el link se ven enteros y no tapan nada de la reserva.
- **SC-004**: Santi confirma que le empiezan a llegar consultas por horarios extra.

## Assumptions

- El interruptor para apagarlo desde Configuración queda fuera de esta versión, porque necesita una migración. Si alguna barbería lo pide, se agrega después.
- No se mide cuántas veces se toca el botón: no hay forma de registrarlo sin tocar la base. La medición es lo que cuente Santi.
- Abrir WhatsApp usa el mismo mecanismo que ya usa la app para otros avisos.
