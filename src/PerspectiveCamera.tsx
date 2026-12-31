import { Object3D } from './Object3D.tsx';
import { Matrix4 } from './Matrix4.tsx';
import { Vector3 } from './Vector3.tsx';

export class PerspectiveCamera extends Object3D {
  projectionMatrix = new Matrix4();
  matrixWorldInverse = new Matrix4();
  private target: Vector3 | null = null;

  constructor(fovDegrees = 45, aspect = 1, near = 0.1, far = 100) {
    super();
    const fovRadians = (fovDegrees * Math.PI) / 180;
    this.projectionMatrix.makePerspective(fovRadians, aspect, near, far);
  }

  lookAt(target: Vector3): void {
    this.target = target.clone();
  }

  override updateMatrixWorld(): void {
    if (this.target) {
      this.matrixWorldInverse.lookAt(this.position, this.target, new Vector3(0, 1, 0));
      this.matrixWorld.copy(this.matrixWorldInverse).invert();
    } else {
      super.updateMatrixWorld();
      this.matrixWorldInverse.copy(this.matrixWorld).invert();
    }
  }
}