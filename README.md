# Arados 3D · Simulador de lavoura

Simulador 3D dos **cinco tipos de arado** do relatório de pesquisa (aiveca, discos, escarificador, enxada rotativa e subsolador) em **three.js**. Força e potência vêm do relatório de arados; o consumo de diesel segue o relatório de combustível (ASABE D497.7 R2025). É estático e offline: sem npm, sem passo de build e sem CDN. Roda com `python3 -m http.server` e está pronto para GitHub Pages.

![Cena livre com o arado de aiveca](screenshots/cena-livre.png)

## Como rodar

```bash
cd simulador-arados
python3 -m http.server 8000
```

Abra `http://localhost:8000`. O `index.html` precisa ser servido por HTTP (não abra como `file://`, pois módulos ES não carregam assim).

O three.js **0.164.1** está vendorizado em `vendor/three/` (`three.module.js`, `OrbitControls.js` e `LICENSE`) e é resolvido por um import map local. Todos os modelos, texturas, céu e terreno são gerados em runtime.

Os dois relatórios que embasam o simulador estão em [`pesquisa/`](pesquisa/): [`arados.md`](pesquisa/arados.md) (tipos de arado, funcionamento, forças e potências, com 20 fontes) e [`combustivel.md`](pesquisa/combustivel.md) (consumo de diesel, ASABE D497.7, com 14 fontes).

## Os cinco tipos

O seletor **Tipo de arado** troca o modelo 3D, os limites dos controles, as fórmulas, o desenho do solo e o texto explicativo. Cada tipo tem 3 controles deslizantes. O consumo de diesel não é uma constante por tipo: sai da potência exigida em cada configuração e do modelo de carga do trator.

| Tipo | Limites dos controles (padrão) | Largura de trabalho | Física | Solo trabalhado atrás dele |
|---|---|---|---|---|
| **Arado de aiveca** | 2–5 corpos (4) · 20–40 cm (30) · 5–8 km/h (7) | `nº de corpos × 0,45 m` → 0,90–2,25 m | `F = k_eff × B × d`; `k_eff` da aiveca derivado da ASABE D497 (tabela 4.2) | Leiva invertida em faixas contínuas, com sulco limpo e crista |
| **Arado de discos** | 2–5 discos (4) · 15–40 cm (25) · 5–8 km/h (7) | `nº de discos × 0,30 m` → 0,60–1,50 m | `F = k_eff × B × d`; `k_eff` empírico dos discos (tabela por solo) | Solo irregular e quebradiço, com inversão parcial (sem leiva perfeita) |
| **Escarificador** | 5–17 hastes (9) · 20–30 cm (25) · 6,5–10,5 km/h (8) | `nº de hastes × 0,30 m` → 1,50–5,10 m | ASABE por haste: `F_i × (A + B×v + C×v²) × nº de hastes × prof.(cm)` | Fendas em V e blocos fraturados, com palhada na superfície (sem inversão) |
| **Enxada rotativa** | largura 1,27–1,62 m (1,50) · 18–20 cm (20) · 2–7 km/h (5) | largura escolhida no controle | Potência de catálogo na TDP (20–50 cv conforme a largura); **sem força de arrasto** | Terra fina, nivelada e misturada, sem leiva e sem sulco contínuo |
| **Subsolador** | 3–13 hastes (5) · 30–50 cm (40) · 5–6 km/h (5,5) | `nº de hastes × 0,40 m` → 1,20–5,20 m | ASABE por haste (ponteira estreita) | Fenda estreita e escura, blocos fraturados ao redor e palhada preservada |

O talhão tem **12 × 18 m = 216 m² = 0,0216 ha**, com faixa de cabeceira ao redor. A cada mudança de tipo, nº de corpos/discos/hastes ou largura, as faixas são reorganizadas e o passe recomeça; profundidade, velocidade e textura do solo mudam ao vivo.

### O que aparece em cada modelo 3D

- **Aiveca:** aivecas curvas em aço, relhas em cunha, rastos verticais, colunas, abraçadeiras, barra, lança com tirantes em A, engate e roda de controle de profundidade.
- **Discos:** discos esféricos côncavos (28 pol, inclinação ≈ 43,5°), cubos, mancais, colunas, limpadores em L, chassi, lança e roda-guia traseira. Os discos giram pelo contato com o solo, proporcionais ao deslocamento.
- **Escarificador:** 2 linhas escalonadas de hastes parabólicas com ponteiras/asa, discos de corte à frente, rodas limitadoras laterais, rolo traseiro em gaiola, quadro amarelo e engate.
- **Enxada rotativa:** eixo cardã com proteção amarela e faixas pretas, caixa de transmissão central, carcaça lateral, rotor com 6 flanges e 30–36 facas em L (conforme a largura), capô, porta traseira, patins e engate. O rotor gira a **210 rpm** pela TDP, independente do avanço.
- **Subsolador:** chassi pesado com 3 vigas longitudinais e travessas, hastes grossas e poucas, ponteiras estreitas, molas de desarme visíveis sobre o chassi, discos de corte, rolo traseiro em gaiola e engate.

O texto curto de cada tipo (como funciona + o que muda no solo) aparece no cartão **No solo**, dentro do painel de ajustes.

## Controles

| Controle | O que faz |
|---|---|
| Tipo de arado | Troca entre os 5 tipos; carrega limites, modelo, solo e texto do tipo. |
| Textura do solo | Arenoso, Médio ou Argiloso; muda `k_eff`/`F_i` sem reiniciar o passe. |
| Sliders do tipo | Nº de corpos/discos/hastes ou largura, profundidade e velocidade, dentro das faixas do relatório. |
| Pausar / Continuar | Congela ou retoma movimento, tempo, rotor e combustível. |
| Reiniciar | Limpa sulcos, palhada e poeira e volta ao início em operação. |
| Livre / Trator / Topo | Câmera livre (OrbitControls), acompanhando o trator ou visão geral do talhão. |
| Atalhos | `Espaço` pausa/continua, `R` reinicia, `1`/`2`/`3` trocam a câmera. |

No celular, a telemetria fica compacta no topo, o cartão de combustível mantém **L/h e L/ha visíveis**, os ajustes começam recolhidos no botão **Abrir ajustes** e as câmeras ficam na barra inferior. O layout foi testado em viewport de 390 × 844 px.

## Números e fórmulas

### Força, potência e carga

O bloco **Potência na TDP** mostra a potência exigida, a conversão em cv, a carga sobre a **TDP nominal do trator de referência** e o estado:

- **Carga baixa** (`X < 20%`): selo neutro; o combustível usa o piso de marcha lenta e a rampa explicados abaixo.
- **Carga alta** (`85% ≤ X ≤ 100%`): selo âmbar.
- **Sobrecarga** (`X > 100%`): bloco vermelho, com aviso de quantos cv na TDP são pedidos contra os 126 cv nominais do trator de 140 cv no motor.

Fórmulas de força e potência (relatório de arados, seção 4.4):

- `F_t = k_eff × B × d` (aiveca e discos; `B` em m, `d` em m, `k_eff` em kPa = kN/m²).
- Aiveca: `k_eff = F_i × (A + B×v + C×v²) ÷ 10`, com `A = 652`, `B = 0`, `C = 5,1` (tabela 4.3). A 7 km/h resulta nos valores da tabela 4.2: **40,6 / 63,1 / 90,2 kPa** (arenoso / médio / argiloso).
- Discos: `k_eff` empírico por solo: **10,5 / 15,3 / 20,0 kPa** (arenoso / médio / argiloso; ver adaptações).
- Escarificador: `F = F_i × (107 + 6,3×v) × nº de hastes × prof.(cm)` em N (ponteira de 7,5 cm/asa de 35 cm; `F_i = 0,65 / 0,85 / 1,00`).
- Subsolador: `F = F_i × (226 + 1,8×v²) × nº de hastes × prof.(cm)` em N (ponteira estreita; `F_i = 0,45 / 0,70 / 1,00`).
- `P_barra = F_t × v ÷ 3,6`; `P_TDP = P_barra ÷ 0,65`; `cv ≈ kW × 1,36`.
- Enxada rotativa: `P_TDP(cv) = 20 + 30 × (largura − 1,27) ÷ (1,62 − 1,27)`, convertida para kW por `÷ 1,36`. Não há `F_t` nem `P_barra`; a interface mostra "—" e explica que a demanda vem da TDP.
- Trator de referência: `P_motor_nom = 140 cv = 102,9 kW`; `P_TDP_nom = 0,90 × P_motor_nom = 126 cv = 92,6 kW`; `X = P_TDP ÷ P_TDP_nom`. A mesma base `X` define carga, sobrecarga e combustível.

### Combustível (relatório de combustível + ASABE D497.7 R2025)

Fonte: `pesquisa/combustivel.md` (seções 3 e 4) e ASABE D497.7 (R2025), seção 3.3.3. A forma adotada é a **direta na base TDP**, com `PTM = 1` (acelerador pleno), sem misturar SFC da TDP com potência do motor:

```text
SFC_PTO(X) = 0,22 + 0,096 ÷ X              [L/kWh de TDP]
Q (L/h)    = P_TDP_nom × (0,22 × X + 0,096) × PTM
           = P_TDP × SFC_PTO(X) × PTM
```

- **Faixa normal (`0,20 ≤ X ≤ 1,00`)**: a equação ASABE é aplicada em `X` (a potência exigida já está dentro de `P_TDP`, então não há multiplicação por `X` duas vezes).
- **Carga baixa (`X < 0,20`)**: fora da faixa calibrada da ASABE. O consumo usa o piso de marcha lenta de **9,0 L/h** e uma rampa linear até o valor da equação em 20% (`12,97 L/h`): `Q = 9,0 + (12,97 − 9,0) × (X ÷ 0,20)`. Quando `X = 0`, o consumo é o piso.
- **Sobrecarga (`X > 1,00`)**: a equação não é extrapolada para baixo; a SFC fica travada em plena carga, **0,316 L/kWh**, aplicada à potência exigida: `Q = P_TDP × 0,316 × PTM`. O painel avisa "Consumo em plena carga".
- **Equivalência em massa (só referência)**: `SFC_motor (g/kWh) = SFC_PTO × 0,90 × 840 g/L`. Exemplo a 75%: `0,348 × 0,90 × 840 = 263 g/kWh` no motor. A conta do simulador permanece em L/kWh na base TDP; a densidade de 840 g/L (diesel S10 nominal) não entra na fórmula principal.
- **Conversão para L/ha**: `η_f = 0,75`; `capacidade efetiva = B × v × η_f ÷ 10` em ha/h; `L/ha = Q ÷ capacidade efetiva`. A interface mostra L/h e L/ha como estimativa e o cartão de combustível exibe os dois valores atuais.
- **Acumulação**: `combustívelL += Q × dt ÷ 3600` a cada avanço; pausa congela, conclusão congela, reinício zera, troca de tipo/geometria recomeça. As manobras de cabeceira contam no tempo de operação (o modelo de demanda continua o mesmo).
- **Exemplo checado do relatório** (motor 100 kW, 75% de carga, aiveca de 2,0 m, 6 km/h, η_f = 0,75, diesel 840 g/L): `P_TDP_nom = 90 kW`, `P_TDP = 67,5 kW`, `X = 0,75`, `SFC_PTO = 0,348 L/kWh`, **Q = 23,49 L/h**, capacidade efetiva `0,90 ha/h` e **26,1 L/ha**.

Valores padrão com solo **Médio** (conferidos no navegador):

| Tipo | Padrão | F (kN) | P_barra (kW) | P_TDP (kW) | cv | X / estado | Q (L/h) | L/ha | Checagem central | Δ |
|---|---|---|---|---|---|---|---|---|---|---|
| Aiveca | 4 corpos, 30 cm, 7 km/h | 34,09 | 66,29 | 101,98 | 138,7 | 110,1% sobrecarga | 32,23 | 34,10 | 25 | +36,4% |
| Discos | 4 discos, 25 cm, 7 km/h | 4,59 | 8,92 | 13,73 | 18,7 | 14,8% baixa | 11,94 | 18,96 | 22 | −13,8% |
| Escarificador | 9 hastes, 25 cm, 8 km/h | 30,10 | 66,89 | 102,92 | 140,0 | 111,1% sobrecarga | 32,52 | 20,07 | 17 | +18,1% |
| Enxada rotativa | 1,50 m, 20 cm, 5 km/h | — | — | 29,20 | 39,7 | 31,5% normal | 15,32 | 27,23 | 25* | +8,9% |
| Subsolador | 5 hastes, 40 cm, 5,5 km/h | 39,26 | 59,99 | 92,28 | 125,5 | 99,6% alta | 29,20 | 35,39 | 24 | +47,5% |

\* O valor central de 25 L/ha do relatório para a enxada rotativa vale para 8–15 cm; o simulador roda a 20 cm, onde o próprio relatório sugere 28–32 L/ha como extrapolação, não como dado medido.

**Divergências acima de 30% (registradas, não forçadas):** aiveca padrão **34,1 vs 25 L/ha (+36,4%)** e subsolador padrão **35,4 vs 24 L/ha (+47,5%)**. A conta manda; os fatores que explicam a diferença estão nas adaptações abaixo e o bloco "Como os números são calculados" mostra a checagem ao vivo. Discos, escarificador e rotativa ficaram dentro de ±30%.

Efeito da textura do solo (mesma configuração padrão; `A / M / Arg` = arenoso / médio / argiloso):

| Tipo | P_TDP (kW) | X (%) | Q (L/h) | L/ha |
|---|---|---|---|---|
| Aiveca | 65,56 / 101,98 / 145,69 | 70,8 / 110,1 / 157,3 | 23,3 / 32,2 / 46,0 | 24,7 / 34,1 / 48,7 |
| Discos | 9,42 / 13,73 / 17,95 | 10,2 / 14,8 / 19,4 | 11,0 / 11,9 / 12,9 | 17,5 / 19,0 / 20,4 |
| Escarificador | 78,70 / 102,92 / 121,08 | 84,9 / 111,1 / 130,7 | 26,2 / 32,5 / 38,3 | 16,2 / 20,1 / 23,6 |
| Enxada rotativa | 29,20 / 29,20 / 29,20 | 31,5 / 31,5 / 31,5 | 15,3 / 15,3 / 15,3 | 27,2 / 27,2 / 27,2 |
| Subsolador | 59,33 / 92,28 / 131,84 | 64,0 / 99,6 / 142,3 | 21,9 / 29,2 / 41,7 | 26,6 / 35,4 / 50,5 |

## Adaptações e dados que não estão no relatório

Nada aqui foi escondido nos dados: tudo está em `src/data/plows.js`, `src/data/soils.js`, `src/config.js`, `src/core/formulas.js` ou nos construtores 3D.

1. **Arado de discos — `k_eff` por solo.** A ASABE D497.5 não traz coeficientes para disco de arado. O relatório cita ensaios de 8–13 kPa (solo franco-arenoso) e 12–28 kPa (solo franco-argiloso). Usei os pontos médios: **arenoso = 10,5 kPa**, **argiloso = 20,0 kPa**. Para **médio = 15,3 kPa**, interpolei linearmente entre esses dois pontos médios, porque o relatório não mediu essa classe para discos.
2. **Larguras derivadas.** Aiveca: 0,45 m por corpo (4 corpos = 1,80 m, o exemplo do relatório). Discos: 0,30 m por disco (2–5 = 0,60–1,50 m, linha Baldan AF). Escarificador: 0,30 m por haste (espaçamento de 300 mm da Baldan Garra 300; 5 hastes = 1,50 m, 17 = 5,10 m). Subsolador: espaçamento fixo de **0,40 m por haste** (3–13 = 1,20–5,20 m). O catálogo Baldan vai de 0,62 a 4,88 m; 13 hastes a 0,40 m dão 5,20 m (+0,32 m). O espaçamento de 0,40 m é 1,0× a profundidade padrão de 40 cm; a 50 cm fica abaixo da recomendação de 1,0–1,5× do relatório. Foi uma simplificação para manter as faixas do simulador estáveis.
3. **Enxada rotativa — potência por largura.** O relatório de arados dá a faixa de 20–50 cv para modelos de 1,27–1,62 m (Vicon RS 125: 30–45 cv; RS 160: 35–50 cv). A tarefa pediu "20–50 cv conforme a largura"; usei interpolação linear entre 20 cv (1,27 m) e 50 cv (1,62 m). Em 1,50 m resulta 39,7 cv. Não é força de arrasto. O valor de catálogo é tratado como demanda equivalente na TDP, para comparar com os 126 cv nominais da TDP e entrar no modelo de combustível; se o catálogo se referir à potência do motor, a carga de um trator de 140 cv seria de 28,4% (39,7 ÷ 140), e não os 31,5% exibidos. A escolha é declarada e mantém a mesma base de carga em todo o painel.
4. **Trator de referência e base de carga.** Não há trator selecionável. O trator de referência tem **140 cv no motor** (102,9 kW); a TDP nominal é **126 cv** (92,6 kW) pela relação `P_TDP_nom = 0,90 × P_motor_nom` do relatório de combustível (seção 3.3) e do relatório de arados. A carga `X`, o selo "Carga alta" (85–100%) e a sobrecarga (>100%) passaram a usar essa base, para combustível e alerta falarem a mesma língua. Não modelei lastro, declive ou umidade; `η_t = 0,65` e `η_f = 0,75` (eficiência de campo, valor de exemplo do relatório de combustível, dentro da faixa 0,70–0,80).
5. **Modelo de combustível — escolhas e adaptações declaradas.**
   - **Base TDP, não base motor.** Usei `Q = P_TDP_nom × (0,22×X + 0,096) × PTM` (= `P_TDP × SFC_PTO(X)`), com `PTM = 1`. A equivalência em g/kWh com `0,90` e `840 g/L` aparece só como referência no painel e no README. Não há mistura de SFC da TDP com potência do motor.
   - **Piso de marcha lenta + rampa (`X < 0,20`).** A ASABE D497.7 é calibrada para carga acima de 20%. O relatório cita o teste Nebraska 1755, em que um trator de **56 cv na TDP** consumia cerca de **4 L/h** em marcha lenta alta. Escalei esse exemplo pela TDP nominal do trator de referência (126 cv ÷ 56 cv = 2,25): **9,0 L/h** de piso, com rampa linear até o valor da equação em `X = 0,20` (12,97 L/h). É uma ordem de grandeza derivada de um exemplo citado no relatório, **não uma medição deste trator**; o relatório diz explicitamente que aquele valor "é um exemplo, não uma regra para todos os motores". O valor e a fórmula aparecem no painel.
   - **Sobrecarga (`X > 1,00`).** A equação ASABE só vai até 100%. Para não deixar a SFC cair artificialmente, travei-a no valor de plena carga (**0,316 L/kWh**) e multipliquei pela potência exigida. Isso é uma extrapolação conservadora declarada; o motor real de 140 cv não entrega 157% de sua TDP sem consequências, e o painel marca sobrecarga em vermelho.
   - **Checagens do relatório de combustível (valores centrais):** aiveca 25, discos 22, escarificador 17, enxada rotativa 25, subsolador 24 L/ha. Resultados padrão do simulador: 34,1 / 19,0 / 20,1 / 27,2 / 35,4 L/ha. **Aiveca (+36,4%) e subsolador (+47,5%) passam de 30% e foram registrados sem forçar o número.** No caso da aiveca, o padrão é trabalho pesado (4 corpos, 30 cm, 7 km/h, solo médio, 110% da TDP nominal); o próprio relatório diz que 4–6 corpos, 30 cm ou argiloso ficam no topo da faixa (25–34 L/ha) e que o centro 25 é para condição mais leve. No subsolador, o padrão 5 hastes, 40 cm, 5,5 km/h em 140 cv de motor pede 92,3 kW na TDP (99,6% da nominal), enquanto o ensaio de referência do centro 24 L/ha usou trator de 134 kW (182 cv), 2,25 m e 40 cm; a conta do modelo fica acima da faixa medida e não foi ajustada. A rotativa roda a 20 cm, enquanto o centro 25 L/ha é para 8–15 cm (a 20 cm o relatório sugere 28–32 L/ha como extrapolação).
   - **Enxada rotativa a 20 cm:** o relatório de combustível não traz uma série para enxada rotativa de 1,5–2,0 m a 20 cm com trator de 30–50 cv; o resultado de 27,2 L/ha está entre o centro de 25 (8–15 cm) e a extrapolação de 28–32 (20 cm), sem forçar o dado.
6. **Dados visuais.** Disco de 28 pol (dentro de 24–32 pol), ângulo de 43,5° (dentro de 42–45°), rotor a 210 rpm (faixa 169–250 rpm; TDP a 540 rpm), 6 flanges e 30–36 facas interpoladas pela largura, 34 facas em 1,50 m. As folhas de estilos de solo, a densidade de palhada (2,4 palhas/m² no escarificador e 0,95 no subsolador) e a profundidade visual da fenda são escolhas de representação.
7. **Aiveca — 2 a 5 corpos** (a linha canavieira HD de até 8 corpos e 55 cm foi deixada fora, conforme a linha padrão do relatório). **Escarificador e subsolador** usam as linhas de ponteira indicadas acima; as outras linhas da tabela 4.3 (ponteira reta de 5 cm, torcida de 10 cm, asa de 30 cm no subsolador) podem ser acrescentadas como novas entradas de dados.

## Arquitetura

```
simulador-arados/
├── index.html
├── css/styles.css
├── src/
│   ├── main.js                 loop principal e inicialização
│   ├── config.js               talhão, parcelo, trator de referência, COMBUSTIVEL e câmeras
│   ├── core/
│   │   ├── formulas.js         força/potência, carga e consumo ASABE (3 modelos de força)
│   │   └── path.js             rota de vai-e-vem com meias-voltas nas cabeceiras
│   ├── data/
│   │   ├── plows.js            REGISTRO DOS 5 TIPOS (dados e checagem L/ha)
│   │   └── soils.js            texturas, F_i ASABE e k_eff dos discos
│   ├── sim/Simulador.js        estado, integração, trator, implemento, solo, palhada, poeira
│   ├── scene/
│   │   ├── ambiente.js         renderer, céu, luzes, terreno, árvores, colinas
│   │   ├── camera.js           câmeras livre, trator e topo
│   │   ├── tractor.js          modelo procedural do trator
│   │   ├── plowModels.js       5 construtores 3D (aiveca, discos, escarificador, rotativa, subsolador)
│   │   ├── furrows.js          5 perfis de solo (leiva, irregular, fraturado, fina, fenda)
│   │   ├── palhada.js          palhas instanciadas sobre o solo (escarificador/subsolador)
│   │   └── particulas.js       poeira atrás do implemento
│   └── ui/hud.js               controles, painel, potência/carga, combustível, fórmulas e eventos
├── vendor/three/               three.js 0.164.1 + OrbitControls + licença MIT
├── pesquisa/                   relatórios de base (arados.md e combustivel.md) com fontes
├── screenshots/                evidências dos testes no navegador
└── README.md
```

### Como plugar um novo tipo ou variante

1. Acrescente uma entrada em `PLOW_TYPES` (`src/data/plows.js`) com `controles`, `agregado`, `fisica`, `solo` e `visual`.
2. Escolha um `modeloVisual` existente ou registre um construtor em `CONSTRUTORES` (`src/scene/plowModels.js`). O construtor recebe `tipo` e as dimensões calculadas.
3. Escolha um perfil em `PERFIS_SOLO` (`src/scene/furrows.js`) ou crie outro.
4. Se a física for diferente, acrescente um `modeloForca` em `src/core/formulas.js`; rota, câmeras, HUD e cena continuam iguais. O combustível é comum a todos os tipos (depende de `P_TDP`, `X` e `η_f`); `fisica.checagemLha` é só uma referência opcional do relatório de combustível para a checagem.

## O que foi verificado no navegador

Testes reais em Chromium com WebGL (janela 1280 × 715), via `python3 -m http.server`; o navegador de teste limita quadros em segundo plano, então o avanço rápido foi feito chamando o próprio motor no console e os screenshots foram renderizados no navegador. Controles foram acionados de verdade (cliques/teclado).

- **Console e rede:** nenhum erro de JavaScript ou de console capturado; todos os recursos carregados são locais, 0 externos.
- **Exemplo do relatório de combustível:** `calcularConsumoCombustivel` com motor de 100 kW, 75% de carga (`P_TDP_nom = 90 kW`, `P_TDP = 67,5 kW`): `SFC_PTO = 0,348 L/kWh` (= 263,1 g/kWh na base motor), **Q = 23,49 L/h**, `η_f = 0,75`, `B × v = 2,0 × 6 km/h`, capacidade 0,90 ha/h → **26,10 L/ha**. Os limites também foram checados: `X = 0` → 9,00 L/h; `X = 0,2` → 12,97 L/h (normal, contínuo com a rampa); `X = 1,0` → 29,28 L/h, SFC 0,316 L/kWh; `X = 1,1` → 32,20 L/h com SFC travada em 0,316 L/kWh.
- **Os 5 tipos, valores padrão (solo médio) e fórmulas:** cada tipo carregou, avançou, gerou solo e atualizou o HUD sem erros. A tabela de valores padrão acima é a leitura do navegador para P_TDP, cv, X, Q e L/ha. O bloco de fórmulas foi aberto em todos e mostrou a conta com os números do momento, sem resquício da fórmula antiga (`0,27` ou `0,9 L/h`), citando ASABE D497.7 e o relatório de combustível.
- **Textura do solo:** a tabela A/M/Arg acima foi lida no navegador com troca do seletor; a rotativa não muda com a textura; nos discos argiloso a 40 cm e 8 km/h o estado saiu de "carga baixa" para normal (`X = 35,43%`, `SFC = 0,491 L/kWh`, `Q = 16,11 L/h`, `L/ha = 22,38`), conferindo a equação ASABE na faixa normal. A aiveca argilosa padrão mostrou "Sobrecarga · 157,2%", 198,1 cv, 46,0 L/h e 48,7 L/ha; o subsolador argiloso, "Sobrecarga · 142,2%", 179,3 cv, 41,7 L/h e 50,5 L/ha.
- **Carga baixa e sobrecarga no painel:** discos padrão exibem selo "Carga baixa · 14,8%", texto "piso de marcha lenta" e a rampa `9,0 + (13,0 − 9,0) × (14,8 ÷ 20) = 11,9 L/h`; aiveca padrão exibe "Sobrecarga · 110,1%", aviso "138,7 cv > 126 cv na TDP (motor 140 cv). Consumo em plena carga." e `Q = 102,0 × 0,316 × 1 = 32,2 L/h`; subsolador padrão exibe "Carga alta · 99,6%" e SFC 0,316 L/kWh; rotativa (31,5%) mostra SFC 0,525 L/kWh e L/ha 27,2. O selo vermelho de sobrecarga, o texto de carga baixa e o rodapé com a fonte ASABE/relatório de combustível aparecem nos cartões e no painel.
- **Pausa, acumulação e reinício nos 5 tipos:** com o botão Pausar acionado, 30 passos de 0,05 s não alteraram distância, tempo nem litros em nenhum tipo; retomando, 120 passos (6 s) produziram exatamente `Q × 6 ÷ 3600` litros (erro 0,0000%): aiveca 0,053712 L, discos 0,019904 L, escarificador 0,054202 L, rotativa 0,025531 L e subsolador 0,048661 L, com a distância esperada `v × 6 s`. Reiniciar zerou distância, tempo, litros, sulcos e voltou o botão para "Pausar" e o estado para "Em operação" nos cinco.
- **Passada completa e conclusão nos 5 tipos:** ao terminar o talhão, a área foi 0,0216 ha, o progresso 100%, o botão virou "Concluído" desabilitado e o selo "Concluído"; os litros acumulados bateram com `Q × tempo ÷ 3600` (erro 0,00000%): aiveca 0,65618 L em 73,30 s; discos 0,33604 L em 101,30 s; escarificador 0,43046 L em 47,65 s; rotativa 0,49189 L em 115,60 s; subsolador 0,65693 L em 81,00 s. A pausa e a conclusão congelam o combustível; o reinício zera. O total inclui as manobras de cabeceira e a largura efetivamente coberta; por isso os litros finais divididos pela área do talhão (ex.: aiveca 30,4 L/ha) podem diferir do L/ha instantâneo do painel (34,1 L/ha), que usa a capacidade efetiva da faixa.
- **Sliders e limites:** todos os limites e padrões conferidos (aiveca 2–5/20–40/5–8; discos 2–5/15–40/5–8; escarificador 5–17/20–30/6,5–10,5; rotativa 1,27–1,62/18–20/2–7; subsolador 3–13/30–50/5–6).
- **Enxada rotativa:** 1,50 m → 29,20 kW / 39,7 cv / 34 facas / 8 faixas; 1,62 m → 36,76 kW / 50,0 cv / 36 facas / 8 faixas; 1,27 m → 14,71 kW / 20,0 cv / 30 facas / 10 faixas. Força e potência de barra aparecem como "—", sem unidade. O rotor girou 21,991 rad em 1 s tanto a 2 km/h quanto a 7 km/h (avanços diferentes), e ficou parado na pausa.
- **Palhada:** escarificador gerou 187 palhas em 300 passos e voltou a zero no reinício; subsolador também gerou palhada; aiveca, discos e rotativa mantiveram zero.
- **Cabeceira, câmeras e teclado:** na cabeceira o implemento sobe 0,26 m (o curso visual de `MAQUINA.cursoLevantamentoM`), o status vira "Manobra na cabeceira" e o selo "Implemento suspenso"; cliques e teclas 1/2/3 trocam os modos; OrbitControls só fica ativo em Livre; `Espaço` e `R` funcionam.
- **Selo do painel de campo (desktop):** o topo do painel permite quebra de linha (`flex-wrap: wrap; row-gap: 0`); quando o selo não cabe ao lado do título, como em "Implemento suspenso", ele desce inteiro para uma segunda linha alinhada à esquerda; os selos curtos ("Arado no solo", "Pausado", "Concluído") continuam na mesma linha à direita. Medido em **1440 × 900**, **1280 × 715** e **390 × 844**, nos quatro estados: o selo fica sempre dentro do topo e do painel, `scrollWidth == clientWidth` no painel e no documento, sem rolagem horizontal. Em 1280 × 715 o painel na cabeceira mede 602 px de conteúdo contra 603 px disponíveis (nos outros estados, 576 px); em 1440 × 900 e no celular sobra folga. No celular o selo do painel fica em linha única também na cabeceira.
- **Pílula de status no celular:** em `max-width: 900px`, o texto da pílula pode quebrar em duas linhas e recebe `max-width: calc(100vw - 245px)` (e `calc(100vw - 180px)` abaixo de 370 px, onde o subtítulo da marca é ocultado), mantendo cerca de 20 px de folga em relação ao cartão da marca em 390 × 844. Medido nos quatro estados com a marca intacta ("SIMULADOR DE LAVOURA" sem corte): "Em operação" fica em uma linha (119,3 px, folga de 45,5 px); "Talhão concluído" fica em uma linha (142,9 px, folga de 21,9 px); "Simulação pausada" e "Manobra na cabeceira" quebram em duas linhas dentro da pílula (145 px, folga de 19,8 px da marca e 8,7 px até o painel de campo); o painel começa em y = 64 e a pílula termina em y = 55,3, sem sobreposição; `scrollWidth == clientWidth` no documento e no painel. Com os ajustes abertos na cabeceira, o painel termina em y = 320 e a folha começa em y = 333,1 (folga de 13,1 px).
- **Layout:** desktop sem rolagem nos dois painéis fechados (conteúdo = altura visível: 576 px nos estados normais e 602 px na cabeceira; controles 551–566 px conforme o tipo); móvel em viewport 390 × 844 px sem rolagem horizontal, com a pílula de status sem cobrir a marca e sem tocar o painel de campo, o painel de cima terminando em y = 320 e os ajustes abertos começando em y = 333,1 (folga de 13,1 px), ações e câmeras visíveis, controles completos ao abrir e cena visível ao recolher. No celular, o cartão de combustível mostra "32,2 L/h · 34,1 L/ha" (e "11,9 L/h · 19,0 L/ha" nos discos) sem corte, e o rodapé de fonte aparece em duas linhas.

### Screenshots

| Arquivo | Conteúdo |
|---|---|
| `screenshots/cena-livre.png` | Aiveca em câmera livre, 54% do talhão: sobrecarga 110,0%, 32,2 L/h e 34,1 L/ha. |
| `screenshots/tipo-discos.png` | Arado de discos e solo irregular, 44%: carga baixa 14,8%, 11,9 L/h e 19,0 L/ha. |
| `screenshots/tipo-escarificador.png` | Escarificador, fendas, blocos e palhada, 40%: sobrecarga 111,0%, 32,5 L/h e 20,1 L/ha. |
| `screenshots/tipo-rotativa.png` | Enxada rotativa e faixa de terra fina, 43%: carga 31,5%, 15,3 L/h e 27,2 L/ha. |
| `screenshots/tipo-subsolador.png` | Subsolador, fendas estreitas e molas, 57%: carga alta 99,6%, 29,2 L/h e 35,4 L/ha. |
| `screenshots/camera-trator.png` | Câmera do trator com a enxada rotativa e o rotor de facas em L em close, 31%. |
| `screenshots/camera-topo.png` | Câmera de topo com o escarificador em 70%. |
| `screenshots/sobrecarga.png` | Aiveca em solo argiloso: sobrecarga 157,2%, 198,1 cv, 46,0 L/h e 48,7 L/ha. |
| `screenshots/cabeca.png` | Cabeceira em 1440 × 900: selo "Implemento suspenso" inteiro na segunda linha do topo do painel, com o trator em câmera de acompanhamento. |
| `screenshots/mobile-cena.png` | Celular 390 × 844 px com ajustes recolhidos, cena visível, pílula "Em operação" em linha única e L/h · L/ha no cartão de combustível. |
| `screenshots/mobile-controles.png` | Celular 390 × 844 px com todos os ajustes abertos e sem sobreposição com a telemetria. |
| `screenshots/mobile-pausada.png` | Celular 390 × 844 px, pausado: pílula "Simulação pausada" em duas linhas sem cobrir a marca; selo "Pausado" no painel. |
| `screenshots/mobile-cabeca.png` | Celular 390 × 844 px, cabeceira: pílula "Manobra na cabeceira" em duas linhas, marca intacta e selo "Implemento suspenso" inteiro no painel. |

## Limitações

- Modelo físico simplificado e didático; não substitui medição de campo nem projeto agronômico.
- O modelo de consumo ASABE D497.7 é empírico, calibrado com testes Nebraska de 1980 a 2005; motores modernos de injeção eletrônica podem consumir um pouco menos. A densidade de 840 g/L é nominal para diesel S10 e varia com o teor de biodiesel e a temperatura.
- O piso de marcha lenta (9,0 L/h) e a trava de SFC em sobrecarga (0,316 L/kWh) são adaptações declaradas, não dados medidos neste trator. A equação ASABE só é formalmente válida para `0,2 ≤ X ≤ 1,0`.
- L/ha é uma estimativa instantânea (`Q ÷ capacidade efetiva` com η_f = 0,75); os litros acumulados incluem cabeceiras e a largura real das faixas, então o total dividido pela área do talhão pode diferir um pouco do L/ha do painel. O combustível das manobras é contado com a mesma demanda da operação, sem descontar o implemento suspenso.
- Sem áudio, sem seleção de trator e sem controle de direção pelo usuário: o trator segue a rota de vai-e-vem automaticamente.
- O desarme por mola do subsolador e o desarme do escarificador não são simulados como colisão com pedras; as molas são elementos visuais do modelo.
- O relevo é plano e a umidade/compactação não têm controles próprios; a textura do solo resume o efeito de `F_i`/`k_eff`.
