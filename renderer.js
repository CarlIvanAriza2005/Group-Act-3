const THREE = require('three')
const { GUI } = require('dat.gui')

const canvas = document.getElementById('canvas')
const scene = new THREE.Scene()

const sizes = { width: window.innerWidth, height: window.innerHeight }
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

const camera = new THREE.PerspectiveCamera(60, sizes.width / sizes.height, 0.1, 1000)
camera.position.z = 8
scene.add(camera)

let isPointerDown = false
let lastX = 0
let lastY = 0
let rotX = 0
let rotY = 0

canvas.addEventListener('pointerdown', (e) => { isPointerDown = true; lastX = e.clientX; lastY = e.clientY })
canvas.addEventListener('pointerup', () => { isPointerDown = false })
canvas.addEventListener('pointermove', (e) => {
  if (!isPointerDown) return
  const dx = (e.clientX - lastX) * 0.002
  const dy = (e.clientY - lastY) * 0.002
  rotY += dx
  rotX += dy
  lastX = e.clientX
  lastY = e.clientY
})

window.addEventListener('resize', () => {
  sizes.width = window.innerWidth
  sizes.height = window.innerHeight
  camera.aspect = sizes.width / sizes.height
  camera.updateProjectionMatrix()
  renderer.setSize(sizes.width, sizes.height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

let galaxy = null
const params = {
  count: 200000,
  size: 0.02,
  radius: 5,
  branches: 4,
  spin: 1,
  randomness: 0.4,
  randomnessPower: 3,
  insideColor: '#ff6030',
  outsideColor: '#1b3984',
  regenerate() { generateGalaxy() }
}

function generateGalaxy() {
  if (galaxy !== null) {
    galaxy.geometry.dispose()
    galaxy.material.dispose()
    scene.remove(galaxy)
  }

  const positions = new Float32Array(params.count * 3)
  const colors = new Float32Array(params.count * 3)

  const colorInside = new THREE.Color(params.insideColor)
  const colorOutside = new THREE.Color(params.outsideColor)

  for (let i = 0; i < params.count; i++) {
    const i3 = i * 3

    const radius = Math.random() * params.radius
    const branchAngle = ((i % params.branches) / params.branches) * Math.PI * 2
    const spinAngle = radius * params.spin

    const randomX = Math.pow(Math.random(), params.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * params.randomness * radius
    const randomY = Math.pow(Math.random(), params.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * params.randomness * radius
    const randomZ = Math.pow(Math.random(), params.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * params.randomness * radius

    positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX
    positions[i3+1] = randomY * 0.1
    positions[i3+2] = Math.sin(branchAngle + spinAngle) * radius + randomZ

    const mixedColor = colorInside.clone()
    mixedColor.lerp(colorOutside, radius / params.radius)

    colors[i3] = mixedColor.r
    colors[i3+1] = mixedColor.g
    colors[i3+2] = mixedColor.b
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

  const material = new THREE.PointsMaterial({
    size: params.size,
    sizeAttenuation: true,
    depthWrite: false,
    vertexColors: true,
    transparent: true,
    opacity: 0.9
  })

  galaxy = new THREE.Points(geometry, material)
  scene.add(galaxy)
}

const gui = new GUI({ autoPlace: false })
document.getElementById('gui').appendChild(gui.domElement)

const folder = gui.addFolder('Galaxy')
folder.add(params, 'count', 10000, 600000, 10000).onFinishChange(generateGalaxy)
folder.add(params, 'size', 0.001, 0.2, 0.001).onFinishChange(generateGalaxy)
folder.add(params, 'radius', 0.1, 20, 0.1).onFinishChange(generateGalaxy)
folder.add(params, 'branches', 2, 20, 1).onFinishChange(generateGalaxy)
folder.add(params, 'spin', -5, 5, 0.01).onFinishChange(generateGalaxy)
folder.add(params, 'randomness', 0, 2, 0.01).onFinishChange(generateGalaxy)
folder.add(params, 'randomnessPower', 1, 10, 0.1).onFinishChange(generateGalaxy)
folder.addColor(params, 'insideColor').onFinishChange(generateGalaxy)
folder.addColor(params, 'outsideColor').onFinishChange(generateGalaxy)
folder.add(params, 'regenerate')
folder.open()

generateGalaxy()

const clock = new THREE.Clock()
function tick() {
  const elapsed = clock.getElapsedTime()

  if (galaxy) {
    galaxy.rotation.y = rotY * 1.5 + elapsed * 0.02
    galaxy.rotation.x = rotX * 1.5
  }

  renderer.render(scene, camera)
  requestAnimationFrame(tick)
}
tick()