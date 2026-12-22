// Palhada que permanece sobre o solo no escarificador e no subsolador.
// Pequenas palhas (InstancedMesh) são depositadas atrás do implemento conforme
// ele avança e ficam no chão até o reinício. A densidade é visual (ver README).

import * as THREE from 'three';

const MAX_PALHAS = 560;

export class Palhada {
  constructor(scene) {
    this.max = MAX_PALHAS;
    this.usadas = 0;
    this.acumulador = 0;
    this.densidade = 0;
    this.alturaM = 0.07;

    const geometria = new THREE.BoxGeometry(0.03, 0.005, 0.16);
    const material = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 1,
      metalness: 0,
      side: THREE.DoubleSide,
    });

    this.mesh = new THREE.InstancedMesh(geometria, material, this.max);
    this.mesh.name = 'palhada';
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = true;
    scene.add(this.mesh);

    this.cores = ['#dab66c', '#cfa556', '#e6c98a', '#c3974e', '#e0bd79'].map(
      (cor) => new THREE.Color(cor),
    );
    this.dummy = new THREE.Object3D();
  }

  configurar(solo = {}) {
    this.densidade = Number(solo.palhadaPorM2) || 0;
    this.alturaM = Number(solo.alturaPalhadaM) || 0.07;
    this.mesh.visible = this.densidade > 0;
    this.resetar();
  }

  resetar() {
    this.usadas = 0;
    this.acumulador = 0;
    this.mesh.count = 0;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  /** Deposita palhas proporcionais à área recém-trabalhada (ds × largura da faixa). */
  emitir(pose, faixa, ds) {
    if (this.densidade <= 0 || !faixa || !(ds > 0)) return;

    this.acumulador += ds * faixa.largura * this.densidade;
    let criadas = 0;

    while (this.acumulador >= 1 && this.usadas < this.max && criadas < 14) {
      this.acumulador -= 1;
      criadas += 1;

      const x = faixa.x + (Math.random() - 0.5) * faixa.largura * 0.9;
      const z = pose.z - pose.direcao * (0.05 + Math.random() * 0.24);

      this.dummy.position.set(x, this.alturaM + Math.random() * 0.008, z);
      this.dummy.rotation.set(
        (Math.random() - 0.5) * 0.22,
        Math.random() * Math.PI,
        (Math.random() - 0.5) * 0.18,
      );
      const comprimento = 0.65 + Math.random() * 0.8;
      this.dummy.scale.set(0.8 + Math.random() * 0.45, 1, comprimento);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(this.usadas, this.dummy.matrix);
      this.mesh.setColorAt(this.usadas, this.cores[Math.floor(Math.random() * this.cores.length)]);
      this.usadas += 1;
    }

    if (criadas > 0) {
      this.mesh.count = this.usadas;
      this.mesh.instanceMatrix.needsUpdate = true;
      if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    }
  }
}
