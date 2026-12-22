// Motor da simulação: estado, rota, trator, implemento, solo trabalhado,
// palhada, poeira e números. Não conhece DOM nem câmera; o HUD e o loop
// principal consomem esta classe.

import * as THREE from 'three';
import { TALHAO, MAQUINA, TRATOR } from '../config.js';
import { calcularDesempenho, derivarDimensoes } from '../core/formulas.js';
import { RotaLavoura } from '../core/path.js';
import { valoresPadraoDoTipo } from '../data/plows.js';
import { SOLOS, SOLO_PADRAO, obterSolo } from '../data/soils.js';
import { criarTrator } from '../scene/tractor.js';
import { construirModeloArado, liberarGrupo } from '../scene/plowModels.js';
import { CampoDeSulcos } from '../scene/furrows.js';
import { Poeira } from '../scene/particulas.js';
import { Palhada } from '../scene/palhada.js';

function suavizar(atual, alvo, taxa, dt) {
  return atual + (alvo - atual) * (1 - Math.exp(-taxa * dt));
}

export class Simulador {
  constructor({ scene, tiposArado, tipoInicial, pixelRatio = 1 }) {
    this.scene = scene;
    this.tipos = tiposArado;
    this.tipoId = tiposArado[tipoInicial] ? tipoInicial : Object.keys(tiposArado)[0];
    this.tipo = tiposArado[this.tipoId];
    this.valores = valoresPadraoDoTipo(this.tipo);

    this.soloId = SOLO_PADRAO;
    this.solo = obterSolo(this.soloId);
    this.tratorRef = TRATOR;

    // estado da operação
    this.distancia = 0;
    this.tempo = 0;
    this.combustivelL = 0;
    this.rodasGiro = 0;
    this.tocando = true;
    this.concluido = false;

    // estado visual suavizado
    this.levantamento = 0;
    this.estercamento = 0;
    this.rotorAngulo = 0;
    this.rotor = null;

    // trator e suporte do implemento
    this.trator = criarTrator();
    scene.add(this.trator.root);

    this.suporteArado = new THREE.Group();
    this.suporteArado.name = 'suporte-arado';
    this.suporteArado.position.set(0, 0, -MAQUINA.distanciaImplementoM);
    this.trator.root.add(this.suporteArado);

    this.modeloArado = null;
    this.rodasArado = [];

    this.campo = new CampoDeSulcos(scene);
    this.poeira = new Poeira(scene, { pixelRatio });
    this.palhada = new Palhada(scene);

    this.rota = null;
    this.dimensoes = null;
    this.pose = null;

    this._montarImplemento({ reiniciar: true, tocar: true });
  }

  _montarImplemento({ reiniciar = true, tocar = true } = {}) {
    this.dimensoes = {
      ...derivarDimensoes(this.tipo, this.valores),
      distanciaImplementoM: MAQUINA.distanciaImplementoM,
    };

    this.rota = new RotaLavoura({
      larguraM: TALHAO.larguraM,
      comprimentoM: TALHAO.comprimentoM,
      larguraTrabalhoM: this.dimensoes.larguraTrabalhoM,
      distanciaImplementoM: MAQUINA.distanciaImplementoM,
    });

    this.campo.reconstruir(this.rota, this.tipo);
    this.palhada.configurar(this.tipo.solo || {});
    this._reconstruirModeloArado();

    if (reiniciar) this._reiniciarEstado({ tocar });
  }

  _reconstruirModeloArado() {
    if (this.modeloArado) {
      this.suporteArado.remove(this.modeloArado.root);
      liberarGrupo(this.modeloArado.root);
    }

    this.modeloArado = construirModeloArado(this.tipo, {
      ...this.dimensoes,
      distanciaImplementoM: MAQUINA.distanciaImplementoM,
    });
    this.rodasArado = this.modeloArado.rodas || [];
    this.rotor = this.modeloArado.rotor || null;
    this.suporteArado.add(this.modeloArado.root);
  }

  _reiniciarEstado({ tocar = true } = {}) {
    this.distancia = 0;
    this.tempo = 0;
    this.combustivelL = 0;
    this.rodasGiro = 0;
    this.levantamento = 0;
    this.estercamento = 0;
    this.rotorAngulo = 0;
    this.concluido = false;
    this.tocando = Boolean(tocar);

    this.campo.resetar();
    this.poeira.limpar();
    this.palhada.resetar();
    this._posicionar(0, true);
  }

  _posicionar(dt = 0, forcar = false) {
    const pose = this.rota.localizar(this.distancia);
    this.pose = pose;

    // O trator fica à frente do centro de trabalho do arado, ao longo da tangente.
    const P = MAQUINA.distanciaImplementoM;
    this.trator.root.position.set(pose.x + pose.tx * P, 0, pose.z + pose.tz * P);
    this.trator.root.rotation.y = pose.yaw;

    const alvoEster = pose.emCabeceira
      ? 0.4 * pose.direcao * Math.sin(Math.PI * pose.uSegmento)
      : 0;
    const alvoLevantamento =
      pose.emCabeceira && this.tipo.fisica?.levantamentoNaCabeceira !== false ? 1 : 0;

    if (forcar) {
      this.estercamento = alvoEster;
      this.levantamento = alvoLevantamento;
    } else if (dt > 0) {
      this.estercamento = suavizar(this.estercamento, alvoEster, 7, dt);
      this.levantamento = suavizar(this.levantamento, alvoLevantamento, 10, dt);
    }

    // esterçamento das rodas dianteiras
    this.trator.rodas.dianteEsq.pivo.rotation.y = this.estercamento;
    this.trator.rodas.dianteDir.pivo.rotation.y = this.estercamento;

    // rolagem das rodas
    const giroTras = this.rodasGiro / MAQUINA.raioTraseiroM;
    const giroFrente = this.rodasGiro / MAQUINA.raioDianteiroM;
    this.trator.rodas.trasEsq.giro.rotation.x = giroTras;
    this.trator.rodas.trasDir.giro.rotation.x = giroTras;
    this.trator.rodas.dianteEsq.giro.rotation.x = giroFrente;
    this.trator.rodas.dianteDir.giro.rotation.x = giroFrente;

    // arado sobe suavemente nas cabeceiras
    this.suporteArado.position.y = this.levantamento * MAQUINA.cursoLevantamentoM;

    // rodas, discos de arado, discos de corte e roletes passivos
    for (const roda of this.rodasArado) {
      const eixo = roda.eixo || 'x';
      const fator = roda.fator ?? 1;
      roda.giro.rotation[eixo] = (this.rodasGiro / roda.raio) * fator;
    }

    // rotor da enxada rotativa: giro motorizado pela TDP, independente do avanço
    if (this.rotor) {
      const ativo = this.tocando && !this.concluido && pose.emReta;
      if (ativo && dt > 0) {
        this.rotorAngulo += ((this.rotor.rpm * Math.PI * 2) / 60) * dt;
      }
      const eixo = this.rotor.eixo || 'x';
      this.rotor.giro.rotation[eixo] = this.rotorAngulo;
    }

    // microbalanço do trator em movimento
    const vibrando = this.tocando && !this.concluido && pose.emReta;
    this.trator.corpo.position.y = vibrando ? Math.sin(this.rodasGiro * 5.4) * 0.005 : 0;

    this.campo.aplicarPose(pose);
  }

  atualizar(dt) {
    const passo = Math.min(Math.max(Number(dt) || 0, 0), 0.05);
    let avancou = 0;

    if (this.tocando && !this.concluido) {
      const velocidadeMs = Number(this.valores.velocidade) / 3.6;
      const restante = Math.max(0, this.rota.comprimentoTotalM - this.distancia);
      avancou = Math.min(velocidadeMs * passo, restante);

      if (avancou > 0) {
        this.distancia += avancou;
        this.tempo += passo;
        this.rodasGiro += avancou;

        const desempenho = calcularDesempenho(this.tipo, this.valores, this.soloId, this.tratorRef);
        this.combustivelL += desempenho.consumoHorarioLh * (passo / 3600);

        if (this.distancia >= this.rota.comprimentoTotalM - 1e-7) {
          this.distancia = this.rota.comprimentoTotalM;
          this.concluido = true;
          this.tocando = false;
        }
      }
    }

    this._posicionar(avancou > 0 ? passo : 0, false);

    const ativo = avancou > 0 && !this.concluido && this.pose.emReta;
    this.poeira.atualizar(passo, {
      ativo,
      x: this.pose.x,
      z: this.pose.z,
      direcao: this.pose.direcao,
    });

    if (ativo) {
      const faixa = this.rota.faixas[this.pose.faixa];
      this.palhada.emitir(this.pose, faixa, avancou);
    }
  }

  definirValor(idControle, valorBruto) {
    const controle = this.tipo.controles.find((c) => c.id === idControle);
    if (!controle) return;

    let numero = Number(valorBruto);
    if (!Number.isFinite(numero)) return;
    numero = Math.min(controle.max, Math.max(controle.min, numero));

    if (this.valores[idControle] === numero) return;
    this.valores[idControle] = numero;

    if (controle.reiniciaFaixas) {
      // Mudar a geometria do implemento reorganiza as faixas e recomeça o passe.
      // Se estava pausado, continua pausado; se já tinha concluído, inicia nova passada.
      const tocar = this.concluido ? true : this.tocando;
      this._montarImplemento({ reiniciar: true, tocar });
    }
  }

  definirTipo(tipoId) {
    if (!this.tipos[tipoId] || tipoId === this.tipoId) return;
    this.tipoId = tipoId;
    this.tipo = this.tipos[tipoId];
    this.valores = valoresPadraoDoTipo(this.tipo);
    this._montarImplemento({ reiniciar: true, tocar: true });
  }

  definirSolo(soloId) {
    if (!SOLOS[soloId] || soloId === this.soloId) return;
    this.soloId = soloId;
    this.solo = obterSolo(soloId);
  }

  alternarPausa() {
    if (this.concluido) return false;
    this.tocando = !this.tocando;
    return this.tocando;
  }

  reiniciar() {
    this._reiniciarEstado({ tocar: true });
  }

  obterMetricas() {
    const desempenho = calcularDesempenho(this.tipo, this.valores, this.soloId, this.tratorRef);
    const pose = this.pose || this.rota.localizar(this.distancia);
    const areaTrabalhadaM2 = this.rota.areaTrabalhadaM2(pose);
    const areaTotalM2 = this.rota.areaTotalM2 || TALHAO.areaM2;
    const progresso = Math.min(1, Math.max(0, areaTrabalhadaM2 / areaTotalM2));

    return {
      ...desempenho,
      tipoId: this.tipoId,
      tipoNome: this.tipo.nome,
      soloId: this.soloId,
      soloNome: this.solo.nome,
      areaTrabalhadaM2,
      areaTrabalhadaHa: areaTrabalhadaM2 / 10000,
      areaTotalM2,
      areaTotalHa: areaTotalM2 / 10000,
      progresso: this.concluido ? 1 : progresso,
      combustivelL: this.combustivelL,
      tempoS: this.tempo,
      faixaAtual: Math.min(this.rota.totalFaixas, pose.faixa + 1),
      totalFaixas: this.rota.totalFaixas,
      emCabeceira: Boolean(pose.emCabeceira),
      concluido: this.concluido,
      tocando: this.tocando,
      levantado: this.levantamento > 0.35,
      valores: { ...this.valores },
    };
  }
}
