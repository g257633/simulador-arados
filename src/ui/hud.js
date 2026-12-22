// HUD em português do Brasil: monta controles a partir dos dados do tipo de
// arado, liga sliders/botões às câmeras e ao simulador e atualiza números,
// potência, carga do trator, alerta de sobrecarga e fórmulas.

import { listarSolos, obterSolo } from '../data/soils.js';
import { kEffAivecaKPa } from '../core/formulas.js';

const FORMATADORES = new Map();

function fmt(valor, casas = 1) {
  const n = Number.isFinite(Number(valor)) ? Number(valor) : 0;
  if (!FORMATADORES.has(casas)) {
    FORMATADORES.set(
      casas,
      new Intl.NumberFormat('pt-BR', {
        minimumFractionDigits: casas,
        maximumFractionDigits: casas,
      }),
    );
  }
  return FORMATADORES.get(casas).format(n);
}

function casasDecimaisDe(valor) {
  const texto = String(valor);
  if (!texto.includes('.')) return 0;
  return Math.min(3, texto.split('.')[1].replace(/0+$/, '').length);
}

function formatarControle(controle, valor) {
  const casas =
    controle.tipo === 'inteiro'
      ? 0
      : controle.casasDecimais ?? casasDecimaisDe(controle.passo);
  const texto = fmt(valor, casas);
  return controle.unidade ? `${texto} ${controle.unidade}` : texto;
}

function formatarLimite(controle, valor) {
  const casas =
    Number.isInteger(controle.min) && Number.isInteger(controle.max)
      ? 0
      : Math.max(casasDecimaisDe(controle.min), casasDecimaisDe(controle.max));
  const texto = fmt(valor, casas);
  return controle.unidade ? `${texto} ${controle.unidade}` : texto;
}

function atualizarTrilho(input, controle, valor) {
  const faixa = Number(controle.max) - Number(controle.min);
  const pct = faixa > 0 ? ((valor - controle.min) / faixa) * 100 : 0;
  input.style.setProperty('--pct', `${Math.max(0, Math.min(100, pct))}%`);
}

const DICAS_CAMERA = {
  livre: 'Arraste para orbitar · role para aproximar · botão direito move',
  trator: 'Câmera acompanhando o trator · o solo trabalhado fica para trás',
  topo: 'Visão geral do talhão · a cabeceira aparece ao redor da área trabalhada',
};

export function criarHUD({ sim, rig, tiposArado = sim.tipos }) {
  const porId = (id) => document.getElementById(id);

  const refs = {
    hud: porId('hud'),
    estadoSimulacao: porId('estadoSimulacao'),
    estadoTexto: porId('estadoTexto'),
    painelControles: porId('painelControles'),
    btnRecolher: porId('btnRecolher'),
    txtRecolher: porId('txtRecolher'),
    tipoArado: porId('tipoArado'),
    tipoDescricao: porId('tipoDescricao'),
    tipoSoloTexto: porId('tipoSoloTexto'),
    soloTextura: porId('soloTextura'),
    soloAjuda: porId('soloAjuda'),
    controlesDinamicos: porId('controlesDinamicos'),
    btnPausar: porId('btnPausar'),
    txtPausar: porId('txtPausar'),
    btnReiniciar: porId('btnReiniciar'),
    seloCondicao: porId('seloCondicao'),
    blocoPotencia: porId('blocoPotencia'),
    potenciaRotulo: porId('potenciaRotulo'),
    potenciaSelo: porId('potenciaSelo'),
    valorPotenciaTDP: porId('valorPotenciaTDP'),
    valorPotenciaTDPCv: porId('valorPotenciaTDPCv'),
    barraCarga: porId('barraCarga'),
    barraCargaPreenchida: porId('barraCargaPreenchida'),
    potenciaInfo: porId('potenciaInfo'),
    potenciaInfoCurta: porId('potenciaInfoCurta'),
    valorTracao: porId('valorTracao'),
    unidadeTracao: porId('unidadeTracao'),
    detalheTracao: porId('detalheTracao'),
    valorPotenciaBarra: porId('valorPotenciaBarra'),
    unidadePotenciaBarra: porId('unidadePotenciaBarra'),
    detalhePotenciaBarra: porId('detalhePotenciaBarra'),
    valorArea: porId('valorArea'),
    detalheArea: porId('detalheArea'),
    valorProgresso: porId('valorProgresso'),
    detalheProgresso: porId('detalheProgresso'),
    barraProgresso: porId('barraProgresso'),
    barraProgressoPreenchida: porId('barraProgressoPreenchida'),
    valorCombustivel: porId('valorCombustivel'),
    detalheCombustivelTaxa: porId('detalheCombustivelTaxa'),
    detalheCombustivelFonte: porId('detalheCombustivelFonte'),
    formulas: porId('formulas'),
    formulasCorpo: porId('formulasCorpo'),
    botoesCamera: Array.from(document.querySelectorAll('[data-camera]')),
    dicaCamera: porId('dicaCamera'),
  };

  let ultimaPintura = 0;
  let estadoBotaoAnterior = '';

  // ------------------------------------------------------------- seletores
  function preencherSelectDeTipos() {
    refs.tipoArado.innerHTML = '';
    for (const tipo of Object.values(tiposArado)) {
      const opcao = document.createElement('option');
      opcao.value = tipo.id;
      opcao.textContent = tipo.nome;
      refs.tipoArado.append(opcao);
    }
    refs.tipoArado.value = sim.tipoId;
  }

  function preencherSelectDeSolos() {
    refs.soloTextura.innerHTML = '';
    for (const solo of listarSolos()) {
      const opcao = document.createElement('option');
      opcao.value = solo.id;
      opcao.textContent = solo.nome;
      refs.soloTextura.append(opcao);
    }
    refs.soloTextura.value = sim.soloId;
  }

  function atualizarAjudaSolo() {
    const solo = obterSolo(sim.soloId);
    const fisica = sim.tipo.fisica || {};
    let texto;

    if (fisica.modeloForca === 'keff' && fisica.origemKeff === 'asabe') {
      const k = kEffAivecaKPa(solo, 7, fisica.asabe);
      texto = `${solo.nome}: k_eff da aiveca a 7 km/h = ${fmt(k, 1)} kPa.`;
    } else if (fisica.modeloForca === 'keff') {
      texto = `${solo.nome}: k_eff dos discos = ${fmt(solo.kEffDiscosKPa, 1)} kPa.`;
    } else if (fisica.modeloForca === 'asabe_hastes') {
      const fi = solo.fi?.[fisica.implementoAsabe] ?? 1;
      texto = `${solo.nome}: F_i ASABE = ${fmt(fi, 2)}.`;
    } else {
      texto = 'Potência de catálogo não depende da textura do solo.';
    }
    refs.soloAjuda.textContent = texto;
    refs.soloTextura.value = sim.soloId;
  }

  function montarControlesDoTipo() {
    const tipo = sim.tipo;
    refs.tipoArado.value = tipo.id;
    refs.tipoDescricao.textContent = tipo.descricao || '';
    refs.tipoSoloTexto.textContent = tipo.soloTexto || '';
    atualizarAjudaSolo();
    refs.controlesDinamicos.innerHTML = '';

    for (const controle of tipo.controles) {
      const valorAtual = sim.valores[controle.id];

      const bloco = document.createElement('div');
      bloco.className = 'controle';
      bloco.dataset.controle = controle.id;

      const topo = document.createElement('div');
      topo.className = 'controle__topo';

      const rotulo = document.createElement('label');
      rotulo.className = 'controle__rotulo';
      rotulo.htmlFor = `ctl-${controle.id}`;
      rotulo.textContent = controle.rotulo;

      const saida = document.createElement('output');
      saida.className = 'controle__saida';
      saida.htmlFor = `ctl-${controle.id}`;
      saida.textContent = formatarControle(controle, valorAtual);

      topo.append(rotulo, saida);

      const input = document.createElement('input');
      input.type = 'range';
      input.id = `ctl-${controle.id}`;
      input.min = controle.min;
      input.max = controle.max;
      input.step = controle.passo;
      input.value = valorAtual;
      input.setAttribute('aria-label', controle.rotulo);
      input.setAttribute('aria-valuetext', formatarControle(controle, valorAtual));
      atualizarTrilho(input, controle, valorAtual);

      const limites = document.createElement('div');
      limites.className = 'controle__limites';
      const minimo = document.createElement('span');
      minimo.textContent = formatarLimite(controle, controle.min);
      const maximo = document.createElement('span');
      maximo.textContent = formatarLimite(controle, controle.max);
      limites.append(minimo, maximo);

      input.addEventListener('input', () => {
        const valor = Number(input.value);
        saida.textContent = formatarControle(controle, valor);
        input.setAttribute('aria-valuetext', saida.textContent);
        atualizarTrilho(input, controle, valor);
        sim.definirValor(controle.id, valor);
        renderizar(true);
      });

      bloco.append(topo, input, limites);
      refs.controlesDinamicos.append(bloco);
    }

    ultimaPintura = 0;
  }

  // ------------------------------------------------------------------ fórmulas
  function montarFormulas(m) {
    let blocoForca = '';

    if (m.modeloForca === 'keff' && m.asabe) {
      const { A, B, C } = m.asabe;
      blocoForca = `
        <div class="formula">
          <span class="formula__nome">Resistência específica — aiveca (ASABE D497, tabela 4.2)</span>
          <span class="formula__conta">
            k_eff = F<sub>i</sub> × (A + B×v + C×v²) ÷ 10<br />
            k_eff = ${fmt(m.fiSolo, 2)} × (${fmt(A, 0)} + ${fmt(B, 1)}×${fmt(m.velocidadeKmh, 1)} + ${fmt(C, 1)}×${fmt(m.velocidadeKmh, 1)}²) ÷ 10
            = <strong>${fmt(m.kEffKPa, 1)} kPa</strong><br />
            F = k_eff × B × d = ${fmt(m.kEffKPa, 1)} × ${fmt(m.larguraTrabalhoM, 2)} × ${fmt(m.profundidadeM, 2)}
            = <strong>${fmt(m.forcaKN, 2)} kN</strong>
          </span>
        </div>`;
    } else if (m.modeloForca === 'keff') {
      blocoForca = `
        <div class="formula">
          <span class="formula__nome">Resistência específica — discos (k_eff empírico)</span>
          <span class="formula__conta">
            Solo ${m.soloNome.toLowerCase()}: k_eff = <strong>${fmt(m.kEffKPa, 1)} kPa</strong><br />
            F = k_eff × B × d = ${fmt(m.kEffKPa, 1)} × ${fmt(m.larguraTrabalhoM, 2)} × ${fmt(m.profundidadeM, 2)}
            = <strong>${fmt(m.forcaKN, 2)} kN</strong>
          </span>
        </div>`;
    } else if (m.modeloForca === 'asabe_hastes') {
      const { A, B, C } = m.asabe;
      const nome = m.tipoId === 'subsolador' ? 'subsolador, ponteira estreita' : 'escarificador, ponteira de 7,5 cm/asa de 35 cm';
      blocoForca = `
        <div class="formula">
          <span class="formula__nome">Equação ASABE por haste — ${nome} (tabela 4.3)</span>
          <span class="formula__conta">
            F = F<sub>i</sub> × (A + B×v + C×v²) × nº de hastes × profundidade (cm)<br />
            F = ${fmt(m.fiSolo, 2)} × (${fmt(A, 0)} + ${fmt(B, 1)}×${fmt(m.velocidadeKmh, 1)} + ${fmt(C, 1)}×${fmt(m.velocidadeKmh, 1)}²) × ${m.quantidade} × ${fmt(m.profundidadeCm, 1)}<br />
            F = ${fmt(m.forcaKN * 1000, 0)} N = <strong>${fmt(m.forcaKN, 2)} kN</strong>
          </span>
        </div>`;
    } else {
      const info = m.potenciaCatalogo;
      blocoForca = `
        <div class="formula">
          <span class="formula__nome">Enxada rotativa — potência de catálogo na TDP</span>
          <span class="formula__conta">
            Não se usa força de arrasto: a máquina é acionada pela TDP (540 rpm).<br />
            P<sub>TDP</sub> = ${fmt(info.minCv, 0)} + (${fmt(info.maxCv, 0)} − ${fmt(info.minCv, 0)}) × (${fmt(m.larguraTrabalhoM, 2)} − ${fmt(info.larguraMinM, 2)}) ÷ (${fmt(info.larguraMaxM, 2)} − ${fmt(info.larguraMinM, 2)})<br />
            P<sub>TDP</sub> = <strong>${fmt(info.potenciaCv, 1)} cv = ${fmt(m.potenciaTDPkW, 1)} kW</strong>
          </span>
        </div>`;
    }

    const blocoBarra =
      m.potenciaBarraKW == null
        ? ''
        : `
        <div class="formula">
          <span class="formula__nome">Potência na barra</span>
          <span class="formula__conta">
            P<sub>barra</sub> = F × v ÷ 3,6 = ${fmt(m.forcaKN, 2)} × ${fmt(m.velocidadeKmh, 1)} ÷ 3,6
            = <strong>${fmt(m.potenciaBarraKW, 1)} kW</strong>
          </span>
        </div>`;

    const rotuloCarga = m.sobrecarga
      ? ' — sobrecarga'
      : m.cargaBaixa
        ? ' — carga baixa'
        : '';
    const baseTdp =
      m.modeloForca === 'potencia_catalogo'
        ? `cv = kW × 1,36 = ${fmt(m.potenciaTDPcv, 1)} cv`
        : `P<sub>TDP</sub> = P<sub>barra</sub> ÷ η<sub>t</sub> = ${fmt(m.potenciaBarraKW, 1)} ÷ ${fmt(m.eficienciaTransmissao, 2)}
            = <strong>${fmt(m.potenciaTDPkW, 1)} kW</strong><br />
            cv = kW × 1,36 = ${fmt(m.potenciaTDPcv, 1)} cv`;

    const blocoTdp = `
        <div class="formula">
          <span class="formula__nome">Potência na TDP e carga do trator</span>
          <span class="formula__conta">
            ${baseTdp}<br />
            P<sub>TDP,nom</sub> = ${fmt(m.fatorTdpMotor, 2)} × P<sub>motor,nom</sub> = ${fmt(m.fatorTdpMotor, 2)} × ${fmt(m.potenciaMotorCv, 0)} cv
            = ${fmt(m.potenciaTDPNomCv, 0)} cv = ${fmt(m.potenciaTDPNomKW, 1)} kW<br />
            X = P<sub>TDP</sub> ÷ P<sub>TDP,nom</sub> = ${fmt(m.potenciaTDPkW, 1)} ÷ ${fmt(m.potenciaTDPNomKW, 1)}
            = <strong>${fmt(m.cargaPercentual, 1)}%</strong>${rotuloCarga}
          </span>
        </div>`;

    const sfcMotorGkWh =
      m.sfcPtoLkWh == null ? null : m.sfcPtoLkWh * m.fatorTdpMotor * m.densidadeDieselGL;
    const equivalencia =
      sfcMotorGkWh == null
        ? ''
        : `<br /><span class="formula__base">Base TDP (L/kWh). Equivalência em massa: SFC<sub>motor</sub> = ${fmt(m.sfcPtoLkWh, 3)} × ${fmt(m.fatorTdpMotor, 2)} × ${fmt(m.densidadeDieselGL, 0)} = ${fmt(sfcMotorGkWh, 0)} g/kWh; não entra na conta.</span>`;

    let blocoCombustivel;
    if (m.regimeCombustivel === 'carga_baixa') {
      blocoCombustivel = `
        <div class="formula">
          <span class="formula__nome">Combustível — ASABE D497.7 (relatório de combustível)</span>
          <span class="formula__conta">
            X = P<sub>TDP</sub> ÷ P<sub>TDP,nom</sub> = ${fmt(m.potenciaTDPkW, 1)} ÷ ${fmt(m.potenciaTDPNomKW, 1)}
            = ${fmt(m.cargaPercentual, 1)}% <strong>(carga baixa, X &lt; 20%)</strong><br />
            Fora da faixa da equação ASABE (0,2 a 1,0): piso de marcha lenta = ${fmt(m.marchaLentaAltaLh, 1)} L/h;
            valor da equação em 20% = ${fmt(m.consumoNoLimiteMinLh, 1)} L/h.<br />
            Q = ${fmt(m.marchaLentaAltaLh, 1)} + (${fmt(m.consumoNoLimiteMinLh, 1)} − ${fmt(m.marchaLentaAltaLh, 1)}) × (${fmt(m.cargaPercentual, 1)} ÷ 20)
            = <strong>${fmt(m.consumoHorarioLh, 1)} L/h</strong>
          </span>
        </div>`;
    } else if (m.regimeCombustivel === 'sobrecarga') {
      blocoCombustivel = `
        <div class="formula">
          <span class="formula__nome">Combustível — ASABE D497.7 (relatório de combustível)</span>
          <span class="formula__conta">
            X = P<sub>TDP</sub> ÷ P<sub>TDP,nom</sub> = ${fmt(m.potenciaTDPkW, 1)} ÷ ${fmt(m.potenciaTDPNomKW, 1)}
            = ${fmt(m.cargaPercentual, 1)}% <strong>(sobrecarga, X &gt; 100%)</strong><br />
            Acima da faixa ASABE: SFC travada em plena carga = 0,22 + 0,096 = <strong>${fmt(m.sfcPlenaCarga, 3)} L/kWh</strong>.<br />
            Q = P<sub>TDP</sub> × SFC × PTM = ${fmt(m.potenciaTDPkW, 1)} × ${fmt(m.sfcPlenaCarga, 3)} × ${fmt(m.ptm, 0)}
            = <strong>${fmt(m.consumoHorarioLh, 1)} L/h</strong>${equivalencia}
          </span>
        </div>`;
    } else {
      blocoCombustivel = `
        <div class="formula">
          <span class="formula__nome">Combustível — ASABE D497.7 (relatório de combustível)</span>
          <span class="formula__conta">
            X = P<sub>TDP</sub> ÷ P<sub>TDP,nom</sub> = ${fmt(m.potenciaTDPkW, 1)} ÷ ${fmt(m.potenciaTDPNomKW, 1)}
            = <strong>${fmt(m.cargaPercentual, 1)}%</strong><br />
            SFC<sub>PTO</sub> = 0,22 + 0,096 ÷ X = 0,22 + 0,096 ÷ ${fmt(m.cargaFracao, 3)} = <strong>${fmt(m.sfcPtoLkWh, 3)} L/kWh</strong><br />
            Q = P<sub>TDP</sub> × SFC<sub>PTO</sub> × PTM = ${fmt(m.potenciaTDPkW, 1)} × ${fmt(m.sfcPtoLkWh, 3)} × ${fmt(m.ptm, 0)}
            = <strong>${fmt(m.consumoHorarioLh, 1)} L/h</strong>${equivalencia}
          </span>
        </div>`;
    }

    const divergenciaPct =
      m.checagemLha > 0 ? ((m.consumoPorHaL / m.checagemLha) - 1) * 100 : null;
    const blocoChecagem =
      divergenciaPct == null
        ? ''
        : `
        <div class="formula">
          <span class="formula__nome">Checagem do relatório de combustível</span>
          <span class="formula__conta">
            Valor central sugerido para o tipo: <strong>${fmt(m.checagemLha, 0)} L/ha</strong>.
            Resultado atual: ${fmt(m.consumoPorHaL, 1)} L/ha
            (${divergenciaPct >= 0 ? '+' : ''}${fmt(divergenciaPct, 1)}%).
            A conta prevalece; ${Math.abs(divergenciaPct) > 30 ? 'divergência acima de 30% registrada no README (não foi forçada).' : 'serve só de ordem de grandeza.'}
          </span>
        </div>`;

    refs.formulasCorpo.innerHTML = `
      ${blocoForca}
      ${blocoBarra}
      ${blocoTdp}
      ${blocoCombustivel}
      <div class="formula">
        <span class="formula__nome">Consumo por área, capacidade e área trabalhada</span>
        <span class="formula__conta">
          Capacidade efetiva = L × v × η<sub>f</sub> ÷ 10 = ${fmt(m.larguraTrabalhoM, 2)} × ${fmt(m.velocidadeKmh, 1)} × ${fmt(m.eficienciaCampo, 2)} ÷ 10
          = <strong>${fmt(m.capacidadeEfetivaHaH, 2)} ha/h</strong><br />
          L/ha = Q ÷ capacidade efetiva = ${fmt(m.consumoHorarioLh, 1)} ÷ ${fmt(m.capacidadeEfetivaHaH, 2)}
          = <strong>${fmt(m.consumoPorHaL, 1)} L/ha</strong> (estimativa)<br />
          Capacidade teórica sem η<sub>f</sub> = L × v × 0,1 = ${fmt(m.rendimentoTeoricoHaH, 2)} ha/h<br />
          Área = Σ largura da faixa × comprimento percorrido = <strong>${fmt(m.areaTrabalhadaM2, 0)} m²</strong> de ${fmt(m.areaTotalM2, 0)} m²
          = ${fmt(m.progresso * 100, 1)}%
        </span>
      </div>
      ${blocoChecagem}
      <p class="formulas__nota">
        Força e potência: modelo simplificado do relatório de arados (seções 4.2–4.4), com η<sub>t</sub> = 0,65,
        trator de referência = 140 cv no motor (126 cv na TDP) e sobrecarga acima de 100% da TDP nominal.
        Discos usam k_eff empírico; a enxada rotativa usa potência de catálogo, sem força de arrasto.
        Combustível: ASABE D497.7 (R2025, seção 3.3.3) e relatório de combustível (seções 3 e 4), base TDP,
        PTM = 1 (acelerador pleno), η<sub>f</sub> = 0,75. Abaixo de 20% de carga: piso de marcha lenta de
        ${fmt(m.marchaLentaAltaLh, 1)} L/h + rampa até 20% (adaptação declarada no README). Acima de 100%: SFC
        travada em 0,316 L/kWh sobre a potência exigida. Densidade de 840 g/L citada só como equivalência.
        Trocar coeficientes em src/data, src/config.js ou a equação em src/core/formulas.js atualiza estas contas.
      </p>
    `;
  }

  // ------------------------------------------------------------------- pintura
  function atualizarPotencia(m) {
    refs.potenciaRotulo.textContent = 'Potência na TDP';
    refs.valorPotenciaTDP.textContent = fmt(m.potenciaTDPkW, 1);
    refs.valorPotenciaTDPCv.textContent = `≈ ${fmt(m.potenciaTDPcv, 1)} cv`;

    let estadoPot = 'ok';
    if (m.sobrecarga) estadoPot = 'sobrecarga';
    else if (m.cargaPercentual >= 85) estadoPot = 'atencao';
    if (refs.blocoPotencia.dataset.estado !== estadoPot) {
      refs.blocoPotencia.dataset.estado = estadoPot;
    }

    // em sobrecarga, arredonda normalmente; nos demais casos, para baixo em 0,1
    // para nunca "virar" 100% sem ser sobrecarga
    const grau = m.sobrecarga
      ? Math.round(m.cargaPercentual * 10) / 10
      : Math.floor(m.cargaPercentual * 10 + 1e-9) / 10;
    const rotuloGrau = m.sobrecarga
      ? 'Sobrecarga'
      : m.cargaBaixa
        ? 'Carga baixa'
        : estadoPot === 'atencao'
          ? 'Carga alta'
          : 'Carga';
    const selo = `${rotuloGrau} · ${fmt(grau, 1)}%`;
    if (refs.potenciaSelo.textContent !== selo) refs.potenciaSelo.textContent = selo;

    refs.barraCargaPreenchida.style.width = `${Math.min(100, Math.max(0, m.cargaPercentual)).toFixed(1)}%`;
    refs.barraCarga.setAttribute('aria-valuenow', String(Math.min(100, Math.round(m.cargaPercentual))));
    refs.barraCarga.setAttribute(
      'aria-valuetext',
      `${fmt(grau, 1)}% de carga${m.sobrecarga ? ' — sobrecarga' : m.cargaBaixa ? ' — carga baixa' : ''}`,
    );

    const motorResumo = `Trator: ${fmt(m.potenciaMotorCv, 0)} cv no motor = ${fmt(m.potenciaTDPNomCv, 0)} cv na TDP`;
    let info;
    if (m.sobrecarga) {
      info = `Sobrecarga: ${fmt(m.potenciaTDPcv, 1)} cv > ${fmt(m.potenciaTDPNomCv, 0)} cv na TDP (motor ${fmt(m.potenciaMotorCv, 0)} cv). Consumo em plena carga.`;
    } else if (m.cargaBaixa) {
      info = `${motorResumo} · carga ${fmt(grau, 1)}% (<20%), piso de marcha lenta.`;
    } else if (m.modeloForca === 'potencia_catalogo') {
      info = `Catálogo 20–50 cv · ${motorResumo.replace(/^Trator:/, 'trator:')} · carga de ${fmt(grau, 1)}%.`;
    } else {
      info = `${motorResumo} · carga de ${fmt(grau, 1)}%.`;
    }
    if (refs.potenciaInfo.textContent !== info) refs.potenciaInfo.textContent = info;

    let infoCurta;
    if (m.sobrecarga) {
      infoCurta = `Sobrecarga: ${fmt(m.potenciaTDPcv, 0)} cv > ${fmt(m.potenciaTDPNomCv, 0)} cv na TDP`;
    } else if (m.cargaBaixa) {
      infoCurta = `Carga ${fmt(grau, 1)}% (<20%) · consumo em marcha lenta`;
    } else {
      infoCurta = `Trator: ${fmt(m.potenciaTDPNomCv, 0)} cv na TDP · carga de ${fmt(grau, 1)}%`;
    }
    if (refs.potenciaInfoCurta.textContent !== infoCurta) refs.potenciaInfoCurta.textContent = infoCurta;
  }

  function atualizarBotoesDeEstado(m) {
    let estado = 'operando';
    let texto = 'Em operação';
    let condicao = 'solo';
    let selo = 'Arado no solo';

    if (m.concluido) {
      estado = 'concluido';
      texto = 'Talhão concluído';
      condicao = 'concluido';
      selo = 'Concluído';
    } else if (!m.tocando) {
      estado = 'pausado';
      texto = 'Simulação pausada';
      condicao = 'pausado';
      selo = 'Pausado';
    } else if (m.emCabeceira) {
      estado = 'cabeceira';
      texto = 'Manobra na cabeceira';
      condicao = 'suspenso';
      selo = 'Implemento suspenso';
    }

    if (refs.estadoSimulacao.dataset.estado !== estado) {
      refs.estadoSimulacao.dataset.estado = estado;
    }
    if (refs.estadoTexto.textContent !== texto) refs.estadoTexto.textContent = texto;
    if (refs.seloCondicao.dataset.condicao !== condicao) refs.seloCondicao.dataset.condicao = condicao;
    if (refs.seloCondicao.textContent !== selo) refs.seloCondicao.textContent = selo;

    const estadoBotao = m.concluido ? 'concluido' : m.tocando ? 'rodando' : 'pausado';
    if (estadoBotao !== estadoBotaoAnterior) {
      estadoBotaoAnterior = estadoBotao;
      refs.btnPausar.classList.toggle('is-paused', estadoBotao === 'pausado');
      refs.btnPausar.classList.toggle('is-finished', estadoBotao === 'concluido');
      refs.btnPausar.disabled = estadoBotao === 'concluido';
      refs.btnPausar.setAttribute('aria-pressed', estadoBotao === 'pausado' ? 'true' : 'false');
      refs.txtPausar.textContent =
        estadoBotao === 'concluido' ? 'Concluído' : estadoBotao === 'pausado' ? 'Continuar' : 'Pausar';
    }
  }

  function renderizar(forcar = false) {
    const agora = performance.now();
    if (!forcar && agora - ultimaPintura < 75) return;
    ultimaPintura = agora;

    const m = sim.obterMetricas();

    atualizarPotencia(m);

    const semArrasto = m.modeloForca === 'potencia_catalogo';
    if (semArrasto || m.forcaKN == null) {
      refs.valorTracao.textContent = '—';
      refs.unidadeTracao.hidden = true;
      refs.detalheTracao.textContent = 'Não se aplica: acionada pela TDP (540 rpm)';
    } else {
      refs.valorTracao.textContent = fmt(m.forcaKN, 1);
      refs.unidadeTracao.hidden = false;
      refs.detalheTracao.textContent =
        m.modeloForca === 'asabe_hastes'
          ? `≈ ${fmt(m.forcaKN / 9.80665, 2)} tf · F_i ASABE ${fmt(m.fiSolo, 2)}`
          : `≈ ${fmt(m.forcaKN / 9.80665, 2)} tf · k_eff ${fmt(m.kEffKPa, 1)} kPa`;
    }

    if (semArrasto || m.potenciaBarraKW == null) {
      refs.valorPotenciaBarra.textContent = '—';
      refs.unidadePotenciaBarra.hidden = true;
      refs.detalhePotenciaBarra.textContent = 'Não se aplica: a demanda vem da TDP';
    } else {
      refs.valorPotenciaBarra.textContent = fmt(m.potenciaBarraKW, 1);
      refs.unidadePotenciaBarra.hidden = false;
      refs.detalhePotenciaBarra.textContent = `P_barra = F × v ÷ 3,6 · ${fmt(m.capacidadeEfetivaHaH, 2)} ha/h efetivos`;
    }

    refs.valorArea.textContent = fmt(m.areaTrabalhadaHa, 4);
    refs.detalheArea.textContent = `de ${fmt(m.areaTotalHa, 4)} ha · ${fmt(m.areaTrabalhadaM2, 0)} m² trabalhados`;

    let textoProgresso;
    if (m.progresso <= 0) textoProgresso = '0%';
    else if (m.progresso >= 1) textoProgresso = '100%';
    else if (m.progresso * 100 < 10) textoProgresso = `${fmt(m.progresso * 100, 1)}%`;
    else textoProgresso = `${fmt(Math.floor(m.progresso * 100), 0)}%`;
    refs.valorProgresso.textContent = textoProgresso;

    if (m.concluido) refs.detalheProgresso.textContent = `${m.totalFaixas} de ${m.totalFaixas} faixas · concluído`;
    else if (m.emCabeceira) refs.detalheProgresso.textContent = 'cabeceira · implemento suspenso';
    else refs.detalheProgresso.textContent = `faixa ${m.faixaAtual} de ${m.totalFaixas}`;

    const pct = Math.max(0, Math.min(100, m.progresso * 100));
    refs.barraProgressoPreenchida.style.width = `${pct.toFixed(2)}%`;
    refs.barraProgresso.setAttribute('aria-valuenow', String(Math.round(pct)));

    refs.valorCombustivel.textContent = fmt(m.combustivelL, 3);
    refs.detalheCombustivelTaxa.textContent = `${fmt(m.consumoHorarioLh, 1)} L/h · ${fmt(m.consumoPorHaL, 1)} L/ha`;
    refs.detalheCombustivelFonte.textContent = ' · ASABE D497.7';

    atualizarBotoesDeEstado(m);

    if (refs.formulas.open) montarFormulas(m);
  }

  function atualizar() {
    renderizar(false);
  }

  // ---------------------------------------------------------------- câmeras
  function selecionarCamera(modo) {
    const mudou = rig.setModo(modo);
    if (!mudou && rig.modo !== modo) return;

    for (const botao of refs.botoesCamera) {
      const ativo = botao.dataset.camera === rig.modo;
      botao.classList.toggle('is-active', ativo);
      botao.setAttribute('aria-pressed', ativo ? 'true' : 'false');
    }
    refs.dicaCamera.textContent = DICAS_CAMERA[rig.modo] || '';
  }

  // -------------------------------------------------------------------- eventos
  refs.tipoArado.addEventListener('change', () => {
    sim.definirTipo(refs.tipoArado.value);
    montarControlesDoTipo();
    renderizar(true);
  });

  refs.soloTextura.addEventListener('change', () => {
    sim.definirSolo(refs.soloTextura.value);
    atualizarAjudaSolo();
    renderizar(true);
  });

  refs.btnPausar.addEventListener('click', () => {
    if (sim.concluido) return;
    sim.alternarPausa();
    renderizar(true);
  });

  refs.btnReiniciar.addEventListener('click', () => {
    sim.reiniciar();
    renderizar(true);
  });

  for (const botao of refs.botoesCamera) {
    botao.addEventListener('click', () => selecionarCamera(botao.dataset.camera));
  }

  refs.btnRecolher.addEventListener('click', () => {
    const recolhido = refs.painelControles.classList.toggle('is-collapsed');
    refs.btnRecolher.setAttribute('aria-expanded', String(!recolhido));
    refs.txtRecolher.textContent = recolhido ? 'Abrir ajustes' : 'Recolher';
  });

  refs.formulas.addEventListener('toggle', () => {
    if (refs.formulas.open) montarFormulas(sim.obterMetricas());
  });

  window.addEventListener('keydown', (evento) => {
    if (evento.defaultPrevented || evento.altKey || evento.ctrlKey || evento.metaKey) return;
    const alvo = evento.target;
    if (alvo?.closest?.('input, select, textarea, summary, [contenteditable="true"]')) {
      return;
    }

    if (evento.code === 'Space') {
      // Em botão focado, o Espaço continua acionando o próprio botão (clique nativo).
      if (alvo?.closest?.('button')) return;
      evento.preventDefault();
      if (!sim.concluido) {
        sim.alternarPausa();
        renderizar(true);
      }
    } else if (evento.key === 'r' || evento.key === 'R') {
      sim.reiniciar();
      renderizar(true);
    } else if (evento.key === '1') {
      selecionarCamera('livre');
    } else if (evento.key === '2') {
      selecionarCamera('trator');
    } else if (evento.key === '3') {
      selecionarCamera('topo');
    }
  });

  // ------------------------------------------------------------------ arranque
  preencherSelectDeTipos();
  preencherSelectDeSolos();

  // No celular, os ajustes começam recolhidos para deixar a cena visível;
  // um toque em "Abrir ajustes" mostra todos os controles.
  if (window.innerWidth <= 900) {
    refs.painelControles.classList.add('is-collapsed');
    refs.btnRecolher.setAttribute('aria-expanded', 'false');
    refs.txtRecolher.textContent = 'Abrir ajustes';
  }

  montarControlesDoTipo();
  for (const botao of refs.botoesCamera) {
    const ativo = botao.dataset.camera === rig.modo;
    botao.classList.toggle('is-active', ativo);
    botao.setAttribute('aria-pressed', ativo ? 'true' : 'false');
  }
  refs.dicaCamera.textContent = DICAS_CAMERA[rig.modo] || '';
  renderizar(true);

  return {
    atualizar,
    renderizar,
    selecionarCamera,
  };
}
