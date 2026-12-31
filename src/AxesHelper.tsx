import { LineGeometry, LineSegments } from './LineSegments.tsx';

export class AxesHelper extends LineSegments {
  constructor(size = 3.5) {
    const vertices = new Float32Array([
      0, 0, 0, 1, 0.2, 0.2,   size, 0, 0, 1, 0.2, 0.2, // +X (Red)
      0, 0, 0, 0.2, 1, 0.2,   0, size, 0, 0.2, 1, 0.2, // +Y (Green)
      0, 0, 0, 0.3, 0.5, 1,   0, 0, size, 0.3, 0.5, 1, // +Z (Blue)
    ]);
    super(new LineGeometry(vertices));
  }
}