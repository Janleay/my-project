<script lang="ts">
import { defineComponent, onMounted, onBeforeUnmount, ref } from 'vue'
import * as THREE from 'three'

export default defineComponent({
  name: 'Threejs',
  setup() {
    const container = ref<HTMLDivElement | null>(null)
    let scene: THREE.Scene | null = null
    let camera: THREE.PerspectiveCamera | null = null
    let renderer: THREE.WebGLRenderer | null = null
    let cube: THREE.Mesh | null = null
    let animationId: number | null = null

    const handleResize = () => {
      if (!container.value || !camera || !renderer) return
      const { clientWidth, clientHeight } = container.value
      camera.aspect = clientWidth / clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(clientWidth, clientHeight)
    }

    const animate = () => {
      if (!scene || !camera || !renderer) return
      if (cube) {
        cube.rotation.x += 0.01
        cube.rotation.y += 0.01
      }
      renderer.render(scene, camera)
      animationId = requestAnimationFrame(animate)
    }

    onMounted(() => {
      if (!container.value) return
      const { clientWidth, clientHeight } = container.value

      scene = new THREE.Scene()
      scene.background = new THREE.Color(0x87ceeb)

      camera = new THREE.PerspectiveCamera(75, clientWidth / clientHeight, 0.1, 1000)
      camera.position.z = 5

      const geometry = new THREE.BoxGeometry(1, 1, 1)
      const material = new THREE.MeshStandardMaterial({ color: 0xff7043 })
      cube = new THREE.Mesh(geometry, material)
      scene.add(cube)

      scene.add(new THREE.AmbientLight(0xffffff, 0.6))
      const directionalLight = new THREE.DirectionalLight(0xffffff, 1)
      directionalLight.position.set(3, 4, 5)
      scene.add(directionalLight)

      renderer = new THREE.WebGLRenderer()
      renderer.setPixelRatio(window.devicePixelRatio)
      renderer.setSize(clientWidth, clientHeight)
      container.value.appendChild(renderer.domElement)

      window.addEventListener('resize', handleResize)
      animate()
    })

    onBeforeUnmount(() => {
      window.removeEventListener('resize', handleResize)
      if (animationId !== null) {
        cancelAnimationFrame(animationId)
      }
      if (cube) {
        cube.geometry.dispose()
        if (Array.isArray(cube.material)) {
          cube.material.forEach((material) => material.dispose())
        } else {
          cube.material.dispose()
        }
        cube = null
      }
      if (renderer) {
        renderer.dispose()
        renderer.domElement.remove()
        renderer = null
      }
      scene = null
      camera = null
    })

    return { container }
  },
})
</script>

<template>
  <div ref="container" class="threejs-container"></div>
</template>

<style scoped>
.threejs-container {
  width: 100%;
  height: 100vh;
  overflow: hidden;
}
</style>
