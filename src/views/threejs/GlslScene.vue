<script setup lang="ts">
import { ref } from 'vue'
import * as THREE from 'three'
import { useThreeScene } from '../../composables/useThreeScene'

const container = ref<HTMLDivElement | null>(null)

useThreeScene(container, ({ scene, camera, renderer, onFrame }) => {
  const dom = renderer.domElement
  const vertexShader = `
  void main() {
    gl_Position = vec4(position, 1.0);
  }
  `
  const fragmentShader = `
  void main() {
    gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0);
  }
  `
  const geometry = new THREE.BufferGeometry()
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
  })
  const cube = new THREE.Mesh(geometry, material)
  scene.add(cube)
})
</script>

<template>
  <div class="scene-stage">
    <div ref="container" class="canvas-host"></div>
  </div>
</template>
