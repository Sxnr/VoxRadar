/**
 * Textos de "cómo funciona": los mismos en la pantalla de Inicio y en la ayuda del radar (M3).
 */
import { MISSED_WINDOW_MS } from '../core/history.js';

const PLACE_PHONE = { title: 'Pon el teléfono al centro de la mesa.', detail: 'Así el radar sabe dónde está cada persona.' };
const TAP_LISTEN = { title: 'Toca “Escuchar”.' };
const WHO_SPEAKS = { title: 'El punto que crece es quien está hablando.' };
const FREE_TURN = { title: '“Turno libre” te avisa cuándo puedes hablar.' };
const MISSED = { title: `“¿Qué me perdí?” muestra lo dicho en los últimos ${MISSED_WINDOW_MS / 60000} minutos.` };

/** Pasos de la pantalla de Inicio (iguales a la versión 1). */
export const HOME_STEPS = Object.freeze([PLACE_PHONE, { ...TAP_LISTEN, detail: WHO_SPEAKS.title }]);

/** Pasos del panel de ayuda del radar (solo la frase principal, para que sea breve). */
export const HELP_STEPS = Object.freeze([PLACE_PHONE, TAP_LISTEN, WHO_SPEAKS, FREE_TURN, MISSED].map(({ title }) => ({ title })));
