import { Vector3 } from './Vector3.tsx';
import { Quaternion } from './Quaternion.tsx';
import { Scene } from './Scene.tsx';
import { PerspectiveCamera } from './PerspectiveCamera.tsx';
import { WebGLRenderer } from './WebGLRenderer.tsx';
import { BoxGeometry } from './BoxGeometry.tsx';
import { MeshBasicMaterial } from './MeshBasicMaterial.tsx';
import { Mesh } from './Mesh.tsx';
import { AxesHelper } from './AxesHelper.tsx';
import { GridHelper } from './GridHelper.tsx';

export function startCubeDemo(canvas: HTMLCanvasElement): () => void {
  const scene = new Scene();
  const camera = new PerspectiveCamera(45, canvas.width / canvas.height, 0.1, 100);
  camera.position.set(3.5, 2.5, 4.5);
  camera.lookAt(new Vector3(0, 0, 0));

  const renderer = new WebGLRenderer(canvas);
  renderer.setSize(canvas.width, canvas.height);

  scene.add(new AxesHelper(3.5));

  const xzGrid = new GridHelper(6, 6, [0.3, 0.3, 0.36]);
  scene.add(xzGrid);

  const xyGrid = new GridHelper(6, 6, [0.18, 0.32, 0.22]);
  xyGrid.rotation.x = Math.PI / 2;
  scene.add(xyGrid);

  const yzGrid = new GridHelper(6, 6, [0.32, 0.18, 0.22]);
  yzGrid.rotation.z = Math.PI / 2;
  scene.add(yzGrid);

  const cube = new Mesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial());
  cube.useQuaternion = true;
  scene.add(cube);

  // Demo A: continuous spin around diagonal axis (1, 1, 0)
  const diagonalAxis = new Vector3(1, 1, 0);
  const deltaQuat = new Quaternion();

  // Demo B (optional): swap animate() to slerp between startQuat and endQuat
  const startQuat = new Quaternion().setFromEuler(new Vector3(0, 0, 0));
  const endQuat = new Quaternion().setFromAxisAngle(new Vector3(1, 0.5, 1), Math.PI * 0.85);

  let angle = 0;
  let t = 0;
  let dir = 1;
  let animationId = 0;
  const mode: 'axis-spin' | 'slerp' = 'slerp';

  function animate() {
    if (mode === 'axis-spin') {
      angle += 0.025;
      deltaQuat.setFromAxisAngle(diagonalAxis, angle);
      cube.quaternion.copy(deltaQuat);
    } else {
      t += 0.015;
      if (t >= 1) {
        t = 0;
        // Set the current target as the new starting point
        startQuat.copy(endQuat);
        // Pick a brand-new random orientation to rotate toward next
        const randomAxis = new Vector3(
          Math.random() - 0.5,
          Math.random() - 0.5,
          Math.random() - 0.5
        );
        endQuat.setFromAxisAngle(randomAxis, Math.random() * Math.PI * 1.5);
      }
      cube.quaternion.copy(startQuat).slerp(endQuat, t);
    }

    renderer.render(scene, camera);
    animationId = requestAnimationFrame(animate);
  }

  animate();
  return () => cancelAnimationFrame(animationId);
}