<script setup lang="ts">
import { ref } from 'vue'
import * as THREE from 'three'
import { useThreeScene } from '../../composables/useThreeScene'

const container = ref<HTMLDivElement | null>(null)

useThreeScene(container, ({ scene, camera, onFrame }) => {
  scene.background = new THREE.Color(0x1f2937)
  camera.position.z = 8

  const geometries: THREE.BufferGeometry[] = []
  const materials: THREE.Material[] = []
  const meshes: THREE.Mesh[] = []
  const colors = [0xff7043, 0x42b883, 0x4c8bf5]

  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const geometry =
        row === 1
          ? new THREE.SphereGeometry(0.5, 24, 16)
          : new THREE.BoxGeometry(0.9, 0.9, 0.9)
      const material = new THREE.MeshStandardMaterial({
        color: colors[(row + col) % colors.length],
      })
      const mesh = new THREE.Mesh(geometry, material)
      mesh.position.set((col - 1) * 1.8, (1 - row) * 1.8, 0)
      scene.add(mesh)
      geometries.push(geometry)
      materials.push(material)
      meshes.push(mesh)
    }
  }

  scene.add(new THREE.AmbientLight(0xffffff, 0.7))
  const light = new THREE.DirectionalLight(0xffffff, 1.2)
  light.position.set(5, 5, 8)
  scene.add(light)

  onFrame((delta) => {
    meshes.forEach((mesh, index) => {
      mesh.rotation.x += delta * (0.3 + index * 0.05)
      mesh.rotation.y += delta * 0.5
    })
  })

  return () => {
    geometries.forEach((geometry) => geometry.dispose())
    materials.forEach((material) => material.dispose())
  }
})
</script>

<template>
  <div ref="container" class="canvas-host"></div>
</template>
