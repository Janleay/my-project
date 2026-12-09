<script setup lang="ts">
import {onMounted, onBeforeUnmount, ref} from 'vue'

const canvas = ref<HTMLCanvasElement | null>(null)

let gl: WebGLRenderingContext | null = null
let vertexShader: WebGLShader | null = null
let fragmentShader: WebGLShader | null = null
let program: WebGLProgram | null = null
let resizeHandler: (() => void) | null = null

const vertexShaderSource = `
attribute vec2 a_position;
attribute vec2 a_texCoord;

uniform vec2 u_resolution;

varying vec2 v_texCoord;
void main() {
  vec2 zeroToOne = a_position / u_resolution;
  vec2 zeroToTwo = zeroToOne * 2.0;
  vec2 clipSpace = zeroToTwo - 1.0;
  gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);

  v_texCoord = a_texCoord;
}`
const fragmentShaderSource = `
precision mediump float;
uniform sampler2D u_image;
varying vec2 v_texCoord;
void main() {
  gl_FragColor = texture2D(u_image, v_texCoord);
  // gl_FragColor = vec4(125, 0, 0, 1);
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

function render (image: HTMLImageElement) {
  // WebGL 上下文、着色器程序、canvas DOM 都必须就绪
  if (!gl || !program || !canvas.value) return
  const el = canvas.value

  // 设置绘制区域，用清屏色（黑色）覆盖上一帧，然后启用当前着色器程序
  gl.viewport(0, 0, el.width, el.height)
  gl.clearColor(0, 0, 0, 1)
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.useProgram(program)

  // 取出 shader 里的 attribute / uniform 位置，后续绑定数据都要用到
  const positionAttributeLocation = gl.getAttribLocation(program, 'a_position')
  const texCoordAttributeLocation = gl.getAttribLocation(program, 'a_texCoord')
  const resolutionUniformLocation = gl.getUniformLocation(program, 'u_resolution')

  // 顶点位置缓冲区：用 canvas 的像素尺寸生成一个矩形
  // 顶点着色器会把像素坐标除以 u_resolution，再转换成裁剪空间坐标
  const positionBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
  setRectangle(gl, (el.width - image.width) / 2, (el.height - image.height) / 2, image.width, image.height)

  // 告诉 WebGL 如何从 positionBuffer 读取 a_position：
  // 每个顶点 2 个 float（vec2），不归一化，数据紧密排列
  gl.enableVertexAttribArray(positionAttributeLocation)

  const size = 2
  const type = gl.FLOAT
  const normalize = false
  const stride = 0
  const offset = 0
  gl.vertexAttribPointer(
    positionAttributeLocation, size, type, normalize, stride, offset
  )

  // 纹理坐标缓冲区：复用 setRectangle 生成 0~1 的 UV，覆盖整张图片
  const texcoordBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, texcoordBuffer)
  setRectangle(gl, 0, 0, 1, 1)

  // 创建并绑定纹理，配置采样方式：
  // CLAMP_TO_EDGE + NEAREST 可以兼容非 2 的幂尺寸图片，且不生成 mipmap
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)

  // 把当前绑定的 texcoordBuffer 解析给 a_texCoord
  gl.enableVertexAttribArray(texCoordAttributeLocation)
  gl.vertexAttribPointer(texCoordAttributeLocation, size, type, normalize, stride, offset)

  // 把图片上传到纹理；图片必须同源或已配置 CORS，否则会抛 SecurityError
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)

  // 传入 canvas 像素尺寸，供顶点着色器做像素坐标到裁剪空间的换算
  gl.uniform2f(resolutionUniformLocation, el.width, el.height)

  // 6 个顶点 = 2 个三角形，拼成前面生成的矩形
  const primitiveType = gl.TRIANGLES
  const count = 6
  gl.drawArrays(primitiveType, offset, count)
}
function resize(image: HTMLImageElement) {
  if (!canvas.value) return

  const el = canvas.value
  const dpr = window.devicePixelRatio || 1
  el.width = Math.max(1, Math.floor(el.clientWidth * dpr))
  el.height = Math.max(1, Math.floor(el.clientHeight * dpr))
  render(image)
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

  const image = new Image()
  // 跨域图片必须先声明 crossOrigin，且服务端返回 CORS 头，否则 texImage2D 会抛 SecurityError
  // 该图片所在服务已返回 Access-Control-Allow-Origin: *
  image.crossOrigin = 'anonymous'
  image.onload = () => resize(image)
  image.onerror = () => console.error('[WebGL] 图片加载失败')
  image.src = 'https://webglfundamentals.org/webgl/resources/leaves.jpg'

  resizeHandler = () => resize(image)
  window.addEventListener('resize', resizeHandler)
})

onBeforeUnmount(() => {
  if (resizeHandler) {
    window.removeEventListener('resize', resizeHandler)
    resizeHandler = null
  }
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
