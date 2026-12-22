// Solo trabalhado atrás de cada implemento, faixa por faixa.
//
// Cada faixa é uma fita (ribbon) com geometria própria; o drawRange só revela
// os trechos já percorridos, então o solo "nasce" atrás do implemento sem
// recriar malhas a cada quadro. O desenho vem de tipo.solo.perfil:
//
//   leiva      aiveca         -> leiva invertida, crista e sulco limpo
//   irregular  discos         -> solo revolvido irregular, sem leiva perfeita
//   fraturado  escarificador  -> fendas em V + blocos fraturados (palhada à parte)
//   fina       enxada rotativa-> faixa nivelada de terra fina e misturada
//   fenda      subsolador     -> fenda estreita, escura e profunda + blocos ao redor
//
// A palhada (escarificador/subsolador) é um sistema à parte, em palhada.js.

import * as THREE from 'three';

const C = (hex) => new THREE.Color(hex);

const PALETAS = {
  irregular: ['#8a5734', '#6c4326', '#a06c42', '#7c4f2e', '#93603a', '#5f3a20'].map(C),
  fraturaBloco: ['#996840', '#a67449', '#8a5c37', '#ae7b4f'].map(C),
  fendaBloco: ['#91603b', '#a06e45', '#855732', '#9b6a41'].map(C),
  fina: ['#80593a', '#8c6443', '#744f32', '#966b48'].map(C),
};

const CORES_FIXAS = {
  externa: C('#6b4327'),
  bordaFratura: C('#5c3820'),
  fundoFratura: C('#28160c'),
  ombroFenda: C('#654026'),
  fundoFenda: C('#1e1008'),
};

// q: posição transversal normalizada (-0,5 a +0,5). y: altura em metros.
export const PERFIS_SOLO = {
  leiva: {
    nome: 'Leiva de aiveca',
    tipo: 'leiva',
    amostras: [
      { q: -0.5, y: 0.014, cor: '#704626' },
      { q: -0.44, y: 0.009, cor: '#603a20' },
      { q: -0.3, y: 0.006, cor: '#3e2314' },
      { q: -0.14, y: 0.017, cor: '#512e1a' },
      { q: 0.0, y: 0.043, cor: '#6e4528' },
      { q: 0.14, y: 0.078, cor: '#8c5b37' },
      { q: 0.27, y: 0.092, cor: '#a26f44' },
      { q: 0.38, y: 0.06, cor: '#865633' },
      { q: 0.47, y: 0.028, cor: '#6b4124' },
      { q: 0.5, y: 0.015, cor: '#5f391f' },
    ],
  },
  irregular: {
    nome: 'Solo irregular (discos)',
    tipo: 'irregular',
    colunas: 18,
  },
  fraturado: {
    nome: 'Fraturado com palhada (escarificador)',
    tipo: 'hastes',
    modo: 'fratura',
  },
  fina: {
    nome: 'Solo fino (enxada rotativa)',
    tipo: 'fina',
    colunas: 13,
  },
  fenda: {
    nome: 'Fenda profunda (subsolador)',
    tipo: 'hastes',
    modo: 'fenda',
  },
};

const LINHAS_POR_FAIXA = 73;

function criarRng(semente = 0x5010a7) {
  let estado = semente >>> 0;
  return () => {
    estado = (Math.imul(estado, 1664525) + 1013904223) >>> 0;
    return estado / 4294967296;
  };
}

/** Textura de grumos em tons claros, multiplicada pelas cores do perfil. */
function criarTexturaGrumos() {
  const rng = criarRng(0x5010a7);
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#efefef';
  ctx.fillRect(0, 0, 128, 128);

  for (let i = 0; i < 850; i += 1) {
    const claro = rng() > 0.5;
    ctx.globalAlpha = 0.08 + rng() * 0.16;
    ctx.fillStyle = claro ? '#ffffff' : '#8f8f8f';
    const r = 0.8 + rng() * 2.4;
    ctx.beginPath();
    ctx.ellipse(
      rng() * 128,
      rng() * 128,
      r,
      r * (0.6 + rng() * 0.8),
      rng() * Math.PI,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const textura = new THREE.CanvasTexture(canvas);
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 4;
  textura.repeat.set(1.6, 12);
  return textura;
}

function escolherDaPaleta(paleta, valorHash) {
  const n = paleta.length;
  const indice = ((Math.floor(valorHash * 997) % n) + n) % n;
  return paleta[indice];
}

function criarColunasDaFaixa(perfil, faixa) {
  const w = faixa.largura;
  const meia = w / 2;

  if (perfil.tipo === 'leiva') {
    return perfil.amostras.map((amostra) => ({
      s: amostra.q * w,
      tipo: 'leiva',
      amostra,
      corBase: C(amostra.cor),
    }));
  }

  if (perfil.tipo === 'irregular' || perfil.tipo === 'fina') {
    const n = perfil.colunas || 14;
    const colunas = [];
    for (let c = 0; c < n; c += 1) {
      colunas.push({ s: -meia + (c / (n - 1)) * w, tipo: perfil.tipo });
    }
    return colunas;
  }

  // Perfis de hastes: uma coluna na borda e um conjunto por haste (blocos e fenda).
  const modo = perfil.modo === 'fenda' ? 'fenda' : 'fratura';
  const colunas = [{ s: -meia, tipo: 'externa' }];

  const espacamentoNominal = Number(perfil.espacamentoM) || w;
  const nHastes = Math.max(1, Math.round(w / espacamentoNominal));
  const passo = w / nHastes;

  for (let h = 0; h < nHastes; h += 1) {
    const sHaste = -meia + (h + 0.5) * passo;

    if (modo === 'fratura') {
      // bloco largo | borda em V | fundo escuro | borda em V | bloco largo
      const maxOff = 0.135;
      const fator = Math.min(1, (passo * 0.5 - 0.004) / maxOff);
      const deslocamentos = [
        [-0.135, 'bloco'],
        [-0.035, 'borda'],
        [0, 'fundo'],
        [0.035, 'borda'],
        [0.135, 'bloco'],
      ];
      for (const [off, tipo] of deslocamentos) {
        colunas.push({ s: sHaste + off * fator, tipo, haste: h });
      }
    } else {
      // bloco | ombro | fundo (2 colunas para o fundo chato e estreito) | ombro | bloco
      const maxOff = 0.19;
      const fator = Math.min(1, (passo * 0.5 - 0.004) / maxOff);
      const deslocamentos = [
        [-0.19, 'bloco'],
        [-0.075, 'ombro'],
        [-0.022, 'fundo'],
        [0.022, 'fundo'],
        [0.075, 'ombro'],
        [0.19, 'bloco'],
      ];
      for (const [off, tipo] of deslocamentos) {
        colunas.push({ s: sHaste + off * fator, tipo, haste: h });
      }
    }
  }
  colunas.push({ s: meia, tipo: 'externa' });
  colunas.sort((a, b) => a.s - b.s);
  return colunas;
}

function avaliarAmostra(perfil, coluna, r, c, faixa, meiaLargura) {
  const indiceFaixa = faixa.indice;

  if (perfil.tipo === 'leiva') {
    const a = coluna.amostra;
    const peso = a.y > 0.03 ? 0.75 : 0.25;
    const ondulacao =
      (Math.sin(r * 0.47 + indiceFaixa * 1.3 + c * 0.4) * 0.006 +
        Math.sin(r * 0.19 + c * 0.9) * 0.004) *
      peso;
    const ruidoLinha = 0.9 + 0.17 * (0.5 + 0.5 * Math.sin(r * 12.9898 + indiceFaixa * 78.233));
    return {
      y: Math.max(0.005, a.y + ondulacao),
      corBase: coluna.corBase,
      brilho: ruidoLinha * (0.97 + 0.05 * Math.sin(c * 2.1 + r * 0.3)),
    };
  }

  const borda = Math.min(1, Math.max(0, (meiaLargura - Math.abs(coluna.s)) / 0.06));

  if (perfil.tipo === 'irregular') {
    const n1 = 0.5 + 0.5 * Math.sin(r * 0.53 + c * 1.37 + indiceFaixa * 1.7);
    const n2 = 0.5 + 0.5 * Math.sin(r * 0.22 - c * 0.71 + 2.1 + indiceFaixa * 0.6);
    const n3 = 0.5 + 0.5 * Math.sin(r * 1.13 + c * 0.43 + 0.6);
    const altura = 0.012 + borda * (0.008 + 0.028 * n1 + 0.022 * n2 + 0.012 * n3);
    const hash =
      (Math.sin(r * 1.71 + c * 2.33 + indiceFaixa * 0.93) + 1) * 0.5 +
      (r % 5) * 0.017 +
      (c % 3) * 0.031;
    return {
      y: altura,
      corBase: escolherDaPaleta(PALETAS.irregular, hash),
      brilho: 0.92 + 0.18 * n3 + 0.05 * Math.sin(r * 0.9 + c * 1.1),
    };
  }

  if (perfil.tipo === 'fina') {
    const n1 = 0.5 + 0.5 * Math.sin(r * 0.41 + c * 1.3 + indiceFaixa);
    const n2 = 0.5 + 0.5 * Math.sin(r * 0.97 - c * 0.8);
    const altura = 0.012 + borda * (0.008 + 0.006 * n1 + 0.004 * n2);
    const hash =
      (Math.sin(r * 0.31 + c * 0.7 + indiceFaixa * 1.1) + 1) * 0.5 +
      (c % 4) * 0.06 +
      (r % 3) * 0.035;
    return {
      y: altura,
      corBase: escolherDaPaleta(PALETAS.fina, hash),
      brilho: 0.93 + 0.11 * n1 + 0.05 * Math.sin(r * 2.2 + c * 1.7),
    };
  }

  // Perfis de hastes (fratura / fenda)
  if (coluna.tipo === 'externa') {
    return { y: 0.012, corBase: CORES_FIXAS.externa, brilho: 1 };
  }

  const modoFenda = perfil.modo === 'fenda';

  if (coluna.tipo === 'fundo') {
    return modoFenda
      ? {
          y: 0.004,
          corBase: CORES_FIXAS.fundoFenda,
          brilho: 0.95 + 0.06 * Math.sin(r * 0.6 + c),
        }
      : {
          y: 0.005 + 0.002 * (0.5 + 0.5 * Math.sin(r * 0.4 + c)),
          corBase: CORES_FIXAS.fundoFratura,
          brilho: 0.95 + 0.08 * Math.sin(r * 0.5 + c * 0.9),
        };
  }

  if (modoFenda) {
    if (coluna.tipo === 'ombro') {
      const base = 0.036;
      const ond = 0.008 * (0.5 + 0.5 * Math.sin(r * 0.41 + c * 1.1 + indiceFaixa));
      return {
        y: Math.max(0.012, borda * (base + ond)),
        corBase: CORES_FIXAS.ombroFenda,
        brilho: 0.9 + 0.15 * (0.5 + 0.5 * Math.sin(r * 0.33 + c * 0.7)),
      };
    }
    // bloco fraturado do subsolador
    const base = 0.058;
    const ond = 0.02 * (0.5 + 0.5 * Math.sin(r * 0.27 + c * 0.83 + indiceFaixa * 0.7));
    const hash = (Math.sin(c * 2.17 + indiceFaixa * 1.3) + 1) * 0.5 + (r % 4) * 0.05;
    return {
      y: Math.max(0.012, borda * (base + ond)),
      corBase: escolherDaPaleta(PALETAS.fendaBloco, hash),
      brilho: 0.93 + 0.16 * (0.5 + 0.5 * Math.sin(r * 0.36 + c * 0.9 + 1.2)),
    };
  }

  if (coluna.tipo === 'borda') {
    const base = 0.029;
    const ond = 0.007 * (0.5 + 0.5 * Math.sin(r * 0.5 + c * 1.4 + indiceFaixa * 0.5));
    return {
      y: Math.max(0.009, borda * (base + ond)),
      corBase: CORES_FIXAS.bordaFratura,
      brilho: 0.88 + 0.17 * (0.5 + 0.5 * Math.sin(r * 0.45 + c * 1.1)),
    };
  }

  // bloco fraturado do escarificador
  const base = 0.05;
  const ond = 0.014 * (0.5 + 0.5 * Math.sin(r * 0.33 + c * 1.9 + indiceFaixa * 0.8));
  const hash =
    (Math.sin(c * 2.41 + indiceFaixa * 1.1) + 1) * 0.5 +
    (Math.floor(r / 3) % 3) * 0.06;
  return {
    y: Math.max(0.012, borda * (base + ond)),
    corBase: escolherDaPaleta(PALETAS.fraturaBloco, hash),
    brilho: 0.92 + 0.17 * (0.5 + 0.5 * Math.sin(r * 0.37 + c * 0.9)),
  };
}

export class CampoDeSulcos {
  constructor(scene) {
    this.scene = scene;
    this.grupo = new THREE.Group();
    this.grupo.name = 'sulcos';
    scene.add(this.grupo);

    this.faixas = [];
    this.material = null;
    this.textura = null;
    this.completas = -1;
    this.perfil = null;
  }

  reconstruir(rota, tipo) {
    this.limpar();

    const perfil = PERFIS_SOLO[tipo?.solo?.perfil] || PERFIS_SOLO.leiva;
    this.perfil = perfil;
    this.textura = criarTexturaGrumos();
    // perfis finos/irregulares ficam melhores com grão um pouco mais fechado
    if (perfil.tipo === 'fina' || perfil.tipo === 'irregular') {
      this.textura.repeat.set(2.2, 16);
    }
    this.material = new THREE.MeshStandardMaterial({
      map: this.textura,
      vertexColors: true,
      roughness: 0.99,
      metalness: 0.0,
      side: THREE.DoubleSide,
      envMapIntensity: 0.2,
    });

    for (const faixa of rota.faixas) {
      const dados = this._criarFaixa(faixa, rota, perfil, tipo);
      this.faixas.push(dados);
      this.grupo.add(dados.mesh);
    }
    this.completas = -1;
  }

  _criarFaixa(faixa, rota, perfil, tipo) {
    const colunas = criarColunasDaFaixa(perfil, faixa);
    const k = colunas.length;
    const linhas = LINHAS_POR_FAIXA;
    const totalVertices = linhas * k;
    const posicoes = new Float32Array(totalVertices * 3);
    const cores = new Float32Array(totalVertices * 3);
    const uvs = new Float32Array(totalVertices * 2);

    const comprimento = rota.comprimentoM;
    const meiaLargura = faixa.largura / 2;
    const zInicio = faixa.direcao > 0 ? -rota.meioComprimentoM : rota.meioComprimentoM;
    const passoZ = ((faixa.direcao > 0 ? 1 : -1) * comprimento) / (linhas - 1);

    for (let r = 0; r < linhas; r += 1) {
      const z = zInicio + passoZ * r;
      for (let c = 0; c < k; c += 1) {
        const coluna = colunas[c];
        const indice = r * k + c;
        const amostra = avaliarAmostra(perfil, coluna, r, c, faixa, meiaLargura);

        // Ordem das colunas: s crescente; x = xFaixa - direção × s garante
        // a mesma orientação de triângulos (normal para cima) nas duas direções.
        posicoes[indice * 3] = faixa.x - faixa.direcao * coluna.s;
        posicoes[indice * 3 + 1] = amostra.y;
        posicoes[indice * 3 + 2] = z;

        cores[indice * 3] = Math.min(1, Math.max(0, amostra.corBase.r * amostra.brilho));
        cores[indice * 3 + 1] = Math.min(1, Math.max(0, amostra.corBase.g * amostra.brilho));
        cores[indice * 3 + 2] = Math.min(1, Math.max(0, amostra.corBase.b * amostra.brilho));

        uvs[indice * 2] = c / Math.max(1, k - 1);
        uvs[indice * 2 + 1] = r / (linhas - 1);
      }
    }

    const indices = new Uint16Array((linhas - 1) * (k - 1) * 6);
    let ponteiro = 0;
    for (let r = 0; r < linhas - 1; r += 1) {
      for (let c = 0; c < k - 1; c += 1) {
        const a = r * k + c;
        const b = a + 1;
        const d = a + k;
        const e = d + 1;
        indices[ponteiro] = a;
        indices[ponteiro + 1] = b;
        indices[ponteiro + 2] = d;
        indices[ponteiro + 3] = b;
        indices[ponteiro + 4] = e;
        indices[ponteiro + 5] = d;
        ponteiro += 6;
      }
    }

    const geometria = new THREE.BufferGeometry();
    geometria.setAttribute('position', new THREE.BufferAttribute(posicoes, 3));
    geometria.setAttribute('color', new THREE.BufferAttribute(cores, 3));
    geometria.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geometria.setIndex(new THREE.BufferAttribute(indices, 1));
    geometria.computeVertexNormals();
    geometria.computeBoundingSphere();
    geometria.setDrawRange(0, 0);

    const mesh = new THREE.Mesh(geometria, this.material);
    mesh.name = `solo-faixa-${faixa.indice + 1}-${tipo?.solo?.perfil || 'leiva'}`;
    mesh.receiveShadow = true;
    mesh.castShadow = false;
    mesh.visible = false;

    return {
      mesh,
      linhas,
      indicesPorLinha: (k - 1) * 6,
      totalIndices: indices.length,
      geometria,
    };
  }

  _aplicarLinhas(faixa, linhasVisiveis) {
    const total = Math.max(0, Math.min(faixa.linhas - 1, linhasVisiveis)) * faixa.indicesPorLinha;
    faixa.geometria.setDrawRange(0, total);
    faixa.mesh.visible = total > 0;
  }

  /** Revela todas as faixas até `indice` (inclusive). */
  completarAte(indice) {
    const alvo = Math.min(indice, this.faixas.length - 1);
    for (let i = this.completas + 1; i <= alvo; i += 1) {
      this._aplicarLinhas(this.faixas[i], this.faixas[i].linhas - 1);
    }
    if (alvo > this.completas) this.completas = alvo;
  }

  /** Avança parcialmente a faixa indicada (0 a 1). */
  definirFaixa(indice, fracao) {
    const faixa = this.faixas[indice];
    if (!faixa) return;
    const f = Math.max(0, Math.min(1, fracao));
    const linhasVisiveis = f <= 0 ? 0 : Math.ceil(f * (faixa.linhas - 1) - 1e-9);
    this._aplicarLinhas(faixa, linhasVisiveis);
  }

  aplicarPose(pose) {
    if (pose.emReta) {
      this.completarAte(pose.faixa - 1);
      this.definirFaixa(pose.faixa, pose.fracaoFaixa);
    } else {
      this.completarAte(pose.faixa);
    }
  }

  resetar() {
    this.completas = -1;
    for (const faixa of this.faixas) {
      this._aplicarLinhas(faixa, 0);
    }
  }

  limpar() {
    for (const faixa of this.faixas) {
      this.grupo.remove(faixa.mesh);
      faixa.geometria.dispose();
    }
    this.faixas = [];
    if (this.material) {
      this.material.dispose();
      this.material = null;
    }
    if (this.textura) {
      this.textura.dispose();
      this.textura = null;
    }
    this.completas = -1;
  }
}
