import { Vector3 } from './vector3.tsx';
import { Matrix4 } from './matrix4.tsx';

const VERTEX_SHADER = `#version 300 es
in vec3 aPosition;
in vec3 aColor;

uniform mat4 uModelMatrix;
uniform mat4 uViewMatrix;
uniform mat4 uProjectionMatrix;

out vec3 vColor;

void main() {
  vColor = aColor;
  gl_Position = uProjectionMatrix * uViewMatrix * uModelMatrix * vec4(aPosition, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision mediump float;
in vec3 vColor;
out vec4 fragColor;

void main() {
  fragColor = vec4(vColor, 1.0);
}
`;

function createShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) || 'Shader compile error');
  }
  return shader;
}

export function startCubeDemo(canvas: HTMLCanvasElement): () => void {
  const gl = canvas.getContext('webgl2');
  if (!gl) throw new Error('WebGL2 not supported');

  // 1. Compile shaders into a WebGLProgram
  const program = gl.createProgram()!;
  gl.attachShader(program, createShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
  gl.attachShader(program, createShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Program link error: ${gl.getProgramInfoLog(program)}`);
  }

  gl.useProgram(program);

  // 2. Cube vertices (x, y, z, r, g, b) and 12 triangles (36 indices)
  const vertices = new Float32Array([
    -0.5, -0.5,  0.5,  1, 0, 0,
     0.5, -0.5,  0.5,  0, 1, 0,
     0.5,  0.5,  0.5,  0, 0, 1,
    -0.5,  0.5,  0.5,  1, 1, 0,
    -0.5, -0.5, -0.5,  1, 0, 1,
     0.5, -0.5, -0.5,  0, 1, 1,
     0.5,  0.5, -0.5,  1, 1, 1,
    -0.5,  0.5, -0.5,  0.3, 0.3, 0.3,
  ]);

  const indices = new Uint16Array([
    0, 1, 2,  0, 2, 3, // front
    5, 4, 7,  5, 7, 6, // back
    3, 2, 6,  3, 6, 7, // top
    4, 5, 1,  4, 1, 0, // bottom
    1, 5, 6,  1, 6, 2, // right
    4, 0, 3,  4, 3, 7, // left
  ]);

  // 3. Upload buffers to GPU
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

  const ebo = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ebo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

  const stride = 6 * Float32Array.BYTES_PER_ELEMENT;
  const posLoc = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, stride, 0);

  const colorLoc = gl.getAttribLocation(program, 'aColor');
  gl.enableVertexAttribArray(colorLoc);
  gl.vertexAttribPointer(colorLoc, 3, gl.FLOAT, false, stride, 3 * Float32Array.BYTES_PER_ELEMENT);

  // 4. Set up matrices using your Vector3 and Matrix4 classes
  const uModelLoc = gl.getUniformLocation(program, 'uModelMatrix');
  const uViewLoc = gl.getUniformLocation(program, 'uViewMatrix');
  const uProjLoc = gl.getUniformLocation(program, 'uProjectionMatrix');

  const projectionMatrix = new Matrix4().makePerspective(
    Math.PI / 4,
    canvas.width / canvas.height,
    0.1,
    100
  );
  const viewMatrix = new Matrix4().lookAt(
    new Vector3(0, 1.5, 3),
    new Vector3(0, 0, 0),
    new Vector3(0, 1, 0)
  );

  const modelMatrix = new Matrix4();
  const rotX = new Matrix4();
  const rotY = new Matrix4();

  // Set viewport, depth test, and static camera matrices once before the loop
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.enable(gl.DEPTH_TEST);
  gl.uniformMatrix4fv(uViewLoc, false, viewMatrix.elements);
  gl.uniformMatrix4fv(uProjLoc, false, projectionMatrix.elements);

  // 5. Render loop
  let angle = 0;
  let animationId = 0;

  function animate() {
    angle += 0.02;
    rotX.makeRotationX(angle * 0.7);
    rotY.makeRotationY(angle);
    modelMatrix.multiplyMatrices(rotY, rotX);

    gl.clearColor(0.1, 0.1, 0.12, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.uniformMatrix4fv(uModelLoc, false, modelMatrix.elements);

    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    animationId = requestAnimationFrame(animate);
  }

  animate();

  // Cleanup function for React StrictMode / unmount
  return () => {
    cancelAnimationFrame(animationId);
  };
}

function createPerspective(fovDegrees: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1.0 / Math.tan((fovDegrees * Math.PI) / 360);
  const rangeInv = 1.0 / (near - far);

  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (near + far) * rangeInv, -1,
    0, 0, near * far * rangeInv * 2, 0,
  ]);
}

function createTranslation(x: number, y: number, z: number): Float32Array {
  return new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    x, y, z, 1,
  ]);
}

function multiplyMat4(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[0 * 4 + row] * b[col * 4 + 0] +
        a[1 * 4 + row] * b[col * 4 + 1] +
        a[2 * 4 + row] * b[col * 4 + 2] +
        a[3 * 4 + row] * b[col * 4 + 3];
    }
  }
  return out;
}