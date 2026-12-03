import { h } from '../ui.js'

export function titleScene(ctx) {
  const { root, state } = ctx

  const history = state.attempts > 0
    ? h('p', { class: 'muted small' },
        `Previous attempts: ${state.attempts} · Fees paid: €${state.feesPaid} · Approvals: ${state.approvals}`)
    : null

  root.append(
    h('div', { class: 'panel title-panel' },
      h('div', { class: 'title-art' }, '🇹🇷 ✈️ 🇳🇱'),
      h('h1', {}, 'Schengen Quest'),
      h('h2', { class: 'subtitle' }, 'Amsterdam or Bust'),
      h('p', { class: 'lead' },
        'You live in Turkey. You want to see Amsterdam. Tulips. Bikes. Stroopwafels. ',
        'The consulate has other plans.'),
      h('ul', { class: 'stage-list' },
        h('li', {}, '📅 Stage 1: Hunt an appointment slot before the bots do.'),
        h('li', {}, '📂 Stage 2: Pick the right documents. Skip the cat photo.'),
        h('li', {}, '🗣️ Stage 3: Survive the interview.'),
        h('li', {}, '⏳ Stage 4: Wait. Refresh. Wait. Refresh.'),
      ),
      history,
      h('button', { class: 'btn primary big', onClick: () => { ctx.startAttempt(); ctx.next() } },
        `Start application (€${ctx.fee})`),
      h('p', { class: 'muted small' }, 'Fee is non-refundable. Obviously.'),
    ),
  )
}
