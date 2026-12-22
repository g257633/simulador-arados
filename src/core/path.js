// Rota de lavoura em vai-e-vem (boustrophedon).
//
// O ponto de referência da rota é o CENTRO DE TRABALHO DO ARADO (onde a leiva
// começa a ser virada). O trator fica sempre `distanciaImplementoM` à frente,
// ao longo da tangente. Assim, o arado percorre cada faixa exatamente de uma
// borda à outra do talhão, e nas cabeceiras faz meias-voltas suaves com o
// implemento suspenso.
//
// Segmentos: reta (faixa) -> curva de 180° -> reta (próxima faixa) -> ...

import { MAQUINA } from '../config.js';

export class RotaLavoura {
  constructor({
    larguraM,
    comprimentoM,
    larguraTrabalhoM,
    distanciaImplementoM = MAQUINA.distanciaImplementoM,
  }) {
    this.larguraM = larguraM;
    this.comprimentoM = comprimentoM;
    this.meiaLarguraM = larguraM / 2;
    this.meioComprimentoM = comprimentoM / 2;
    this.distanciaImplementoM = distanciaImplementoM;

    this._construirFaixas(larguraTrabalhoM);
    this._construirSegmentos();
  }

  _construirFaixas(larguraTrabalhoM) {
    const larguraNominal = Math.max(0.05, Number(larguraTrabalhoM));
    const quantidade = Math.max(1, Math.ceil((this.larguraM - 1e-6) / larguraNominal));
    const faixas = [];

    for (let i = 0; i < quantidade; i += 1) {
      const inicioX = -this.meiaLarguraM + i * larguraNominal;
      const largura = Math.min(larguraNominal, this.meiaLarguraM - inicioX);
      faixas.push({
        indice: i,
        x: inicioX + largura / 2,
        largura,
        direcao: i % 2 === 0 ? 1 : -1, // +Z na ida, -Z na volta
      });
    }

    this.faixas = faixas;
    this.totalFaixas = faixas.length;
    this.larguraTrabalhoNominalM = larguraNominal;
    this.areaTotalM2 = faixas.reduce((soma, faixa) => soma + faixa.largura * this.comprimentoM, 0);

    // Soma de área concluída antes de cada faixa.
    this.areasAcumuladas = [0];
    for (const faixa of faixas) {
      const ultima = this.areasAcumuladas[this.areasAcumuladas.length - 1];
      this.areasAcumuladas.push(ultima + faixa.largura * this.comprimentoM);
    }
  }

  _construirSegmentos() {
    const segmentos = [];
    let s = 0;

    for (let i = 0; i < this.faixas.length; i += 1) {
      const faixa = this.faixas[i];

      segmentos.push({
        tipo: 'reta',
        faixa: i,
        inicioS: s,
        comprimento: this.comprimentoM,
      });
      s += this.comprimentoM;

      if (i < this.faixas.length - 1) {
        const proxima = this.faixas[i + 1];
        const raio = Math.max(0.02, (proxima.x - faixa.x) / 2);
        segmentos.push({
          tipo: 'curva',
          aposFaixa: i,
          inicioS: s,
          comprimento: Math.PI * raio,
          centroX: (faixa.x + proxima.x) / 2,
          raio,
          zCabeceira: faixa.direcao * this.meioComprimentoM,
          direcao: faixa.direcao,
        });
        s += Math.PI * raio;
      }
    }

    this.segmentos = segmentos;
    this.comprimentoTotalM = s;
  }

  /**
   * Pose do arado (centro de trabalho) e tangente para uma distância percorrida.
   * Retorna um objeto novo com: x, z (contato), tx, tz (tangente), yaw do trator,
   * emReta, emCabeceira, faixa, fracaoFaixa, uSegmento, direcao.
   */
  localizar(distancia) {
    const s = Math.min(Math.max(Number(distancia) || 0, 0), this.comprimentoTotalM);
    const segmentos = this.segmentos;

    let baixo = 0;
    let alto = segmentos.length - 1;
    while (baixo < alto) {
      const meio = (baixo + alto + 1) >> 1;
      if (segmentos[meio].inicioS <= s + 1e-9) baixo = meio;
      else alto = meio - 1;
    }

    const seg = segmentos[baixo];
    const local = Math.min(Math.max(s - seg.inicioS, 0), seg.comprimento);
    const u = seg.comprimento > 0 ? local / seg.comprimento : 0;

    if (seg.tipo === 'reta') {
      const faixa = this.faixas[seg.faixa];
      const x = faixa.x;
      const z =
        faixa.direcao > 0
          ? -this.meioComprimentoM + local
          : this.meioComprimentoM - local;
      return {
        x,
        z,
        tx: 0,
        tz: faixa.direcao,
        yaw: faixa.direcao > 0 ? 0 : Math.PI,
        faixa: seg.faixa,
        fracaoFaixa: u,
        uSegmento: u,
        emReta: true,
        emCabeceira: false,
        direcao: faixa.direcao,
        indiceSegmento: baixo,
        distancia: s,
      };
    }

    // Meia-volta de 180°: tangente gira de +Z para -Z (ou vice-versa) e a
    // curva avança para o lado da faixa ainda não lavrada (+X).
    const phi = Math.PI * u;
    const cos = Math.cos(phi);
    const sin = Math.sin(phi);
    const x = seg.centroX - seg.raio * cos;
    const z = seg.zCabeceira + seg.direcao * seg.raio * sin;
    const tx = sin;
    const tz = seg.direcao * cos;

    return {
      x,
      z,
      tx,
      tz,
      yaw: Math.atan2(tx, tz),
      faixa: seg.aposFaixa,
      fracaoFaixa: 1,
      uSegmento: u,
      emReta: false,
      emCabeceira: true,
      direcao: seg.direcao,
      indiceSegmento: baixo,
      distancia: s,
    };
  }

  areaTrabalhadaM2(pose) {
    if (pose.emReta) {
      const faixa = this.faixas[pose.faixa];
      return this.areasAcumuladas[pose.faixa] + pose.fracaoFaixa * faixa.largura * this.comprimentoM;
    }
    return this.areasAcumuladas[pose.faixa + 1];
  }
}
