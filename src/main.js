import './style.css'
import * as THREE from 'three'
import { buildCity } from './world/city.js'
import { createPlayer } from './world/player.js'
import { createActors } from './world/actors.js'
import { createInput } from './world/input.js'
import { createGame } from './game.js'

document.body.classList.add('is-3d')
const app = document.querySelector('#app')
app.className = 'app-3d'

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
app.append(renderer.domElement)

const scene = new THREE.Scene()
scene.background = new THREE.Color(0xa8d8f0)
scene.fog = new THREE.Fog(0xa8d8f0, 80, 220)

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 500)
camera.position.set(0, 40, 70)

const hemi = new THREE.HemisphereLight(0xdfefff, 0x6a6a5a, 0.9)
scene.add(hemi)
const sun = new THREE.DirectionalLight(0xfff2d0, 1.6)
sun.position.set(40, 70, 30)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.camera.left = -80; sun.shadow.camera.right = 80
sun.shadow.camera.top = 80; sun.shadow.camera.bottom = -80
sun.shadow.camera.near = 10; sun.shadow.camera.far = 200
sun.shadow.bias = -0.0005
scene.add(sun)

const city = buildCity(scene)
const player = createPlayer(scene)
const actors = createActors(scene, city)
const input = createInput(app)
const game = createGame({ app, scene, city, player, actors, input, camera })
window.__sq = { game, city, player, actors } // handy for poking around in the console

// The sun follows the player so shadows stay sharp near them
const sunOffset = sun.position.clone()
const clock = new THREE.Clock()
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05)
  game.update(dt)
  actors.update(dt, player.group.position, game)
  sun.position.copy(player.group.position).add(sunOffset)
  sun.target.position.copy(player.group.position)
  sun.target.updateMatrixWorld()
  renderer.render(scene, camera)
  requestAnimationFrame(frame)
}
frame()

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})
