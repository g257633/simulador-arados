// Fórmulas de desempenho dos implementos e consumo de combustível.
//
// Força e potência (relatório de arados, seção 4.4):
//   "keff"             -> F_t = k_eff × B × d
//                         k_eff vem da ASABE D497 (aiveca) ou de k_eff empírico (discos).
//   "asabe_hastes"     -> F = F_i × (A + B×S + C×S²) × nº hastes × profundidade (cm)
//                         (escarificador e subsolador; resultado em N -> kN).
//   "potencia_catalogo"-> sem força de arrasto; potência requerida na TDP (enxada rotativa).
//
// Comum aos modelos com força de arrasto:
//   P_barra = F_t × v ÷ 3,6
//   P_TDP   = P_barra ÷ η_t          (η_t = 0,65 no relatório)
//   cv      ≈ kW × 1,36
//
// Carga do trator e combustível (relatório de combustível + ASABE D497.7 R2025):
//   P_TDP_nom = 0,90 × P_motor_nom
//   X = P_TDP_req ÷ P_TDP_nom        (0,2 a 1,0 é a faixa da equação ASABE)
//   SFC_PTO(X) = 0,22 + 0,096 ÷ X    [L/kWh na base TDP]
//   Q (L/h) = P_TDP_nom × (0,22×X + 0,096) × PTM
//           = P_TDP_req × SFC_PTO(X) × PTM       (PTM = 1, acelerador pleno)
//   X < 0,2: fora da equação; piso de marcha lenta + rampa até 20% (adaptação declarada).
//   X > 1,0: sobrecarga; SFC travada em 0,316 L/kWh (plena carga) sobre a potência exigida.
//   L/ha = Q ÷ (B × v × η_f ÷ 10), com η_f = 0,75.
// A conversão em g/kWh (densidade 840 g/L) é só equivalência; a conta fica na base TDP.

import { TRATOR, COMBUSTIVEL } from '../config.js';
import { SOLOS, SOLO_PADRAO, obterSolo } from '../data/soils.js';

function limitar(valor, minimo, maximo) {
  return Math.min(Math.max(valor, minimo), maximo);
}

/**
 * Largura de trabalho e quantidade de órgãos ativos (corpos, discos, hastes).
 * Modos: "contagem" (n × largura unitária), "largura" (largura direta em m)
 * ou "fixa" (largura fixa nos dados).
 */
export function derivarDimensoes(tipo, valores) {
  const agregado = tipo.agregado || {};
  const modo = agregado.modo || 'contagem';

  if (modo === 'largura') {
    const largura = Math.max(0, Number(valores[agregado.controle] ?? agregado.larguraM ?? 0));
    return {
      quantidade: null,
      larguraUnitariaM: null,
      larguraTrabalhoM: largura,
    };
  }

  if (modo === 'fixa') {
    const quantidade = Math.max(1, Number(agregado.quantidade ?? 1));
    const larguraTrabalhoM = Number(agregado.larguraM ?? 0);
    return {
      quantidade,
      larguraUnitariaM: agregado.larguraUnitariaM ?? larguraTrabalhoM / quantidade,
      larguraTrabalhoM,
    };
  }

  const quantidade = Math.max(
    1,
    Math.round(Number(valores[agregado.controle ?? 'corpos'] ?? 1)),
  );
  const larguraUnitariaM = Number(agregado.larguraUnitariaM ?? 0);
  return {
    quantidade,
    larguraUnitariaM,
    larguraTrabalhoM: quantidade * larguraUnitariaM,
  };
}

/** k_eff da aiveca derivado da ASABE D497.5 (tabela 4.2 do relatório). */
export function kEffAivecaKPa(solo, velocidadeKmh, asabe = { A: 652, B: 0, C: 5.1 }) {
  const fi = solo?.fi?.aiveca ?? 1;
  return (fi * (asabe.A + asabe.B * velocidadeKmh + asabe.C * velocidadeKmh * velocidadeKmh)) / 10;
}

/**
 * Consumo de diesel (L/h) para uma demanda de TDP, segundo o relatório de
 * combustível (ASABE D497.7 R2025, seção 3.3.3; base TDP, PTM = 1).
 * @param {object} params
 * @param {number} params.potenciaTDPKW potência exigida na TDP no momento (kW)
 * @param {number} params.potenciaTDPNomKW potência nominal disponível na TDP (kW)
 * @param {number} [params.marchaLentaAltaLh] piso de marcha lenta (L/h) para X < 0,2
 * @param {object} [params.config] constante COMBUSTIVEL
 */
export function calcularConsumoCombustivel({
  potenciaTDPKW,
  potenciaTDPNomKW,
  marchaLentaAltaLh = TRATOR.marchaLentaAltaLh,
  config = COMBUSTIVEL,
}) {
  const potencia = Math.max(0, Number(potenciaTDPKW) || 0);
  const nominal = Math.max(0, Number(potenciaTDPNomKW) || 0);
  const x = nominal > 0 ? potencia / nominal : 0;
  const xMin = config.cargaMinimaAsabe;
  const xMax = 1.0;
  const ptm = config.ptm;

  // Valor da equação ASABE exatamente no limite inferior (X = 0,20).
  const qNoLimiteMin = nominal * (config.coefPotenciaLkWh * xMin + config.coefFixoLkWh) * ptm;
  const qOciosoLh = Math.max(0, Number(marchaLentaAltaLh) || 0);

  let regimeCombustivel;
  let sfcPtoLkWh = null;
  let consumoHorarioLh;

  if (x < xMin - 1e-9) {
    // Abaixo de 20% a equação não é usada: piso de marcha lenta + rampa até X = 0,20.
    regimeCombustivel = 'carga_baixa';
    const fracaoRampa = xMin > 0 ? limitar(x / xMin, 0, 1) : 1;
    consumoHorarioLh = qOciosoLh + (qNoLimiteMin - qOciosoLh) * fracaoRampa;
  } else if (x > xMax + 1e-9) {
    // Acima de 100%: não extrapolamos a SFC para baixo; fica em plena carga (0,316 L/kWh).
    regimeCombustivel = 'sobrecarga';
    sfcPtoLkWh = config.sfcPlenaCarga * ptm;
    consumoHorarioLh = potencia * sfcPtoLkWh;
  } else {
    regimeCombustivel = 'normal';
    sfcPtoLkWh = (config.coefPotenciaLkWh + config.coefFixoLkWh / x) * ptm;
    consumoHorarioLh = nominal * (config.coefPotenciaLkWh * x + config.coefFixoLkWh) * ptm;
  }

  return {
    cargaFracao: x,
    cargaPercentual: x * 100,
    cargaBaixa: regimeCombustivel === 'carga_baixa',
    sobrecarga: regimeCombustivel === 'sobrecarga',
    regimeCombustivel,
    sfcPtoLkWh,
    consumoHorarioLh,
    consumoNoLimiteMinLh: qNoLimiteMin,
    marchaLentaAltaLh: qOciosoLh,
    coefPotenciaLkWh: config.coefPotenciaLkWh,
    coefFixoLkWh: config.coefFixoLkWh,
    ptm,
    cargaMinimaAsabe: xMin,
    sfcPlenaCarga: config.sfcPlenaCarga,
    eficienciaCampo: config.eficienciaCampo,
    densidadeDieselGL: config.densidadeDieselGL,
  };
}

/**
 * Demanda estimada para a configuração atual.
 * @param {object} tipo entrada de PLOW_TYPES
 * @param {Record<string, number>} valores valores atuais dos controles
 * @param {string|object} soloId id da textura ("arenoso"|"medio"|"argiloso") ou objeto do solo
 * @param {object} tratorRef trator de referência (potência do motor, relação TDP/motor, marcha lenta)
 */
export function calcularDesempenho(tipo, valores, soloId = SOLO_PADRAO, tratorRef = TRATOR) {
  const solo = typeof soloId === 'string' ? obterSolo(soloId) : soloId || SOLOS[SOLO_PADRAO];
  const trator = tratorRef || TRATOR;
  const fisica = tipo.fisica || {};
  const dimensoes = derivarDimensoes(tipo, valores);

  const profundidadeCm = Number(valores.profundidade ?? 0);
  const velocidadeKmh = Number(valores.velocidade ?? 0);
  const profundidadeM = profundidadeCm / 100;
  const velocidadeMs = velocidadeKmh / 3.6;

  const eficienciaTransmissao = limitar(Number(fisica.eficienciaTransmissao ?? 0.65), 0.05, 1);
  const modeloForca = fisica.modeloForca || 'keff';

  let forcaKN = null;
  let potenciaBarraKW = null;
  let potenciaTDPkW = 0;
  let kEffKPa = null;
  let fiSolo = null;
  let asabe = null;
  let potenciaCatalogo = null;

  if (modeloForca === 'keff') {
    const origemKeff = fisica.origemKeff || 'empirico';
    if (origemKeff === 'asabe') {
      fiSolo = Number(solo.fi?.[fisica.implementoAsabe || 'aiveca'] ?? 1);
      asabe = fisica.asabe;
      kEffKPa = kEffAivecaKPa(solo, velocidadeKmh, asabe);
    } else {
      // Discos: k_eff empírico por classe de solo (a ASABE não tem coeficiente para disco de arado).
      kEffKPa = Number(solo.kEffDiscosKPa ?? 0);
    }

    forcaKN = kEffKPa * dimensoes.larguraTrabalhoM * profundidadeM;
    potenciaBarraKW = (forcaKN * velocidadeKmh) / 3.6;
    potenciaTDPkW = potenciaBarraKW / eficienciaTransmissao;
  } else if (modeloForca === 'asabe_hastes') {
    fiSolo = Number(solo.fi?.[fisica.implementoAsabe] ?? 1);
    asabe = fisica.asabe;
    const { A = 0, B = 0, C = 0 } = asabe || {};
    const forcaN =
      fiSolo *
      (A + B * velocidadeKmh + C * velocidadeKmh * velocidadeKmh) *
      dimensoes.quantidade *
      profundidadeCm;
    forcaKN = forcaN / 1000;
    potenciaBarraKW = (forcaKN * velocidadeKmh) / 3.6;
    potenciaTDPkW = potenciaBarraKW / eficienciaTransmissao;
  } else if (modeloForca === 'potencia_catalogo') {
    // Enxada rotativa: a máquina é acionada pela TDP; não se usa força de arrasto.
    const info = fisica.potenciaCatalogo || { minCv: 20, maxCv: 50, larguraMinM: 1.27, larguraMaxM: 1.62 };
    const fracao = limitar(
      (dimensoes.larguraTrabalhoM - info.larguraMinM) / (info.larguraMaxM - info.larguraMinM),
      0,
      1,
    );
    const potenciaCatalogoCv = info.minCv + fracao * (info.maxCv - info.minCv);
    potenciaTDPkW = potenciaCatalogoCv / 1.36;
    potenciaCatalogo = { ...info, potenciaCv: potenciaCatalogoCv };
  }

  // Trator de referência: 140 cv no motor; TDP nominal = 0,90 × motor = 126 cv.
  const potenciaMotorCv = Number(trator.potenciaMotorCv ?? TRATOR.potenciaMotorCv);
  const fatorTdpMotor = limitar(Number(trator.fatorTdpMotor ?? TRATOR.fatorTdpMotor), 0.05, 1);
  const potenciaMotorKW = potenciaMotorCv / 1.36;
  const potenciaTDPNomCv = potenciaMotorCv * fatorTdpMotor;
  const potenciaTDPNomKW = potenciaMotorKW * fatorTdpMotor;
  const potenciaTDPcv = potenciaTDPkW * 1.36;

  const consumo = calcularConsumoCombustivel({
    potenciaTDPKW: potenciaTDPkW,
    potenciaTDPNomKW,
    marchaLentaAltaLh: Number(trator.marchaLentaAltaLh ?? TRATOR.marchaLentaAltaLh),
  });

  // Capacidade e L/ha: a conta por área usa a eficiência de campo η_f = 0,75.
  const rendimentoTeoricoHaH = dimensoes.larguraTrabalhoM * velocidadeKmh * 0.1;
  const capacidadeEfetivaHaH =
    (dimensoes.larguraTrabalhoM * velocidadeKmh * consumo.eficienciaCampo) / 10;
  const consumoPorHaL =
    capacidadeEfetivaHaH > 0 ? consumo.consumoHorarioLh / capacidadeEfetivaHaH : 0;

  const checagemLha = Number.isFinite(Number(fisica.checagemLha))
    ? Number(fisica.checagemLha)
    : null;

  return {
    ...dimensoes,
    soloId: solo.id,
    soloNome: solo.nome,
    modeloForca,
    profundidadeCm,
    profundidadeM,
    velocidadeKmh,
    velocidadeMs,
    fiSolo,
    asabe: asabe ? { ...asabe } : null,
    kEffKPa,
    potenciaCatalogo,
    forcaKN,
    potenciaBarraKW,
    potenciaTDPkW,
    potenciaTDPcv,
    potenciaMotorCv,
    potenciaMotorKW,
    fatorTdpMotor,
    potenciaTDPNomCv,
    potenciaTDPNomKW,
    cargaFracao: consumo.cargaFracao,
    cargaPercentual: consumo.cargaPercentual,
    cargaBaixa: consumo.cargaBaixa,
    sobrecarga: consumo.sobrecarga,
    regimeCombustivel: consumo.regimeCombustivel,
    eficienciaTransmissao,
    // Combustível (base TDP, ASABE D497.7 / relatório de combustível)
    sfcPtoLkWh: consumo.sfcPtoLkWh,
    consumoHorarioLh: consumo.consumoHorarioLh,
    consumoNoLimiteMinLh: consumo.consumoNoLimiteMinLh,
    marchaLentaAltaLh: consumo.marchaLentaAltaLh,
    coefPotenciaLkWh: consumo.coefPotenciaLkWh,
    coefFixoLkWh: consumo.coefFixoLkWh,
    ptm: consumo.ptm,
    cargaMinimaAsabe: consumo.cargaMinimaAsabe,
    sfcPlenaCarga: consumo.sfcPlenaCarga,
    eficienciaCampo: consumo.eficienciaCampo,
    densidadeDieselGL: consumo.densidadeDieselGL,
    consumoPorHaL,
    rendimentoTeoricoHaH,
    capacidadeEfetivaHaH,
    checagemLha,
  };
}
