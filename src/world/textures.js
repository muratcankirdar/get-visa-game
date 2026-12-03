import * as THREE from 'three'

// A tiling facade texture. Light base, dark windows. Material color tints it.
export function makeWindowTexture() {
  const c = document.createElement('canvas')
  c.width = 64; c.height = 64
  const g = c.getContext('2d')
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, 64, 64)
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 2; x++) {
      const lit = Math.random() < 0.3
      g.fillStyle = lit ? '#ffe9a8' : '#2b3340'
      g.fillRect(8 + x * 32, 8 + y * 32, 16, 18)
      g.fillStyle = 'rgba(255,255,255,0.35)'
      g.fillRect(8 + x * 32, 8 + y * 32, 16, 4)
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.SRGBColorSpace
  t.magFilter = THREE.NearestFilter
  return t
}

export function makeSignTexture(text, bg = '#ff7a00', fg = '#ffffff') {
  const c = document.createElement('canvas')
  c.width = 512; c.height = 128
  const g = c.getContext('2d')
  g.fillStyle = bg
  roundRect(g, 4, 4, 504, 120, 24)
  g.fill()
  g.fillStyle = fg
  g.font = 'bold 54px system-ui, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(text, 256, 68)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export function makeSprite(text, bg, fg, scale = 10) {
  const mat = new THREE.SpriteMaterial({ map: makeSignTexture(text, bg, fg), transparent: true, depthTest: true })
  const s = new THREE.Sprite(mat)
  s.scale.set(scale, scale / 4, 1)
  return s
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}
