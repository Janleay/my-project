<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'

// Vue 3 <script setup>：顶层变量名与模板 ref="canvas" 同名时会自动绑定。
// 脚本里要用 canvas.value 访问 DOM；setup 阶段它是 null，挂载后才指向 <canvas>。
const canvas = ref<HTMLCanvasElement | null>(null)

// WebGL 资源在组件实例内复用，卸载时统一释放。
let gl: WebGLRenderingContext | null = null
let vertexShader: WebGLShader | null = null
let fragmentShader: WebGLShader | null = null
let program: WebGLProgram | null = null

// 顶点着色器：gl_Position 用的是裁剪空间坐标，(0,0,0,1) 即屏幕中心。
// gl_PointSize 只对 gl.POINTS 图元有效，这里画一个 20px 的点。
const vertexShaderSource = `
attribute vec2 apos;
uniform vec2 u_resolution;
void main() {
  vec2 zeroToOne = apos / u_resolution;
  vec2 zeroToTwo = zeroToOne * 2.0;
  vec2 clipSpace = zeroToTwo - 1.0;
  gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);
  // gl_Position = apos;
}
`

// 片元着色器：WebGL 1 需要声明默认精度；这里输出纯红色。
const fragmentShaderSource = `
precision mediump float;

uniform vec4 u_color;
void main() {
  gl_FragColor = u_color;
}
`

// 编译单个着色器：失败时打印日志并返回 null，避免把无效 shader 链接进程序。
function compileShader(type: number, source: string): WebGLShader | null {
  if (!gl) return null

  const shader = gl.createShader(type)
  if (!shader) return null

  gl.shaderSource(shader, source)
  gl.compileShader(shader)

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('[WebGL] 着色器编译失败:', gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
    return null
  }

  return shader
}
// 创建着色器程序
function createProgram (gl: WebGLRenderingContext): WebGLProgram | null {
  if (!vertexShader || !fragmentShader) return null

  const program = gl.createProgram()
  if (!program) return null

  gl.attachShader(program, vertexShader)
  gl.attachShader(program, fragmentShader)
  gl.linkProgram(program)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('[WebGL] 程序链接失败:', gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return null
  }

  return program
}
function render() {
  if (!gl || !program || !canvas.value) return

  const el = canvas.value
  gl.viewport(0, 0, el.width, el.height)
  gl.clearColor(0.06, 0.09, 0.15, 1)
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.useProgram(program)

  const positionAttributeLocation = gl.getAttribLocation(program, 'apos')
  const resolutionUniformLocation = gl.getUniformLocation(program, 'u_resolution')
  const positionBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
  const position = new Float32Array([
      10, 20,
      80, 20,
      10, 30,
      10, 30,
      80, 20,
      80, 30
  ])
  gl.bufferData(gl.ARRAY_BUFFER, position, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(positionAttributeLocation)

  const size = 2
  const type = gl.FLOAT
  const normalize = false
  const stride = 0
  const offset = 0
  gl.vertexAttribPointer(positionAttributeLocation, size, type, normalize, stride, offset)
  gl.uniform2f(resolutionUniformLocation, el.width, el.height)

  // draw
  const primitiveType = gl.TRIANGLES
  const first = 0
  const count = 6
  gl.drawArrays(primitiveType, first, count)
}

// CSS 尺寸和 drawing buffer 尺寸不同，乘以 dpr 避免高清屏模糊。
function resize() {
  if (!canvas.value) return

  const el = canvas.value
  const dpr = window.devicePixelRatio || 1
  el.width = Math.max(1, Math.floor(el.clientWidth * dpr))
  el.height = Math.max(1, Math.floor(el.clientHeight * dpr))
  render()
}

// 模板已挂载，此时 canvas.value 才指向真实的 <canvas> 元素。
onMounted(() => {
  if (!canvas.value) return

  gl = canvas.value.getContext('webgl')
  if (!gl) {
    console.error('[WebGL] 当前浏览器不支持 WebGL')
    return
  }

  vertexShader = compileShader(gl.VERTEX_SHADER, vertexShaderSource)
  fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSource)
  program = createProgram(gl)
  if (!program) return

  window.addEventListener('resize', resize)
  resize()
})

// 组件卸载时释放 GPU 资源并移除监听，避免内存泄漏。
onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)

  if (!gl) return
  if (program) gl.deleteProgram(program)
  if (vertexShader) gl.deleteShader(vertexShader)
  if (fragmentShader) gl.deleteShader(fragmentShader)

  gl = null
  program = null
  vertexShader = null
  fragmentShader = null
})
</script>

<template>
  <div class="scene-stage">
    <!-- 与脚本中的 canvas ref 同名，Vue 3 <script setup> 会自动绑定 -->
    <canvas ref="canvas" class="canvas-host webgl-canvas"></canvas>
  </div>
</template>
