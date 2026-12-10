/**
 * Cuánto le falta a la app instalada en el iPhone/iPad para llegar al borde de
 * abajo de la pantalla. Portado de Dentidad, donde costó 6 PRs (nov 2026).
 *
 * Con la app instalada y la barra de estado transparente (`black-translucent`),
 * iOS dibuja la página desde arriba de todo (detrás de la hora) pero calcula el
 * alto de la ventana SIN esa franja. Lo que se mide con ese alto —`100dvh`,
 * `position: fixed; bottom: 0`— termina antes del borde y queda una banda
 * vacía abajo (~60 pt). `100vh` sí mide la pantalla entera.
 *
 * - `panelCorto`: el panel tiene que pasar a medir `100vh` (modo de la franja).
 *   En un iPhone instalado va SIEMPRE, sin esperar a medir: al abrir, iOS a
 *   veces todavía no achicó la ventana y cuando la achica no avisa.
 * - `bajarFijos`: la diferencia entre `100vh` e `innerHeight`.
 *
 * Fuera de ese caso (compu, Android, Safari en una pestaña) todo da 0.
 */

/** Más que esto no es la franja de la hora: es otra cosa y no se toca. */
const MAX_GAP = 80;

function diferencia(mayor: number, menor: number): number {
  const d = Math.round(mayor - menor);
  // Uno o dos píxeles son redondeo, no el problema.
  if (!Number.isFinite(d) || d <= 2 || d > MAX_GAP) return 0;
  return d;
}

export function computeIosStandaloneGap(input: {
  standalone: boolean;
  ios?: boolean;
  /** Alto de un elemento de `100vh`. */
  fullHeight: number;
  /** Alto de un elemento de `100dvh`. */
  dynamicHeight?: number;
  /** `window.innerHeight`. */
  innerHeight: number;
}): { panelCorto: boolean; bajarFijos: number } {
  if (!input.standalone) return { panelCorto: false, bajarFijos: 0 };
  const bajarFijos = diferencia(input.fullHeight, input.innerHeight);
  const panelCorto =
    input.ios === true ||
    bajarFijos > 0 ||
    (input.dynamicHeight !== undefined && diferencia(input.fullHeight, input.dynamicHeight) > 0);
  return { panelCorto, bajarFijos };
}

/** Más que esto entre `100dvh` e `innerHeight` no son barras del navegador. */
const MAX_BARRAS = 300;

/**
 * 🔴 Chrome (y los otros navegadores que no son Safari) en el iPhone, en una
 * pestaña. Dibujan sus barras ENCIMA de la página y `100dvh` mide la pantalla
 * entera, barras incluidas: el panel (que no deja scrollear al documento, así
 * que las barras nunca se esconden) quedaba más alto que lo visible y la barra
 * de abajo de la app quedaba detrás de la de Chrome, sin poder tocarse
 * (OLGIATI, 10/12/2026). `innerHeight` sí da lo que se ve.
 *
 * Devuelve el alto que tiene que tener el panel, `null` si `100dvh` ya sirve
 * (Safari, Android, compu, la app instalada) o `undefined` si ahora no se
 * puede medir bien (teclado abierto o pantalla con zoom): se deja lo anterior.
 */
export function computeAltoVisible(input: {
  ios: boolean;
  standalone: boolean;
  /** Alto de un elemento de `100dvh`. */
  dynamicHeight: number;
  /** `window.innerHeight`. */
  innerHeight: number;
  /** `visualViewport.scale` (1 sin zoom). */
  scale?: number;
  /** Hay un campo de texto con foco: el teclado achica `innerHeight`. */
  editando?: boolean;
}): number | null | undefined {
  // La app instalada tiene su propio arreglo (`data-ios-gap`): no se toca.
  if (!input.ios || input.standalone) return null;
  if (input.editando) return undefined;
  if (input.scale !== undefined && Math.abs(input.scale - 1) > 0.01) return undefined;
  const d = Math.round(input.dynamicHeight - input.innerHeight);
  if (!Number.isFinite(d) || d <= 2 || d > MAX_BARRAS) return null;
  return Math.round(input.innerHeight);
}

/**
 * El mismo criterio, como script para el <head>: prende el modo ANTES de
 * dibujar. Si se espera a React, a veces la franja quedaba (Dentidad, 23/11).
 */
export const IOS_GAP_TEMPRANO = `try{var n=navigator,i=/iPhone|iPad|iPod/.test(n.userAgent)||(n.platform==="MacIntel"&&n.maxTouchPoints>1),s=n.standalone===true||matchMedia("(display-mode: standalone)").matches;if(i&&s)document.documentElement.setAttribute("data-ios-gap","")}catch(e){}`;

// El nivel del equipo (antes `nivelDeEquipo`) se mudó a `@/lib/rendimiento`
// (feature 045), que además mide los cuadros mientras se usa.
