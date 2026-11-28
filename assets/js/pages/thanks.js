// Thank-you page (order "success state"): resend, copy, or clear the list once it's really sent.
import { t } from '../i18n.js';
import * as order from '../order.js';
import { h, icon, toast, page } from '../ui.js';

export function init() {
  render();
  document.addEventListener('langchange', render);
  order.subscribe(render);
}

function render() {
  const host = document.getElementById('thanks-actions');
  if (!host) return;
  const last = order.lastOrder();
  const hasList = order.count() > 0;
  const actions = [];

  if (last) {
    actions.push(h('button', {
      class: 'btn btn-wa', type: 'button',
      onclick: async () => { if ((await order.sendToWhatsApp(last.text)) === 'manual') toast(t('order.blocked')); },
    }, icon('whatsapp'), t('thanks.again')));
    actions.push(h('button', {
      class: 'btn btn-outline', type: 'button',
      onclick: async (e) => { if (await order.copyText(last.text)) { e.currentTarget.replaceChildren(icon('check'), t('order.copiedBtn')); } },
    }, t('thanks.copy')));
  }
  // Clearing is the shopper's call: we can't see whether they pressed send inside WhatsApp.
  if (last?.kind === 'list' && hasList) {
    actions.push(h('button', {
      class: 'btn btn-dark', type: 'button',
      onclick: () => { order.clear(); toast(t('thanks.cleared'), 'ok'); },
    }, icon('check'), t('thanks.clear')));
  }
  if (!last && !hasList) actions.push(h('p', { class: 'muted', text: t('thanks.noOrder') }));
  actions.push(h('a', { class: 'text-link thanks-continue', href: page('shop') }, t('thanks.continue'), icon('arrow', 'flip-rtl')));
  host.replaceChildren(...actions);
}
