// Trator agrícola procedural, reconhecível e 100% feito com primitivas do
// three.js. O grupo raiz fica no ponto de engate traseiro, no chão, com o
// "nariz" apontando para +Z local.

import * as THREE from 'three';

function adicionar(pai, geometria, material, posicao = [0, 0, 0], rotacao = [0, 0, 0], opcoes = {}) {
  const { cast = true, receive = true, name = '' } = opcoes;
  const malha = new THREE.Mesh(geometria, material);
  malha.position.set(posicao[0], posicao[1], posicao[2]);
  malha.rotation.set(rotacao[0], rotacao[1], rotacao[2]);
  malha.castShadow = cast;
  malha.receiveShadow = receive;
  if (name) malha.name = name;
  pai.add(malha);
  return malha;
}

function caixa(pai, material, tamanho, posicao, rotacao = [0, 0, 0], opcoes = {}) {
  return adicionar(pai, new THREE.BoxGeometry(tamanho[0], tamanho[1], tamanho[2]), material, posicao, rotacao, opcoes);
}

function cilindro(pai, material, raioTopo, raioBase, altura, posicao, rotacao = [0, 0, 0], segmentos = 20, opcoes = {}) {
  return adicionar(
    pai,
    new THREE.CylinderGeometry(raioTopo, raioBase, altura, segmentos),
    material,
    posicao,
    rotacao,
    opcoes,
  );
}

function criarMateriais() {
  return {
    vermelho: new THREE.MeshStandardMaterial({
      color: '#bd3126',
      roughness: 0.4,
      metalness: 0.25,
    }),
    vermelhoEscuro: new THREE.MeshStandardMaterial({
      color: '#842019',
      roughness: 0.5,
      metalness: 0.2,
    }),
    creme: new THREE.MeshStandardMaterial({
      color: '#eedfbd',
      roughness: 0.48,
      metalness: 0.12,
    }),
    pneu: new THREE.MeshStandardMaterial({
      color: '#1d2022',
      roughness: 0.93,
      metalness: 0.0,
    }),
    aro: new THREE.MeshStandardMaterial({
      color: '#e6d5ae',
      roughness: 0.42,
      metalness: 0.28,
    }),
    acoEscuro: new THREE.MeshStandardMaterial({
      color: '#2e3337',
      roughness: 0.5,
      metalness: 0.55,
    }),
    acoClaro: new THREE.MeshStandardMaterial({
      color: '#90989e',
      roughness: 0.34,
      metalness: 0.65,
    }),
    vidro: new THREE.MeshStandardMaterial({
      color: '#9dc7dc',
      roughness: 0.08,
      metalness: 0.25,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      envMapIntensity: 1.3,
    }),
    luz: new THREE.MeshStandardMaterial({
      color: '#fff1c8',
      emissive: '#ffdf95',
      emissiveIntensity: 1.3,
      roughness: 0.25,
      metalness: 0.1,
    }),
    laranja: new THREE.MeshStandardMaterial({
      color: '#f0a32b',
      emissive: '#7d4306',
      emissiveIntensity: 0.4,
      roughness: 0.35,
      metalness: 0.1,
    }),
    banco: new THREE.MeshStandardMaterial({
      color: '#3a2b22',
      roughness: 0.82,
      metalness: 0.0,
    }),
  };
}

function criarRoda({ raio, largura, x, y, z, cravos, materiais }) {
  const pivo = new THREE.Group();
  pivo.position.set(x, y, z);

  const giro = new THREE.Group();
  pivo.add(giro);

  // Pneu
  adicionar(
    giro,
    new THREE.CylinderGeometry(raio, raio, largura, 30),
    materiais.pneu,
    [0, 0, 0],
    [0, 0, Math.PI / 2],
    { name: 'pneu' },
  );

  // Aro e cubo
  const raioAro = raio * 0.52;
  adicionar(
    giro,
    new THREE.CylinderGeometry(raioAro, raioAro, largura + 0.035, 24),
    materiais.aro,
    [0, 0, 0],
    [0, 0, Math.PI / 2],
  );
  adicionar(
    giro,
    new THREE.CylinderGeometry(raio * 0.19, raio * 0.19, largura + 0.095, 16),
    materiais.vermelhoEscuro,
    [0, 0, 0],
    [0, 0, Math.PI / 2],
  );

  // Anéis do aro nas duas faces
  for (const lado of [-1, 1]) {
    adicionar(
      giro,
      new THREE.TorusGeometry(raioAro * 0.97, Math.max(0.022, raio * 0.04), 8, 24),
      materiais.vermelhoEscuro,
      [lado * (largura / 2 + 0.018), 0, 0],
      [0, Math.PI / 2, 0],
      { cast: false },
    );
  }

  // Cravos do pneu (InstancedMesh: uma chamada de desenho por roda)
  const geoCravo = new THREE.BoxGeometry(largura + 0.055, raio * 0.085, raio * 0.22);
  const manilhaCravos = new THREE.InstancedMesh(geoCravo, materiais.pneu, cravos);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < cravos; i += 1) {
    const angulo = (i / cravos) * Math.PI * 2;
    dummy.position.set(
      0,
      Math.cos(angulo) * raio * 0.958,
      Math.sin(angulo) * raio * 0.958,
    );
    dummy.rotation.set(angulo, 0, 0);
    dummy.updateMatrix();
    manilhaCravos.setMatrixAt(i, dummy.matrix);
  }
  manilhaCravos.instanceMatrix.needsUpdate = true;
  manilhaCravos.castShadow = true;
  manilhaCravos.receiveShadow = true;
  manilhaCravos.computeBoundingSphere();
  giro.add(manilhaCravos);

  return { pivo, giro, raio };
}

export function criarTrator() {
  const root = new THREE.Group();
  root.name = 'trator';

  const corpo = new THREE.Group();
  corpo.name = 'trator-corpo';
  root.add(corpo);

  const mats = criarMateriais();

  // ---------------------------------------------------------------- chassi
  caixa(corpo, mats.acoEscuro, [0.7, 0.22, 3.2], [0, 0.8, 2.05]);
  caixa(corpo, mats.acoEscuro, [0.64, 0.5, 0.86], [0, 0.97, 1.5]);
  caixa(corpo, mats.acoEscuro, [0.52, 0.24, 1.2], [0, 0.64, 2.75]);

  // eixo traseiro + diferencial
  cilindro(corpo, mats.acoEscuro, 0.105, 0.105, 1.86, [0, 0.86, 1.25], [0, 0, Math.PI / 2], 16);
  adicionar(corpo, new THREE.SphereGeometry(0.27, 16, 12), mats.acoEscuro, [0, 0.86, 1.25]);

  // eixo dianteiro + manga de eixo
  caixa(corpo, mats.acoEscuro, [1.3, 0.12, 0.15], [0, 0.54, 3.24]);
  caixa(corpo, mats.acoEscuro, [0.36, 0.22, 0.24], [0, 0.67, 3.16]);

  // engate traseiro (o ponto de origem do trator)
  caixa(corpo, mats.acoEscuro, [0.3, 0.12, 0.4], [0, 0.62, 0.2]);
  caixa(corpo, mats.acoClaro, [0.16, 0.09, 0.36], [0, 0.61, 0.34]);
  cilindro(corpo, mats.acoClaro, 0.045, 0.045, 0.22, [0, 0.65, 0.04], [0, 0, 0], 12);

  // ------------------------------------------------------------- capô e frente
  caixa(corpo, mats.vermelho, [0.88, 0.56, 1.55], [0, 1.18, 2.86]);
  caixa(corpo, mats.vermelhoEscuro, [0.94, 0.17, 1.32], [0, 0.99, 2.86]);
  caixa(corpo, mats.vermelho, [0.7, 0.15, 1.28], [0, 1.52, 2.84]);

  // faixa creme lateral do capô
  for (const sx of [-1, 1]) {
    caixa(corpo, mats.creme, [0.015, 0.035, 1.25], [sx * 0.444, 1.41, 2.84], [0, 0, 0], {
      cast: false,
    });
    // grelhas laterais
    for (let i = 0; i < 4; i += 1) {
      caixa(corpo, mats.acoEscuro, [0.02, 0.045, 0.24], [sx * 0.444, 1.25, 2.74 + i * 0.13], [0, 0, 0], {
        cast: false,
      });
    }
  }

  // frente inclinada, grade e faróis
  caixa(corpo, mats.vermelho, [0.8, 0.22, 0.46], [0, 1.33, 3.62], [-0.3, 0, 0]);
  caixa(corpo, mats.acoEscuro, [0.68, 0.48, 0.07], [0, 1.1, 3.675]);
  for (let i = 0; i < 4; i += 1) {
    caixa(corpo, mats.acoClaro, [0.52, 0.032, 0.03], [0, 0.92 + i * 0.095, 3.72], [0, 0, 0], {
      cast: false,
    });
  }
  for (const sx of [-1, 1]) {
    cilindro(corpo, mats.acoEscuro, 0.115, 0.115, 0.1, [sx * 0.34, 1.36, 3.66], [Math.PI / 2, 0, 0], 18);
    cilindro(corpo, mats.luz, 0.085, 0.085, 0.035, [sx * 0.34, 1.36, 3.722], [Math.PI / 2, 0, 0], 18, {
      cast: false,
    });
  }

  // bloco de lastro frontal
  caixa(corpo, mats.acoEscuro, [0.68, 0.26, 0.34], [0, 0.68, 3.85]);
  caixa(corpo, mats.acoClaro, [0.7, 0.3, 0.055], [0, 0.68, 4.035]);
  for (const sx of [-1, 1]) {
    caixa(corpo, mats.acoEscuro, [0.08, 0.08, 0.26], [sx * 0.24, 0.67, 3.66]);
  }

  // escapamento e pré-filtro de ar
  cilindro(corpo, mats.acoEscuro, 0.045, 0.058, 1.02, [0.35, 2.04, 3.03], [0, 0, 0], 14);
  cilindro(corpo, mats.acoClaro, 0.062, 0.062, 0.075, [0.35, 2.57, 3.03], [0, 0, 0], 14);
  cilindro(corpo, mats.acoEscuro, 0.04, 0.04, 0.012, [0.35, 2.612, 3.03], [0, 0, 0], 12, { cast: false });
  cilindro(corpo, mats.acoEscuro, 0.075, 0.075, 0.32, [-0.35, 1.87, 3.0], [0, 0, 0], 16);
  cilindro(corpo, mats.acoEscuro, 0.105, 0.09, 0.09, [-0.35, 2.07, 3.0], [0, 0, 0], 16);
  cilindro(corpo, mats.acoClaro, 0.08, 0.08, 0.045, [-0.35, 2.13, 3.0], [0, 0, 0], 16);

  // ------------------------------------------------------------------- cabine
  caixa(corpo, mats.vermelhoEscuro, [1.28, 0.1, 1.32], [0, 1.72, 1.56]);
  caixa(corpo, mats.vidro, [1.08, 0.94, 1.14], [0, 2.26, 1.56], [0, 0, 0], {
    cast: false,
    receive: false,
    name: 'vidros-cabine',
  });

  // colunas e travessas
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      caixa(corpo, mats.vermelhoEscuro, [0.07, 1.02, 0.07], [sx * 0.55, 2.26, 1.56 + sz * 0.585]);
    }
    caixa(corpo, mats.vermelhoEscuro, [0.05, 0.96, 0.05], [sx * 0.565, 2.26, 1.56]);
  }
  caixa(corpo, mats.vermelhoEscuro, [1.06, 0.34, 0.055], [0, 1.93, 0.983]);

  // teto em duas camadas, faixa creme e luzes de trabalho
  caixa(corpo, mats.creme, [1.26, 0.045, 1.34], [0, 2.79, 1.55]);
  caixa(corpo, mats.vermelho, [1.38, 0.13, 1.46], [0, 2.87, 1.53]);
  caixa(corpo, mats.vermelhoEscuro, [1.08, 0.045, 1.14], [0, 2.955, 1.53]);
  for (const sx of [-1, 1]) {
    caixa(corpo, mats.luz, [0.16, 0.08, 0.065], [sx * 0.4, 2.83, 2.25], [0, 0, 0], {
      cast: false,
    });
  }

  // giroflex
  cilindro(corpo, mats.acoEscuro, 0.07, 0.075, 0.04, [-0.42, 2.995, 1.92], [0, 0, 0], 16);
  cilindro(corpo, mats.laranja, 0.052, 0.064, 0.13, [-0.42, 3.07, 1.92], [0, 0, 0], 16);
  caixa(corpo, mats.acoEscuro, [0.07, 0.022, 0.24], [-0.42, 2.95, 1.92]);

  // interior simplificado: banco, coluna e volante
  caixa(corpo, mats.banco, [0.42, 0.1, 0.4], [0, 1.98, 1.27]);
  caixa(corpo, mats.banco, [0.42, 0.48, 0.1], [0, 2.22, 1.09], [-0.1, 0, 0]);
  caixa(corpo, mats.acoEscuro, [0.85, 0.12, 0.3], [0, 1.83, 1.98]);
  caixa(corpo, mats.acoEscuro, [0.055, 0.44, 0.055], [0, 2.03, 1.93], [0.35, 0, 0]);
  adicionar(
    corpo,
    new THREE.TorusGeometry(0.16, 0.028, 8, 24),
    mats.acoEscuro,
    [0, 2.21, 2.03],
    [1.1, 0, 0],
  );

  // retrovisores
  for (const sx of [-1, 1]) {
    caixa(corpo, mats.acoEscuro, [0.3, 0.035, 0.035], [sx * 0.69, 2.61, 2.1], [0, 0, -sx * 0.16]);
    caixa(corpo, mats.acoEscuro, [0.055, 0.2, 0.14], [sx * 0.84, 2.5, 2.11]);
  }

  // --------------------------------------------------------------- para-lamas
  for (const sx of [-1, 1]) {
    caixa(corpo, mats.vermelho, [0.64, 0.09, 1.1], [sx * 0.92, 1.82, 1.25]);
    caixa(corpo, mats.vermelho, [0.64, 0.085, 0.5], [sx * 0.92, 1.67, 1.86], [0.62, 0, 0]);
    caixa(corpo, mats.vermelho, [0.64, 0.085, 0.5], [sx * 0.92, 1.65, 0.64], [-0.62, 0, 0]);
    caixa(corpo, mats.acoEscuro, [0.36, 0.025, 0.46], [sx * 0.92, 1.878, 1.25], [0, 0, 0], {
      cast: false,
    });
    // lanterna lateral
    caixa(corpo, mats.luz, [0.04, 0.07, 0.11], [sx * 1.245, 1.72, 1.78], [0, 0, 0], {
      cast: false,
    });
  }

  // degraus de acesso
  for (const sx of [-1, 1]) {
    caixa(corpo, mats.acoEscuro, [0.3, 0.045, 0.32], [sx * 0.82, 0.86, 2.17]);
    caixa(corpo, mats.acoEscuro, [0.3, 0.045, 0.32], [sx * 0.76, 1.27, 2.17]);
    caixa(corpo, mats.acoEscuro, [0.04, 0.86, 0.05], [sx * 0.66, 1.3, 2.02]);
  }

  // ------------------------------------------------------------------- rodas
  const rodas = {
    trasEsq: criarRoda({ raio: 0.86, largura: 0.5, x: 0.9, y: 0.86, z: 1.25, cravos: 16, materiais: mats }),
    trasDir: criarRoda({ raio: 0.86, largura: 0.5, x: -0.9, y: 0.86, z: 1.25, cravos: 16, materiais: mats }),
    dianteEsq: criarRoda({ raio: 0.48, largura: 0.32, x: 0.74, y: 0.48, z: 3.24, cravos: 11, materiais: mats }),
    dianteDir: criarRoda({ raio: 0.48, largura: 0.32, x: -0.74, y: 0.48, z: 3.24, cravos: 11, materiais: mats }),
  };

  for (const roda of Object.values(rodas)) {
    corpo.add(roda.pivo);
  }

  return { root, corpo, rodas };
}
