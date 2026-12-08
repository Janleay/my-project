<script setup lang="ts">
import {onMounted, onBeforeUnmount, ref} from 'vue'

const canvas = ref<HTMLCanvasElement | null>(null)

let gl: WebGLRenderingContext | null = null
let vertexShader: WebGLShader | null = null
let fragmentShader: WebGLShader | null = null
let program: WebGLProgram | null = null

const vertexShaderSource = `
attribute vec2 apos;
uniform vec2 u_resolution;
void main() {
  vec2 zeroToOne = apos / u_resolution;
  vec2 zeroToTwo = zeroToOne * 2.0;
  vec2 clipSpace = zeroToTwo - 1.0;
  gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);
}`
const fragmentShaderSource = `
precision mediump float;
uniform vec4 u_color;
void main() {
  gl_FragColor = u_color;
}
`
function compileShader(type: number, source: string): WebGLShader | null {
  if (!gl) return null
  const shader = gl.createShader(type);
  if (!shader) return null
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('[WebGL] 着色器编译失败:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  if (!vertexShader || !fragmentShader) return null
  const program = gl.createProgram();
  if (!program) return null
  gl.attachShader(program, vertexShader)
  gl.attachShader(program, fragmentShader)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('[WebGL] 着色器程序链接失败:', gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function setRectangle(gl: WebGLRenderingContext, x: number, y: number, width: number, height: number) {
  let x1 = x;
  let x2 = x + width;
  let y1 = y;
  let y2 = y + height;
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
    x1, y1,
    x2, y1,
    x1, y2,
    x1, y2,
    x2, y1,
    x2, y2,
  ]), gl.STATIC_DRAW);
}

function randomInt (range: number): number {
  return Math.floor(Math.random() * range)
}

function render () {
  if (!gl || !program || !canvas.value) return
  const el = canvas.value

  gl.viewport(0, 0, el.width, el.height)
  gl.clearColor(0, 0, 0, 1)
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.useProgram(program)

  const positionAttributeLocation = gl.getAttribLocation(program, 'apos')
  const resolutionUniformLocation = gl.getUniformLocation(program, 'u_resolution')
  const colorUniformLocation = gl.getUniformLocation(program, 'u_color')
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
  gl.vertexAttribPointer(
    positionAttributeLocation, size, type, normalize, stride, offset
  )

  gl.uniform2f(resolutionUniformLocation, el.width, el.height)

  for (let ii = 0; ii < 50; ++ii) {
    setRectangle(gl, randomInt(300), randomInt(300), randomInt(300), randomInt(300))
    gl.uniform4f(colorUniformLocation, Math.random(), Math.random(), Math.random(), 1)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }
}
function resize() {
  if (!canvas.value) return

  const el = canvas.value
  const dpr = window.devicePixelRatio || 1
  el.width = Math.max(1, Math.floor(el.clientWidth * dpr))
  el.height = Math.max(1, Math.floor(el.clientHeight * dpr))
  render()
}

onMounted(() => {
  if (!canvas.value) return
  gl = canvas.value.getContext('webgl')
  if (!gl) {
    console.error('获取 WebGL 上下文失败')
    return
  }
  vertexShader = compileShader(gl.VERTEX_SHADER, vertexShaderSource)
  fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSource)
  program = createProgram(gl)

  if (!program) return

  window.addEventListener('resize', resize)
  resize()
})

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
