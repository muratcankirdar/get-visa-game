import { h, pick } from '../ui.js'
import { TRACKER_STATUS, FORUM_STORIES, CALL_RESULTS, SLEEP_RESULTS, NAZAR_RESULTS, REFRESH_LINES } from '../data.js'

export function waitingScene(ctx) {
  const { root } = ctx
  const target = 8 + Math.floor(Math.random() * 10) // passport returns on this day
  let day = 1
  let anxiety = 30
  let refreshes = 0
  let faints = 0
  let done = false

  const dayEl = h('b', {}, '1')
  const statusEl = h('div', { class: 'tracker-status' }, 'Application received at the consulate.')
  const logEl = h('div', { class: 'wait-log' })
  const anxBar = h('div', { class: 'meter-fill anx', style: { width: anxiety + '%' } })
  const actions = h('div', { class: 'actions' })

  const panel = h('div', { class: 'panel' },
    h('h2', {}, '⏳ Stage 4: The Wait'),
    h('p', { class: 'lead' }, '"15 working days." Or 45. Or "until further notice". Keep your anxiety under 100.'),
    h('div', { class: 'status-row' }, h('span', {}, 'Day ', dayEl), h('span', {}, 'Anxiety')),
    h('div', { class: 'meter' }, anxBar),
    h('div', { class: 'tracker' }, h('div', { class: 'tracker-head' }, 'VFS Global · Application Tracker'), statusEl),
    actions,
    logEl,
  )
  root.append(panel)

  const act = (label, fn) => h('button', { class: 'btn option', onClick: () => { if (!done) fn() } }, label)
  actions.append(
    act('🔄 Refresh tracker', () => {
      refreshes++
      statusEl.textContent = pick(TRACKER_STATUS)
      bump(8, pick(REFRESH_LINES))
    }),
    act('📞 Call the consulate', () => bump(12, pick(CALL_RESULTS))),
    act('🌐 Read Ekşi / Reddit', () => bump(15, pick(FORUM_STORIES))),
    act('😴 Sleep', () => bump(-22, pick(SLEEP_RESULTS))),
    act('🧿 Rub the nazar', () => {
      if (Math.random() < 0.4) { ctx.addScore(1); bump(-6, NAZAR_RESULTS[0]) }
      else bump(-2, pick(NAZAR_RESULTS.slice(1)))
    }),
  )

  function log(msg) {
    logEl.prepend(h('div', { class: 'log-line' }, h('span', { class: 'muted' }, `Day ${day}: `), msg))
    while (logEl.children.length > 6) logEl.lastChild.remove()
  }

  function bump(delta, msg) {
    anxiety = Math.max(0, Math.min(100, anxiety + delta))
    log(msg)
    if (anxiety >= 100) {
      faints++
      anxiety = 45
      ctx.addScore(-5)
      log('Anxiety 100. You fainted. Your mother brought kolonya. -5 pts.')
      day++
    }
    anxBar.style.width = anxiety + '%'
    anxBar.classList.toggle('hot', anxiety >= 70)
    day++
    dayEl.textContent = day
    if (day >= target) arrive()
  }

  function arrive() {
    done = true
    ctx.state.daysWaited = day
    if (refreshes >= 8) ctx.flag('anxiety')
    const bonus = anxiety < 40 ? 10 : anxiety < 70 ? 5 : 0
    ctx.addScore(bonus)
    ctx.logStage('The wait', bonus - faints * 5)
    statusEl.textContent = 'Decision made. Passport transferred to courier.'
    actions.replaceChildren(
      h('p', {}, `Day ${day}. The courier rings. He has your passport. He also looks like he knows something.`),
      h('p', { class: 'muted small' }, `Calm bonus: +${bonus}. Fainted ${faints} time${faints === 1 ? '' : 's'}.`),
      h('button', { class: 'btn primary big', onClick: () => ctx.next() }, '😰 Open the envelope'),
    )
  }
}
