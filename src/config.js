// Dimensões e constantes da cena. Tudo em metros, segundos e quilos.

export const TALHAO = Object.freeze({
  larguraM: 12,
  comprimentoM: 18,
  meiaLarguraM: 6,
  meioComprimentoM: 9,
  areaM2: 12 * 18,
});

// O terreno visual inclui uma faixa de cabeceira ao redor da área lavrada.
export const PARCELO = Object.freeze({
  meiaLarguraM: 14,
  meioComprimentoM: 16.5,
  alturaM: 0.36,
});

// Trator de referência (mesmo para todos os tipos).
// A potência de 140 cv é a potência nominal do motor (catálogo).
// Relatório de combustível, seção 3.3: P_TDP_nom = 0,90 × P_motor_nom.
export const TRATOR = Object.freeze({
  potenciaMotorCv: 140,
  fatorTdpMotor: 0.9,
  // Piso de marcha lenta alta: o teste Nebraska 1755 (citado no relatório de
  // combustível, seção 3.1) traz ~4 L/h em um trator de 56 cv na TDP, a 2.595 rpm.
  // Escalado pela TDP nominal do trator de referência (126 cv ÷ 56 cv = 2,25):
  // 4 × 2,25 = 9,0 L/h. É uma ordem de grandeza declarada, não uma regra geral.
  marchaLentaAltaLh: 9.0,
});

// Modelo de consumo de diesel: relatório de combustível (seções 3 e 4),
// ASABE D497.7 (R2025), seção 3.3.3. Usamos a forma direta na base TDP:
//   SFC_PTO(X) = 0,22 + 0,096 ÷ X              [L/kWh de TDP]
//   Q (L/h) = P_TDP_nom × (0,22×X + 0,096) × PTM
//           = P_TDP_req × SFC_PTO(X) × PTM
// com X = P_TDP_req ÷ P_TDP_nom e PTM = 1 (acelerador pleno).
// A densidade de 840 g/L aparece só na equivalência em g/kWh (README/painel);
// não é misturada com a conta em L/kWh na base TDP.
export const COMBUSTIVEL = Object.freeze({
  coefPotenciaLkWh: 0.22,
  coefFixoLkWh: 0.096,
  ptm: 1.0,
  cargaMinimaAsabe: 0.2, // equação válida para 0,2 <= X <= 1,0
  sfcPlenaCarga: 0.22 + 0.096, // 0,316 L/kWh em X = 1; trava acima de 100%
  eficienciaCampo: 0.75, // η_f para converter L/h em L/ha (relatório, seção 4.3)
  densidadeDieselGL: 840, // diesel S10 nominal (só equivalência em g/kWh)
});

export const MAQUINA = Object.freeze({
  // Distância entre o engate traseiro do trator e o centro de trabalho do arado.
  distanciaImplementoM: 2.45,
  alturaEngateM: 0.62,
  cursoLevantamentoM: 0.26,
  raioTraseiroM: 0.86,
  raioDianteiroM: 0.48,
});

export const CAMERAS = Object.freeze({
  fov: 42,
  livre: {
    posicao: [10.3, 9.0, 16.8],
    alvo: [-1.4, 0.35, -2.0],
  },
  livreRetrato: {
    posicao: [25, 22, 39],
    alvo: [-0.8, 0.2, -2.0],
  },
  // Câmera lateral, ligeiramente à frente: mostra o trator e os sulcos ficando para trás.
  trator: {
    offset: [8.4, 5.6, 9.6],
    alvo: [-0.9, 0.85, -2.0],
  },
  tratorRetrato: {
    offset: [14.5, 9.5, 17.0],
    alvo: [0, 0.7, -2.4],
  },
});
