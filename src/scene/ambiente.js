// Ambiente 3D: renderer, câmera, céu, luzes, texturas procedurais, terreno,
// talhão, árvores e colinas. Tudo é gerado em runtime (sem arquivos externos
// além do three.js vendorizado), então o simulador funciona offline.

import * as THREE from 'three';
import { CAMERAS, PARCELO, TALHAO } from '../config.js';

function criarRng(semente = 0x5eed1234) {
  let estado = semente >>> 0;
  return () => {
    estado = (Math.imul(estado, 1664525) + 1013904223) >>> 0;
    return estado / 4294967296;
  };
}

function pintarElipse(ctx, x, y, rx, ry, cor, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function criarTexturaSolo(renderer) {
  const rng = criarRng(0x501015);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#7f5333';
  ctx.fillRect(0, 0, 512, 512);

  // manchas amplas para dar variação de umidade e compactação
  const manchas = ['#704628', '#8d5d38', '#674024', '#94623c', '#7a4d2c'];
  for (let i = 0; i < 95; i += 1) {
    pintarElipse(
      ctx,
      rng() * 512,
      rng() * 512,
      22 + rng() * 70,
      16 + rng() * 46,
      manchas[Math.floor(rng() * manchas.length)],
      0.1 + rng() * 0.11,
    );
  }

  // grumos e torrões
  const tons = ['#91613b', '#754928', '#9b6c44', '#653e22', '#a67950', '#7b4f2c', '#8b5934'];
  for (let i = 0; i < 8200; i += 1) {
    const raio = 0.7 + rng() * 2.6;
    pintarElipse(
      ctx,
      rng() * 512,
      rng() * 512,
      raio,
      raio * (0.55 + rng() * 0.7),
      tons[Math.floor(rng() * tons.length)],
      0.22 + rng() * 0.45,
    );
  }

  // palhada curta
  ctx.lineCap = 'round';
  for (let i = 0; i < 160; i += 1) {
    const x = rng() * 512;
    const y = rng() * 512;
    const angulo = rng() * Math.PI;
    const comprimento = 3 + rng() * 8;
    ctx.globalAlpha = 0.2 + rng() * 0.25;
    ctx.strokeStyle = rng() > 0.4 ? '#d6b47c' : '#c3a06b';
    ctx.lineWidth = 0.8 + rng() * 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angulo) * comprimento, y + Math.sin(angulo) * comprimento);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  const textura = new THREE.CanvasTexture(canvas);
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return textura;
}

function criarTexturaCapim(renderer) {
  const rng = criarRng(0x6a55f00d);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#748a5a';
  ctx.fillRect(0, 0, 512, 512);

  const manchas = ['#647c4f', '#819568', '#5c764a', '#8d9c70', '#6d8555'];
  for (let i = 0; i < 80; i += 1) {
    pintarElipse(
      ctx,
      rng() * 512,
      rng() * 512,
      30 + rng() * 80,
      20 + rng() * 55,
      manchas[Math.floor(rng() * manchas.length)],
      0.16 + rng() * 0.14,
    );
  }

  const tons = ['#6d8553', '#7f9462', '#5f7a4e', '#8a9b69', '#667f52', '#93a375'];
  for (let i = 0; i < 6200; i += 1) {
    const raio = 0.8 + rng() * 2.2;
    pintarElipse(
      ctx,
      rng() * 512,
      rng() * 512,
      raio,
      raio * (0.5 + rng() * 1.1),
      tons[Math.floor(rng() * tons.length)],
      0.2 + rng() * 0.4,
    );
  }

  ctx.lineCap = 'round';
  for (let i = 0; i < 750; i += 1) {
    const x = rng() * 512;
    const y = rng() * 512;
    const angulo = -Math.PI / 2 + (rng() - 0.5) * 0.9;
    const comprimento = 3 + rng() * 7;
    ctx.globalAlpha = 0.22 + rng() * 0.25;
    ctx.strokeStyle = rng() > 0.5 ? '#9aa978' : '#587247';
    ctx.lineWidth = 0.8 + rng();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angulo) * comprimento, y + Math.sin(angulo) * comprimento);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  const textura = new THREE.CanvasTexture(canvas);
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return textura;
}

function criarMapaAmbiente(renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const ceu = ctx.createLinearGradient(0, 0, 0, 128);
  ceu.addColorStop(0, '#5c95cf');
  ceu.addColorStop(0.65, '#a9cbe5');
  ceu.addColorStop(1, '#f1e5d0');
  ctx.fillStyle = ceu;
  ctx.fillRect(0, 0, 512, 128);

  const chao = ctx.createLinearGradient(0, 128, 0, 256);
  chao.addColorStop(0, '#98a287');
  chao.addColorStop(0.35, '#7e8462');
  chao.addColorStop(1, '#594b3a');
  ctx.fillStyle = chao;
  ctx.fillRect(0, 128, 512, 128);

  // sol quente na abóbada, para reflexos nos metais
  const sol = ctx.createRadialGradient(366, 48, 0, 366, 48, 42);
  sol.addColorStop(0, 'rgba(255, 250, 232, 1)');
  sol.addColorStop(0.18, 'rgba(255, 238, 202, 0.85)');
  sol.addColorStop(1, 'rgba(255, 234, 195, 0)');
  ctx.fillStyle = sol;
  ctx.fillRect(310, 0, 112, 100);

  const textura = new THREE.CanvasTexture(canvas);
  textura.mapping = THREE.EquirectangularReflectionMapping;
  textura.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const alvo = pmrem.fromEquirectangular(textura);
  textura.dispose();
  pmrem.dispose();
  return alvo.texture;
}

function criarCeu() {
  const geometria = new THREE.SphereGeometry(235, 32, 18);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTopo: { value: new THREE.Color('#4f8bc7') },
      uHorizonte: { value: new THREE.Color('#f2e5cf') },
      uBase: { value: new THREE.Color('#c3cdb3') },
      uExpoente: { value: 0.56 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vMundo;
      void main() {
        vec4 mundo = modelMatrix * vec4(position, 1.0);
        vMundo = mundo.xyz;
        gl_Position = projectionMatrix * viewMatrix * mundo;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTopo;
      uniform vec3 uHorizonte;
      uniform vec3 uBase;
      uniform float uExpoente;
      varying vec3 vMundo;
      void main() {
        float h = normalize(vMundo + vec3(0.0, 38.0, 0.0)).y;
        vec3 cor = mix(uHorizonte, uTopo, pow(clamp(h, 0.0, 1.0), uExpoente));
        cor = mix(cor, uBase, clamp(-h * 4.0, 0.0, 1.0));
        gl_FragColor = vec4(cor, 1.0);
        #include <colorspace_fragment>
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });

  const ceu = new THREE.Mesh(geometria, material);
  ceu.name = 'ceu';
  ceu.renderOrder = -10;
  ceu.frustumCulled = false;
  return ceu;
}

function criarTerreno(renderer) {
  const grupo = new THREE.Group();
  grupo.name = 'terreno';

  // ----- campo de capim ao redor do parcelo -----
  const texturaCapim = criarTexturaCapim(renderer);
  texturaCapim.repeat.set(26, 26);
  const materialCapim = new THREE.MeshStandardMaterial({
    map: texturaCapim,
    roughness: 1,
    metalness: 0,
  });
  const grama = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), materialCapim);
  grama.rotation.x = -Math.PI / 2;
  grama.position.y = -PARCELO.alturaM - 0.002;
  grama.receiveShadow = true;
  grama.name = 'campo-de-capim';
  grupo.add(grama);

  // ----- parcelo de terra (inclui a faixa de cabeceira) -----
  const texturaSolo = criarTexturaSolo(renderer);
  texturaSolo.repeat.set(5.0, 6.2);
  const materialSoloTopo = new THREE.MeshStandardMaterial({
    map: texturaSolo,
    roughness: 0.98,
    metalness: 0,
  });
  const materialSoloLado = new THREE.MeshStandardMaterial({
    color: '#5c4029',
    roughness: 1,
    metalness: 0,
  });
  const larguraParcelo = PARCELO.meiaLarguraM * 2;
  const comprimentoParcelo = PARCELO.meioComprimentoM * 2;
  const parcelo = new THREE.Mesh(
    new THREE.BoxGeometry(larguraParcelo, PARCELO.alturaM, comprimentoParcelo),
    [
      materialSoloLado,
      materialSoloLado,
      materialSoloTopo,
      materialSoloLado,
      materialSoloLado,
      materialSoloLado,
    ],
  );
  parcelo.position.y = -PARCELO.alturaM / 2;
  parcelo.receiveShadow = true;
  parcelo.name = 'parcelo';
  grupo.add(parcelo);

  // leve tonalidade na área útil, para destacar o talhão da cabeceira
  const areaUtil = new THREE.Mesh(
    new THREE.PlaneGeometry(TALHAO.larguraM, TALHAO.comprimentoM),
    new THREE.MeshBasicMaterial({
      color: '#f5cf98',
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
      toneMapped: true,
    }),
  );
  areaUtil.rotation.x = -Math.PI / 2;
  areaUtil.position.y = 0.002;
  areaUtil.renderOrder = 1;
  areaUtil.name = 'area-util';
  grupo.add(areaUtil);

  // ----- estacas nos quatro cantos do talhão -----
  const materialMadeira = new THREE.MeshStandardMaterial({ color: '#775639', roughness: 0.9 });
  const materialFita = new THREE.MeshStandardMaterial({
    color: '#e6a33f',
    roughness: 0.6,
    emissive: '#6b3d08',
    emissiveIntensity: 0.25,
  });
  const geoEstaca = new THREE.CylinderGeometry(0.03, 0.042, 0.95, 8);
  const geoFita = new THREE.CylinderGeometry(0.044, 0.044, 0.14, 8);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const estaca = new THREE.Group();
      const poste = new THREE.Mesh(geoEstaca, materialMadeira);
      poste.position.y = 0.475;
      poste.castShadow = true;
      const fita = new THREE.Mesh(geoFita, materialFita);
      fita.position.y = 0.88;
      fita.castShadow = true;
      estaca.add(poste, fita);
      estaca.position.set(
        sx * (TALHAO.meiaLarguraM + 0.22),
        0,
        sz * (TALHAO.meioComprimentoM + 0.22),
      );
      grupo.add(estaca);
    }
  }

  // ----- árvores ao redor (InstancedMesh: 2 chamadas de desenho no total) -----
  const posicoesArvores = [
    [-19, -15.5, 1.15, 0],
    [-15, -18.5, 1.05, 1],
    [-10.5, -19.5, 1.2, 2],
    [-5.5, -21, 1.0, 3],
    [-0.5, -19.8, 1.18, 0],
    [4.5, -21.5, 1.05, 1],
    [9.8, -20, 1.22, 2],
    [14.8, -18.5, 1.0, 3],
    [19.2, -16, 1.12, 0],
    [-21, -8, 1.05, 1],
    [-21.5, 2, 1.12, 2],
    [-20, 11, 1.02, 3],
    [-17.5, 18, 1.05, 0],
    [20.5, -7, 1.08, 1],
    [21.5, 3, 1.14, 2],
    [20.5, 12, 1.0, 3],
    [17.5, 19, 1.08, 0],
    [-11, 21, 1.05, 1],
    [-2, 22.5, 1.14, 2],
    [7, 22, 1.05, 3],
    [15, 21.5, 1.0, 0],
  ];

  const geoVinco = new THREE.CylinderGeometry(0.15, 0.25, 2.3, 7);
  geoVinco.translate(0, 1.15, 0);
  const geoCopa = new THREE.IcosahedronGeometry(1, 1);
  const materialTronco = new THREE.MeshStandardMaterial({ color: '#5b4532', roughness: 1 });
  const materialCopa = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.95,
    flatShading: true,
  });
  const coresCopa = ['#45673d', '#52764a', '#3f6038', '#5d7f4e'].map((cor) => new THREE.Color(cor));

  const troncos = new THREE.InstancedMesh(geoVinco, materialTronco, posicoesArvores.length);
  troncos.name = 'troncos';
  troncos.castShadow = true;
  troncos.receiveShadow = true;

  const copas = new THREE.InstancedMesh(geoCopa, materialCopa, posicoesArvores.length * 3);
  copas.name = 'copas';
  copas.castShadow = true;
  copas.receiveShadow = true;

  const dummy = new THREE.Object3D();
  let indiceCopa = 0;
  for (let i = 0; i < posicoesArvores.length; i += 1) {
    const [x, z, escala, variacao] = posicoesArvores[i];
    const baseY = -PARCELO.alturaM;

    dummy.position.set(x, baseY, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(escala);
    dummy.updateMatrix();
    troncos.setMatrixAt(i, dummy.matrix);

    const blobs = [
      { p: [0, 3.3, 0], s: [1.55, 1.65, 1.55], r: [0.3, x * 0.37 + z, 0.1], cor: variacao },
      { p: [-0.8, 2.75, 0.3], s: [1.0, 0.95, 1.0], r: [0.8, z * 0.51, 0.2], cor: variacao + 1 },
      { p: [0.85, 2.95, -0.25], s: [1.05, 1.0, 1.05], r: [0.2, x * 0.23 + 1.1, 0.6], cor: variacao + 2 },
    ];
    for (const blob of blobs) {
      dummy.position.set(x + blob.p[0] * escala, baseY + blob.p[1] * escala, z + blob.p[2] * escala);
      dummy.rotation.set(blob.r[0], blob.r[1], blob.r[2]);
      dummy.scale.set(blob.s[0] * escala, blob.s[1] * escala, blob.s[2] * escala);
      dummy.updateMatrix();
      copas.setMatrixAt(indiceCopa, dummy.matrix);
      copas.setColorAt(indiceCopa, coresCopa[blob.cor % coresCopa.length]);
      indiceCopa += 1;
    }
  }
  troncos.instanceMatrix.needsUpdate = true;
  copas.instanceMatrix.needsUpdate = true;
  if (copas.instanceColor) copas.instanceColor.needsUpdate = true;
  troncos.computeBoundingSphere();
  copas.computeBoundingSphere();
  grupo.add(troncos, copas);

  // ----- colinas distantes, suavizadas pela névoa -----
  const geoColina = new THREE.SphereGeometry(1, 20, 12);
  const colinas = [
    [-70, -104, 42, 12, 24, '#7f9b81'],
    [-25, -118, 50, 15, 28, '#8aa48a'],
    [22, -112, 44, 13, 25, '#7b977f'],
    [64, -100, 46, 12, 24, '#90a98e'],
    [98, -82, 32, 9, 20, '#84a086'],
  ];
  for (const [x, z, sx, sy, sz, cor] of colinas) {
    const colina = new THREE.Mesh(
      geoColina,
      new THREE.MeshStandardMaterial({ color: cor, roughness: 1, metalness: 0 }),
    );
    colina.position.set(x, -2.5, z);
    colina.scale.set(sx, sy, sz);
    grupo.add(colina);
  }

  return grupo;
}

function criarLuzes(scene, { sombraTamanho = 2048 } = {}) {
  const hemisferio = new THREE.HemisphereLight('#dce9ff', '#6f5d47', 0.95);
  scene.add(hemisferio);

  const sol = new THREE.DirectionalLight('#fff0d8', 2.65);
  sol.position.set(20, 34, 18);
  sol.target.position.set(0, 0, 0);
  sol.castShadow = true;
  sol.shadow.mapSize.set(sombraTamanho, sombraTamanho);
  sol.shadow.camera.left = -19;
  sol.shadow.camera.right = 19;
  sol.shadow.camera.top = 19;
  sol.shadow.camera.bottom = -19;
  sol.shadow.camera.near = 2;
  sol.shadow.camera.far = 85;
  sol.shadow.camera.updateProjectionMatrix();
  sol.shadow.bias = -0.00035;
  sol.shadow.normalBias = 0.035;
  sol.shadow.radius = 2.2;
  scene.add(sol);
  scene.add(sol.target);

  const preenchimento = new THREE.DirectionalLight('#c8dcff', 0.42);
  preenchimento.position.set(-18, 16, -14);
  scene.add(preenchimento);

  return { hemisferio, sol, preenchimento };
}

export function criarAmbiente({ canvas, viewport }) {
  const telaPequena = Math.min(window.innerWidth || 1280, window.innerHeight || 720) <= 700;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, telaPequena ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#b8d0df');
  scene.fog = new THREE.Fog('#dde6da', 62, 240);

  const larguraInicial = viewport?.clientWidth || window.innerWidth;
  const alturaInicial = viewport?.clientHeight || window.innerHeight;
  const camera = new THREE.PerspectiveCamera(
    CAMERAS.fov,
    Math.max(0.3, larguraInicial / Math.max(1, alturaInicial)),
    0.1,
    500,
  );
  camera.position.set(...CAMERAS.livre.posicao);

  // ambiente metálico suave (PMREM a partir de um céu/campo pintado à mão)
  scene.environment = criarMapaAmbiente(renderer);
  scene.environmentIntensity = 0.52;

  scene.add(criarCeu());
  scene.add(criarTerreno(renderer));
  const luzes = criarLuzes(scene, { sombraTamanho: telaPequena ? 1024 : 2048 });

  function redimensionar(largura, altura) {
    const l = Math.max(1, Math.floor(largura));
    const a = Math.max(1, Math.floor(altura));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, telaPequena ? 1.75 : 2));
    renderer.setSize(l, a, false);
    camera.aspect = l / a;
    camera.updateProjectionMatrix();
  }

  redimensionar(larguraInicial, alturaInicial);

  return {
    renderer,
    scene,
    camera,
    luzes,
    redimensionar,
  };
}
