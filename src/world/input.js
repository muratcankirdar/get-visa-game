// Keyboard (WASD / arrows / E / Shift) + a touch joystick for phones.
export function createInput(container) {
  const keys = new Set()
  let interactQueued = false
  let enabled = true
  const joy = { active: false, x: 0, z: 0 }

  window.addEventListener('keydown', (e) => {
    if (!enabled) return
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault()
    keys.add(e.key.toLowerCase())
    if (e.key.toLowerCase() === 'e' || e.key === ' ' || e.key === 'Enter') interactQueued = true
  })
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()))
  window.addEventListener('blur', () => keys.clear())

  // Joystick
  const pad = document.createElement('div')
  pad.className = 'joystick'
  const knob = document.createElement('div')
  knob.className = 'knob'
  pad.append(knob)
  container.append(pad)
  let origin = null
  const R = 45
  pad.addEventListener('pointerdown', (e) => {
    pad.setPointerCapture(e.pointerId)
    origin = { x: e.clientX, y: e.clientY }
    joy.active = true
  })
  pad.addEventListener('pointermove', (e) => {
    if (!origin) return
    let dx = e.clientX - origin.x, dy = e.clientY - origin.y
    const len = Math.hypot(dx, dy)
    if (len > R) { dx = dx / len * R; dy = dy / len * R }
    knob.style.transform = `translate(${dx}px, ${dy}px)`
    joy.x = dx / R; joy.z = dy / R
  })
  const end = () => { origin = null; joy.active = false; joy.x = joy.z = 0; knob.style.transform = '' }
  pad.addEventListener('pointerup', end)
  pad.addEventListener('pointercancel', end)

  return {
    get enabled() { return enabled },
    set enabled(v) { enabled = v; if (!v) keys.clear() },
    axis() {
      if (!enabled) return { x: 0, z: 0 }
      let x = 0, z = 0
      if (keys.has('w') || keys.has('arrowup')) z -= 1
      if (keys.has('s') || keys.has('arrowdown')) z += 1
      if (keys.has('a') || keys.has('arrowleft')) x -= 1
      if (keys.has('d') || keys.has('arrowright')) x += 1
      if (joy.active) { x += joy.x; z += joy.z }
      const len = Math.hypot(x, z)
      if (len > 1) { x /= len; z /= len }
      return { x, z }
    },
    running() { return keys.has('shift') },
    consumeInteract() { const q = interactQueued; interactQueued = false; return q },
    queueInteract() { interactQueued = true },
  }
}
