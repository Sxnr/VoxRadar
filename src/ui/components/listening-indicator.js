/**
 * Indicador de escucha (M2 · PH3, heurística 1): dice siempre si la app está captando la reunión.
 * Cada estado tiene su propio ícono y texto, y además cambia el borde (no depende solo del color).
 */
import { h, setText, replaceChildren } from '../dom.js';
import { icons } from '../icons.js';

export const LISTENING = Object.freeze({ ON: 'escuchando', PAUSED: 'pausa', ENDED: 'terminada' });

const COPY = {
  [LISTENING.ON]: { text: 'Escuchando', icon: icons.mic },
  [LISTENING.PAUSED]: { text: 'En pausa', icon: icons.micOff },
  [LISTENING.ENDED]: { text: 'Reunión terminada', icon: icons.micOff },
};

export function listeningState({ playing, over }) {
  if (over) return LISTENING.ENDED;
  return playing ? LISTENING.ON : LISTENING.PAUSED;
}

export function createListeningIndicator() {
  const iconSlot = h('span', { className: 'listening-icon' });
  const label = h('span', { className: 'listening-text' });
  const element = h('p', { className: 'listening', role: 'status' }, iconSlot, label);
  let current = null;

  return {
    element,
    update(state) {
      if (state === current) return;
      current = state;
      element.dataset.state = state;
      replaceChildren(iconSlot, COPY[state].icon());
      setText(label, COPY[state].text);
    },
  };
}
