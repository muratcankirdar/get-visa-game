import { h, shuffle, moodFace } from '../ui.js'
import { QUESTIONS } from '../data.js'

export function interviewScene(ctx) {
  const { root, state } = ctx
  let qi = 0
  let points = 0

  const officer = h('div', { class: 'officer' },
    h('div', { class: 'officer-face' }, moodFace(state.mood)),
    h('div', { class: 'officer-name' }, 'Officer van der Berg'),
    h('div', { class: 'muted small' }, 'Has seen 400 people today. You are number 401.'),
  )
  const qBox = h('div', { class: 'q-box' })
  const panel = h('div', { class: 'panel' },
    h('h2', {}, '🗣️ Stage 3: The Interview'),
    officer,
    qBox,
  )
  root.append(panel)

  function showQuestion() {
    const q = QUESTIONS[qi]
    qBox.replaceChildren(
      h('div', { class: 'muted small' }, `Question ${qi + 1} / ${QUESTIONS.length}`),
      h('h3', { class: 'question' }, q.q),
      h('div', { class: 'options' },
        shuffle(q.options).map(o => h('button', { class: 'btn option', onClick: () => answer(o) }, o.t)),
      ),
    )
  }

  function answer(o) {
    points += o.score
    ctx.addScore(o.score)
    ctx.addMood(o.mood)
    ctx.flag(o.flag)
    officer.querySelector('.officer-face').textContent = moodFace(state.mood)
    const tone = o.score > 0 ? 'good' : o.score < 0 ? 'bad' : ''
    qi++
    qBox.replaceChildren(
      h('div', { class: `reaction ${tone}` }, o.r),
      h('div', { class: 'muted small' }, `${o.score >= 0 ? '+' : ''}${o.score} pts · mood ${o.mood >= 0 ? '+' : ''}${o.mood}`),
      h('button', { class: 'btn primary', onClick: () => (qi < QUESTIONS.length ? showQuestion() : finish()) },
        qi < QUESTIONS.length ? 'Next question →' : 'Leave the booth →'),
    )
  }

  function finish() {
    ctx.logStage('Interview', points)
    qBox.replaceChildren(
      h('h3', {}, 'Interview over.'),
      h('p', {}, 'The officer says: "You will be notified." The officer does not say when.'),
      h('p', { class: 'muted' }, 'Your passport is now in a plastic bag with 300 other passports.'),
      h('button', { class: 'btn primary', onClick: () => ctx.next() }, 'Go home and wait →'),
    )
  }

  showQuestion()
}
