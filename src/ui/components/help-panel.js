/**
 * Ayuda "Cómo funciona" (M3 · PH2, heurística 10). Panel breve sobre el radar:
 * se cierra con "Entendido", con Escape o tocando fuera. No pausa la demostración.
 */
import { h } from '../dom.js';
import { HELP_STEPS } from '../help-copy.js';

export function createHelpPanel({ onClose }) {
  const ok = h('button', { type: 'button', className: 'btn btn-primary btn-xl', onClick: onClose }, 'Entendido');
  const steps = h(
    'ol',
    { id: 'help-steps', className: 'help-steps' },
    HELP_STEPS.map((item, i) =>
      h(
        'li',
        { className: 'help-step' },
        h('span', { className: 'home-step-num', 'aria-hidden': 'true', text: String(i + 1) }),
        h('span', { text: item.title }),
      ),
    ),
  );
  const card = h(
    'div',
    { className: 'help-card' },
    h('h2', { id: 'help-title', className: 'help-title', text: 'Cómo funciona' }),
    steps,
    ok,
  );
  const element = h(
    'div',
    { className: 'help-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'help-title', 'aria-describedby': 'help-steps' },
    card,
  );

  element.addEventListener('click', (event) => {
    if (event.target === element) onClose();
  });
  element.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      ok.focus();
    }
  });

  return { element, focus: ok };
}
