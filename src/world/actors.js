import * as THREE from 'three'
import { HALF } from './city.js'

const rand = (a, b) => a + Math.random() * (b - a)
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

export function createActors(scene, city) {
  const cars = []
  const cats = []
  const gulls = []

  // Cars
  for (let k = 0; k < 10; k++) {
    const vertical = Math.random() < 0.5
    const line = pick(city.streets)
    const dir = Math.random() < 0.5 ? 1 : -1
    const lane = 1.6 * dir
    const taxi = Math.random() < 0.5
    const g = new THREE.Group()
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 3.6), new THREE.MeshLambertMaterial({ color: taxi ? 0xffcc00 : pick([0xffffff, 0x333333, 0xb0b0b0, 0x8a1c1c]) }))
    body.position.y = 0.55
    body.castShadow = true
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 1.8), new THREE.MeshLambertMaterial({ color: 0x9fd3f0 }))
    cabin.position.set(0, 1.15, -0.2)
    g.add(body, cabin)
    if (taxi) {
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.25, 0.4), new THREE.MeshLambertMaterial({ color: 0xffffff }))
      top.position.set(0, 1.55, -0.2)
      g.add(top)
    }
    for (const [x, z] of [[-0.9, 1.2], [0.9, 1.2], [-0.9, -1.2], [0.9, -1.2]]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.25, 10), new THREE.MeshLambertMaterial({ color: 0x111111 }))
      w.rotation.z = Math.PI / 2
      w.position.set(x, 0.32, z)
      g.add(w)
    }
    const t = rand(-HALF, HALF)
    scene.add(g)
    cars.push({ g, vertical, line, lane, dir, speed: rand(5, 9), t, taxi, lastHonk: 0 })
  }

  // Cats
  const catMats = [0x333333, 0xd9a066, 0xffffff, 0x8a8a8a, 0xc96e5a]
  for (let k = 0; k < 9; k++) {
    const vertical = Math.random() < 0.5
    const line = pick(city.streets) + rand(-2.4, 2.4)
    const g = new THREE.Group()
    const color = pick(catMats)
    const mat = new THREE.MeshLambertMaterial({ color })
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.3, 0.7), mat)
    body.position.y = 0.25
    body.castShadow = true
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.28, 0.3), mat)
    head.position.set(0, 0.45, -0.4)
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.15, 4), mat)
    const earR = earL.clone()
    earL.position.set(-0.1, 0.65, -0.4)
    earR.position.set(0.1, 0.65, -0.4)
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.6, 5), mat)
    tail.position.set(0, 0.5, 0.4)
    tail.rotation.x = -0.6
    g.add(body, head, earL, earR, tail)
    const pos = vertical ? [line, rand(-HALF + 2, HALF - 2)] : [rand(-HALF + 2, HALF - 2), line]
    g.position.set(pos[0], 0.3, pos[1])
    scene.add(g)
    cats.push({ g, vertical, line, target: null, idle: rand(0, 2), lastPet: -99, tail })
  }

  // Seagulls over the water
  for (let k = 0; k < 7; k++) {
    const g = new THREE.Group()
    const wingMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    const wl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.25), wingMat)
    const wr = wl.clone()
    wl.position.x = -0.45; wr.position.x = 0.45
    g.add(wl, wr)
    g.position.set(HALF + rand(5, 40), rand(8, 16), rand(-HALF, HALF))
    scene.add(g)
    gulls.push({ g, wl, wr, cx: g.position.x, cz: g.position.z, r: rand(4, 12), a: rand(0, 6.28), speed: rand(0.4, 0.9), flap: rand(0, 6) })
  }

  // Ferry
  const ferry = new THREE.Group()
  const hull = new THREE.Mesh(new THREE.BoxGeometry(6, 2, 16), new THREE.MeshLambertMaterial({ color: 0xffffff }))
  hull.position.y = 1
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5, 1.6, 11), new THREE.MeshLambertMaterial({ color: 0xf5f5f5 }))
  deck.position.y = 2.8
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.4, 16.1), new THREE.MeshLambertMaterial({ color: 0x1a4f9c }))
  stripe.position.y = 1.6
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 2.5, 10), new THREE.MeshLambertMaterial({ color: 0xffcc00 }))
  chimney.position.set(0, 4.8, -2)
  ferry.add(hull, deck, stripe, chimney)
  ferry.position.set(HALF + 30, 0, -60)
  scene.add(ferry)
  let ferryDir = 1

  function update(dt, playerPos, game) {
    const now = performance.now() / 1000
    for (const c of cars) {
      c.t += c.dir * c.speed * dt
      if (c.t > HALF + 4) c.t = -HALF - 4
      if (c.t < -HALF - 4) c.t = HALF + 4
      if (c.vertical) { c.g.position.set(c.line + c.lane, 0, c.t); c.g.rotation.y = c.dir > 0 ? 0 : Math.PI }
      else { c.g.position.set(c.t, 0, c.line - c.lane); c.g.rotation.y = c.dir > 0 ? Math.PI / 2 : -Math.PI / 2 }
      if (playerPos.distanceTo(c.g.position) < 3 && now - c.lastHonk > 6) {
        c.lastHonk = now
        game.onHonk(c.taxi)
      }
    }
    for (const cat of cats) {
      if (!cat.target) {
        cat.idle -= dt
        if (cat.idle <= 0) {
          const v = rand(-HALF + 2, HALF - 2)
          cat.target = cat.vertical ? new THREE.Vector3(cat.line, 0.3, v) : new THREE.Vector3(v, 0.3, cat.line)
        }
      } else {
        const d = cat.target.clone().sub(cat.g.position)
        const dist = d.length()
        if (dist < 0.3) { cat.target = null; cat.idle = rand(1, 4) }
        else {
          d.normalize()
          cat.g.position.addScaledVector(d, 1.6 * dt)
          cat.g.rotation.y = Math.atan2(-d.x, -d.z)
          cat.tail.rotation.z = Math.sin(now * 6) * 0.3
        }
      }
      // Scared of cars: flee if a car is close
      for (const c of cars) if (cat.g.position.distanceTo(c.g.position) < 2.5) { cat.target = null; cat.idle = 0.2 }
    }
    for (const s of gulls) {
      s.a += s.speed * dt
      s.g.position.set(s.cx + Math.cos(s.a) * s.r, s.g.position.y + Math.sin(now + s.flap) * 0.01, s.cz + Math.sin(s.a) * s.r)
      s.g.rotation.y = -s.a
      const f = Math.sin(now * 8 + s.flap) * 0.6
      s.wl.rotation.z = f; s.wr.rotation.z = -f
    }
    ferry.position.z += ferryDir * 3 * dt
    if (ferry.position.z > 90) ferryDir = -1
    if (ferry.position.z < -90) ferryDir = 1
    ferry.rotation.y = ferryDir > 0 ? Math.PI : 0
    ferry.position.y = Math.sin(now * 1.2) * 0.15
  }

  function nearestCat(pos, maxDist) {
    let best = null, bd = maxDist
    for (const c of cats) { const d = c.g.position.distanceTo(pos); if (d < bd) { bd = d; best = c } }
    return best
  }

  return { update, nearestCat, cars, cats }
}
