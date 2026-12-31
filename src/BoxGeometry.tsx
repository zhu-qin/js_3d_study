export class BoxGeometry {
  vertices: Float32Array;
  indices: Uint16Array;

  constructor(width = 1, height = 1, depth = 1) {
    const w = width / 2;
    const h = height / 2;
    const d = depth / 2;

    this.vertices = new Float32Array([
      -w, -h,  d,  1, 0, 0,
       w, -h,  d,  0, 1, 0,
       w,  h,  d,  0, 0, 1,
      -w,  h,  d,  1, 1, 0,
      -w, -h, -d,  1, 0, 1,
       w, -h, -d,  0, 1, 1,
       w,  h, -d,  1, 1, 1,
      -w,  h, -d,  0.3, 0.3, 0.3,
    ]);

    this.indices = new Uint16Array([
      0, 1, 2,  0, 2, 3,
      5, 4, 7,  5, 7, 6,
      3, 2, 6,  3, 6, 7,
      4, 5, 1,  4, 1, 0,
      1, 5, 6,  1, 6, 2,
      4, 0, 3,  4, 3, 7,
    ]);
  }
}