import { h, toast, shuffle } from '../ui.js'
import { DOCUMENTS } from '../data.js'

const CARD_TIME = 4500

export function documentsScene(ctx) {
  const { root } = ctx
  const required = DOCUMENTS.filter(d => d.required)
  const traps = shuffle(DOCUMENTS.filter(d => !d.required)).slice(0, 6)
  const deck = shuffle([...required, ...traps])

  let i = 0
  let timer = null
  let locked = false
  let points = 0
  let missedRequired = 0
  let includedTraps = 0

  const counter = h('span', {}, `Card 1 / ${deck.length}`)
  const bar = h('div', { class: 'timer-bar' })
  const cardHolder = h('div', { class: 'card-holder' })

  const panel = h('div', { class: 'panel' },
    h('h2', {}, '📂 Stage 2: Document Hell'),
    h('p', { class: 'lead' },
      'The officer wants a perfect file. Include what is required. Skip what is weird. ',
      'You have a few seconds per document. Keys: ← skip, → include.'),
    h('div', { class: 'status-row' }, counter, h('span', {}, 'File points: ', h('b', { id: 'fp' }, '0'))),
    h('div', { class: 'timer-track' }, bar),
    cardHolder,
    h('div', { class: 'btn-row' },
      h('button', { class: 'btn danger', onClick: () => decide(false) }, '❌ Skip'),
      h('button', { class: 'btn good', onClick: () => decide(true) }, '✅ Include'),
    ),
  )
  root.append(panel)

  function showCard() {
    const d = deck[i]
    counter.textContent = `Card ${i + 1} / ${deck.length}`
    cardHolder.replaceChildren(
      h('div', { class: 'doc-card pop' },
        h('div', { class: 'doc-emoji' }, d.emoji),
        h('div', { class: 'doc-title' }, d.title),
        h('div', { class: 'doc-desc' }, d.desc),
      ),
    )
    bar.style.transition = 'none'
    bar.style.width = '100%'
    // force reflow, then animate
    void bar.offsetWidth
    bar.style.transition = `width ${CARD_TIME}ms linear`
    bar.style.width = '0%'
    locked = false
    timer = setTimeout(() => decide(null), CARD_TIME)
  }

  function decide(include) {
    if (locked) return
    locked = true
    clearTimeout(timer)
    const d = deck[i]
    let delta = 0
    let msg = ''
    let kind = ''

    if (include === null) {
      if (d.required) { delta = -8; missedRequired++; msg = `Too slow. You forgot "${d.title}" at home.`; kind = 'bad'; ctx.addMood(-4) }
      else { delta = 2; msg = `Too slow. Luckily "${d.title}" stayed home.`; kind = '' }
    } else if (d.required && include) {
      delta = 8; msg = 'Correct. The officer does not react.'; kind = 'good'
    } else if (d.required && !include) {
      delta = -8; missedRequired++; msg = `You skipped "${d.title}"?! That was REQUIRED.`; kind = 'bad'; ctx.addMood(-5)
    } else if (!d.required && include) {
      delta = -8; includedTraps++; msg = d.reaction; kind = 'bad'; ctx.addMood(-8); ctx.flag(d.flag)
    } else {
      delta = 4; msg = 'Wise. Nobody needs to see that.'; kind = 'good'
    }

    points += delta
    ctx.addScore(delta)
    panel.querySelector('#fp').textContent = points
    toast(msg, kind)

    const card = cardHolder.firstChild
    if (card) card.classList.add(include ? 'swipe-right' : 'swipe-left')

    i++
    timer = setTimeout(() => (i < deck.length ? showCard() : finish()), 650)
  }

  function finish() {
    if (missedRequired >= 2) ctx.flag('missing_docs')
    ctx.logStage('Document hell', points)
    const weight = (1.2 + includedTraps * 0.4).toFixed(1)
    root.append(
      h('div', { class: 'overlay' },
        h('div', { class: 'panel' },
          h('h2', {}, '📂 File submitted'),
          h('p', {}, `Your file weighs ${weight} kg. You forgot ${missedRequired} required document${missedRequired === 1 ? '' : 's'} and included ${includedTraps} thing${includedTraps === 1 ? '' : 's'} nobody asked for.`),
          h('p', { class: 'muted' }, 'The officer sighs. The sigh lasts 6 seconds.'),
          h('button', { class: 'btn primary', onClick: () => ctx.next() }, 'Continue to the Interview →'),
        ),
      ),
    )
  }

  const onKey = (e) => {
    if (e.key === 'ArrowLeft') decide(false)
    if (e.key === 'ArrowRight') decide(true)
  }
  window.addEventListener('keydown', onKey)

  showCard()

  return () => {
    clearTimeout(timer)
    window.removeEventListener('keydown', onKey)
  }
}
