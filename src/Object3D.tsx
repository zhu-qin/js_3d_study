import { Vector3 } from './Vector3.tsx';
import { Matrix4 } from './Matrix4.tsx';
import { Quaternion } from './Quaternion.tsx';

export class Object3D {
  position = new Vector3(0, 0, 0);
  rotation = new Vector3(0, 0, 0);
  quaternion = new Quaternion();
  useQuaternion = false;
  scale = new Vector3(1, 1, 1);

  matrix = new Matrix4();
  matrixWorld = new Matrix4();

  parent: Object3D | null = null;
  children: Object3D[] = [];

  add(child: Object3D): this {
    child.parent = this;
    this.children.push(child);
    return this;
  }

  updateMatrix(): void {
    if (this.useQuaternion) {
      this.matrix.composeFromQuaternion(this.position, this.quaternion, this.scale);
    } else {
      this.matrix.compose(this.position, this.rotation, this.scale);
    }
  }

  updateMatrixWorld(): void {
    this.updateMatrix();

    if (this.parent) {
      this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
    } else {
      this.matrixWorld.copy(this.matrix);
    }

    for (const child of this.children) {
      child.updateMatrixWorld();
    }
  }
}

