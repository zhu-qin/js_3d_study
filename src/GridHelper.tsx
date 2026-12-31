import { LineGeometry, LineSegments } from './LineSegments.tsx';

export class GridHelper extends LineSegments {
  constructor(size = 6, divisions = 6, color: [number, number, number] = [0.3, 0.3, 0.36]) {
    const step = size / divisions;
    const half = size / 2;
    const [r, g, b] = color;
    const data: number[] = [];

    for (let i = 0; i <= divisions; i++) {
      const k = -half + i * step;
      data.push(k, 0, -half, r, g, b,   k, 0, half, r, g, b);
      data.push(-half, 0, k, r, g, b,   half, 0, k, r, g, b);
    }

    super(new LineGeometry(new Float32Array(data)));
  }
}