<script setup lang="ts">
import { ref } from 'vue'
import * as THREE from 'three'
import { useThreeScene } from '../../composables/useThreeScene'

type Axis = 'x' | 'y' | 'z'

const container = ref<HTMLDivElement | null>(null)

useThreeScene(container, ({ scene, camera, renderer, onFrame }) => {
  const dom = renderer.domElement
  const cubeGroup = new THREE.Group()
  scene.add(cubeGroup)
  scene.background = new THREE.Color(0x101827)

  const size = 0.92
  const step = 1
  const geometry = new THREE.BoxGeometry(size, size, size)
  const materials: THREE.Material[] = []
  const inner = 0x11151f
  const colors = {
    right: 0xff5252,
    left: 0xff9f43,
    top: 0xffffff,
    bottom: 0xffd93d,
    front: 0x38b000,
    back: 0x3a86ff,
  }

  const makeMaterial = (color: number) => {
    const material = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.35,
      metalness: 0.05,
    })
    materials.push(material)
    return material
  }

  for (let x = -1; x <= 1; x += 1) {
    for (let y = -1; y <= 1; y += 1) {
      for (let z = -1; z <= 1; z += 1) {
        if (x === 0 && y === 0 && z === 0) continue

        const faceMaterials = [
          makeMaterial(x === 1 ? colors.right : inner),
          makeMaterial(x === -1 ? colors.left : inner),
          makeMaterial(y === 1 ? colors.top : inner),
          makeMaterial(y === -1 ? colors.bottom : inner),
          makeMaterial(z === 1 ? colors.front : inner),
          makeMaterial(z === -1 ? colors.back : inner),
        ]

        const cubie = new THREE.Mesh(geometry, faceMaterials)
        cubie.position.set(x * step, y * step, z * step)
        cubeGroup.add(cubie)
      }
    }
  }

  scene.add(new THREE.AmbientLight(0xffffff, 0.85))
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.1)
  keyLight.position.set(5, 8, 6)
  scene.add(keyLight)
  const fillLight = new THREE.DirectionalLight(0xffffff, 0.4)
  fillLight.position.set(-5, -3, -6)
  scene.add(fillLight)

  let radius = 7
  let theta = 0.7
  let phi = 1.05
  const updateCamera = () => {
    camera.position.set(
      radius * Math.sin(phi) * Math.sin(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.cos(theta),
    )
    camera.lookAt(0, 0, 0)
  }
  updateCamera()

  let pointer: { x: number; y: number; moved: boolean } | null = null
  let animating = false
  let pivot: THREE.Group | null = null
  let axis: Axis = 'x'
  let targetAngle = 0
  let progress = 0

  const rotateLayer = (value: Axis, layer: number, direction: number) => {
    if (animating) return
    cubeGroup.updateMatrixWorld(true)

    const selected = cubeGroup.children.filter((child) => {
      const position = new THREE.Vector3().setFromMatrixPosition(child.matrixWorld)
      return Math.round(position[value] / step) === layer
    })
    if (!selected.length) return

    pivot = new THREE.Group()
    cubeGroup.add(pivot)
    selected.forEach((child) => pivot?.attach(child))
    axis = value
    targetAngle = direction * (Math.PI / 2)
    progress = 0
    animating = true
  }

  const handleClick = (event: PointerEvent) => {
    if (animating) return
    cubeGroup.updateMatrixWorld(true)

    const rect = dom.getBoundingClientRect()
    const pointerVector = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    )
    const raycaster = new THREE.Raycaster()
    raycaster.setFromCamera(pointerVector, camera)
    const hit = raycaster.intersectObjects(cubeGroup.children, false)[0]
    if (!hit || !hit.face) return

    const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld)
    const abs = [Math.abs(normal.x), Math.abs(normal.y), Math.abs(normal.z)]
    const index = abs.indexOf(Math.max(...abs))
    const value: Axis = index === 0 ? 'x' : index === 1 ? 'y' : 'z'
    const worldPosition = new THREE.Vector3().setFromMatrixPosition(hit.object.matrixWorld)
    const layer = Math.round(worldPosition[value] / step)
    const direction = normal[value] >= 0 ? -1 : 1
    rotateLayer(value, layer, direction)
  }

  const onPointerDown = (event: PointerEvent) => {
    event.preventDefault()
    pointer = { x: event.clientX, y: event.clientY, moved: false }
    dom.setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event: PointerEvent) => {
    if (!pointer) return
    const dx = event.clientX - pointer.x
    const dy = event.clientY - pointer.y
    if (Math.abs(dx) + Math.abs(dy) > 4) pointer.moved = true
    if (!pointer.moved) return

    theta -= dx * 0.008
    phi = THREE.MathUtils.clamp(phi - dy * 0.008, 0.15, Math.PI - 0.15)
    pointer.x = event.clientX
    pointer.y = event.clientY
    updateCamera()
  }

  const onPointerUp = (event: PointerEvent) => {
    if (!pointer) return
    const wasClick = !pointer.moved
    pointer = null
    if (dom.hasPointerCapture(event.pointerId)) dom.releasePointerCapture(event.pointerId)
    if (wasClick) handleClick(event)
  }

  dom.addEventListener('pointerdown', onPointerDown)
  dom.addEventListener('pointermove', onPointerMove)
  dom.addEventListener('pointerup', onPointerUp)
  dom.addEventListener('pointercancel', onPointerUp)

  onFrame((delta) => {
    if (!animating || !pivot) return
    progress = Math.min(1, progress + delta / 0.28)
    const eased = 1 - (1 - progress) ** 3
    pivot.rotation[axis] = eased * targetAngle

    if (progress >= 1) {
      pivot.rotation[axis] = targetAngle
      pivot.updateMatrixWorld(true)
      const children = [...pivot.children]
      children.forEach((child) => cubeGroup.attach(child))
      cubeGroup.remove(pivot)
      pivot = null
      animating = false
    }
  })

  return () => {
    dom.removeEventListener('pointerdown', onPointerDown)
    dom.removeEventListener('pointermove', onPointerMove)
    dom.removeEventListener('pointerup', onPointerUp)
    dom.removeEventListener('pointercancel', onPointerUp)
    cubeGroup.clear()
    geometry.dispose()
    materials.forEach((material) => material.dispose())
  }
})
</script>

<template>
  <div class="scene-stage">
    <div ref="container" class="canvas-host"></div>
    <p class="scene-hint">拖拽旋转视角 · 点击色块转动对应面</p>
  </div>
</template>
