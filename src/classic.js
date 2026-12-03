import './style.css'
import { h, moodFace } from './ui.js'
import { titleScene } from './scenes/title.js'
import { appointmentScene } from './scenes/appointment.js'
import { documentsScene } from './scenes/documents.js'
import { interviewScene } from './scenes/interview.js'
import { waitingScene } from './scenes/waiting.js'
import { resultScene } from './scenes/result.js'

const app = document.querySelector('#app')

const SCENES = [
  { name: 'Title', fn: titleScene, hud: false },
  { name: 'Stage 1 · Appointment Hunt', fn: appointmentScene, hud: true },
  { name: 'Stage 2 · Document Hell', fn: documentsScene, hud: true },
  { name: 'Stage 3 · The Interview', fn: interviewScene, hud: true },
  { name: 'Stage 4 · The Wait', fn: waitingScene, hud: true },
  { name: 'Decision', fn: resultScene, hud: true },
]

const FEE_PER_ATTEMPT = 90 + 35 // Schengen fee + VFS "service" fee

function freshState() {
  return {
    score: 0,
    mood: 50,
    flags: new Set(),
    log: [],
    daysWaited: 0,
    attempts: Number(localStorage.getItem('visa_attempts') || 0),
    feesPaid: Number(localStorage.getItem('visa_fees') || 0),
    approvals: Number(localStorage.getItem('visa_approvals') || 0),
  }
}

let state = freshState()
let cleanup = null
let sceneIndex = 0

const hud = h('div', { class: 'hud' })
const stage = h('div', { class: 'stage' })
app.append(hud, stage)

function renderHud() {
  const s = SCENES[sceneIndex]
  hud.classList.toggle('hidden', !s.hud)
  hud.replaceChildren(
    h('span', { class: 'hud-stage' }, s.name),
    h('span', { class: 'hud-stat' }, '⭐ ', h('b', {}, state.score), ' pts'),
    h('span', { class: 'hud-stat', title: 'Officer mood' }, 'Officer ', h('b', {}, moodFace(state.mood))),
  )
}

const ctx = {
  get state() { return state },
  addScore(n) { state.score += n; renderHud() },
  addMood(n) { state.mood = Math.max(0, Math.min(100, state.mood + n)); renderHud() },
  flag(f) { if (f) state.flags.add(f) },
  logStage(name, points) { state.log.push({ name, points }) },
  next() { go(sceneIndex + 1) },
  restart() { go(0) },
  startAttempt() {
    state.attempts += 1
    state.feesPaid += FEE_PER_ATTEMPT
    localStorage.setItem('visa_attempts', state.attempts)
    localStorage.setItem('visa_fees', state.feesPaid)
  },
  recordApproval() {
    state.approvals += 1
    localStorage.setItem('visa_approvals', state.approvals)
  },
  fee: FEE_PER_ATTEMPT,
}

function go(i) {
  if (typeof cleanup === 'function') cleanup()
  cleanup = null
  if (i === 0) {
    const keep = state
    state = freshState()
    state.attempts = keep.attempts
    state.feesPaid = keep.feesPaid
    state.approvals = keep.approvals
  }
  sceneIndex = i % SCENES.length
  stage.replaceChildren()
  renderHud()
  window.scrollTo({ top: 0 })
  cleanup = SCENES[sceneIndex].fn({ ...ctx, root: stage, state }) || null
}

go(0)
