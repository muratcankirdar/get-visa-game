import { h, toast, rand } from '../ui.js'

const NEED = 3
const TIME = 30

export function appointmentScene(ctx) {
  const { root } = ctx
  let caught = 0
  let timeLeft = TIME
  let running = true
  const timers = new Set()
  const cells = []

  const later = (fn, ms) => {
    const id = setTimeout(() => { timers.delete(id); if (running) fn() }, ms)
    timers.add(id)
    return id
  }

  const status = h('div', { class: 'status-row' },
    h('span', {}, 'Slots caught: ', h('b', { id: 'caught' }, `0 / ${NEED}`)),
    h('span', {}, 'Time: ', h('b', { id: 'time' }, `${TIME}s`)),
  )

  const grid = h('div', { class: 'cal-grid' })
  const base = new Date()
  base.setDate(base.getDate() + 45) // earliest slot is always "far"
  for (let i = 0; i < 30; i++) {
    const d = new Date(base)
    d.setDate(d.getDate() + i)
    const label = h('span', { class: 'cal-label' }, 'Full')
    const el = h('button', { class: 'cal-cell', onClick: () => clickCell(i) },
      h('span', { class: 'cal-date' }, `${d.getDate()}/${d.getMonth() + 1}`),
      label,
    )
    cells.push({ el, label, kind: 'none', expire: null })
    grid.append(el)
  }

  function setKind(c, kind, text) {
    c.kind = kind
    c.el.className = `cal-cell ${kind}`
    c.label.textContent = text
  }

  function spawn() {
    if (!running) return
    const free = cells.filter(c => c.kind === 'none')
    if (free.length) {
      const c = free[Math.floor(Math.random() * free.length)]
      const decoy = Math.random() < 0.22
      if (decoy) {
        setKind(c, 'decoy', 'Premium €150')
        c.expire = later(() => setKind(c, 'none', 'Full'), 1600)
      } else {
        setKind(c, 'slot', '1 slot!')
        const life = Math.max(420, 1000 - caught * 180)
        c.expire = later(() => {
          setKind(c, 'taken', '🤖 taken')
          later(() => setKind(c, 'none', 'Full'), 900)
        }, life)
      }
    }
    later(spawn, rand(450, 850))
  }

  function clickCell(i) {
    if (!running) return
    const c = cells[i]
    if (c.kind === 'slot') {
      clearTimeout(c.expire); timers.delete(c.expire)
      caught++
      setKind(c, 'mine', 'YOURS')
      ctx.addScore(10)
      status.querySelector('#caught').textContent = `${caught} / ${NEED}`
      toast(['Slot caught! Your hands are shaking.', 'Got one! Faster than the bot!', 'Slot! Your mother is already crying.'][caught - 1] || 'Slot!', 'good')
      if (caught >= NEED) finish(true)
    } else if (c.kind === 'decoy') {
      setKind(c, 'none', 'Full')
      ctx.addScore(-5); ctx.addMood(-5)
      toast('You paid €150 for "Premium Lounge". Still no slot.', 'bad')
    } else if (c.kind === 'taken') {
      toast('A bot took it 0.3 seconds ago.', 'bad')
    } else {
      toast('Full. Try again in 2027.')
    }
  }

  const tick = setInterval(() => {
    if (!running) return
    timeLeft--
    status.querySelector('#time').textContent = `${timeLeft}s`
    if (timeLeft <= 0) finish(false)
  }, 1000)

  function finish(success) {
    running = false
    clearInterval(tick)
    for (const id of timers) clearTimeout(id)
    const bonus = success ? Math.floor(timeLeft / 3) : 0
    if (bonus) ctx.addScore(bonus)
    if (!success) { ctx.addMood(-10); ctx.flag('late') }
    ctx.logStage('Appointment hunt', caught * 10 + bonus)

    const msg = success
      ? `You got an appointment! It is in 47 days. Your trip was in 30 days. Who cares, you GOT ONE. Speed bonus: +${bonus}.`
      : `The site crashed. No appointment. You called your cousin who "knows a guy". Appointment in 93 days. Officer mood -10.`

    root.append(
      h('div', { class: 'overlay' },
        h('div', { class: 'panel' },
          h('h2', {}, success ? '📅 Appointment secured' : '💀 Site crashed'),
          h('p', {}, msg),
          h('button', { class: 'btn primary', onClick: () => ctx.next() }, 'Continue to Document Hell →'),
        ),
      ),
    )
  }

  root.append(
    h('div', { class: 'panel' },
      h('h2', {}, '📅 Stage 1: Appointment Hunt'),
      h('p', { class: 'lead' },
        'The VFS website. 03:00 at night. Click a ', h('b', { class: 'txt-slot' }, 'green slot'),
        ' before the bots take it. Avoid the ', h('b', { class: 'txt-decoy' }, 'yellow "premium"'), ' trap.'),
      status,
      grid,
    ),
  )

  later(spawn, 600)

  return () => {
    running = false
    clearInterval(tick)
    for (const id of timers) clearTimeout(id)
  }
}
