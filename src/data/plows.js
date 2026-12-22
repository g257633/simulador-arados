// REGISTRO DE TIPOS DE ARADO
// -----------------------------------------------------------------------------
// Cada tipo é uma entrada de dados. O motor (rota, sulcos, modelo 3D, HUD e
// fórmulas) lê estes campos e não conhece nenhum tipo pelo nome. Para plugar
// outro tipo:
//   1. acrescente uma entrada em PLOW_TYPES com controles, agregado, fisica,
//      solo e visual;
//   2. escolha ou crie um construtor em src/scene/plowModels.js (modeloVisual);
//   3. escolha um perfil de solo em src/scene/furrows.js (solo.perfil).
//
// Contrato usado pelo motor:
//   controles[]  -> gera os sliders do HUD. Os ids "profundidade" e
//                   "velocidade" são lidos pelas fórmulas; o controle citado em
//                   agregado.controle define a largura de trabalho.
//   agregado     -> { modo: "contagem", controle, larguraUnitariaM }
//                   ou { modo: "largura", controle } (largura já em metros).
//   fisica       -> modelo de força/potência:
//                   "keff" (F = k_eff × B × d; k_eff ASABE ou empírico),
//                   "asabe_hastes" (F = Fi × (A + B×v + C×v²) × nº hastes × prof. cm)
//                   ou "potencia_catalogo" (demanda da TDP, sem força de arrasto).
//   solo.perfil  -> desenho do solo virado / trabalhado ("leiva", "irregular",
//                   "fraturado", "fina", "fenda").
//   visual       -> cores e parâmetros do construtor 3D.
//
// Coeficientes e limites vêm do relatório de pesquisa (seções 2, 3 e 4).
// Combustível: não há coeficiente de consumo por tipo. O cálculo usa o modelo do
// trator e da carga (ASABE D497.7 / relatório de combustível, seções 3 e 4), em
// src/core/formulas.js com TRATOR e COMBUSTIVEL de src/config.js. "checagemLha"
// guarda o valor central sugerido pelo relatório de combustível só para conferência.
// -----------------------------------------------------------------------------

export const PLOW_TYPES = {
  // ------------------------------------------------------------------ AIVECA
  aiveca: {
    id: 'aiveca',
    nome: 'Arado de aiveca',
    descricao:
      'A relha corta e levanta a leiva; a aiveca curva torce e inverte a fatia. O rasto equilibra a força lateral e a roda controla a profundidade.',
    soloTexto: 'Leiva invertida em faixas contínuas, com sulco limpo e crista de terra.',
    modeloVisual: 'aiveca',
    controles: [
      { id: 'corpos', rotulo: 'Nº de corpos', tipo: 'inteiro', min: 2, max: 5, passo: 1, padrao: 4, unidade: '', reiniciaFaixas: true },
      { id: 'profundidade', rotulo: 'Profundidade', tipo: 'faixa', min: 20, max: 40, passo: 1, padrao: 30, unidade: 'cm', casasDecimais: 0 },
      { id: 'velocidade', rotulo: 'Velocidade', tipo: 'faixa', min: 5, max: 8, passo: 0.5, padrao: 7, unidade: 'km/h', casasDecimais: 1 },
    ],
    // 0,45 m por corpo: 4 corpos = 1,80 m, o exemplo do relatório (seção 4.1).
    agregado: { modo: 'contagem', controle: 'corpos', larguraUnitariaM: 0.45 },
    fisica: {
      modeloForca: 'keff',
      origemKeff: 'asabe',
      implementoAsabe: 'aiveca',
      // Tabela 4.3 — aiveca: F_i × (A + B×S + C×S²) por largura e cm de profundidade.
      asabe: { A: 652, B: 0, C: 5.1 },
      eficienciaTransmissao: 0.65,
      checagemLha: 25, // valor central do relatório de combustível (só checagem)
      levantamentoNaCabeceira: true,
    },
    solo: { perfil: 'leiva' },
    visual: {
      corEstrutura: '#2f567d',
      corDetalhe: '#e2a03c',
      corAco: '#d7dde0',
      corAcoEscuro: '#3a4148',
      corPneu: '#22262a',
      corAro: '#e5a73e',
    },
  },

  // ------------------------------------------------------------------ DISCOS
  discos: {
    id: 'discos',
    nome: 'Arado de discos',
    descricao:
      'Discos côncavos giram pelo contato com o solo: a borda corta e a concavidade levanta a leiva. O limpador solta a terra e a roda-guia regula a profundidade.',
    soloTexto: 'Solo revolvido irregular, com inversão parcial e sem leiva perfeita.',
    modeloVisual: 'discos',
    controles: [
      { id: 'discos', rotulo: 'Nº de discos', tipo: 'inteiro', min: 2, max: 5, passo: 1, padrao: 4, unidade: '', reiniciaFaixas: true },
      { id: 'profundidade', rotulo: 'Profundidade', tipo: 'faixa', min: 15, max: 40, passo: 1, padrao: 25, unidade: 'cm', casasDecimais: 0 },
      { id: 'velocidade', rotulo: 'Velocidade', tipo: 'faixa', min: 5, max: 8, passo: 0.5, padrao: 7, unidade: 'km/h', casasDecimais: 1 },
    ],
    // 0,30 m por disco: 2 a 5 discos = 0,60 a 1,50 m (linha Baldan AF do relatório).
    agregado: { modo: 'contagem', controle: 'discos', larguraUnitariaM: 0.3 },
    fisica: {
      modeloForca: 'keff',
      origemKeff: 'empirico',
      eficienciaTransmissao: 0.65,
      checagemLha: 22, // valor central do relatório de combustível (só checagem)
      levantamentoNaCabeceira: true,
    },
    solo: { perfil: 'irregular' },
    visual: {
      corEstrutura: '#8d422b',
      corDetalhe: '#e3a43c',
      corAco: '#d2d8dc',
      corAcoEscuro: '#353b40',
      corPneu: '#22262a',
      corAro: '#d99a36',
      diametroDiscoM: 0.72, // 28 pol, dentro da faixa de 24 a 32 pol
      anguloDiscoRad: -0.76, // ≈ 43,5°, dentro de 42° a 45°
      raioRodaGuiaM: 0.26,
    },
  },

  // ------------------------------------------------------------ ESCARIFICADOR
  escarificador: {
    id: 'escarificador',
    nome: 'Escarificador',
    descricao:
      'Hastes parabólicas abrem fendas e fraturam o solo sem virar a leiva. Discos de corte abrem caminho na palhada e o rolo traseiro destorroa e nivela.',
    soloTexto: 'Fendas em V e blocos fraturados, com a palhada na superfície (sem inversão).',
    modeloVisual: 'escarificador',
    controles: [
      { id: 'hastes', rotulo: 'Nº de hastes', tipo: 'inteiro', min: 5, max: 17, passo: 1, padrao: 9, unidade: '', reiniciaFaixas: true },
      { id: 'profundidade', rotulo: 'Profundidade', tipo: 'faixa', min: 20, max: 30, passo: 1, padrao: 25, unidade: 'cm', casasDecimais: 0 },
      { id: 'velocidade', rotulo: 'Velocidade', tipo: 'faixa', min: 6.5, max: 10.5, passo: 0.5, padrao: 8, unidade: 'km/h', casasDecimais: 1 },
    ],
    // Espaçamento de 300 mm (Baldan Garra 300): 5 a 17 hastes = 1,50 a 5,10 m.
    agregado: { modo: 'contagem', controle: 'hastes', larguraUnitariaM: 0.3 },
    fisica: {
      modeloForca: 'asabe_hastes',
      implementoAsabe: 'escarificador',
      // Tabela 4.3 — escarificador, ponteira de 7,5 cm ou asa de 35 cm.
      asabe: { A: 107, B: 6.3, C: 0 },
      eficienciaTransmissao: 0.65,
      checagemLha: 17, // valor central do relatório de combustível (só checagem)
      levantamentoNaCabeceira: true,
    },
    solo: {
      perfil: 'fraturado',
      espacamentoM: 0.3,
      palhadaPorM2: 2.4, // densidade visual de palhada (adaptação de representação)
      alturaPalhadaM: 0.072,
    },
    visual: {
      corEstrutura: '#d19a25',
      corDetalhe: '#e7be55',
      corAco: '#c9d0d4',
      corAcoEscuro: '#2f353a',
      corPneu: '#22262a',
      corAro: '#e0a23c',
      corMola: '#bf4a2b',
      raioDiscoCorteM: 0.21,
      raioRoloM: 0.21,
    },
  },

  // ---------------------------------------------------------- ENXADA ROTATIVA
  rotativa: {
    id: 'rotativa',
    nome: 'Enxada rotativa',
    descricao:
      'Acionada pela TDP (540 rpm), o cardã gira o rotor com facas em L dentro do capô. As facas cortam, levantam e lançam os torrões contra a tampa, misturando o solo.',
    soloTexto: 'Terra fina, nivelada e misturada, sem leiva e sem sulco contínuo.',
    modeloVisual: 'rotativa',
    controles: [
      { id: 'largura', rotulo: 'Largura de trabalho', tipo: 'faixa', min: 1.27, max: 1.62, passo: 0.01, padrao: 1.5, unidade: 'm', casasDecimais: 2, reiniciaFaixas: true },
      { id: 'profundidade', rotulo: 'Profundidade', tipo: 'faixa', min: 18, max: 20, passo: 0.5, padrao: 20, unidade: 'cm', casasDecimais: 1 },
      { id: 'velocidade', rotulo: 'Velocidade', tipo: 'faixa', min: 2, max: 7, passo: 0.5, padrao: 5, unidade: 'km/h', casasDecimais: 1 },
    ],
    agregado: { modo: 'largura', controle: 'largura' },
    fisica: {
      modeloForca: 'potencia_catalogo',
      // Tabela 2.4/3: potência requerida de 20 a 50 cv nos modelos de 1,27 a 1,62 m.
      potenciaCatalogo: { minCv: 20, maxCv: 50, larguraMinM: 1.27, larguraMaxM: 1.62 },
      eficienciaTransmissao: 0.65,
      // O valor central de 25 L/ha do relatório vale para 8–15 cm; a 20 cm o
      // relatório sugere 28–32 L/ha como extrapolação, não como dado medido.
      checagemLha: 25,
      levantamentoNaCabeceira: true,
    },
    solo: { perfil: 'fina', palhadaPorM2: 0 },
    visual: {
      corEstrutura: '#c9512c',
      corDetalhe: '#e4b24a',
      corAco: '#d1d7da',
      corAcoEscuro: '#30363b',
      corPTO: '#dfb13c',
      rotorRpm: 210, // rotação do rotor citada para o Woods RTR60.40; TDP a 540 rpm
      raioRotorM: 0.33,
      flanges: 6,
      facasMin: 30,
      facasMax: 36,
    },
  },

  // --------------------------------------------------------------- SUBSOLADOR
  subsolador: {
    id: 'subsolador',
    nome: 'Subsolador',
    descricao:
      'Hastes grossas descem fundo com ponteiras estreitas, abrindo uma fenda e fraturando o subsolo em V. Molas de desarme protegem o conjunto ao encontrar pedras.',
    soloTexto: 'Fenda estreita e profunda, blocos fraturados ao redor e palhada preservada.',
    modeloVisual: 'subsolador',
    controles: [
      { id: 'hastes', rotulo: 'Nº de hastes', tipo: 'inteiro', min: 3, max: 13, passo: 1, padrao: 5, unidade: '', reiniciaFaixas: true },
      { id: 'profundidade', rotulo: 'Profundidade', tipo: 'faixa', min: 30, max: 50, passo: 1, padrao: 40, unidade: 'cm', casasDecimais: 0 },
      { id: 'velocidade', rotulo: 'Velocidade', tipo: 'faixa', min: 5, max: 6, passo: 0.5, padrao: 5.5, unidade: 'km/h', casasDecimais: 1 },
    ],
    // Adaptação para as faixas do simulador: espaçamento fixo de 0,40 m
    // (1,0 × profundidade padrão de 40 cm; 3 a 13 hastes = 1,20 a 5,20 m).
    agregado: { modo: 'contagem', controle: 'hastes', larguraUnitariaM: 0.4 },
    fisica: {
      modeloForca: 'asabe_hastes',
      implementoAsabe: 'subsolador',
      // Tabela 4.3 — subsolador, ponteira estreita.
      asabe: { A: 226, B: 0, C: 1.8 },
      eficienciaTransmissao: 0.65,
      checagemLha: 24, // valor central do relatório de combustível (só checagem)
      levantamentoNaCabeceira: true,
    },
    solo: {
      perfil: 'fenda',
      espacamentoM: 0.4,
      palhadaPorM2: 0.95,
      alturaPalhadaM: 0.088,
    },
    visual: {
      corEstrutura: '#274b5a',
      corDetalhe: '#e0a23a',
      corAco: '#c7ced2',
      corAcoEscuro: '#2e353a',
      corMola: '#c78a2a',
      corPneu: '#22262a',
      corAro: '#d99a36',
      raioDiscoCorteM: 0.21,
      raioRoloM: 0.22,
    },
  },
};

export const TIPO_ARADO_PADRAO = 'aiveca';

export function listarTiposArado(registro = PLOW_TYPES) {
  return Object.values(registro);
}

export function obterTipoArado(id, registro = PLOW_TYPES) {
  return registro[id] || registro[TIPO_ARADO_PADRAO];
}

export function valoresPadraoDoTipo(tipo) {
  const valores = {};
  for (const controle of tipo.controles) {
    valores[controle.id] = controle.padrao;
  }
  return valores;
}
