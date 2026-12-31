import { Object3D } from './Object3D.tsx';
import { MeshBasicMaterial } from './MeshBasicMaterial.tsx';

export class LineGeometry {
  vertices: Float32Array;
  vertexCount: number;

  constructor(vertices: Float32Array) {
    this.vertices = vertices;
    this.vertexCount = vertices.length / 6;
  }
}

export class LineSegments extends Object3D {
  geometry: LineGeometry;
  material: MeshBasicMaterial;

  constructor(geometry: LineGeometry, material = new MeshBasicMaterial()) {
    super();
    this.geometry = geometry;
    this.material = material;
  }
}