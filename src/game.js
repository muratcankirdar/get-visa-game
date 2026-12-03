import * as THREE from 'three'
import { h, toast, moodFace, pick } from './ui.js'
import { appointmentScene } from './scenes/appointment.js'
import { documentsScene } from './scenes/documents.js'
import { interviewScene } from './scenes/interview.js'
import { waitingScene } from './scenes/waiting.js'
import { resultScene } from './scenes/result.js'

const FEE = 90 + 35

const QUEST = [
  { place: 'vfs', objective: 'Go to VFS GLOBAL (blue building) and hunt an appointment slot.', scene: appointmentScene, enter: 'Fluorescent lights. A number ticket: 847. They are serving 112.' },
  { place: 'home', objective: 'Go HOME and prepare your document file.', scene: documentsScene, enter: 'Your kitchen table. 40 papers. One stapler. No staples.' },
  { place: 'consulate', objective: 'Go to the NL CONSULATE for the interview.', scene: interviewScene, enter: 'The guard checks your bag. He finds a simit. He lets it pass.' },
  { place: 'home', objective: 'Go HOME and wait. And wait.', scene: waitingScene, enter: 'Home. The tracker page is already open on 3 devices.' },
  { place: 'ptt', objective: 'The courier dropped your passport at PTT KARGO. Go get it.', scene: resultScene, enter: 'PTT. Queue number 231. A man argues about a package from 2019.' },
]

const WRONG_PLACE = {
  vfs: ['VFS: "Do you have an appointment?" You do not.', 'VFS security guard: "Online, abi. Everything is online."'],
  home: ['You are home. You check the fridge. Nothing changed since this morning.', 'Home. You lie on the floor for a bit. It helps.'],
  consulate: ['The consulate guard: "Appointment?" You pretend to get a phone call.', 'The flag waves. The door does not open.'],
  ptt: ['PTT: "No package for you." The clerk shrugs with his whole body.', 'PTT: 40 people in line. None of them got a visa either.'],
}

export function createGame({ app, scene, city, player, actors, input, camera }) {
  // ---------- UI ----------
  const ui = h('div', { id: 'ui' })
  const hud = h('div', { class: 'hud hud3d hidden' })
  const objective = h('div', { class: 'objective hidden' })
  const prompt = h('div', { class: 'prompt hidden', onClick: () => input.queueInteract() })
  const hint = h('div', { class: 'controls-hint hidden' }, 'WASD / arrows to walk · Shift to run · E to interact')
  const overlay = h('div', { class: 'overlay3d hidden' })
  const overlayStage = h('div', { class: 'stage' })
  overlay.append(overlayStage)
  ui.append(hud, objective, prompt, hint, overlay)
  app.append(ui)

  // ---------- State ----------
  let state = freshState()
  let mode = 'title' // title | play | overlay
  let step = 0
  let cayDrunk = false
  let simitCount = 0
  let cleanup = null
  let titleAngle = 0
  const camTarget = new THREE.Vector3()
  const tmp = new THREE.Vector3()

  // Beacon over the current objective
  const beacon = new THREE.Group()
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 40, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xff7a00, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }))
  pillar.position.y = 20
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.6, 4), new THREE.MeshBasicMaterial({ color: 0xff7a00 }))
  arrow.rotation.x = Math.PI
  arrow.position.y = 5
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.2, 24), new THREE.MeshBasicMaterial({ color: 0xff7a00, transparent: true, opacity: 0.6, side: THREE.DoubleSide }))
  ring.rotation.x = -Math.PI / 2
  ring.position.y = 0.36
  beacon.add(pillar, arrow, ring)
  scene.add(beacon)
  // Compass arrow near the player
  const compass = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.0, 4), new THREE.MeshBasicMaterial({ color: 0xff7a00 }))
  compass.rotation.x = Math.PI / 2
  const compassPivot = new THREE.Group()
  compassPivot.add(compass)
  compass.position.z = -1.8
  compassPivot.position.y = 3.1
  player.group.add(compassPivot)

  function freshState() {
    return {
      score: 0, mood: 50, flags: new Set(), log: [], daysWaited: 0,
      attempts: Number(localStorage.getItem('visa_attempts') || 0),
      feesPaid: Number(localStorage.getItem('visa_fees') || 0),
      approvals: Number(localStorage.getItem('visa_approvals') || 0),
    }
  }

  function renderHud() {
    hud.replaceChildren(
      h('span', { class: 'hud-stage' }, mode === 'play' || mode === 'overlay' ? `Stage ${Math.min(step + 1, 5)} / 5` : ''),
      h('span', { class: 'hud-stat' }, '⭐ ', h('b', {}, state.score), ' pts'),
      h('span', { class: 'hud-stat' }, 'Officer ', h('b', {}, moodFace(state.mood))),
    )
  }

  const ctx = {
    get state() { return state },
    addScore(n) { state.score += n; renderHud() },
    addMood(n) { state.mood = Math.max(0, Math.min(100, state.mood + n)); renderHud() },
    flag(f) { if (f) state.flags.add(f) },
    logStage(name, points) { state.log.push({ name, points }) },
    startAttempt() {
      state.attempts += 1; state.feesPaid += FEE
      localStorage.setItem('visa_attempts', state.attempts)
      localStorage.setItem('visa_fees', state.feesPaid)
    },
    recordApproval() { state.approvals += 1; localStorage.setItem('visa_approvals', state.approvals) },
    fee: FEE,
  }

  // ---------- Title ----------
  function showTitle() {
    mode = 'title'
    input.enabled = false
    hud.classList.add('hidden'); objective.classList.add('hidden'); prompt.classList.add('hidden'); hint.classList.add('hidden')
    beacon.visible = false
    const history = state.attempts > 0
      ? h('p', { class: 'muted small' }, `Previous attempts: ${state.attempts} · Fees paid: €${state.feesPaid} · Approvals: ${state.approvals}`)
      : null
    overlayStage.replaceChildren(
      h('div', { class: 'panel title-panel' },
        h('div', { class: 'title-art' }, '🇹🇷 🚶 🇳🇱'),
        h('h1', {}, 'Schengen Quest 3D'),
        h('h2', { class: 'subtitle' }, 'Amsterdam or Bust'),
        h('p', { class: 'lead' }, 'A small Istanbul neighbourhood. One visa application. Five buildings. Nine cats. Walk to each place and survive what happens inside.'),
        h('ul', { class: 'stage-list' },
          h('li', {}, '🏢 VFS Global: hunt an appointment slot.'),
          h('li', {}, '🏠 Home: build your document file.'),
          h('li', {}, '🇳🇱 Consulate: survive the interview.'),
          h('li', {}, '🏠 Home again: wait. Refresh. Wait.'),
          h('li', {}, '📦 PTT: open the envelope.'),
        ),
        history,
        h('button', { class: 'btn primary big', onClick: startRun }, `Start application (€${FEE})`),
        h('p', { class: 'muted small' }, 'WASD / arrows to walk · Shift to run · E to interact · ', h('a', { href: '/classic.html' }, 'play the 2D classic')),
      ),
    )
    overlay.classList.remove('hidden')
  }

  function startRun() {
    const keep = state
    state = freshState()
    state.attempts = keep.attempts; state.feesPaid = keep.feesPaid; state.approvals = keep.approvals
    ctx.startAttempt()
    cayDrunk = false; simitCount = 0
    step = 0
    overlay.classList.add('hidden')
    overlayStage.replaceChildren()
    hud.classList.remove('hidden'); objective.classList.remove('hidden'); hint.classList.remove('hidden')
    const home = city.places.home
    player.group.position.set(home.x, 0, home.z + 2)
    player.group.rotation.y = 0
    mode = 'play'
    input.enabled = true
    setStep(0)
    renderHud()
    toast('You wake up. Today you start the visa application. Again.', '')
  }

  function setStep(i) {
    step = i
    const q = QUEST[step]
    const p = city.places[q.place]
    objective.textContent = `🎯 ${q.objective}`
    beacon.position.set(p.x, 0, p.z)
    beacon.visible = true
    renderHud()
  }

  // ---------- Minigame overlay ----------
  function runScene(fn) {
    return new Promise((resolve) => {
      mode = 'overlay'
      input.enabled = false
      prompt.classList.add('hidden')
      overlayStage.replaceChildren()
      overlay.classList.remove('hidden')
      overlay.scrollTop = 0
      const close = (result) => {
        if (typeof cleanup === 'function') cleanup()
        cleanup = null
        overlay.classList.add('hidden')
        overlayStage.replaceChildren()
        document.querySelector('.confetti')?.remove()
        resolve(result)
      }
      cleanup = fn({ ...ctx, state, root: overlayStage, next: () => close('next'), restart: () => close('restart') }) || null
    })
  }

  async function enterPlace(place) {
    const q = QUEST[step]
    if (place.id !== q.place) {
      if (place.id === 'cay') return drinkCay()
      if (place.id === 'simit') return buySimit()
      toast(pick(WRONG_PLACE[place.id] || ['Nothing here.']), '')
      return
    }
    toast(q.enter, '')
    await new Promise(r => setTimeout(r, 500))
    const result = await runScene(q.scene)
    if (result === 'restart') { showTitle(); return }
    if (step + 1 < QUEST.length) {
      setStep(step + 1)
      mode = 'play'
      input.enabled = true
      // Step out of the building
      player.group.position.set(place.x, 0, place.z + 1.5)
      toast(['Back on the street. A cat judges you.', 'Outside. The sky is grey. Dutch practice.', 'You step outside. A taxi honks. Not at you. At life.'][step % 3], '')
    } else {
      showTitle()
    }
  }

  function drinkCay() {
    if (cayDrunk) { toast('The çaycı: "Again? You need to calm down, abi."', ''); return }
    cayDrunk = true
    ctx.addMood(3)
    toast('Çay: 15 TL. Your bank statement weeps. Officer mood +3 (somehow).', 'good')
  }
  function buySimit() {
    simitCount++
    const lines = ['Simit: 15 TL. Sesame everywhere. Worth it.', 'Second simit. The seller nods. He understands.', 'Third simit. The seagulls have noticed you.', 'The simit man gives you one for free. "Visa, abi? Inşallah."']
    toast(lines[Math.min(simitCount - 1, lines.length - 1)], 'good')
    if (simitCount === 4) ctx.addMood(2)
  }

  function petCat(cat) {
    const now = performance.now() / 1000
    if (now - cat.lastPet < 20) { toast('The cat has had enough of you.', ''); return }
    cat.lastPet = now
    ctx.addScore(1)
    toast(pick(['You pet a cat. +1 pt. The cat does not care.', 'The cat accepts your affection. Briefly. +1 pt.', 'The cat purrs. This is the best part of your day. +1 pt.', 'The cat looks at your folder. It knows. +1 pt.']), 'good')
  }

  // ---------- Honks ----------
  let honkCooldown = 0
  function onHonk(taxi) {
    if (mode !== 'play' || honkCooldown > 0) return
    honkCooldown = 5
    toast(taxi ? '🚕 A taxi honks. You were not in the way. He honked anyway.' : '🚗 A car honks. Istanbul traffic says hello.', '')
  }

  // ---------- Movement ----------
  const SPEED = 7
  function movePlayer(dt) {
    const a = input.axis()
    const moving = a.x !== 0 || a.z !== 0
    const run = input.running() ? 1.6 : 1
    if (moving) {
      const pos = player.group.position
      const dx = a.x * SPEED * run * dt
      const dz = a.z * SPEED * run * dt
      pos.x += dx; if (collides(pos)) pos.x -= dx
      pos.z += dz; if (collides(pos)) pos.z -= dz
      player.group.rotation.y = Math.atan2(a.x, a.z) + Math.PI
    }
    player.animate(dt, moving, run)
  }

  function collides(pos) {
    const r = player.radius
    const b = city.bounds
    if (pos.x < b.minX || pos.x > b.maxX || pos.z < b.minZ || pos.z > b.maxZ) return true
    for (const c of city.colliders) {
      if (pos.x + r > c.minX && pos.x - r < c.maxX && pos.z + r > c.minZ && pos.z - r < c.maxZ) return true
    }
    return false
  }

  function updateCamera(dt, instant = false) {
    const p = player.group.position
    tmp.set(p.x, p.y + 24, p.z + 12)
    camera.position.lerp(tmp, instant ? 1 : Math.min(1, dt * 4))
    camTarget.lerp(new THREE.Vector3(p.x, p.y + 1, p.z), instant ? 1 : Math.min(1, dt * 6))
    camera.lookAt(camTarget)
  }

  function nearestInteractable() {
    const p = player.group.position
    for (const place of Object.values(city.places)) {
      if (Math.hypot(p.x - place.x, p.z - place.z) < place.radius) return { kind: 'place', place }
    }
    const cat = actors.nearestCat(p, 1.7)
    if (cat) return { kind: 'cat', cat }
    return null
  }

  function update(dt) {
    honkCooldown = Math.max(0, honkCooldown - dt)
    const now = performance.now() / 1000
    arrow.position.y = 5 + Math.sin(now * 3) * 0.4
    arrow.rotation.y = now * 1.5
    ring.scale.setScalar(1 + Math.sin(now * 3) * 0.08)

    if (mode === 'title') {
      titleAngle += dt * 0.08
      camera.position.set(Math.cos(titleAngle) * 70, 38, Math.sin(titleAngle) * 70)
      camera.lookAt(0, 4, 0)
      return
    }
    if (mode === 'overlay') { updateCamera(dt); return }

    movePlayer(dt)
    updateCamera(dt)

    // Compass points at the objective
    const q = QUEST[step]
    const target = city.places[q.place]
    const p = player.group.position
    const ang = Math.atan2(target.x - p.x, target.z - p.z)
    compassPivot.rotation.y = ang - player.group.rotation.y + Math.PI
    compassPivot.visible = Math.hypot(target.x - p.x, target.z - p.z) > 6

    const near = nearestInteractable()
    if (near) {
      prompt.classList.remove('hidden')
      if (near.kind === 'place') {
        const isTarget = near.place.id === q.place
        const verb = near.place.id === 'cay' ? 'Drink çay at' : near.place.id === 'simit' ? 'Buy simit from' : 'Enter'
        prompt.textContent = `${isTarget ? '🎯 ' : ''}Press E — ${verb} ${near.place.name}`
      } else {
        prompt.textContent = 'Press E — Pet the cat 🐈'
      }
      if (input.consumeInteract()) {
        if (near.kind === 'place') enterPlace(near.place)
        else petCat(near.cat)
      }
    } else {
      prompt.classList.add('hidden')
      input.consumeInteract()
    }
  }

  showTitle()
  return {
    update, onHonk,
    // Debug helper: teleport the player next to a place, e.g. __sq.game.teleport('ptt')
    teleport(id) { const p = city.places[id]; if (p) { player.group.position.set(p.x, 0, p.z); updateCamera(0, true) } },
  }
}
