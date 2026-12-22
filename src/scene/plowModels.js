// Construtores dos modelos 3D dos cinco tipos de arado.
// O motor escolhe o construtor por tipo.modeloVisual; a simulação não conhece
// nenhum tipo pelo nome.
//
// Convenção local do implemento: origem no centro de trabalho, +Z para a
// frente (lado do trator). O engate fica em (0, alturaEngate, P), com
// P = distanciaImplementoM. O suporte no trator é posicionado em z = -P.
//
// Retorno de cada construtor:
//   { root, rodas, rotor?, quantidade? }
// rodas: [{ giro, eixo: 'x'|'z', raio, fator }] — giro passivo proporcional ao
// deslocamento (rodas, discos de arado, discos de corte, rolo).
// rotor: { giro, eixo: 'x', rpm } — giro motorizado pela TDP (enxada rotativa).

import * as THREE from 'three';
import { MAQUINA } from '../config.js';

// ------------------------------------------------------------------ utilidades

function adicionar(pai, geometria, material, posicao = [0, 0, 0], rotacao = [0, 0, 0], opcoes = {}) {
  const { cast = true, receive = true } = opcoes;
  const malha = new THREE.Mesh(geometria, material);
  malha.position.set(posicao[0], posicao[1], posicao[2]);
  malha.rotation.set(rotacao[0], rotacao[1], rotacao[2]);
  malha.castShadow = cast;
  malha.receiveShadow = receive;
  pai.add(malha);
  return malha;
}

function caixa(pai, material, tamanho, posicao, rotacao = [0, 0, 0], opcoes = {}) {
  return adicionar(pai, new THREE.BoxGeometry(tamanho[0], tamanho[1], tamanho[2]), material, posicao, rotacao, opcoes);
}

function cilindro(pai, material, raioTopo, raioBase, altura, posicao, rotacao = [0, 0, 0], segmentos = 16, opcoes = {}) {
  return adicionar(
    pai,
    new THREE.CylinderGeometry(raioTopo, raioBase, altura, segmentos),
    material,
    posicao,
    rotacao,
    opcoes,
  );
}

/** Barra retangular entre dois pontos (lanças, tirantes, colunas, hastes). */
function barraEntre(pai, material, inicio, fim, largura, altura, opcoes = {}) {
  const a = new THREE.Vector3(inicio[0], inicio[1], inicio[2]);
  const b = new THREE.Vector3(fim[0], fim[1], fim[2]);
  const direcao = b.clone().sub(a);
  const comprimento = direcao.length();
  const malha = new THREE.Mesh(new THREE.BoxGeometry(largura, altura, comprimento), material);
  malha.position.copy(a).add(b).multiplyScalar(0.5);
  malha.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), direcao.normalize());
  malha.castShadow = true;
  malha.receiveShadow = true;
  pai.add(malha);
  return malha;
}

/** Cilindro entre dois pontos (tubos, eixos, cardã). */
function cilindroEntre(pai, material, inicio, fim, raio, segmentos = 12, opcoes = {}) {
  const a = new THREE.Vector3(inicio[0], inicio[1], inicio[2]);
  const b = new THREE.Vector3(fim[0], fim[1], fim[2]);
  const direcao = b.clone().sub(a);
  const comprimento = direcao.length();
  const malha = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, comprimento, segmentos), material);
  malha.position.copy(a).add(b).multiplyScalar(0.5);
  malha.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direcao.normalize());
  malha.castShadow = true;
  malha.receiveShadow = true;
  pai.add(malha);
  return malha;
}

class HelixCurve extends THREE.Curve {
  constructor(raio, altura, voltas) {
    super();
    this.raio = raio;
    this.altura = altura;
    this.voltas = voltas;
  }

  getPoint(t, alvo = new THREE.Vector3()) {
    const angulo = t * this.voltas * Math.PI * 2;
    return alvo.set(Math.cos(angulo) * this.raio, t * this.altura, Math.sin(angulo) * this.raio);
  }
}

function criarGeometriaMola(raio = 0.06, altura = 0.32, voltas = 5, tubo = 0.017) {
  return new THREE.TubeGeometry(new HelixCurve(raio, altura, voltas), voltas * 12, tubo, 6, false);
}

function criarMateriais(visual = {}) {
  return {
    estrutura: new THREE.MeshStandardMaterial({
      color: visual.corEstrutura || '#2f567d',
      roughness: 0.42,
      metalness: 0.45,
      envMapIntensity: 0.9,
      side: THREE.DoubleSide,
    }),
    detalhe: new THREE.MeshStandardMaterial({
      color: visual.corDetalhe || '#e2a03c',
      roughness: 0.42,
      metalness: 0.35,
      envMapIntensity: 0.8,
    }),
    aco: new THREE.MeshStandardMaterial({
      color: visual.corAco || '#d7dde0',
      roughness: 0.26,
      metalness: 0.72,
      side: THREE.DoubleSide,
      envMapIntensity: 1.25,
    }),
    acoEscuro: new THREE.MeshStandardMaterial({
      color: visual.corAcoEscuro || '#3a4148',
      roughness: 0.46,
      metalness: 0.6,
      envMapIntensity: 0.8,
    }),
    pneu: new THREE.MeshStandardMaterial({
      color: visual.corPneu || '#22262a',
      roughness: 0.92,
      metalness: 0,
    }),
    aro: new THREE.MeshStandardMaterial({
      color: visual.corAro || '#e5a73e',
      roughness: 0.45,
      metalness: 0.25,
    }),
    pto: new THREE.MeshStandardMaterial({
      color: visual.corPTO || '#dfb13c',
      roughness: 0.45,
      metalness: 0.3,
    }),
    mola: new THREE.MeshStandardMaterial({
      color: visual.corMola || '#bf4a2b',
      roughness: 0.38,
      metalness: 0.5,
    }),
  };
}

/** Superfície curva e torcida da aiveca (chapa que recebe e inverte a leiva). */
function criarGeometriaAiveca() {
  const segmentosU = 9;
  const segmentosV = 10;
  const vertices = [];
  const indices = [];

  for (let iu = 0; iu < segmentosU; iu += 1) {
    const a = iu / (segmentosU - 1); // base -> topo
    for (let iv = 0; iv < segmentosV; iv += 1) {
      const b = iv / (segmentosV - 1); // frente -> trás
      const x = -(0.02 + (0.36 + 0.08 * a) * b + 0.045 * Math.sin(Math.PI * b));
      const y = 0.1 + 0.56 * a + 0.035 * Math.sin(Math.PI * b) * (1 - 0.45 * a);
      const z = 0.05 + 0.23 * a - 0.34 * b - 0.25 * a * b + 0.02 * Math.sin(Math.PI * a);
      vertices.push(x, y, z);
    }
  }

  for (let iu = 0; iu < segmentosU - 1; iu += 1) {
    for (let iv = 0; iv < segmentosV - 1; iv += 1) {
      const a = iu * segmentosV + iv;
      const b = a + 1;
      const c = (iu + 1) * segmentosV + iv;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  return geometria;
}

/** Cunha pontiaguda (relha da aiveca, ponteira do escarificador, ponteira do subsolador). */
function criarGeometriaPonta(largura = 0.36, comprimento = 0.46, espessura = 0.028, queda = 0.035) {
  const w = largura / 2;
  const L = comprimento;

  const vertices = [
    -w, 0, 0,
    w, 0, 0,
    0.02, -queda, L,
    -w, -espessura, 0,
    w, -espessura, 0,
    0.02, -queda - espessura, L,
  ];

  const indices = [
    0, 2, 1,
    3, 4, 5,
    0, 1, 4, 0, 4, 3,
    0, 3, 5, 0, 5, 2,
    1, 2, 5, 1, 5, 4,
  ];

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  return geometria;
}

/**
 * Disco esférico côncavo (arado de discos): face côncava voltada para +Z local,
 * borda afiada e espessura pequena. A concavidade é uma calota parabólica.
 */
function criarGeometriaDiscoConcavo(raio = 0.36, flecha = 0.07, espessura = 0.014, aneis = 8, setores = 30) {
  const posicoes = [];
  const indices = [];

  const construirFace = (sinal) => {
    const centro = posicoes.length / 3;
    posicoes.push(0, 0, sinal > 0 ? 0 : -espessura);

    const inicios = [];
    for (let i = 1; i <= aneis; i += 1) {
      const r = (raio * i) / aneis;
      const z = flecha * (r / raio) ** 2 + (sinal > 0 ? 0 : -espessura);
      const inicio = posicoes.length / 3;
      inicios.push(inicio);
      for (let j = 0; j < setores; j += 1) {
        const angulo = (j / setores) * Math.PI * 2;
        posicoes.push(Math.cos(angulo) * r, Math.sin(angulo) * r, z);
      }
    }

    const primeiro = inicios[0];
    for (let j = 0; j < setores; j += 1) {
      const a = primeiro + j;
      const b = primeiro + ((j + 1) % setores);
      if (sinal > 0) indices.push(centro, a, b);
      else indices.push(centro, b, a);
    }

    for (let i = 1; i < inicios.length; i += 1) {
      const s0 = inicios[i - 1];
      const s1 = inicios[i];
      for (let j = 0; j < setores; j += 1) {
        const jn = (j + 1) % setores;
        const a = s0 + j;
        const b = s0 + jn;
        const c = s1 + j;
        const d = s1 + jn;
        if (sinal > 0) indices.push(a, b, c, b, d, c);
        else indices.push(a, c, b, b, c, d);
      }
    }

    return { centro, primeiro, ultimo: inicios[inicios.length - 1] };
  };

  const frente = construirFace(1);
  const tras = construirFace(-1);

  // borda (rim) ligando as duas faces
  for (let j = 0; j < setores; j += 1) {
    const jn = (j + 1) % setores;
    const a = frente.ultimo + j;
    const b = frente.ultimo + jn;
    const c = tras.ultimo + j;
    const d = tras.ultimo + jn;
    indices.push(a, b, c, b, d, c);
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  return geometria;
}

/** Roda passiva (roda de profundidade, roda-guia, roda limitadora). */
function criarRodaSimples({ raio, largura, x, y, z, materiais, cravos = 10, yaw = 0 }) {
  const pivo = new THREE.Group();
  pivo.position.set(x, y, z);
  pivo.rotation.y = yaw;

  const giro = new THREE.Group();
  pivo.add(giro);

  adicionar(
    giro,
    new THREE.CylinderGeometry(raio, raio, largura, 24),
    materiais.pneu,
    [0, 0, 0],
    [0, 0, Math.PI / 2],
  );
  adicionar(
    giro,
    new THREE.CylinderGeometry(raio * 0.55, raio * 0.55, largura + 0.035, 20),
    materiais.aro,
    [0, 0, 0],
    [0, 0, Math.PI / 2],
  );
  adicionar(
    giro,
    new THREE.CylinderGeometry(raio * 0.18, raio * 0.18, largura + 0.08, 12),
    materiais.acoEscuro,
    [0, 0, 0],
    [0, 0, Math.PI / 2],
  );

  if (cravos > 0) {
    const geoCravo = new THREE.BoxGeometry(largura + 0.035, raio * 0.11, raio * 0.24);
    const manilha = new THREE.InstancedMesh(geoCravo, materiais.pneu, cravos);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < cravos; i += 1) {
      const angulo = (i / cravos) * Math.PI * 2;
      dummy.position.set(0, Math.cos(angulo) * raio * 0.95, Math.sin(angulo) * raio * 0.95);
      dummy.rotation.set(angulo, 0, 0);
      dummy.updateMatrix();
      manilha.setMatrixAt(i, dummy.matrix);
    }
    manilha.instanceMatrix.needsUpdate = true;
    manilha.castShadow = true;
    manilha.receiveShadow = true;
    manilha.frustumCulled = false;
    giro.add(manilha);
  }

  return { pivo, giro, raio, eixo: 'x', fator: 1 };
}

/** Rolo traseiro em gaiola (escarificador e subsolador). */
function criarRoloGaiola({ largura, raio, y, z, materiais, barras = 10 }) {
  const pivo = new THREE.Group();
  pivo.position.set(0, y, z);

  const giro = new THREE.Group();
  pivo.add(giro);

  // eixo central
  adicionar(
    giro,
    new THREE.CylinderGeometry(raio * 0.18, raio * 0.18, largura + 0.24, 12),
    materiais.aco,
    [0, 0, 0],
    [0, 0, Math.PI / 2],
  );

  // aros das extremidades
  for (const lado of [-1, 1]) {
    adicionar(
      giro,
      new THREE.TorusGeometry(raio * 0.9, Math.max(0.022, raio * 0.075), 7, 24),
      materiais.acoEscuro,
      [lado * (largura / 2), 0, 0],
      [0, Math.PI / 2, 0],
    );
  }

  // barras longitudinais em gaiola
  const geoBarra = new THREE.BoxGeometry(largura, Math.max(0.035, raio * 0.12), Math.max(0.035, raio * 0.12));
  const instancias = new THREE.InstancedMesh(geoBarra, materiais.acoEscuro, barras);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < barras; i += 1) {
    const angulo = (i / barras) * Math.PI * 2;
    dummy.position.set(0, Math.cos(angulo) * raio * 0.9, Math.sin(angulo) * raio * 0.9);
    dummy.rotation.set(angulo, 0, 0);
    dummy.updateMatrix();
    instancias.setMatrixAt(i, dummy.matrix);
  }
  instancias.instanceMatrix.needsUpdate = true;
  instancias.castShadow = true;
  instancias.receiveShadow = true;
  instancias.frustumCulled = false;
  giro.add(instancias);

  return { pivo, giro, raio, eixo: 'x', fator: 1 };
}

/** Conjunto de discos de corte lisos, todos girando juntos (escarificador/subsolador). */
function criarConjuntoDiscosCorte({ posicoesX, y, z, raio, largura = 0.028, materiais }) {
  const giro = new THREE.Group();
  const n = posicoesX.length;

  const geoDisco = new THREE.CylinderGeometry(raio, raio, largura, 24);
  geoDisco.rotateZ(Math.PI / 2);
  const geoCubo = new THREE.CylinderGeometry(raio * 0.27, raio * 0.27, largura + 0.065, 12);
  geoCubo.rotateZ(Math.PI / 2);

  const discos = new THREE.InstancedMesh(geoDisco, materiais.aco, n);
  const cubos = new THREE.InstancedMesh(geoCubo, materiais.acoEscuro, n);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < n; i += 1) {
    dummy.position.set(posicoesX[i], y, z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    discos.setMatrixAt(i, dummy.matrix);
    cubos.setMatrixAt(i, dummy.matrix);
  }

  for (const inst of [discos, cubos]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.castShadow = true;
    inst.receiveShadow = true;
    inst.frustumCulled = false;
    giro.add(inst);
  }

  return { giro, raio, eixo: 'x', fator: 1 };
}

/** Barra transversal, lança, tirantes em A, engate e pino — base comum dos cinco implementos. */
function montarBarraEEngate(root, mats, comprimentoBarra, P, { y = 0.78, z = -0.28 } = {}) {
  const meiaBarra = comprimentoBarra / 2;

  caixa(root, mats.estrutura, [comprimentoBarra, 0.12, 0.14], [0, y, z]);
  caixa(root, mats.acoEscuro, [comprimentoBarra * 0.86, 0.055, 0.055], [0, y - 0.085, z - 0.17]);
  for (const lado of [-1, 1]) {
    caixa(root, mats.detalhe, [0.06, 0.16, 0.18], [lado * meiaBarra, y, z]);
  }

  barraEntre(root, mats.estrutura, [0, y - 0.03, z + 0.04], [0, MAQUINA.alturaEngateM, P], 0.11, 0.1);

  const zTirante = Math.min(0.72, P * 0.3);
  for (const lado of [-1, 1]) {
    barraEntre(
      root,
      mats.estrutura,
      [lado * comprimentoBarra * 0.25, y - 0.02, z],
      [0, MAQUINA.alturaEngateM + 0.03, zTirante],
      0.062,
      0.068,
    );
  }
  caixa(root, mats.estrutura, [0.24, 0.1, 0.26], [0, MAQUINA.alturaEngateM + 0.035, zTirante]);

  caixa(root, mats.acoEscuro, [0.15, 0.15, 0.19], [0, MAQUINA.alturaEngateM, P - 0.05]);
  cilindro(root, mats.detalhe, 0.055, 0.055, 0.2, [0, MAQUINA.alturaEngateM + 0.01, P - 0.05], [0, 0, 0], 14);

  return meiaBarra;
}

// -------------------------------------------------------------------- AIVECA

function construirAiveca({ tipo, quantidade, larguraUnitariaM, distanciaImplementoM = MAQUINA.distanciaImplementoM }) {
  const mats = criarMateriais(tipo.visual || {});
  const root = new THREE.Group();
  root.name = 'arado-aiveca';

  const n = Math.max(1, Math.round(quantidade || 4));
  const unidade = Number(larguraUnitariaM) || 0.45;
  const espacamento = Math.max(0.36, unidade * 1.16);
  const posicoesX = [];
  for (let i = 0; i < n; i += 1) posicoesX.push((i - (n - 1) / 2) * espacamento);

  const comprimentoBarra = Math.max(0.95, (n - 1) * espacamento + 0.58);
  const meiaBarra = comprimentoBarra / 2;
  const P = distanciaImplementoM;

  montarBarraEEngate(root, mats, comprimentoBarra, P, { y: 0.72, z: -0.28 });

  const geoAiveca = criarGeometriaAiveca();
  const geoRelha = criarGeometriaPonta(0.36, 0.46, 0.028, 0.035);

  for (let i = 0; i < posicoesX.length; i += 1) {
    const x = posicoesX[i];
    const corpo = new THREE.Group();
    corpo.name = `corpo-${i + 1}`;

    // coluna / cambota
    barraEntre(corpo, mats.acoEscuro, [x, 0.74, -0.28], [x, 0.34, -0.02], 0.082, 0.105);
    caixa(corpo, mats.acoEscuro, [0.125, 0.22, 0.2], [x, 0.27, -0.02]);

    // rasto: chapa vertical que se apoia na parede do sulco
    caixa(corpo, mats.acoEscuro, [0.062, 0.3, 0.48], [x + 0.118, 0.2, -0.12]);

    // abraçadeira e pino de segurança sobre a barra
    caixa(corpo, mats.detalhe, [0.14, 0.155, 0.2], [x, 0.785, -0.28]);
    cilindro(corpo, mats.acoEscuro, 0.036, 0.036, 0.08, [x, 0.785, -0.39], [Math.PI / 2, 0, 0], 10);

    // relha em cunha + aiveca curva
    adicionar(corpo, geoRelha, mats.aco, [x, 0.112, 0.03]);
    const aiveca = adicionar(corpo, geoAiveca, mats.aco, [x, 0, 0]);
    aiveca.name = `aiveca-${i + 1}`;
    barraEntre(corpo, mats.acoEscuro, [x - 0.035, 0.672, 0.25], [x - 0.455, 0.672, -0.335], 0.036, 0.05);

    root.add(corpo);
  }

  // roda de controle de profundidade, apoiada no solo não arado
  const xRoda = -meiaBarra - 0.05;
  const roda = criarRodaSimples({ raio: 0.25, largura: 0.13, x: xRoda, y: 0.25, z: 0.14, materiais: mats, cravos: 12 });
  barraEntre(root, mats.estrutura, [-meiaBarra + 0.07, 0.69, -0.28], [xRoda, 0.36, 0.12], 0.058, 0.064);
  cilindro(root, mats.aco, 0.036, 0.036, 0.22, [xRoda, 0.25, 0.14], [0, 0, Math.PI / 2], 12);
  root.add(roda.pivo);

  return { root, rodas: [roda], quantidade: n };
}

// -------------------------------------------------------------------- DISCOS

function construirDiscos({ tipo, quantidade, larguraUnitariaM, distanciaImplementoM = MAQUINA.distanciaImplementoM }) {
  const visual = tipo.visual || {};
  const mats = criarMateriais(visual);
  const root = new THREE.Group();
  root.name = 'arado-discos';

  const n = Math.min(5, Math.max(2, Math.round(quantidade || 4)));
  const unidade = Number(larguraUnitariaM) || 0.3;
  const espacamento = Math.max(0.32, unidade * 1.08);
  const posicoesX = [];
  for (let i = 0; i < n; i += 1) posicoesX.push((i - (n - 1) / 2) * espacamento);

  const comprimentoBarra = Math.max(1.05, (n - 1) * espacamento + 0.62);
  const meiaBarra = comprimentoBarra / 2;
  const P = distanciaImplementoM;
  const larguraTrabalho = n * unidade;

  montarBarraEEngate(root, mats, comprimentoBarra, P, { y: 0.8, z: -0.34 });

  const raioDisco = (Number(visual.diametroDiscoM) || 0.72) / 2;
  const anguloY = Number(visual.anguloDiscoRad ?? -0.76);
  const geoDisco = criarGeometriaDiscoConcavo(raioDisco, 0.07, 0.014, 8, 30);
  const geoCubo = new THREE.CylinderGeometry(0.086, 0.086, 0.17, 16);
  geoCubo.rotateX(Math.PI / 2);
  const geoTampa = new THREE.CylinderGeometry(0.048, 0.048, 0.195, 12);
  geoTampa.rotateX(Math.PI / 2);

  const rodas = [];

  for (let i = 0; i < n; i += 1) {
    const x = posicoesX[i];
    const zDisco = i % 2 === 0 ? 0.06 : -0.06;
    const yDisco = raioDisco + 0.015;

    // coluna individual, abraçadeira e caixa de mancal
    barraEntre(root, mats.acoEscuro, [x, 0.8, zDisco - 0.34], [x, yDisco + raioDisco * 0.82, zDisco - 0.1], 0.085, 0.095);
    caixa(root, mats.detalhe, [0.13, 0.155, 0.2], [x, 0.805, -0.34]);
    cilindro(root, mats.acoEscuro, 0.034, 0.034, 0.08, [x, 0.805, -0.45], [Math.PI / 2, 0, 0], 10);
    caixa(root, mats.acoEscuro, [0.17, 0.2, 0.22], [x, yDisco + raioDisco * 0.62, zDisco - 0.17], [0.24, 0, 0]);

    // disco côncavo inclinado (≈ 43,5°), girando pelo contato com o solo
    const pivo = new THREE.Group();
    pivo.position.set(x, yDisco, zDisco);
    pivo.rotation.y = anguloY;
    root.add(pivo);

    const giro = new THREE.Group();
    pivo.add(giro);
    adicionar(giro, geoDisco, mats.aco, [0, 0, 0]);
    adicionar(giro, geoCubo, mats.acoEscuro, [0, 0, 0]);
    adicionar(giro, geoTampa, mats.detalhe, [0, 0, 0], [0, 0, 0], { cast: false });

    rodas.push({
      giro,
      eixo: 'z',
      raio: raioDisco,
      fator: -Math.sin(Math.abs(anguloY)),
    });

    // limpador de disco: braço + lâmina em L que acompanha a parte de trás do disco
    barraEntre(root, mats.acoEscuro, [x, 0.77, zDisco - 0.36], [x - 0.02, raioDisco * 1.02, zDisco - 0.27], 0.045, 0.05);
    const limpador = new THREE.Group();
    limpador.position.set(x - 0.02, raioDisco * 0.99, zDisco - 0.27);
    limpador.rotation.y = anguloY;
    root.add(limpador);
    caixa(limpador, mats.acoEscuro, [0.24, 0.055, 0.05], [0.05, 0.0, 0], [0.28, 0, 0]);
    caixa(limpador, mats.acoEscuro, [0.055, 0.27, 0.05], [0.165, -0.07, 0.018], [0, 0, 0.36]);
  }

  // roda-guia traseira dentro do último sulco
  const raioRoda = Number(visual.raioRodaGuiaM) || 0.26;
  const xRoda = -larguraTrabalho / 2 + unidade * 0.5;
  const zRoda = -1.15;
  barraEntre(root, mats.estrutura, [xRoda + 0.08, 0.77, -0.36], [xRoda, raioRoda + 0.1, zRoda - 0.05], 0.06, 0.07);
  caixa(root, mats.acoEscuro, [0.18, 0.2, 0.1], [xRoda, raioRoda + 0.24, zRoda]);
  const roda = criarRodaSimples({ raio: raioRoda, largura: 0.14, x: xRoda, y: raioRoda, z: zRoda, materiais: mats, cravos: 10 });
  root.add(roda.pivo);
  rodas.push(roda);

  return { root, rodas, quantidade: n };
}

// -------------------------------------------------------------- ESCARIFICADOR

function construirEscarificador({ tipo, quantidade, larguraUnitariaM, distanciaImplementoM = MAQUINA.distanciaImplementoM }) {
  const visual = tipo.visual || {};
  const mats = criarMateriais(visual);
  const root = new THREE.Group();
  root.name = 'arado-escarificador';

  const n = Math.min(17, Math.max(1, Math.round(quantidade || 9)));
  const unidade = Number(larguraUnitariaM) || 0.3;
  const posicoesX = [];
  for (let i = 0; i < n; i += 1) posicoesX.push((i - (n - 1) / 2) * unidade);

  const span = (n - 1) * unidade;
  const comprimentoBarra = Math.max(1.25, span + 0.66);
  const meiaBarra = comprimentoBarra / 2;
  const P = distanciaImplementoM;

  montarBarraEEngate(root, mats, comprimentoBarra, P, { y: 0.82, z: -0.34 });

  // longarinas laterais e travessa traseira (quadro do escarificador)
  const xLado = meiaBarra - 0.05;
  for (const lado of [-1, 1]) {
    caixa(root, mats.estrutura, [0.085, 0.11, 1.42], [lado * xLado, 0.8, -0.5]);
  }
  caixa(root, mats.estrutura, [comprimentoBarra + 0.02, 0.075, 0.085], [0, 0.815, -1.0]);

  // discos de corte à frente das hastes
  const raioDisco = Number(visual.raioDiscoCorteM) || 0.21;
  const yDiscos = raioDisco + 0.12;
  const zDiscos = 0.64;
  const conjuntoDiscos = criarConjuntoDiscosCorte({
    posicoesX,
    y: yDiscos,
    z: zDiscos,
    raio: raioDisco,
    materiais: mats,
  });
  root.add(conjuntoDiscos.giro);

  const rodas = [{ giro: conjuntoDiscos.giro, eixo: 'x', raio: raioDisco, fator: 1 }];
  const geoPonta = criarGeometriaPonta(0.3, 0.38, 0.03, 0.035);

  for (let i = 0; i < posicoesX.length; i += 1) {
    const x = posicoesX[i];

    // suporte do disco de corte (do quadro até o cubo)
    barraEntre(root, mats.acoEscuro, [x, 0.81, -0.3], [x, yDiscos + raioDisco * 0.6, zDiscos - 0.04], 0.046, 0.052);
    caixa(root, mats.detalhe, [0.075, 0.11, 0.14], [x, 0.815, -0.3]);

    // haste parabólica em duas linhas escalonadas
    const zPonta = i % 2 === 0 ? 0.14 : -0.04;
    barraEntre(root, mats.acoEscuro, [x, 0.82, -0.34], [x, 0.6, -0.02 + zPonta * 0.4], 0.074, 0.086);
    barraEntre(root, mats.acoEscuro, [x, 0.6, -0.02 + zPonta * 0.4], [x, 0.36, 0.06 + zPonta * 0.3], 0.07, 0.08);
    barraEntre(root, mats.acoEscuro, [x, 0.36, 0.06 + zPonta * 0.3], [x, 0.14, 0.02 + zPonta], 0.066, 0.076);

    // abraçadeira e pino na barra
    caixa(root, mats.detalhe, [0.135, 0.145, 0.19], [x, 0.83, -0.34]);
    cilindro(root, mats.acoEscuro, 0.034, 0.034, 0.08, [x, 0.83, -0.45], [Math.PI / 2, 0, 0], 10);

    // ponteira com asa (aço), na profundidade de trabalho
    adicionar(root, geoPonta, mats.aco, [x, 0.112, 0.0 + zPonta]);
    caixa(root, mats.acoEscuro, [0.1, 0.085, 0.2], [x, 0.15, zPonta * 0.8]);
  }

  // rodas limitadoras de profundidade nas laterais
  for (const lado of [-1, 1]) {
    const raioRoda = 0.24;
    const xRoda = lado * (xLado + 0.16);
    const zRoda = -0.58;
    barraEntre(root, mats.estrutura, [lado * xLado, 0.77, -0.34], [xRoda, raioRoda + 0.1, zRoda - 0.03], 0.055, 0.06);
    const roda = criarRodaSimples({ raio: raioRoda, largura: 0.14, x: xRoda, y: raioRoda, z: zRoda, materiais: mats, cravos: 10 });
    root.add(roda.pivo);
    rodas.push(roda);
  }

  // rolo traseiro em gaiola
  const raioRolo = Number(visual.raioRoloM) || 0.21;
  const larguraRolo = Math.max(1.0, span + 0.3);
  const zRolo = -1.25;
  const rolo = criarRoloGaiola({ largura: larguraRolo, raio: raioRolo, y: raioRolo + 0.005, z: zRolo, materiais: mats, barras: 10 });
  root.add(rolo.pivo);
  rodas.push(rolo);

  for (const lado of [-1, 1]) {
    const xSuporte = lado * (larguraRolo / 2 + 0.06);
    barraEntre(root, mats.estrutura, [lado * xLado, 0.77, -1.06], [xSuporte, raioRolo + 0.1, zRolo + 0.02], 0.065, 0.075);
    caixa(root, mats.acoEscuro, [0.12, 0.16, 0.16], [xSuporte, raioRolo + 0.08, zRolo + 0.02]);
  }

  return { root, rodas, quantidade: n };
}

// ------------------------------------------------------------- SUBSOLADOR

function construirSubsolador({ tipo, quantidade, larguraUnitariaM, distanciaImplementoM = MAQUINA.distanciaImplementoM }) {
  const visual = tipo.visual || {};
  const mats = criarMateriais(visual);
  const root = new THREE.Group();
  root.name = 'arado-subsolador';

  const n = Math.min(13, Math.max(3, Math.round(quantidade || 5)));
  const unidade = Number(larguraUnitariaM) || 0.4;
  const posicoesX = [];
  for (let i = 0; i < n; i += 1) posicoesX.push((i - (n - 1) / 2) * unidade);

  const span = (n - 1) * unidade;
  const comprimentoBarra = Math.max(1.45, span + 0.75);
  const meiaBarra = comprimentoBarra / 2;
  const P = distanciaImplementoM;

  montarBarraEEngate(root, mats, comprimentoBarra, P, { y: 0.86, z: -0.34 });

  // chassi pesado: 3 vigas longitudinais + 2 travessas
  const xLado = meiaBarra - 0.1;
  for (const lado of [-1, 0, 1]) {
    const xv = lado === 0 ? 0 : lado * xLado;
    caixa(root, mats.estrutura, [lado === 0 ? 0.16 : 0.14, 0.17, 1.42], [xv, 0.85, -0.52]);
  }
  for (const z of [0.08, -1.08]) {
    caixa(root, mats.estrutura, [comprimentoBarra, 0.13, 0.15], [0, 0.86, z]);
  }

  // discos de corte à frente das hastes (para palhada)
  const raioDisco = Number(visual.raioDiscoCorteM) || 0.21;
  const yDiscos = raioDisco + 0.14;
  const zDiscos = 0.78;
  const conjuntoDiscos = criarConjuntoDiscosCorte({
    posicoesX,
    y: yDiscos,
    z: zDiscos,
    raio: raioDisco,
    materiais: mats,
  });
  root.add(conjuntoDiscos.giro);
  const rodas = [{ giro: conjuntoDiscos.giro, eixo: 'x', raio: raioDisco, fator: 1 }];

  const geoPonta = criarGeometriaPonta(0.17, 0.44, 0.04, 0.04);
  const geoMola = criarGeometriaMola(0.058, 0.32, 5, 0.017);

  for (let i = 0; i < posicoesX.length; i += 1) {
    const x = posicoesX[i];

    // suporte do disco de corte
    barraEntre(root, mats.acoEscuro, [x, 0.84, 0.08], [x, yDiscos + raioDisco * 0.6, zDiscos - 0.05], 0.058, 0.065);

    // haste grossa, quase vertical, em duas linhas escalonadas
    const fileira = i % 2 === 0 ? 0.07 : -0.08;
    barraEntre(root, mats.acoEscuro, [x, 0.93, -0.34], [x, 0.58, -0.08 + fileira], 0.14, 0.15);
    barraEntre(root, mats.acoEscuro, [x, 0.58, -0.08 + fileira], [x, 0.22, 0.02 + fileira * 0.5], 0.125, 0.135);

    // castelo e ponteira estreita substituível
    caixa(root, mats.acoEscuro, [0.21, 0.2, 0.2], [x, 0.25, 0.02 + fileira * 0.5]);
    adicionar(root, geoPonta, mats.aco, [x, 0.105, 0.02 + fileira * 0.6]);
    caixa(root, mats.detalhe, [0.05, 0.03, 0.11], [x, 0.2, 0.27 + fileira * 0.6], [0.2, 0, 0], { cast: false });

    // abraçadeira robusta na viga
    caixa(root, mats.detalhe, [0.25, 0.16, 0.23], [x, 0.93, -0.34]);
    cilindro(root, mats.acoEscuro, 0.045, 0.045, 0.1, [x, 0.93, -0.46], [Math.PI / 2, 0, 0], 12);

    // mola de desarme visível sobre o chassi + haste-guia + tirante
    caixa(root, mats.estrutura, [0.15, 0.075, 0.22], [x, 0.95, -0.16]);
    adicionar(root, geoMola, mats.mola, [x, 0.97, -0.12]);
    cilindro(root, mats.aco, 0.028, 0.028, 0.46, [x, 1.09, -0.12], [0, 0, 0], 10);
    caixa(root, mats.detalhe, [0.16, 0.06, 0.2], [x, 1.31, -0.12]);
    barraEntre(root, mats.acoEscuro, [x, 1.3, -0.11], [x, 0.82, 0.02 + fileira * 0.5], 0.05, 0.055);
  }

  // rolo traseiro nivelador
  const raioRolo = Number(visual.raioRoloM) || 0.22;
  const larguraRolo = Math.max(1.1, span + 0.4);
  const zRolo = -1.28;
  const rolo = criarRoloGaiola({ largura: larguraRolo, raio: raioRolo, y: raioRolo + 0.005, z: zRolo, materiais: mats, barras: 12 });
  root.add(rolo.pivo);
  rodas.push(rolo);

  for (const lado of [-1, 1]) {
    const xSuporte = lado * (larguraRolo / 2 + 0.05);
    barraEntre(root, mats.estrutura, [lado * xLado, 0.82, -1.1], [xSuporte, raioRolo + 0.1, zRolo + 0.02], 0.075, 0.085);
    caixa(root, mats.acoEscuro, [0.13, 0.17, 0.16], [xSuporte, raioRolo + 0.08, zRolo + 0.02]);
  }

  return { root, rodas, quantidade: n };
}

// ---------------------------------------------------------- ENXADA ROTATIVA

function construirRotativa({ tipo, larguraTrabalhoM, distanciaImplementoM = MAQUINA.distanciaImplementoM }) {
  const visual = tipo.visual || {};
  const mats = criarMateriais(visual);
  const root = new THREE.Group();
  root.name = 'enxada-rotativa';

  const W = Number(larguraTrabalhoM) || 1.5;
  const meia = W / 2;
  const P = distanciaImplementoM;
  const raioRotor = Number(visual.raioRotorM) || 0.33;
  const yEixo = raioRotor + 0.015;
  const nFlanges = Number(visual.flanges) || 6;
  const rpm = Number(visual.rotorRpm) || 210;

  // barra, lança, tirantes em A e engate
  montarBarraEEngate(root, mats, W + 0.25, P, { y: 0.83, z: 0.42 });

  // ---------------------------------------------------------------- rotor
  const rotor = new THREE.Group();
  rotor.name = 'rotor';
  rotor.position.set(0, yEixo, 0);
  root.add(rotor);

  // eixo horizontal do rotor
  adicionar(
    rotor,
    new THREE.CylinderGeometry(0.045, 0.045, W + 0.05, 16),
    mats.acoEscuro,
    [0, 0, 0],
    [0, 0, Math.PI / 2],
  );

  const xFlanges = [];
  for (let f = 0; f < nFlanges; f += 1) {
    const xf = -meia + ((f + 0.5) / nFlanges) * W;
    xFlanges.push(xf);
    adicionar(
      rotor,
      new THREE.CylinderGeometry(0.1, 0.1, 0.04, 16),
      mats.acoEscuro,
      [xf, 0, 0],
      [0, 0, Math.PI / 2],
    );
    adicionar(
      rotor,
      new THREE.CylinderGeometry(0.052, 0.052, 0.06, 12),
      mats.detalhe,
      [xf, 0, 0],
      [0, 0, Math.PI / 2],
    );
  }

  // 30 a 36 facas em L, distribuídas nos 6 flanges
  const totalFacas = Math.min(
    Number(visual.facasMax) || 36,
    Math.max(
      Number(visual.facasMin) || 30,
      Math.round(30 + ((W - 1.27) / (1.62 - 1.27)) * 6),
    ),
  );
  const basePorFlange = Math.floor(totalFacas / nFlanges);
  const extras = totalFacas % nFlanges;

  const geoBraco = new THREE.BoxGeometry(0.052, 0.21, 0.03);
  const geoPe = new THREE.BoxGeometry(0.062, 0.034, 0.13);
  const bracos = new THREE.InstancedMesh(geoBraco, mats.aco, totalFacas);
  const pes = new THREE.InstancedMesh(geoPe, mats.aco, totalFacas);
  const dummy = new THREE.Object3D();
  let indiceFaca = 0;

  for (let f = 0; f < nFlanges; f += 1) {
    const quantidade = basePorFlange + (f < extras ? 1 : 0);
    const xf = xFlanges[f];
    for (let j = 0; j < quantidade; j += 1) {
      const angulo = (j / quantidade) * Math.PI * 2 + f * 0.62;

      // braço radial da faca em L
      dummy.position.set(xf, Math.cos(angulo) * 0.205, Math.sin(angulo) * 0.205);
      dummy.rotation.set(angulo, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bracos.setMatrixAt(indiceFaca, dummy.matrix);

      // pé da faca (dobrado no sentido da rotação)
      const oy = 0.293;
      const oz = 0.046;
      dummy.position.set(
        xf,
        Math.cos(angulo) * oy - Math.sin(angulo) * oz,
        Math.sin(angulo) * oy + Math.cos(angulo) * oz,
      );
      dummy.rotation.set(angulo, 0, 0);
      dummy.updateMatrix();
      pes.setMatrixAt(indiceFaca, dummy.matrix);

      indiceFaca += 1;
    }
  }

  for (const inst of [bracos, pes]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.castShadow = true;
    inst.receiveShadow = true;
    inst.frustumCulled = false;
    rotor.add(inst);
  }

  // ------------------------------------------------------ capô, carcaças e patins
  const raioCapo = raioRotor + 0.085;
  // O capô cobre o topo e a parte traseira; a frente fica aberta para mostrar
  // o rotor e as facas em L girando (o solo é lançado contra a tampa traseira).
  const capo = adicionar(
    root,
    new THREE.CylinderGeometry(raioCapo, raioCapo, W + 0.18, 22, 1, true, Math.PI * 0.22, Math.PI * 0.9),
    mats.estrutura,
    [0, yEixo, 0],
    [0, 0, Math.PI / 2],
  );
  capo.name = 'capo';

  // abas laterais superiores do capô (deixam o rotor visível por baixo)
  for (const lado of [-1, 1]) {
    caixa(root, mats.estrutura, [0.03, 0.24, 0.72], [lado * (meia + 0.075), 0.6, -0.03]);
    caixa(root, mats.estrutura, [0.065, 0.075, 0.76], [lado * (meia + 0.05), 0.08, 0]);
    caixa(root, mats.acoEscuro, [0.11, 0.16, 0.16], [lado * (meia + 0.075), yEixo, 0]);
    caixa(root, mats.estrutura, [0.055, 0.32, 0.065], [lado * (meia + 0.075), 0.31, 0]);
  }

  // reforços no topo do capô
  for (const z of [-0.18, 0.12]) {
    caixa(root, mats.estrutura, [W + 0.16, 0.045, 0.06], [0, yEixo + raioCapo - 0.005, z]);
  }

  // porta traseira (retém e redireciona os torrões)
  caixa(root, mats.acoEscuro, [W + 0.1, 0.29, 0.035], [0, 0.16, -0.43], [0.2, 0, 0]);
  for (const lado of [-1, 1]) {
    caixa(root, mats.detalhe, [0.12, 0.06, 0.09], [lado * (W * 0.3), 0.27, -0.4]);
  }

  // caixa de transmissão central
  caixa(root, mats.acoEscuro, [0.36, 0.27, 0.42], [0, yEixo + raioCapo + 0.06, 0.24]);
  for (let k = -2; k <= 2; k += 1) {
    caixa(root, mats.acoEscuro, [0.03, 0.055, 0.34], [k * 0.065, yEixo + raioCapo + 0.21, 0.24]);
  }
  cilindro(root, mats.detalhe, 0.07, 0.07, 0.06, [0, yEixo + raioCapo + 0.255, 0.24], [0, 0, 0], 14);
  caixa(root, mats.acoEscuro, [0.065, 0.1, 0.68], [0, yEixo + raioCapo + 0.06, 0.52]);

  // carcaça lateral de transmissão (lado esquerdo do implemento, +X local)
  caixa(root, mats.acoEscuro, [0.105, 0.36, 0.56], [meia + 0.14, 0.5, 0.08]);
  caixa(root, mats.detalhe, [0.125, 0.075, 0.38], [meia + 0.155, 0.71, 0.08]);
  barraEntre(root, mats.acoEscuro, [0.17, yEixo + raioCapo + 0.06, 0.24], [meia + 0.13, 0.71, 0.08], 0.09, 0.1);

  // ------------------------------------------------------------- eixo cardã
  const inicioCarda = [0, yEixo + raioCapo + 0.03, 0.7];
  const fimCarda = [0, MAQUINA.alturaEngateM + 0.07, P - 0.04];
  cilindroEntre(root, mats.pto, inicioCarda, fimCarda, 0.057, 14);
  adicionar(root, new THREE.SphereGeometry(0.074, 14, 10), mats.acoEscuro, inicioCarda);
  adicionar(root, new THREE.SphereGeometry(0.074, 14, 10), mats.acoEscuro, fimCarda);

  // fitas escuras de proteção ao longo do cardã
  const a = new THREE.Vector3(...inicioCarda);
  const b = new THREE.Vector3(...fimCarda);
  for (const t of [0.16, 0.34, 0.52, 0.7, 0.86]) {
    const ponto = a.clone().lerp(b, t);
    const pontoB = a.clone().lerp(b, Math.min(1, t + 0.028));
    cilindroEntre(root, mats.acoEscuro, ponto.toArray(), pontoB.toArray(), 0.074, 14, { cast: false });
  }

  return {
    root,
    rodas: [],
    rotor: { giro: rotor, eixo: 'x', rpm },
    quantidadeFacas: totalFacas,
    quantidade: null,
  };
}

// ------------------------------------------------------------------ registro

const CONSTRUTORES = {
  aiveca: construirAiveca,
  discos: construirDiscos,
  escarificador: construirEscarificador,
  rotativa: construirRotativa,
  subsolador: construirSubsolador,
};

/**
 * Constrói o modelo 3D do arado a partir do tipo (dados) e das dimensões
 * calculadas pelo motor. Retorna { root, rodas, rotor?, ... }.
 */
export function construirModeloArado(tipo, dimensoes) {
  const nomeConstrutor = tipo.modeloVisual || tipo.id;
  const construtor = CONSTRUTORES[nomeConstrutor];
  if (!construtor) {
    throw new Error(`Modelo visual de arado não registrado: "${nomeConstrutor}".`);
  }
  return construtor({ tipo, ...dimensoes });
}

/** Libera geometrias e materiais de um grupo antes de reconstruí-lo. */
export function liberarGrupo(grupo) {
  if (!grupo) return;
  const geometrias = new Set();
  const materiais = new Set();
  grupo.traverse((objeto) => {
    if (objeto.isMesh) {
      if (objeto.geometry) geometrias.add(objeto.geometry);
      if (Array.isArray(objeto.material)) {
        for (const material of objeto.material) if (material) materiais.add(material);
      } else if (objeto.material) {
        materiais.add(objeto.material);
      }
    }
  });
  if (grupo.parent) grupo.parent.remove(grupo);
  for (const geometria of geometrias) geometria.dispose();
  for (const material of materiais) material.dispose();
}

export function listarConstrutores() {
  return Object.keys(CONSTRUTORES);
}
