import * as THREE from 'three'
import { makeWindowTexture, makeSprite } from './textures.js'

export const BLOCKS = 5
export const BLOCK = 14
export const STREET = 6
export const PITCH = BLOCK + STREET
export const HALF = (BLOCKS * PITCH + STREET) / 2 // 53

const PALETTE = ['#e8d7b5', '#d9a066', '#c96e5a', '#f1e4c8', '#b7c7d6', '#d4b483', '#a3b18a', '#e3b7a0', '#f3c9a0', '#cfd8c2']

const SPECIAL = {
  '3,1': { id: 'vfs', name: 'VFS GLOBAL', color: '#7fb3e6', sign: '#1e4ea1', h: 12 },
  '1,1': { id: 'home', name: 'HOME (3rd floor)', color: '#e8c59a', sign: '#6b1f2a', h: 8 },
  '2,3': { id: 'consulate', name: 'NL CONSULATE', color: '#f6f0e6', sign: '#ff7a00', h: 8 },
  '0,3': { id: 'ptt', name: 'PTT KARGO', color: '#ffd84a', sign: '#1a4f9c', h: 6 },
  '3,3': { id: 'cay', name: 'ÇAY BAHÇESİ', color: '#c96e5a', sign: '#2e9e5b', h: 4 },
  '2,2': { id: 'plaza' },
}

const rand = (a, b) => a + Math.random() * (b - a)
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

export function buildCity(scene) {
  const colliders = []
  const places = {}
  const windowTex = makeWindowTexture()
  const group = new THREE.Group()
  scene.add(group)

  // Ground (asphalt)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshLambertMaterial({ color: 0x3b3d44 }))
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  group.add(ground)

  // Street center lines
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xd9d2b0 })
  for (let k = 0; k <= BLOCKS; k++) {
    const c = -HALF + STREET / 2 + k * PITCH
    for (let s = -HALF; s < HALF; s += 4) {
      const v = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 2), lineMat)
      v.rotation.x = -Math.PI / 2; v.position.set(c, 0.01, s + 1)
      group.add(v)
      const hz = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.25), lineMat)
      hz.rotation.x = -Math.PI / 2; hz.position.set(s + 1, 0.01, c)
      group.add(hz)
    }
  }

  // Bosphorus on the east side
  const water = new THREE.Mesh(new THREE.PlaneGeometry(300, 600), new THREE.MeshLambertMaterial({ color: 0x2b7fc0 }))
  water.rotation.x = -Math.PI / 2
  water.position.set(HALF + 4 + 150, -0.2, 0)
  group.add(water)
  const quay = new THREE.Mesh(new THREE.BoxGeometry(4, 0.6, 2 * HALF + 20), new THREE.MeshLambertMaterial({ color: 0x9a948a }))
  quay.position.set(HALF + 2, 0.1, 0)
  quay.receiveShadow = true
  group.add(quay)
  for (let z = -HALF; z <= HALF; z += 8) {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.8, 8), new THREE.MeshLambertMaterial({ color: 0x333333 }))
    bollard.position.set(HALF + 3.5, 0.7, z)
    group.add(bollard)
  }

  // Far hills on the other shore, with a mosque silhouette
  const hill = new THREE.Mesh(new THREE.SphereGeometry(90, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x5c7a5a }))
  hill.position.set(HALF + 200, -40, -60)
  group.add(hill)
  const hill2 = hill.clone(); hill2.position.set(HALF + 180, -50, 110); hill2.scale.set(1.2, 0.8, 1.2)
  group.add(hill2)
  const mosque = new THREE.Group()
  const dome = new THREE.Mesh(new THREE.SphereGeometry(7, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xcfd6dc }))
  dome.position.y = 6
  const base = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 16), new THREE.MeshLambertMaterial({ color: 0xe6dccb }))
  base.position.y = 3
  mosque.add(base, dome)
  for (const [dx, dz] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 24, 8), new THREE.MeshLambertMaterial({ color: 0xe6dccb }))
    m.position.set(dx, 12, dz)
    mosque.add(m)
  }
  mosque.position.set(HALF + 120, 0, 20)
  group.add(mosque)

  // Blocks
  for (let i = 0; i < BLOCKS; i++) {
    for (let j = 0; j < BLOCKS; j++) {
      const x0 = -HALF + STREET + i * PITCH
      const z0 = -HALF + STREET + j * PITCH
      const cx = x0 + BLOCK / 2
      const cz = z0 + BLOCK / 2

      const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(BLOCK + 1, 0.3, BLOCK + 1), new THREE.MeshLambertMaterial({ color: 0xb9b4a8 }))
      sidewalk.position.set(cx, 0.15, cz)
      sidewalk.receiveShadow = true
      group.add(sidewalk)

      const special = SPECIAL[`${i},${j}`]
      if (special?.id === 'plaza') {
        buildPlaza(group, cx, cz, colliders, places)
        continue
      }
      if (special) {
        buildSpecial(group, special, cx, cz, z0, windowTex, colliders, places)
        continue
      }
      // Regular block: 2x2 lots
      for (let a = 0; a < 2; a++) {
        for (let b = 0; b < 2; b++) {
          const lx = x0 + 3.5 + a * 7
          const lz = z0 + 3.5 + b * 7
          if (Math.random() < 0.12) { addTrees(group, lx, lz, 2); continue }
          const w = rand(5, 6.4), d = rand(5, 6.4), hgt = rand(3.5, 9)
          addBuilding(group, lx, lz, w, d, hgt, pick(PALETTE), windowTex, colliders)
        }
      }
    }
  }

  // Trees along the quay
  for (let z = -HALF + 6; z < HALF; z += 12) addTrees(group, HALF - 1, z, 1)

  return {
    group, colliders, places,
    bounds: { minX: -HALF - 1, maxX: HALF + 1, minZ: -HALF - 1, maxZ: HALF + 1 },
    streets: Array.from({ length: BLOCKS + 1 }, (_, k) => -HALF + STREET / 2 + k * PITCH),
  }
}

function addBuilding(group, x, z, w, d, hgt, color, tex, colliders) {
  const mat = new THREE.MeshLambertMaterial({ color, map: tex.clone() })
  mat.map.repeat.set(Math.round(w / 2), Math.round(hgt / 2.2))
  mat.map.needsUpdate = true
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, d), mat)
  m.position.set(x, hgt / 2 + 0.3, z)
  m.castShadow = true
  m.receiveShadow = true
  group.add(m)
  // roof details
  if (Math.random() < 0.5) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1, 10), new THREE.MeshLambertMaterial({ color: 0x8a8f99 }))
    tank.position.set(x + rand(-1.5, 1.5), hgt + 0.8, z + rand(-1.5, 1.5))
    tank.castShadow = true
    group.add(tank)
  }
  if (Math.random() < 0.4) {
    const dish = new THREE.Mesh(new THREE.CircleGeometry(0.6, 12), new THREE.MeshLambertMaterial({ color: 0xdddddd, side: THREE.DoubleSide }))
    dish.position.set(x + w / 2 - 0.2, hgt - 1, z)
    dish.rotation.y = Math.PI / 2 + 0.6
    group.add(dish)
  }
  // Laundry line on some facades (very Istanbul)
  if (Math.random() < 0.35) {
    for (let k = 0; k < 4; k++) {
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.8), new THREE.MeshLambertMaterial({ color: pick(['#ffffff', '#ffd1dc', '#9fd3f0', '#ffe066']), side: THREE.DoubleSide }))
      cloth.position.set(x - w / 2 + 1 + k * 1.2, rand(2, hgt - 2), z + d / 2 + 0.3)
      group.add(cloth)
    }
  }
  colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 })
}

function buildSpecial(group, sp, cx, cz, z0, tex, colliders, places) {
  const size = sp.id === 'cay' ? 8 : 12
  const h = sp.h
  const mat = new THREE.MeshLambertMaterial({ color: sp.color, map: tex.clone() })
  mat.map.repeat.set(Math.round(size / 2), Math.max(1, Math.round(h / 2.2)))
  mat.map.needsUpdate = true
  const m = new THREE.Mesh(new THREE.BoxGeometry(size, h, size), mat)
  m.position.set(cx, h / 2 + 0.3, cz)
  m.castShadow = true; m.receiveShadow = true
  group.add(m)
  colliders.push({ minX: cx - size / 2, maxX: cx + size / 2, minZ: cz - size / 2, maxZ: cz + size / 2 })

  // Door on the south face (+z), facing the camera
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3, 0.3), new THREE.MeshLambertMaterial({ color: 0x3b2a1e }))
  door.position.set(cx, 1.8, cz + size / 2 + 0.1)
  group.add(door)
  const awning = new THREE.Mesh(new THREE.BoxGeometry(4, 0.2, 1.6), new THREE.MeshLambertMaterial({ color: sp.sign }))
  awning.position.set(cx, 3.6, cz + size / 2 + 0.8)
  awning.castShadow = true
  group.add(awning)

  const sign = makeSprite(sp.name, sp.sign, '#ffffff', 12)
  sign.position.set(cx, h + 2.5, cz)
  group.add(sign)

  // Flags and props per building
  if (sp.id === 'consulate') {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 6, 6), new THREE.MeshLambertMaterial({ color: 0xcccccc }))
    pole.position.set(cx + 4, h + 3, cz + 4)
    group.add(pole)
    const colors = [0xae1c28, 0xffffff, 0x21468b]
    colors.forEach((c, k) => {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.5), new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }))
      stripe.position.set(cx + 4 + 1.2, h + 5.5 - k * 0.5, cz + 4)
      group.add(stripe)
    })
    const fence = new THREE.Mesh(new THREE.BoxGeometry(size + 2, 1.2, 0.2), new THREE.MeshLambertMaterial({ color: 0x222222 }))
    fence.position.set(cx, 0.9, cz + size / 2 + 2.6)
    group.add(fence)
    // leave a gap: two fence pieces instead of one
    fence.geometry = new THREE.BoxGeometry(size / 2 - 1, 1.2, 0.2)
    fence.position.x = cx - size / 4 - 1
    const fence2 = fence.clone(); fence2.position.x = cx + size / 4 + 1
    group.add(fence2)
  }
  if (sp.id === 'vfs') {
    // queue barrier posts
    for (let k = 0; k < 5; k++) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1, 6), new THREE.MeshLambertMaterial({ color: 0x888888 }))
      post.position.set(cx - 4 + k * 2, 0.8, cz + size / 2 + 2.5)
      group.add(post)
    }
    const tape = new THREE.Mesh(new THREE.BoxGeometry(8, 0.08, 0.02), new THREE.MeshBasicMaterial({ color: 0xff0000 }))
    tape.position.set(cx, 1.2, cz + size / 2 + 2.5)
    group.add(tape)
  }
  if (sp.id === 'home') {
    for (let k = 0; k < 5; k++) {
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), new THREE.MeshLambertMaterial({ color: pick(['#ffffff', '#ffd1dc', '#9fd3f0']), side: THREE.DoubleSide }))
      cloth.position.set(cx - 3 + k * 1.4, 6.5, cz + size / 2 + 0.4)
      group.add(cloth)
    }
  }
  if (sp.id === 'cay') {
    // tables with umbrellas in front
    for (let k = -1; k <= 1; k++) {
      const table = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.1, 10), new THREE.MeshLambertMaterial({ color: 0xffffff }))
      table.position.set(cx + k * 2.4, 0.9, cz + size / 2 + 3)
      const umb = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.5, 10), new THREE.MeshLambertMaterial({ color: 0xd0342c }))
      umb.position.set(cx + k * 2.4, 2.4, cz + size / 2 + 3)
      umb.castShadow = true
      group.add(table, umb)
    }
  }

  places[sp.id] = { id: sp.id, name: sp.name, x: cx, z: cz + size / 2 + 1.1, radius: 2.4 }
}

function buildPlaza(group, cx, cz, colliders, places) {
  const grass = new THREE.Mesh(new THREE.BoxGeometry(BLOCK - 1, 0.2, BLOCK - 1), new THREE.MeshLambertMaterial({ color: 0x6f9a5a }))
  grass.position.set(cx, 0.35, cz)
  grass.receiveShadow = true
  group.add(grass)
  // Statue
  const ped = new THREE.Mesh(new THREE.BoxGeometry(2, 1.5, 2), new THREE.MeshLambertMaterial({ color: 0x777777 }))
  ped.position.set(cx, 1.1, cz)
  const statue = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 3, 8), new THREE.MeshLambertMaterial({ color: 0x4f5f4a }))
  statue.position.set(cx, 3.3, cz)
  statue.castShadow = true
  group.add(ped, statue)
  colliders.push({ minX: cx - 1, maxX: cx + 1, minZ: cz - 1, maxZ: cz + 1 })
  for (const [dx, dz] of [[-5, -5], [5, -5], [-5, 5], [5, 5], [0, -5.5], [-5.5, 0]]) addTrees(group, cx + dx, cz + dz, 1)
  // Simit cart
  const cart = new THREE.Group()
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1, 1), new THREE.MeshLambertMaterial({ color: 0xd0342c }))
  body.position.y = 0.9
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 0.9), new THREE.MeshLambertMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.6 }))
  glass.position.y = 1.8
  const umb = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.6, 10), new THREE.MeshLambertMaterial({ color: 0xffcc00 }))
  umb.position.y = 2.9
  const wheels = [-0.6, 0.6].map(x => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 10), new THREE.MeshLambertMaterial({ color: 0x222222 })); w.rotation.z = Math.PI / 2; w.position.set(x, 0.3, 0); return w })
  cart.add(body, glass, umb, ...wheels)
  cart.position.set(cx + 5, 0.4, cz)
  cart.castShadow = true
  group.add(cart)
  places.simit = { id: 'simit', name: 'SİMİT', x: cx + 5, z: cz + 1.5, radius: 2 }
}

function addTrees(group, x, z, n) {
  for (let k = 0; k < n; k++) {
    const t = new THREE.Group()
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 1.4, 6), new THREE.MeshLambertMaterial({ color: 0x6b4a2b }))
    trunk.position.y = 0.7
    const crown = new THREE.Mesh(new THREE.SphereGeometry(rand(0.9, 1.4), 8, 6), new THREE.MeshLambertMaterial({ color: pick([0x4f8a3d, 0x5f9a4a, 0x3f7a35]) }))
    crown.position.y = 2
    crown.castShadow = true
    t.add(trunk, crown)
    t.position.set(x + (n > 1 ? rand(-2, 2) : 0), 0.3, z + (n > 1 ? rand(-2, 2) : 0))
    group.add(t)
  }
}
