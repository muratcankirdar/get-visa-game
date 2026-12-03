import * as THREE from 'three'

export function createPlayer(scene) {
  const group = new THREE.Group()
  const skin = new THREE.MeshLambertMaterial({ color: 0xf0c9a0 })
  const shirt = new THREE.MeshLambertMaterial({ color: 0x1e4ea1 })
  const pants = new THREE.MeshLambertMaterial({ color: 0x2b2b2b })

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.6, 4, 10), shirt)
  body.position.y = 1.15
  body.castShadow = true
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), skin)
  head.position.y = 1.95
  head.castShadow = true
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.33, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.2), new THREE.MeshLambertMaterial({ color: 0x2a1a0e }))
  hair.position.y = 1.98
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.7, 8), pants)
  const legR = legL.clone()
  legL.position.set(-0.17, 0.35, 0)
  legR.position.set(0.17, 0.35, 0)
  // The sacred document folder, clutched in the right hand
  const folder = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, 0.08), new THREE.MeshLambertMaterial({ color: 0xd9a066 }))
  folder.position.set(0.5, 1.05, 0.15)
  folder.castShadow = true
  // Worry eyebrows: tiny dark planes
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x222222 })
  const eyeL = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.08), eyeMat)
  const eyeR = eyeL.clone()
  eyeL.position.set(-0.11, 2.0, -0.3)
  eyeR.position.set(0.11, 2.0, -0.3)
  eyeL.rotation.y = Math.PI; eyeR.rotation.y = Math.PI

  group.add(body, head, hair, legL, legR, folder, eyeL, eyeR)
  scene.add(group)

  let walkT = 0
  function animate(dt, moving, speedFactor) {
    if (moving) {
      walkT += dt * 10 * speedFactor
      legL.rotation.x = Math.sin(walkT) * 0.7
      legR.rotation.x = -Math.sin(walkT) * 0.7
      body.position.y = 1.15 + Math.abs(Math.sin(walkT)) * 0.06
      head.position.y = 1.95 + Math.abs(Math.sin(walkT)) * 0.06
    } else {
      legL.rotation.x *= 0.8
      legR.rotation.x *= 0.8
    }
  }

  return { group, animate, radius: 0.45 }
}
