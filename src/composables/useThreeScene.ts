import { onBeforeUnmount, onMounted, type Ref } from 'vue'
import * as THREE from 'three'

type FrameCallback = (delta: number) => void

interface SceneContext {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  renderer: THREE.WebGLRenderer
  onFrame: (callback: FrameCallback) => void
}

type SceneSetup = (context: SceneContext) => void | (() => void)

export function useThreeScene<T extends HTMLElement>(container: Ref<T | null>, setup: SceneSetup) {
  let scene: THREE.Scene | null = null
  let camera: THREE.PerspectiveCamera | null = null
  let renderer: THREE.WebGLRenderer | null = null
  let animationId: number | null = null
  let lastTime = 0
  let disposeScene: void | (() => void)
  const frameCallbacks: FrameCallback[] = []

  const handleResize = () => {
    if (!container.value || !camera || !renderer) return
    const { clientWidth, clientHeight } = container.value
    camera.aspect = clientWidth / clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(clientWidth, clientHeight)
  }

  const animate = (time: number) => {
    if (!scene || !camera || !renderer) return
    const delta = lastTime ? (time - lastTime) / 1000 : 0
    lastTime = time
    frameCallbacks.forEach((callback) => callback(delta))
    renderer.render(scene, camera)
    animationId = requestAnimationFrame(animate)
  }

  onMounted(() => {
    if (!container.value) return
    const { clientWidth, clientHeight } = container.value

    scene = new THREE.Scene()
    camera = new THREE.PerspectiveCamera(75, clientWidth / clientHeight, 0.1, 1000)
    camera.position.z = 5

    renderer = new THREE.WebGLRenderer()
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setSize(clientWidth, clientHeight)
    container.value.appendChild(renderer.domElement)

    disposeScene = setup({
      scene,
      camera,
      renderer,
      onFrame: (callback) => frameCallbacks.push(callback),
    })

    window.addEventListener('resize', handleResize)
    animationId = requestAnimationFrame(animate)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', handleResize)
    if (animationId !== null) cancelAnimationFrame(animationId)
    frameCallbacks.length = 0
    if (typeof disposeScene === 'function') disposeScene()
    if (renderer) {
      renderer.dispose()
      renderer.domElement.remove()
      renderer = null
    }
    scene = null
    camera = null
  })
}
