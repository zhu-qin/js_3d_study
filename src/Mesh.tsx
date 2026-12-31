import { Object3D } from './Object3D.tsx';
import { BoxGeometry } from './BoxGeometry.tsx';
import { MeshBasicMaterial } from './MeshBasicMaterial.tsx';

export class Mesh extends Object3D {
  geometry: BoxGeometry;
  material: MeshBasicMaterial;

  constructor(geometry: BoxGeometry, material: MeshBasicMaterial) {
    super();
    this.geometry = geometry;
    this.material = material;
  }
}