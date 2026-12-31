import { Scene } from './Scene.tsx';
import { PerspectiveCamera } from './PerspectiveCamera.tsx';
import { Mesh } from './Mesh.tsx';
import { Object3D } from './Object3D.tsx';
import { BoxGeometry } from './BoxGeometry.tsx';
import { MeshBasicMaterial } from './MeshBasicMaterial.tsx';
import { LineSegments, LineGeometry } from './LineSegments.tsx';

interface ProgramCache {
  program: WebGLProgram;
  uModelLoc: WebGLUniformLocation | null;
  uViewLoc: WebGLUniformLocation | null;
  uProjLoc: WebGLUniformLocation | null;
}

export class WebGLRenderer {
  domElement: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private meshCache = new WeakMap<BoxGeometry, WebGLVertexArrayObject>();
  private lineCache = new WeakMap<LineGeometry, WebGLVertexArrayObject>();
  private programCache = new WeakMap<MeshBasicMaterial, ProgramCache>();

  constructor(canvas: HTMLCanvasElement) {
    this.domElement = canvas;
    const gl = canvas.getContext('webgl2');
    if (!gl) throw new Error('WebGL2 not supported');

    this.gl = gl;
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.clearColor(0.1, 0.1, 0.12, 1.0);
  }

  setSize(width: number, height: number): void {
    this.domElement.width = width;
    this.domElement.height = height;
    this.gl.viewport(0, 0, width, height);
  }

  render(scene: Scene, camera: PerspectiveCamera): void {
    const gl = this.gl;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    scene.updateMatrixWorld();
    camera.updateMatrixWorld();

    this.renderObject(scene, camera);
  }

  private renderObject(obj: Object3D, camera: PerspectiveCamera): void {
    if (obj instanceof Mesh) {
      this.drawMesh(obj, camera);
    } else if (obj instanceof LineSegments) {
      this.drawLines(obj, camera);
    }

    for (const child of obj.children) {
      this.renderObject(child, camera);
    }
  }

  private drawMesh(mesh: Mesh, camera: PerspectiveCamera): void {
    const gl = this.gl;
    const progInfo = this.getProgram(mesh.material);
    const vao = this.getMeshVAO(mesh.geometry, progInfo.program);

    gl.useProgram(progInfo.program);
    gl.bindVertexArray(vao);

    gl.uniformMatrix4fv(progInfo.uModelLoc, false, mesh.matrixWorld.elements);
    gl.uniformMatrix4fv(progInfo.uViewLoc, false, camera.matrixWorldInverse.elements);
    gl.uniformMatrix4fv(progInfo.uProjLoc, false, camera.projectionMatrix.elements);

    gl.drawElements(gl.TRIANGLES, mesh.geometry.indices.length, gl.UNSIGNED_SHORT, 0);
  }

  private drawLines(lines: LineSegments, camera: PerspectiveCamera): void {
    const gl = this.gl;
    const progInfo = this.getProgram(lines.material);
    const vao = this.getLineVAO(lines.geometry, progInfo.program);

    gl.useProgram(progInfo.program);
    gl.bindVertexArray(vao);

    gl.uniformMatrix4fv(progInfo.uModelLoc, false, lines.matrixWorld.elements);
    gl.uniformMatrix4fv(progInfo.uViewLoc, false, camera.matrixWorldInverse.elements);
    gl.uniformMatrix4fv(progInfo.uProjLoc, false, camera.projectionMatrix.elements);

    gl.drawArrays(gl.LINES, 0, lines.geometry.vertexCount);
  }

  private getProgram(material: MeshBasicMaterial): ProgramCache {
    let cached = this.programCache.get(material);
    if (cached) return cached;

    const gl = this.gl;
    const program = gl.createProgram()!;
    gl.attachShader(program, this.compileShader(gl.VERTEX_SHADER, material.vertexShader));
    gl.attachShader(program, this.compileShader(gl.FRAGMENT_SHADER, material.fragmentShader));
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || 'Program link error');
    }

    cached = {
      program,
      uModelLoc: gl.getUniformLocation(program, 'uModelMatrix'),
      uViewLoc: gl.getUniformLocation(program, 'uViewMatrix'),
      uProjLoc: gl.getUniformLocation(program, 'uProjectionMatrix'),
    };
    this.programCache.set(material, cached);
    return cached;
  }

  private getMeshVAO(geometry: BoxGeometry, program: WebGLProgram): WebGLVertexArrayObject {
    let vao = this.meshCache.get(geometry);
    if (vao) return vao;

    const gl = this.gl;
    vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, geometry.vertices, gl.STATIC_DRAW);

    const ebo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ebo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geometry.indices, gl.STATIC_DRAW);

    this.bindAttributes(program);
    gl.bindVertexArray(null);
    this.meshCache.set(geometry, vao);
    return vao;
  }

  private getLineVAO(geometry: LineGeometry, program: WebGLProgram): WebGLVertexArrayObject {
    let vao = this.lineCache.get(geometry);
    if (vao) return vao;

    const gl = this.gl;
    vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, geometry.vertices, gl.STATIC_DRAW);

    this.bindAttributes(program);
    gl.bindVertexArray(null);
    this.lineCache.set(geometry, vao);
    return vao;
  }

  private bindAttributes(program: WebGLProgram): void {
    const gl = this.gl;
    const stride = 6 * Float32Array.BYTES_PER_ELEMENT;

    const posLoc = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, stride, 0);

    const colorLoc = gl.getAttribLocation(program, 'aColor');
    gl.enableVertexAttribArray(colorLoc);
    gl.vertexAttribPointer(colorLoc, 3, gl.FLOAT, false, stride, 3 * Float32Array.BYTES_PER_ELEMENT);
  }

  private compileShader(type: number, source: string): WebGLShader {
    const gl = this.gl;
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) || 'Shader compile error');
    }
    return shader;
  }
}