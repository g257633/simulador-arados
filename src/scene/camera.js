// Câmeras do simulador:
//  - livre: OrbitControls (arrastar orbita, roda aproxima, botão direito move);
//  - trator: câmera que acompanha o trator de lado, mostrando o arado e os sulcos;
//  - topo: visão geral do talhão, ajustada ao formato da tela.

import * as THREE from 'three';
import { OrbitControls } from '../../vendor/three/OrbitControls.js';
import { CAMERAS, PARCELO } from '../config.js';

const MODOS = ['livre', 'trator', 'topo'];

function limitar(valor, minimo, maximo) {
  return Math.min(Math.max(valor, minimo), maximo);
}

export class CameraRig {
  constructor(camera, domElement, { aspecto = 1 } = {}) {
    this.camera = camera;
    this.aspecto = Math.max(0.3, aspecto);
    this.modo = 'livre';

    this.controls = new OrbitControls(camera, domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.rotateSpeed = 0.65;
    this.controls.zoomSpeed = 0.85;
    this.controls.panSpeed = 0.8;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 72;
    this.controls.minPolarAngle = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.487;
    this.controls.target.set(0, 0.4, 0);

    const predefinicao = this.aspecto < 0.82 ? CAMERAS.livreRetrato : CAMERAS.livre;
    this.posicaoLivre = new THREE.Vector3(...predefinicao.posicao);
    this.alvoLivre = new THREE.Vector3(...predefinicao.alvo);
    if (this.aspecto < 0.82) this.controls.maxDistance = 95;

    camera.fov = CAMERAS.fov;
    camera.updateProjectionMatrix();
    camera.position.copy(this.posicaoLivre);
    this.controls.target.copy(this.alvoLivre);
    this.controls.update();

    this._posDesejada = new THREE.Vector3();
    this._alvoDesejado = new THREE.Vector3();
    this._alvoSuave = new THREE.Vector3().copy(this.alvoLivre);
  }

  setModo(modo) {
    if (!MODOS.includes(modo) || modo === this.modo) return false;

    if (this.modo === 'livre') {
      this.posicaoLivre.copy(this.camera.position);
      this.alvoLivre.copy(this.controls.target);
    }

    this.modo = modo;

    if (modo === 'livre') {
      this.controls.enabled = true;
      this.camera.position.copy(this.posicaoLivre);
      this.controls.target.copy(this.alvoLivre);
      this.controls.update();
    } else {
      this.controls.enabled = false;
      // começa a transição suave a partir do ponto que a câmera olhava
      const direcao = new THREE.Vector3();
      this.camera.getWorldDirection(direcao);
      this._alvoSuave.copy(this.camera.position).addScaledVector(direcao, 12);
    }
    return true;
  }

  redimensionar(aspecto) {
    this.aspecto = Math.max(0.3, Number(aspecto) || 1);
    this.controls.maxDistance = this.aspecto < 0.82 ? 95 : 72;
  }

  atualizar(dt, trator) {
    if (this.modo === 'livre') {
      this.controls.update();
      return;
    }

    const passo = limitar(Number(dt) || 0, 0, 0.05);
    const fator = 1 - Math.exp(-4.2 * passo);
    const retrato = this.aspecto < 0.82;

    if (this.modo === 'trator' && trator) {
      const preset = retrato ? CAMERAS.tratorRetrato : CAMERAS.trator;
      const off = preset.offset;
      const alvo = preset.alvo;
      const seno = Math.sin(trator.yaw);
      const cosseno = Math.cos(trator.yaw);

      // local (x, y, z) -> mundo, com +Z local = frente do trator
      this._posDesejada.set(
        trator.x + off[0] * cosseno + off[2] * seno,
        off[1],
        trator.z - off[0] * seno + off[2] * cosseno,
      );
      this._alvoDesejado.set(
        trator.x + alvo[0] * cosseno + alvo[2] * seno,
        alvo[1],
        trator.z - alvo[0] * seno + alvo[2] * cosseno,
      );

      this.camera.position.lerp(this._posDesejada, fator);
      this._alvoSuave.lerp(this._alvoDesejado, fator);
      this.camera.lookAt(this._alvoSuave);
      return;
    }

    if (this.modo === 'topo') {
      // O parcelo já inclui a faixa de manobra; a margem extra dá respiro ao trator nas cabeceiras.
      const meiaLargura = PARCELO.meiaLarguraM + 0.7;
      const meioComprimento = PARCELO.meioComprimentoM + 0.8;
      const tanV = Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5));
      const alturaPorComprimento = meioComprimento / tanV;
      const alturaPorLargura = meiaLargura / (tanV * this.aspecto);
      const altura = Math.max(alturaPorComprimento, alturaPorLargura) * 1.03;

      this._posDesejada.set(0, altura, 0.001);
      this._alvoDesejado.set(0, 0, 0);
      this.camera.position.lerp(this._posDesejada, fator);
      this._alvoSuave.lerp(this._alvoDesejado, fator);
      this.camera.lookAt(this._alvoSuave);
    }
  }
}
