<script setup lang="ts">
import { ref } from 'vue'
import * as THREE from 'three'
import { useThreeScene } from '../../composables/useThreeScene'

const container = ref<HTMLDivElement | null>(null)

useThreeScene(container, ({ scene, onFrame }) => {
  scene.background = new THREE.Color(0x87ceeb)

  const geometry = new THREE.BoxGeometry(1, 1, 1)
  const material = new THREE.MeshStandardMaterial({ color: 0xff7043 })
  const cube = new THREE.Mesh(geometry, material)
  scene.add(cube)

  scene.add(new THREE.AmbientLight(0xffffff, 0.6))
  const light = new THREE.DirectionalLight(0xffffff, 1)
  light.position.set(3, 4, 5)
  scene.add(light)

  onFrame((delta) => {
    cube.rotation.x += delta
    cube.rotation.y += delta * 0.8
  })

  return () => {
    geometry.dispose()
    material.dispose()
  }
})
</script>

<template>
  <div ref="container" class="canvas-host"></div>
</template>
