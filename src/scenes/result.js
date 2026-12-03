import { h, pick, toast } from '../ui.js'
import { REFUSAL_REASONS, APPROVAL_LINES } from '../data.js'

export function resultScene(ctx) {
  const { root, state } = ctx
  const { score, mood, flags } = state

  // Chance of approval. Realistic: never 100%.
  let chance = (score - 40) / 150 + (mood - 50) / 250
  chance = Math.max(0.03, Math.min(0.9, chance))
  const roll = Math.random()
  const approved = roll < chance
  const koffie = !approved && roll < chance + 0.1 && score >= 120 // "you deserved it, but..."

  const reasons = []
  if (!approved) {
    if (koffie) reasons.push(REFUSAL_REASONS.koffie)
    reasons.push(REFUSAL_REASONS.classic)
    for (const f of flags) if (REFUSAL_REASONS[f] && reasons.length < 4) reasons.push(REFUSAL_REASONS[f])
  }
  if (approved) ctx.recordApproval()

  const breakdown = h('table', { class: 'breakdown' },
    state.log.map(l => h('tr', {}, h('td', {}, l.name), h('td', { class: 'num' }, (l.points >= 0 ? '+' : '') + l.points))),
    h('tr', { class: 'total' }, h('td', {}, 'Total visa points'), h('td', { class: 'num' }, score)),
    h('tr', {}, h('td', {}, 'Officer mood'), h('td', { class: 'num' }, `${mood} / 100`)),
    h('tr', {}, h('td', {}, 'Approval chance'), h('td', { class: 'num' }, `${Math.round(chance * 100)}%`)),
    h('tr', {}, h('td', {}, 'Days waited'), h('td', { class: 'num' }, state.daysWaited)),
    h('tr', {}, h('td', {}, 'Fees paid in total'), h('td', { class: 'num' }, `€${state.feesPaid}`)),
    h('tr', {}, h('td', {}, 'Attempts'), h('td', { class: 'num' }, state.attempts)),
  )

  const shareText = approved
    ? `I got a Schengen visa in Schengen Quest with ${score} visa points after ${state.attempts} attempt(s). Amsterdam, here I come. 🇳🇱`
    : `Rejected AGAIN in Schengen Quest (attempt ${state.attempts}, €${state.feesPaid} paid). Reason: "${reasons[reasons.length - 1]}" 🫠`

  const passport = approved
    ? h('div', { class: 'passport approved' },
        h('div', { class: 'stamp green' }, 'SCHENGEN VISA', h('small', {}, 'TYPE C · MULT · NLD')),
        h('p', { class: 'result-line' }, pick(APPROVAL_LINES)),
      )
    : h('div', { class: 'refusal' },
        h('div', { class: 'stamp red' }, 'REFUSED'),
        h('div', { class: 'refusal-head' }, 'Kingdom of the Netherlands · Consulate General · Istanbul'),
        h('p', { class: 'small' }, 'The visa application has been examined and REFUSED. This decision is based on the following reason(s):'),
        h('ul', { class: 'reasons' }, reasons.map(r => h('li', {}, h('span', { class: 'tick' }, '☒'), ' ', r))),
        h('p', { class: 'small muted' }, 'You may appeal within 4 weeks. The appeal will be examined by the same officer. Good luck.'),
      )

  root.append(
    h('div', { class: 'panel' },
      h('h2', {}, approved ? '🎉 APPROVED' : '📮 The envelope'),
      passport,
      h('details', { class: 'details', open: !approved },
        h('summary', {}, 'Score breakdown'),
        breakdown,
      ),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn primary', onClick: () => ctx.restart() },
          approved ? '✈️ Fly to Amsterdam (play again)' : `🔁 Apply again (€${ctx.fee})`),
        h('button', { class: 'btn', onClick: async () => {
          try { await navigator.clipboard.writeText(shareText); toast('Copied. Go complain on Twitter.', 'good') }
          catch { toast('Clipboard blocked. Just scream instead.', 'bad') }
        } }, '📋 Share'),
      ),
    ),
  )

  if (approved) confetti(root)
}

function confetti(root) {
  const box = h('div', { class: 'confetti' })
  const colors = ['#ff7a00', '#ffffff', '#1e4ea1', '#ffd400', '#e0245e']
  for (let i = 0; i < 80; i++) {
    box.append(h('i', { style: {
      left: Math.random() * 100 + '%',
      background: colors[i % colors.length],
      animationDelay: Math.random() * 2 + 's',
      animationDuration: 2.5 + Math.random() * 2 + 's',
    } }))
  }
  root.append(box)
}
