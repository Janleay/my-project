<script setup lang="ts">
import { ref } from 'vue'
import * as THREE from 'three'
import { useThreeScene } from '../../composables/useThreeScene'

const container = ref<HTMLDivElement | null>(null)

useThreeScene(container, ({ scene }) => {
  scene.background = new THREE.Color(0xffffff)

  const vertexShader = `
    attribute vec4 apos;
    void main() {
      gl_PointSize = 100.0;
      gl_Position = apos;
    }
  `

  const fragmentShader = `
    precision lowp float;
    void main() {
      float r = distance(gl_PointCoord, vec2(0.5, 0.5));
      if (r > 0.5) discard;
      gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0);
    }
  `

  const geometry = new THREE.BufferGeometry()

  // 每 4 个数是一个裁剪空间坐标 (x, y, z, w)
  const apos = new Float32Array([
    0, 0, 0, 1,
    // 想画多个点就继续往后追加，例如：
    -0.5, 0.5, 0, 1,
     0.5, 0.5, 0, 1,
  ])
  const vertexCount = apos.length / 4

  geometry.setAttribute('apos', new THREE.BufferAttribute(apos, 4))

  // Three.js 需要 position 来决定 drawCount，shader 里不用也没关系
  geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(vertexCount * 3), 3),
  )

  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
  })

  const points = new THREE.Points(geometry, material)
  scene.add(points)

  return () => {
    geometry.dispose()
    material.dispose()
  }
})
</script>

<template>
  <div class="scene-stage">
    <div ref="container" class="canvas-host"></div>
  </div>
</template>
