import { Vector3 } from './Vector3.tsx';

export class Quaternion {
  x: number;
  y: number;
  z: number;
  w: number;

  constructor(x = 0, y = 0, z = 0, w = 1) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.w = w;
  }

  clone(): Quaternion {
    return new Quaternion(this.x, this.y, this.z, this.w);
  }

  copy(q: Quaternion): this {
    this.x = q.x;
    this.y = q.y;
    this.z = q.z;
    this.w = q.w;
    return this;
  }

  identity(): this {
    this.x = 0;
    this.y = 0;
    this.z = 0;
    this.w = 1;
    return this;
  }

  setFromAxisAngle(axis: Vector3, angleRad: number): this {
    const len = Math.hypot(axis.x, axis.y, axis.z) || 1;
    const ax = axis.x / len;
    const ay = axis.y / len;
    const az = axis.z / len;

    const half = angleRad * 0.5;
    const s = Math.sin(half);

    this.x = ax * s;
    this.y = ay * s;
    this.z = az * s;
    this.w = Math.cos(half);
    return this;
  }

  // Matches your existing Y * X * Z Euler order
  setFromEuler(euler: Vector3): this {
    const c1 = Math.cos(euler.x * 0.5);
    const c2 = Math.cos(euler.y * 0.5);
    const c3 = Math.cos(euler.z * 0.5);
    const s1 = Math.sin(euler.x * 0.5);
    const s2 = Math.sin(euler.y * 0.5);
    const s3 = Math.sin(euler.z * 0.5);

    this.x = s1 * c2 * c3 + c1 * s2 * s3;
    this.y = c1 * s2 * c3 - s1 * c2 * s3;
    this.z = c1 * c2 * s3 - s1 * s2 * c3;
    this.w = c1 * c2 * c3 + s1 * s2 * s3;
    return this.normalize();
  }

  length(): number {
    return Math.hypot(this.x, this.y, this.z, this.w);
  }

  normalize(): this {
    const l = this.length();
    if (l === 0) return this.identity();
    const inv = 1 / l;
    this.x *= inv;
    this.y *= inv;
    this.z *= inv;
    this.w *= inv;
    return this;
  }

  multiply(q: Quaternion): this {
    return this.multiplyQuaternions(this, q);
  }

  multiplyQuaternions(a: Quaternion, b: Quaternion): this {
    const ax = a.x, ay = a.y, az = a.z, aw = a.w;
    const bx = b.x, by = b.y, bz = b.z, bw = b.w;

    this.x = ax * bw + aw * bx + ay * bz - az * by;
    this.y = ay * bw + aw * by + az * bx - ax * bz;
    this.z = az * bw + aw * bz + ax * by - ay * bx;
    this.w = aw * bw - ax * bx - ay * by - az * bz;
    return this;
  }

  // Shortest-path spherical linear interpolation between `this` and `qb`
  slerp(qb: Quaternion, t: number): this {
    if (t <= 0) return this;
    if (t >= 1) return this.copy(qb);

    let x = this.x, y = this.y, z = this.z, w = this.w;
    let qx = qb.x, qy = qb.y, qz = qb.z, qw = qb.w;

    let cosHalfTheta = w * qw + x * qx + y * qy + z * qz;

    // Flip sign to guarantee the shortest arc on the 4D hypersphere
    if (cosHalfTheta < 0) {
      w = -qw;
      x = -qx;
      y = -qy;
      z = -qz;
      cosHalfTheta = -cosHalfTheta;
      qb = new Quaternion(x, y, z, w);
    }

    if (cosHalfTheta >= 1.0) {
      this.x = x; this.y = y; this.z = z; this.w = w;
      return this;
    }

    const sinHalfTheta = Math.sqrt(1.0 - cosHalfTheta * cosHalfTheta);
    if (Math.abs(sinHalfTheta) < 0.001) {
      this.x = 0.5 * (x + qb.x);
      this.y = 0.5 * (y + qb.y);
      this.z = 0.5 * (z + qb.z);
      this.w = 0.5 * (w + qb.w);
      return this.normalize();
    }

    const halfTheta = Math.atan2(sinHalfTheta, cosHalfTheta);
    const ratioA = Math.sin((1 - t) * halfTheta) / sinHalfTheta;
    const ratioB = Math.sin(t * halfTheta) / sinHalfTheta;

    this.x = x * ratioA + qb.x * ratioB;
    this.y = y * ratioA + qb.y * ratioB;
    this.z = z * ratioA + qb.z * ratioB;
    this.w = w * ratioA + qb.w * ratioB;
    return this;
  }
}