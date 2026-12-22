// Poeira levantada atrás do arado. É um pequeno sistema de partículas em
// THREE.Points com shader próprio (alpha e tamanho por partícula).

import * as THREE from 'three';

const MAX_PARTICULAS = 72;

export class Poeira {
  constructor(scene, { pixelRatio = 1 } = {}) {
    this.max = MAX_PARTICULAS;
    this.particulas = [];
    this.acumulador = 0;

    const posicoes = new Float32Array(this.max * 3);
    const alphas = new Float32Array(this.max);
    const tamanhos = new Float32Array(this.max);
    for (let i = 0; i < this.max; i += 1) {
      posicoes[i * 3 + 1] = -100;
      this.particulas.push({
        ativa: false,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        idade: 0,
        vida: 1,
        tamanho: 0.5,
      });
    }

    this.geometria = new THREE.BufferGeometry();
    this.posicoes = new THREE.BufferAttribute(posicoes, 3);
    this.posicoes.setUsage(THREE.DynamicDrawUsage);
    this.alphas = new THREE.BufferAttribute(alphas, 1);
    this.alphas.setUsage(THREE.DynamicDrawUsage);
    this.tamanhos = new THREE.BufferAttribute(tamanhos, 1);
    this.tamanhos.setUsage(THREE.DynamicDrawUsage);

    this.geometria.setAttribute('position', this.posicoes);
    this.geometria.setAttribute('aAlpha', this.alphas);
    this.geometria.setAttribute('aSize', this.tamanhos);

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color('#d9b58d') },
        uPixelRatio: { value: pixelRatio },
      },
      vertexShader: /* glsl */ `
        attribute float aAlpha;
        attribute float aSize;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float dist = max(2.0, -mv.z);
          gl_PointSize = clamp(aSize * uPixelRatio * (150.0 / dist), 1.0, 44.0 * uPixelRatio);
          gl_Position = projectionMatrix * mv;
          vAlpha = aAlpha;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          vec2 c = gl_PointCoord - vec2(0.5);
          float d = length(c);
          float a = smoothstep(0.5, 0.12, d) * vAlpha;
          if (a < 0.008) discard;
          gl_FragColor = vec4(uColor, a);
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });

    this.points = new THREE.Points(this.geometria, this.material);
    this.points.name = 'poeira';
    this.points.frustumCulled = false;
    scene.add(this.points);
  }

  _soltar(x, z, direcao) {
    let p = null;
    for (const particula of this.particulas) {
      if (!particula.ativa) {
        p = particula;
        break;
      }
    }
    if (!p) return;

    p.ativa = true;
    p.idade = 0;
    p.vida = 1.25 + Math.random() * 1.1;
    p.x = x + (Math.random() - 0.5) * 0.9;
    p.y = 0.08 + Math.random() * 0.12;
    p.z = z - direcao * 0.12 + (Math.random() - 0.5) * 0.3;
    p.vx = (Math.random() - 0.5) * 0.45 + 0.12;
    p.vy = 0.3 + Math.random() * 0.42;
    p.vz = -direcao * (0.35 + Math.random() * 0.65);
    p.tamanho = 0.42 + Math.random() * 0.45;
  }

  emitir(x, z, direcao, dt) {
    if (dt <= 0) return;
    this.acumulador += dt * 23;
    let guarda = 0;
    while (this.acumulador >= 1 && guarda < 4) {
      this.acumulador -= 1;
      this._soltar(x, z, direcao);
      guarda += 1;
    }
  }

  atualizar(dt, { ativo = false, x = 0, z = 0, direcao = 1 } = {}) {
    if (ativo) this.emitir(x, z, direcao, dt);

    const posicoes = this.posicoes.array;
    const alphas = this.alphas.array;
    const tamanhos = this.tamanhos.array;

    for (let i = 0; i < this.max; i += 1) {
      const p = this.particulas[i];
      if (!p.ativa) {
        alphas[i] = 0;
        posicoes[i * 3 + 1] = -100;
        continue;
      }

      p.idade += dt;
      const t = p.idade / p.vida;
      if (t >= 1) {
        p.ativa = false;
        alphas[i] = 0;
        posicoes[i * 3 + 1] = -100;
        continue;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vy *= 1 - 0.25 * dt;
      p.vx *= 1 - 0.18 * dt;

      posicoes[i * 3] = p.x;
      posicoes[i * 3 + 1] = p.y;
      posicoes[i * 3 + 2] = p.z;
      alphas[i] = Math.min(1, p.idade * 5) * Math.pow(1 - t, 1.45) * 0.5;
      tamanhos[i] = p.tamanho * (1 + t * 1.9);
    }

    this.posicoes.needsUpdate = true;
    this.alphas.needsUpdate = true;
    this.tamanhos.needsUpdate = true;
  }

  limpar() {
    this.acumulador = 0;
    for (const p of this.particulas) p.ativa = false;
    this.atualizar(0, { ativo: false });
  }
}
