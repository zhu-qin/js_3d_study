export class MeshBasicMaterial {
  vertexShader = `#version 300 es
    in vec3 aPosition;
    in vec3 aColor;

    uniform mat4 uModelMatrix;
    uniform mat4 uViewMatrix;
    uniform mat4 uProjectionMatrix;

    out vec3 vColor;

    void main() {
      vColor = aColor;
      gl_Position = uProjectionMatrix * uViewMatrix * uModelMatrix * vec4(aPosition, 1.0);
    }
  `;

  fragmentShader = `#version 300 es
    precision mediump float;
    in vec3 vColor;
    out vec4 fragColor;

    void main() {
      fragColor = vec4(vColor, 1.0);
    }
  `;
}