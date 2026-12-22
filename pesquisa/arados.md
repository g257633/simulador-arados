# Arados agrícolas: os cinco tipos mais usados no Brasil e no mundo

**Data de pesquisa:** 22/12/2026  
**Objetivo:** dar base para um simulador 3D em three.js, sem código, com princípios mecânicos, faixas de operação, números verificáveis e fontes.

## Resposta curta

Não encontrei uma estatística mundial ou nacional harmonizada de **área por tipo de arado**. FAO, IBGE e Eurostat publicam preparo do solo ou máquinas em categorias agregadas, não uma contagem global de arados de aiveca, disco, escarificador, enxada rotativa e subsolador. O que existe são levantamentos regionais, dados de prática agrícola, literatura técnica e catálogos atuais de fabricantes.

Por isso, a lista abaixo é uma **síntese baseada em evidência**, não um ranking estatístico fechado. Os cinco tipos escolhidos cobrem os princípios mecânicos mais recorrentes na literatura, na extensão rural e nos catálogos de fabricantes:

1. **Arado de aiveca** (fixo ou reversível), o representante clássico da inversão da leiva.
2. **Arado de discos** (fixo ou reversível), muito presente no Brasil e em regiões secas, duras ou com obstáculos.
3. **Escarificador**, o implemento de preparo mínimo que rompe sem inverter e mantém palhada.
4. **Enxada rotativa**, o único dos cinco acionado pela tomada de potência (TDP), típico de horticultura, arroz e pequenas áreas.
5. **Subsolador**, implemento de descompactação profunda, especializado e não de uso anual em toda a área.

**Fora da lista:** a **grade aradora** (disc harrow) e a **grade pesada** não são arados: não fazem a inversão da leiva como um arado de disco ou de aiveca. Elas competem com os arados no preparo primário e, em algumas regiões brasileiras, ganharam área. Se o simulador quiser representar o preparo primário brasileiro de forma mais completa, vale um sexto modelo separado: **grade aradora offset/tandem**. Isso está explicado na seção de critério.

## Tabela-resumo

| Tipo | Como atua no solo | Para que serve | Onde pesa mais | Reconhecimento no modelo 3D |
|---|---|---|---|---|
| **Arado de aiveca** | Corta, eleva e inverte a leiva com uma superfície curva | Incorporar palhada/corretivos, enterrar plantas daninhas, preparar leito convencional | Europa e agricultura temperada; no Brasil, pequenas áreas, tração animal e lavouras que precisam de inversão | Aiveca curva, relha, rasto, coluna, roda de profundidade |
| **Arado de discos** | Discos esféricos giram por arrasto, cortam, elevam e viram parcialmente a leiva | Preparo primário em solo duro, seco, pedregoso, com raízes ou pegajoso | Brasil, Austrália e outras regiões com solo duro ou obstáculos | 2 a 5 discos côncavos em eixo, limpadores, roda-guia |
| **Escarificador** | Hastes com pontas abrem fendas e fraturam o solo sem inverter | Romper camada compactada de 20 a 30 cm mantendo cobertura | Sistemas conservacionistas, plantio direto, pastagens e cana | Fileiras de hastes parabólicas, ponteiras, discos de corte, rolo |
| **Enxada rotativa** | Rotor acionado pela TDP gira e lança torrões contra a carcaça | Preparar canteiro fino, misturar resíduos, horticultura e arroz | Ásia (motocultivadores), horticultura e lavouras de pequeno porte | Eixo da TDP, caixa de transmissão, rotor com facas em L ou C, capô |
| **Subsolador** | Hastes robustas abrem fenda profunda e fraturam subsolo em V | Romper compactação profunda abaixo de 30 cm | Pastagens, cana, áreas de tráfego pesado e lavouras com pé de arado profundo | Poucas hastes reforçadas, ponteiras estreitas ou aladas, molas de desarme |

## 1. Critério de escolha e diferença entre Brasil e mundo

### 1.1 Como escolhi

Combinei quatro tipos de evidência:

1. **Documentação técnica e extensão rural:** Embrapa descreve o sistema convencional brasileiro como aração com arado de disco seguida de duas gradagens e apresenta o escarificador como alternativa conservacionista [1]. O SENAR/FAEP trata aiveca e disco como os dois arados do preparo convencional e registra a enxada rotativa como máquina acionada pela TDP [2]. O CETAB+ orienta subsolagem em camada compactada profunda [12]. O IRRI registra motocultivadores de 6 a 12 kW com arado de aiveca, arado de disco, grades e rotavators em países produtores de arroz [19].
2. **Catálogos atuais de fabricantes:** Baldan e Ikeda mantêm linhas brasileiras ativas de aiveca, disco, escarificador e subsolador [3][4][5][6][7][8][9]. Vicon e Woods têm enxadas rotativas de uso tratorizado [10][11].
3. **Sinal de área ou de prática agrícola:** na União Europeia, em 2023, o preparo convencional com inversão do solo ocupava 61% da área arável cultivável, contra 30% de preparo conservativo e 8% de plantio direto [18]. No Brasil, levantamentos históricos compilados pela Embrapa mostram o arado de disco como equipamento tradicional em pequenas e médias áreas, com migração para grade pesada em áreas maiores [1].
4. **Princípio mecânico distinto:** os cinco tipos produzem cinco silhuetas e animações diferentes: leiva invertida por superfície curva, disco rolante, haste que fratura sem inverter, rotor motorizado e haste profunda de subsolagem. Isso evita dois modelos quase iguais no simulador.

### 1.2 Brasil e mundo: mesma família, pesos diferentes

A ordem abaixo é uma **inferência qualitativa**, não uma contagem. Não encontrei estatística pública atual que permita ordenar os cinco tipos por área no Brasil ou no mundo.

| Posição aproximada | Brasil | Mundo |
|---|---|---|
| 1 | **Arado de discos**: é o arado tradicional do preparo convencional brasileiro [1][2] | **Arado de aiveca**: o preparo convencional com inversão ainda domina na UE (61% em 2023) [18] |
| 2 | **Escarificador**: fortemente ligado ao preparo mínimo e ao plantio direto [1][2] | **Escarificador**: preparo conservativo e cultivo mínimo em larga escala [13][18] |
| 3 | **Arado de aiveca**: ainda usado, mas sofre com solos com raízes/pedras e perdeu espaço para disco, grade e plantio direto [1][2] | **Arado de discos**: relevante em regiões duras, secas ou com obstáculos [2][20] |
| 4 | **Enxada rotativa**: horticultura, arroz e pequenas áreas; a Embrapa recomenda e alerta contra declives [1] | **Enxada rotativa**: Ásia, arrozais e horticultura, inclusive motocultivadores de 6 a 12 kW [19] |
| 5 | **Subsolador**: descompactação localizada, cana, pastagem e áreas de tráfego pesado [12][9] | **Subsolador**: descompactação localizada, não é operação anual de área total [12] |

### 1.3 Por que a grade pesada não entrou

A Embrapa mostra que, em Ituiutaba-MG, o uso do arado de disco cai de 84% nas áreas de 0 a 50 ha para 0% nas áreas de 501 a 1.000 ha, enquanto a grade aradora sobe de 16% para 100%. Em levantamento de Mato Grosso do Sul de 1998, a grade pesada aparecia em 57,32% dos produtores e o arado de disco em 5,10%. A mesma fonte registra menor consumo de combustível e maior rendimento da grade pesada: 13,9 L/ha e 0,90 ha/h, contra 25,7 L/ha e 0,40 ha/h do arado de disco [1].

Isso não transforma a grade em arado. Ela é um implemento de preparo primário que pulveriza o solo, gira discos em conjunto e não faz a inversão da leiva. O simulador pode ter grade separada, mas o ranking de **arados** deve ficar com os cinco acima.

## 2. Os cinco tipos

### 2.1 Arado de aiveca (moldboard plough)

#### Como funciona

O corpo de aiveca tem quatro partes principais: **relha**, **aiveca**, **rasto** e **coluna** [2].

- A **relha** corta o solo horizontalmente na profundidade ajustada e inicia a elevação da leiva. Seu formato é de cunha, com ângulo de entrada em torno de 22° [2].
- A **aiveca** é a superfície curva que recebe a leiva, torce e inverte essa fatia. A leiva é cortada, levantada, virada e depositada no sulco aberto na passada anterior. O resultado é uma faixa de solo invertida, com a superfície antiga enterrada e o fundo trazido para cima [2].
- O **rasto** apoia-se na parede do sulco e equilibra a força lateral produzida pela aiveca [2].
- A **coluna** liga o corpo ao chassi. O chassi sustenta os corpos, a roda de controle de profundidade e o engate de três pontos [2].
- Em arados reversíveis, um cilindro hidráulico gira o conjunto para trabalhar nos dois sentidos, importante em curvas de nível, terrenos inclinados e manobras [3][7].
- Em solos com muita palhada, pode haver **disco de corte** à frente de cada corpo. Em arados modernos, o mecanismo de segurança pode ser parafuso fusível ou desarme automático por mola/hidráulica [2][3].

A largura de trabalho total é a soma das larguras das relhas. A largura de cada relha fica tipicamente entre 25 e 60 cm; a profundidade recomendada fica em torno de 0,6 a 0,8 vez a largura da relha [2]. Exemplo: relha de 40 cm, profundidade de 24 a 32 cm.

#### Para que serve, solos e culturas

Serve para **inverter a leiva** e incorporar palhada, restos de cultura, calagem, gesso ou adubo orgânico na camada trabalhada. Também enterra plantas daninhas e cria um leito relativamente limpo para culturas de raiz ou grãos [1][2].

É mais eficiente que o disco na inversão e na incorporação de resíduos, mas exige solos mais limpos. A própria Embrapa e o SENAR alertam que o arado de aiveca não é indicado para solos recém-desbravados ou com tocos, raízes e pedras, porque a aiveca encontra o obstáculo e não consegue trabalhar direito [1][2].

No Brasil, a Embrapa registrou que, por dificuldades técnicas dos modelos fabricados no país para tração mecânica, a aiveca ficou mais associada à tração animal; nos últimos anos, fabricantes passaram a oferecer modelos montados e reversíveis para trator [1]. Hoje, Ikeda vende linhas de aiveca fixa e reversível para trator, inclusive versões canavieiras de 4 a 8 corpos e até 55 cm de profundidade [3][4].

Culturas típicas: grãos, milho, soja, feijão, trigo, batata, pastagens e renovação de cana. É especialmente útil onde se deseja enterrar resíduos ou fazer controle mecânico de plantas daninhas, não em sistemas que precisam manter palhada na superfície.

#### Números usuais

| Item | Faixa comum | Fonte |
|---|---|---|
| Número de corpos | 2 a 5 corpos na linha padrão; até 8 em modelos canavieiros pesados | [3][4] |
| Largura de trabalho | 0,8 a 2,25 m na linha padrão; 1,8 a 3,6 m em modelos canavieiros HD | [3][4] |
| Profundidade | 20 a 40 cm na linha padrão; até 55 cm em modelos HD | [3][4] |
| Velocidade | 5 a 8 km/h | [2] |
| Potência do trator | 75 a 175 cv na linha padrão; 180 a 360 cv em modelos HD | [3][4] |
| Relha e geometria | Relha de 25 a 60 cm; profundidade de 0,6 a 0,8 vez a largura da relha | [2] |

Observação: a potência de catálogo é **potência do trator recomendada pelo fabricante**, não potência na barra de tração. Ela inclui margem para solo, lastro, declive e variabilidade. Modelos de 2 corpos da Ikeda já pedem 75 a 85 cv, enquanto modelos de 5 corpos pedem 150 a 175 cv [3].

#### O que precisa aparecer no desenho 3D

Para o olho reconhecer um arado de aiveca, não basta uma lâmina curva genérica. Devem aparecer:

- **Aiveca curva**, lisa ou recortada, com concavidade que mostra que a terra será torcida e virada para o lado.
- **Relha** na ponta inferior, com formato de cunha e ângulo de ataque visível.
- **Rasto** vertical ou inclinado encostado na parede do sulco.
- **Coluna** robusta ligando o corpo ao chassi.
- **Viga/chassi** com 2 a 5 corpos deslocados lateralmente, cada um repetindo o conjunto relha + aiveca + rasto.
- **Roda de controle de profundidade**, apoiada no solo não arado.
- **Engate de três pontos** ou cabeçalho de arrasto.
- Opcional: **disco de corte** à frente do corpo, **mola/pino de segurança** e **cilindro hidráulico** de reversão.

Na animação, o ponto de relha deve seguir na profundidade **d**; a leiva deve subir pela aiveca, rolar em torno do próprio eixo e tombar no sulco ao lado. O arado não gira: quem gira é a leiva. O sulco aberto deve ficar limpo e a faixa invertida deve aparecer atrás de cada corpo.

**Fontes dos números:** [2][3][4]. **Fontes do mecanismo:** [1][2][3].

### 2.2 Arado de discos (disc plough)

#### Como funciona

O arado de discos usa **discos esféricos côncavos** montados em um eixo ou em colunas individuais. Os discos não são acionados por motor: giram pelo contato com o solo quando o trator puxa o implemento [2].

Cada disco combina três movimentos:

1. A borda afiada corta o solo verticalmente.
2. A concavidade penetra e levanta a leiva.
3. O disco em rotação joga a leiva para o lado e a vira parcialmente, com ajuda do **limpador de discos**, que também limpa a superfície do disco [2].

O disco é montado com ângulo horizontal e vertical ajustáveis. O SENAR registra que o ângulo horizontal costuma ficar entre 42° e 45°; o aumento desse ângulo aumenta a largura cortada e a demanda de potência [2]. A **roda-guia** traseira trabalha no fundo do último sulco e controla a profundidade e a estabilidade lateral, porque os discos produzem força lateral [2].

Uma diferença importante em relação à aiveca: o disco **vence melhor obstáculos** como raízes, pedras e restos de cultura e trabalha melhor em solos pegajosos, abrasivos ou turfosos [1]. Em compensação, a inversão da leiva é menos completa e os discos podem não descompactar tão bem em profundidade [1][2].

#### Para que serve, solos e culturas

É um implemento de **preparo primário**: corta, levanta e revolve a camada superficial, incorpora parte dos resíduos e prepara o solo para a gradagem. A Embrapa o recomenda para solos duros, com raízes e pedras, solos pegajosos, abrasivos e turfosos [1].

O arado de disco é menos eficiente que a aiveca em enterrar palhada e controlar plantas daninhas, mas é mais resistente a obstáculos e mais tolerante a solos com restos de cultura [2]. Também pode saltar pontos mais resistentes em solo seco e não descompactar convenientemente [1].

No Brasil, é o arado mais identificado com o sistema convencional: a Embrapa descreve o preparo convencional como uma aração com arado de disco seguida de duas gradagens [1]. O SENAR observa que a dificuldade de regulagem da aiveca e a presença de raízes e pedras fizeram o arado de disco ser usado por muito tempo como principal equipamento de preparo do solo [2].

Culturas típicas: soja, milho, feijão, trigo, algodão, mandioca, cana, pastagem e renovação de áreas. É particularmente indicado onde há pedras, tocos, raízes ou solo seco e duro.

#### Números usuais

| Item | Faixa comum | Fonte |
|---|---|---|
| Número de discos | 2 a 5 discos | [6][7] |
| Diâmetro dos discos | 24 a 32 polegadas (610 a 810 mm) | [2] |
| Espessura dos discos | 5 a 10 mm | [2] |
| Largura de trabalho | 0,6 a 1,6 m | [6][7] |
| Profundidade | 15 a 40 cm; uso mais comum em 20 a 30 cm | [2][6][7] |
| Velocidade | 5 a 8 km/h | [2] |
| Potência do trator | 40 a 150 cv | [6][7] |
| Ângulo horizontal do disco | 42° a 45° | [2] |

Exemplos de catálogo: o Baldan AF fixo tem 2 a 5 discos, 0,6 a 1,5 m de largura, 15 a 30 cm de profundidade e 40 a 120 hp [6]. O Baldan ARH reversível tem 3 a 5 discos, 0,75 a 1,6 m de largura, 25 a 40 cm de profundidade e 61 a 150 hp [7].

#### O que precisa aparecer no desenho 3D

- **Discos esféricos côncavos**, com borda afiada e concavidade visível, não discos planos.
- **Eixo, cubo e mancal** de cada disco, mostrando que o disco pode girar.
- **Coluna** que liga o mancal ao chassi e permite regular altura, giro e inclinação.
- **Limpador de disco** atrás ou ao lado de cada disco.
- **Roda-guia traseira** dentro do último sulco.
- **Chassi** com 2 a 5 discos, engate de três pontos ou cabeçalho de arrasto.
- Em reversível: pistão hidráulico e estrutura que gira os discos para o outro lado.

Na animação, cada disco deve girar em torno do seu eixo na proporção do deslocamento do trator. A borda entra no solo, a face côncava levanta e lança a leiva para o lado. O sulco não deve ficar tão limpo e uniforme quanto o da aiveca, e o solo não deve ser “desenhado” como um bloco perfeito: o disco tende a quebrar mais a leiva e a deixar uma superfície mais irregular.

**Fontes dos números:** [2][6][7]. **Fontes do mecanismo:** [1][2].

### 2.3 Escarificador (chisel plough, scarifier)

#### Como funciona

O escarificador é um implemento de **hastes** montadas em um ou mais quadros. Cada haste termina em uma **ponteira** ou **asa** que entra no solo e abre uma fenda. O solo é deslocado de baixo para cima, em ângulo, e fraturado por tração e cisalhamento, mas **não há inversão da leiva** [1][2][8].

O conjunto típico tem:

- **Chassi** com 5 a 17 hastes, espaçadas em torno de 300 mm nos modelos brasileiros [5][8].
- **Hastes** retas ou parabólicas, com ponteiras estreitas ou aladas.
- **Discos de corte** à frente das hastes, para cortar palhada e evitar embuchamento [5][8].
- **Rodas limitadoras** de profundidade ou roletes de apoio.
- **Rolo destorroador/nivelador** traseiro, que quebra torrões e regulariza a superfície [8].

O efeito é uma rede de fraturas em V ou em cunha, com pouca mobilização superficial e manutenção da cobertura morta. A Embrapa registra que o arado escarificador trabalha a 20 a 25 cm, quebra a estrutura sem inversão, deixa o solo rugoso e com cobertura e aumenta a infiltração de água [1]. O SENAR registra profundidade máxima de 30 cm para o escarificador convencional e manutenção de mais de 70% da cobertura vegetal [2].

#### Para que serve, solos e culturas

Serve para **romper camada compactada superficial ou subsuperficial**, aliviar a resistência à penetração de raízes, aumentar a infiltração de água e manter a palhada na superfície. É a ferramenta de “preparo mínimo” ou preparo conservacionista por excelência [1][2].

Funciona melhor em solos com camada adensada entre 15 e 30 cm, textura média a argilosa, umidade adequada para fratura (nem encharcado, nem duro demais). Não é indicado para enterrar plantas daninhas ou resíduos, porque não inverte a leiva, e não resolve compactação profunda abaixo da profundidade de trabalho.

No Brasil, a Embrapa o apresenta como parte do sistema conservacionista disponível desde a década de 1990 e usado em milho, soja, feijão, trigo, pastagem e cana [1][2][8]. Ikeda e Baldan têm modelos de arrasto com 5 a 17 hastes, inclusive versões com discos de corte e rolo [5][8].

#### Números usuais

| Item | Faixa comum | Fonte |
|---|---|---|
| Número de hastes | 5 a 17 hastes; 7 a 17 na linha Baldan Garra 300; 5 a 13 na linha Ikeda ESC | [5][8] |
| Largura de trabalho | 2,1 a 5,1 m na linha Baldan; até 9,6 m na linha Ikeda | [5][8] |
| Profundidade | 20 a 30 cm de uso típico; catálogos chegam a 30 cm na Baldan e até 55 cm na Ikeda | [1][2][5][8] |
| Velocidade | 6,5 a 10,5 km/h; valor típico de catálogo ASABE: 8 km/h | [13] |
| Potência do trator | 90 a 255 cv na Baldan; até 470 cv na Ikeda | [5][8] |
| Espaçamento entre hastes | 300 mm na Baldan Garra 300 | [8] |

A linha Ikeda ESC é vendida em três faixas de potência para a mesma carcaça, de 90 a 470 cv conforme configuração e largura [5]. A faixa de 20 a 30 cm é a mais associada ao escarificador convencional; modelos mais profundos e com menos hastes já se aproximam do trabalho de subsolador.

#### O que precisa aparecer no desenho 3D

- **Fileiras de hastes** retas ou parabólicas, com ponteiras estreitas ou asas laterais bem visíveis.
- **Espaçamento regular** entre hastes, com 2 a 3 linhas escalonadas.
- **Discos de corte** individuais à frente das hastes, com mola ou suporte.
- **Rolo traseiro** em gaiola ou com lâminas, apoiado no solo.
- **Rodas limitadoras** de profundidade nas laterais.
- **Ausência de aiveca, disco de arado ou órgão que vire a leiva.**

Na animação, a haste deve avançar sem girar; a ponteira deve abrir uma fenda e o solo ao redor deve levantar e fraturar em blocos. A palhada deve continuar majoritariamente na superfície. O rolo passa depois, quebrando os torrões e deixando a superfície mais regular.

**Fontes dos números:** [1][2][5][8][13]. **Fontes do mecanismo:** [1][2][8].

### 2.4 Enxada rotativa (rotary tiller, rotavator)

#### Como funciona

A enxada rotativa é uma **máquina**, não um implemento passivo: recebe movimento da **tomada de potência (TDP)** do trator, normalmente a 540 rpm, por um eixo cardã com proteção. O movimento passa por uma caixa de transmissão central e por uma transmissão lateral, e gira um **rotor horizontal** com vários flanges e facas curvas em forma de L ou C [10][11].

As facas entram no solo, cortam, levantam e lançam os torrões contra o **capô traseiro**. O capô retém e redireciona o solo, ajuda a quebrar os torrões e deixa a superfície nivelada. A profundidade é controlada por patins laterais, rodas ou rolo traseiro [10][11].

Há duas possibilidades de rotação:

- **Rotação no mesmo sentido do avanço**: as facas cortam de baixo para cima e lançam o solo contra o capô, dando preparo mais fino.
- **Rotação reversa**: as facas levantam a camada superior e a incorporam de volta, sendo indicada pelo fabricante para canteiros e solos não pedregosos [11].

A enxada rotativa não forma leiva nem sulco contínuo como o arado. Ela **pulveriza e mistura** a camada trabalhada. A Embrapa alerta que essa pulverização excessiva pode agravar a erosão, sobretudo em áreas declivosas [1].

#### Para que serve, solos e culturas

Serve para preparar **canteiros e leitos finos**, incorporar restos de cultura em pequena profundidade, controlar plantas daninhas por enterrio e deixar o solo pronto para sementes pequenas. É muito usada em horticultura, viveiros, hortas, arroz irrigado e pequenas propriedades [1][11].

A Embrapa recomenda seu uso para horticultura devido à exigência de sementes pequenas e alerta que é desaconselhada em regiões declivosas, porque quebra a estrutura dos agregados e favorece a erosão [1]. Funciona melhor em solos leves a médios, úmidos o suficiente para cortar bem, sem pedras grandes. Em solos muito duros, pedregosos ou com muita palhada, exige mais potência e pode embuchar.

No mundo, a enxada rotativa é especialmente importante na Ásia: o IRRI registra que motocultivadores de 6 a 12 kW são usados em muitos países produtores de arroz, com arado de aiveca, arado de disco, grades e rotavators [19]. Os modelos tratorizados brasileiros e europeus têm outra escala, com 1,2 a 1,6 m de largura e 20 a 50 cv [10][11].

#### Números usuais

| Item | Faixa comum | Fonte |
|---|---|---|
| Largura de trabalho | 1,27 a 1,62 m nos modelos Vicon RS 125/160; 1,50 m no Woods RTR60.40 | [10][11] |
| Número de facas | 30 a 36 facas nos modelos Vicon de 1,27 a 1,62 m | [10] |
| Profundidade | 18 a 20,3 cm nos modelos Woods e Vicon | [10][11] |
| Velocidade | 2 a 7 km/h; valor típico ASABE: 5 km/h | [13] |
| Potência requerida | 20 a 50 cv nos modelos de 1,5 a 1,62 m; Vicon RS 125 pede 30 a 45 cv e RS 160 pede 35 a 50 cv | [10][11] |
| Rotação da TDP | 540 rpm | [10][11] |
| Rotação do rotor | 169 a 250 rpm no Vicon; 210 rpm no Woods | [10][11] |

A faixa de 20 a 50 cv vale para os modelos pequenos e médios citados; motocultivadores asiáticos têm outra relação potência/largura e não devem ser misturados com os modelos tratorizados no simulador [19].

#### O que precisa aparecer no desenho 3D

- **Eixo cardã** da TDP com proteção, ligado à traseira do trator.
- **Caixa de transmissão central** sobre o rotor.
- **Carcaça lateral** de transmissão por engrenagem ou corrente.
- **Rotor horizontal** com 6 a 7 flanges e 30 a 36 facas curvas em L ou C [10].
- **Capô traseiro** abaixado ou ajustável, que segura o solo e nivela.
- **Patins laterais** ou roletes de controle de profundidade.
- Opcional: rolo traseiro e alavanca de seleção de rotação.

Na animação, o rotor precisa girar **independentemente do avanço**, com velocidade angular visível (cerca de 170 a 250 rpm, muito mais rápida que a roda do trator). As facas entram no solo, sobem, lançam o solo contra o capô e deixam uma faixa de terra fina e misturada, sem sulco de arado e sem leiva. Se o simulador tiver a opção de rotação reversa, as facas devem girar no sentido oposto e o capô receber o solo por baixo.

**Fontes dos números:** [10][11][13][19]. **Fontes do mecanismo:** [1][10][11].

### 2.5 Subsolador (subsoiler, ripper)

#### Como funciona

O subsolador é um implemento de **hastes robustas e poucas**, montadas em um chassi pesado, com ponteiras que penetram fundo no solo. Cada haste abre uma fenda vertical estreita; a ponteira, especialmente quando é alada, levanta e fratura o solo ao redor, formando uma zona de ruptura em V. O solo é **descompactado, mas não é invertido** [12].

O CETAB+ descreve três partes principais: **quadro**, **pernas** (retas, curvas ou inclinadas) e **ponteiras** (estreitas ou aladas). Muitos modelos têm discos de corte à frente das hastes e rolo compactador/nivelador atrás [12].

A geometria é decisiva:

- **Ponteira estreita**: espaçamento recomendado de 1,0 a 1,5 vez a profundidade de trabalho [12]. Exemplo: 30 cm de profundidade, espaçamento de 30 a 45 cm.
- **Ponteira alada**: espaçamento de 1,5 a 2,0 vezes a profundidade [12].
- **Ponteira alada com haste de abertura dianteira**: espaçamento de 2,0 a 2,5 vezes a profundidade [12].

Se as hastes ficarem muito espaçadas, sobram faixas de solo não fraturado entre as fendas. Se ficarem muito próximas, aumenta o consumo de potência e pode haver repassagem. O trabalho deve ser feito com a ponteira logo abaixo da camada compactada, não muito abaixo: abaixo do ponto crítico, a haste pode compactar o solo em vez de fraturar [12].

#### Para que serve, solos e culturas

Serve para **romper compactação profunda**, geralmente abaixo de 30 cm: pé de arado profundo, camada de tráfego de máquinas pesadas, compactação por pastejo e camadas adensadas em solos argilosos. É usado em pastagem, cana, milho, soja, algodão, café, citros e reforma de áreas [12][9].

Não substitui o escarificador quando a compactação está apenas nos primeiros 20 a 30 cm; nesse caso, o escarificador é mais barato e menos agressivo. Também não deve ser usado como operação anual preventiva em toda a área: é uma intervenção corretiva, cara e de alto consumo de potência. O CETAB+ registra que a energia necessária pode ser até 10 vezes maior que no mesmo solo não compactado [12].

No Brasil, fabricantes como Baldan e Ikeda oferecem modelos de 3 a 13 hastes, com desarme automático, discos de corte e versões para cana [9]. O uso é mais intenso em áreas de tráfego pesado, cana, pastagem e sistemas de plantio direto com compactação profunda.

#### Números usuais

| Item | Faixa comum | Fonte |
|---|---|---|
| Número de hastes | 3 a 13 hastes; 3 a 11 na linha Baldan ASTH; 5 a 13 na ASDA | [9] |
| Largura de trabalho | 0,62 a 4,88 m em toda a linha; 1,88 a 4,88 m na linha ASDA de 5 a 13 hastes | [9] |
| Profundidade | 30 a 50 cm; catálogos Baldan: 40 cm na ASTH e 45 cm na ASDA; CETAB+ usa 30, 40 e 50 cm | [9][12] |
| Velocidade | 5 a 6 km/h | [12] |
| Potência total do trator | 40 a 325 cv nos catálogos Baldan | [9] |
| Potência por haste | 50 cv a 30 cm; 75 cv a 40 cm; 125 cv a 50 cm; em solo muito compactado, pelo menos 80 cv/haste | [12] |
| Espaçamento entre hastes | 1,0 a 1,5 vez a profundidade para ponteira estreita; 1,5 a 2,0 vezes para ponteira alada | [12] |

Atenção à diferença entre **potência total de catálogo** e **potência por haste da literatura**. A Baldan indica 100 a 125 hp para o ASDA de 5 hastes a 45 cm [9], enquanto o CETAB+ trabalha com 75 cv/haste a 40 cm e pelo menos 80 cv/haste em solo muito compactado [12]. Para 5 hastes a 40 cm, a referência canadense daria cerca de 375 cv no cenário severo. As duas coisas não são contraditórias: a potência depende muito da profundidade, da largura da ponteira, do teor de argila, da umidade e do grau de compactação. O fabricante trabalha com uma faixa de aplicação mais ampla; o CETAB+ descreve um cenário de solo compactado exigente.

#### O que precisa aparecer no desenho 3D

- **Poucas hastes** (3 a 9 no caso típico), mais grossas e robustas que as do escarificador.
- **Ponteiras** estreitas ou aladas, com pastilha ou ponteira substituível.
- **Molas helicoidais, molas planas ou cilindros hidráulicos** de desarme automático, visíveis ao lado de cada haste.
- **Chassi pesado**, com 2 a 3 vigas longitudinais.
- **Discos de corte** à frente das hastes, em modelos para palhada.
- **Rolo traseiro** ou rodas de controle de profundidade.
- Ausência de aiveca, disco de arado ou rotor.

Na animação, a haste deve entrar quase verticalmente e a ponteira abrir uma fenda estreita na superfície. O solo ao redor deve levantar e fraturar em blocos, com pouco movimento da palhada na superfície. O capô e o rolo traseiro, quando existirem, devem regularizar a superfície. O movimento de desarme deve ser modelado como uma mola que gira a haste para trás quando encontra uma pedra e volta à posição de trabalho depois.

**Fontes dos números:** [9][12]. **Fontes do mecanismo:** [12].

## 3. Tabela comparativa de números

| Tipo | Órgãos ativos | Largura de trabalho | Profundidade | Velocidade | Potência | Observação |
|---|---|---|---|---|---|---|
| **Aiveca** | 2 a 5 corpos; até 8 em canavieiro HD | 0,8 a 2,25 m; até 3,6 m HD | 20 a 40 cm; até 55 cm HD | 5 a 8 km/h | 75 a 175 cv; 180 a 360 cv HD | Melhor inversão e enterrio de resíduos; evitar pedras e tocos [2][3][4] |
| **Discos** | 2 a 5 discos de 24 a 32 pol | 0,6 a 1,6 m | 15 a 40 cm; usual 20 a 30 cm | 5 a 8 km/h | 40 a 150 cv | Melhor em solo duro, pegajoso ou com obstáculos; inversão parcial [1][2][6][7] |
| **Escarificador** | 5 a 17 hastes | 2,1 a 5,1 m; até 9,6 m | 20 a 30 cm típico; até 55 cm em modelos Ikeda | 6,5 a 10,5 km/h; típico 8 km/h | 90 a 255 cv; até 470 cv | Sem inversão; mantém palhada e fratura em V [1][2][5][8][13] |
| **Enxada rotativa** | 30 a 36 facas em rotor de 1,27 a 1,62 m | 1,27 a 1,62 m | 18 a 20 cm | 2 a 7 km/h; típico 5 km/h | 20 a 50 cv requeridos do trator | Acionada pela TDP; preparo fino; evitar declive e pedras [1][10][11][13] |
| **Subsolador** | 3 a 13 hastes | 0,62 a 4,88 m | 30 a 50 cm | 5 a 6 km/h | 50 a 125 cv/haste; total 40 a 325 cv em catálogo | Descompactação profunda localizada; espaçamento ligado à profundidade [9][12] |

**Nota sobre unidades:** os fabricantes usam hp e cv de forma quase intercambiável. Neste relatório, as faixas foram mantidas como publicadas; 1 hp ≈ 1,014 cv, diferença pequena diante da variabilidade dos números.

## 4. Fórmulas para o simulador

### 4.1 Modelo simples: resistência específica × área cortada

Para arados que cortam uma faixa contínua de largura **B** e profundidade **d**, a força de tração horizontal pode ser estimada por:

**F_t = k_eff × B × d**

onde:

- **F_t** = força de tração na barra, em kN;
- **k_eff** = resistência específica operacional, em kPa (1 kPa = 1 kN/m²);
- **B** = largura total de corte, em m;
- **d** = profundidade de trabalho, em m.

Para um arado de corpos ou discos, **B = n × b**, em que **n** é o número de corpos/discos e **b** é a largura de corte por corpo [2].

A potência na barra de tração é:

**P_barra = F_t × v ÷ 3,6**

onde:

- **P_barra** = potência na barra, em kW;
- **F_t** = força de tração, em kN;
- **v** = velocidade, em km/h;
- 3,6 converte km/h para m/s.

A potência equivalente na TDP é:

**P_TDP = P_barra ÷ η_t**

com **η_t** entre 0,50 e 0,70, faixa usada pela Embrapa para converter energia na barra em energia na TDP [1]. Para uma estimativa conservadora de motor, **P_motor ≈ P_TDP ÷ 0,90** (a ASABE usa aproximadamente 90% de rendimento entre motor e TDP) [13].

#### Exemplo com aiveca

Arado de 4 corpos, largura total **B = 1,80 m**, profundidade **d = 0,30 m**, velocidade **v = 7 km/h**, solo de textura média, **k_eff = 63 kPa** (valor derivado da ASABE para esse solo e velocidade, ver abaixo):

- **F_t = 63 × 1,80 × 0,30 = 34,0 kN**
- **P_barra = 34,0 × 7 ÷ 3,6 = 66,1 kW**
- Com **η_t = 0,65**: **P_TDP = 66,1 ÷ 0,65 = 101,7 kW ≈ 138 cv**

Esse resultado fica na faixa do Ikeda MF de 4 corpos, que pede 120 a 140 cv de trator [3]. É uma boa checagem de ordem de grandeza.

### 4.2 Resistência específica típica por textura do solo

A ASABE D497.5 dá uma equação polinomial para aiveca com coeficientes **A = 652**, **B = 0**, **C = 5,1** e fator de textura **F_i = 1,00** para solo fino/argiloso, **0,70** para médio/argiloso e **0,45** para grosseiro/arenoso [13].

Dividindo a força pela área cortada **B × d**, o valor equivalente de **k_eff** para aiveca a 5 a 8 km/h fica:

| Classe de solo | F_i | k_eff a 5 km/h | k_eff a 7 km/h | k_eff a 8 km/h | Faixa para simulador |
|---|---|---|---|---|---|
| Grosseiro, arenoso | 0,45 | 35,1 kPa | 40,6 kPa | 44,0 kPa | **35 a 44 kPa** |
| Médio, franco/argilo-arenoso | 0,70 | 54,6 kPa | 63,1 kPa | 68,5 kPa | **55 a 68 kPa** |
| Fino, argiloso | 1,00 | 78,0 kPa | 90,2 kPa | 97,8 kPa | **78 a 98 kPa** |

Esses valores são **derivados da ASABE D497.5** para aiveca, não uma média de todos os implementos. Eles servem como ponto de partida para o arado de aiveca no simulador e devem ser calibrados com ensaios ou com a potência do fabricante.

#### Checagens de campo que mostram a variação real

- **Aiveca em solo argiloso:** 65 kN/m² em um estudo sueco de argila [15]. Fica dentro da faixa de 78 a 98 kPa para solo fino, um pouco abaixo, o que é plausível porque a classe “fina” da ASABE é genérica e inclui solos mais argilosos.
- **Escarificador em Latossolo muito argiloso no Rio Grande do Sul:** 70,1 a 136,8 kN/m² em ensaio com três velocidades (3, 6 e 7 km/h), em solo compactado e com 22% de água [14]. A resistência específica aumentou com a velocidade e variou com a geometria das hastes.
- **Haste rígida em solo argiloso:** 140 kN/m²; aiveca no mesmo estudo: 65 kN/m²; haste vibratória: 98 kN/m²; asa: 65 kN/m² [15].
- **Arado de discos:** em solo franco-arenoso, 3 discos com 1,16 m de largura e 10 a 30 cm de profundidade deram 0,92 a 4,67 kN, equivalentes a cerca de 8 a 13 kPa [16]. Em solo franco-argiloso, o mesmo tipo de arado de 3 discos e 1,16 m deu 1,34 a 9,82 kN, equivalentes a cerca de 12 a 28 kPa [17].
- **Conclusão cética:** valores publicados de resistência específica variam de cerca de **8 kPa** (arado de disco em solo franco-arenoso) a **140 kPa** (haste rígida em argila). Uma única tabela de “kPa do solo” sem dizer o implemento, a profundidade, a umidade e a compactação engana. No simulador, o ideal é ter **k_eff por implemento e por classe de solo**, com um fator de umidade/compactação ajustável.

### 4.3 Modelo mais completo: equação ASABE D497

A ASABE D497.5 descreve a força de tração como [13]:

**F = F_i × (A + B × S + C × S²) × W × T**

onde:

- **F** = força de tração, em N;
- **F_i** = fator de textura: 1,00 para fino, 0,70 para médio, 0,45 para grosseiro na aiveca; os valores mudam para escarificador e subsolador na tabela abaixo;
- **S** = velocidade, em km/h;
- **W** = largura de trabalho em m para aiveca; número de hastes para escarificador e subsolador;
- **T** = profundidade em cm para implementos maiores; 1 para implementos menores;
- **A, B, C** = coeficientes do implemento.

| Implemento | F_i (fino/médio/grosseiro) | A | B | C | Unidade de W | T | Faixa esperada |
|---|---|---|---|---|---|---|---|
| Aiveca | 1,00 / 0,70 / 0,45 | 652 | 0,0 | 5,1 | m | cm | ±40% |
| Escarificador, ponteira reta de 5 cm | 1,00 / 0,85 / 0,65 | 91 | 5,4 | 0,0 | número de hastes | cm | ±50% |
| Escarificador, ponteira de 7,5 cm ou asa de 35 cm | 1,00 / 0,85 / 0,65 | 107 | 6,3 | 0,0 | número de hastes | cm | ±50% |
| Escarificador, ponteira torcida de 10 cm | 1,00 / 0,85 / 0,65 | 123 | 7,3 | 0,0 | número de hastes | cm | ±50% |
| Subsolador, ponteira estreita | 1,00 / 0,70 / 0,45 | 226 | 0,0 | 1,8 | número de hastes | cm | ±50% |
| Subsolador, ponteira alada de 30 cm | 1,00 / 0,70 / 0,45 | 294 | 0,0 | 2,4 | número de hastes | cm | ±50% |

A ASABE D497.5 **não traz coeficientes para arado de discos nem para enxada rotativa** na tabela de implementos maiores. Para o disco, use o modelo simples com k_eff empírico ou calibre com o fabricante. Para a enxada rotativa, use a potência requerida indicada pelo fabricante (a máquina é acionada pela TDP), porque o consumo do rotor não é bem representado por uma força de arrasto.

#### Exemplo com escarificador

9 hastes com ponteira de 7,5 cm, **T = 25 cm**, **S = 8 km/h**, solo médio **F_i = 0,85**:

- **F = 0,85 × (107 + 6,3 × 8) × 9 × 25 = 30.103 N ≈ 30,1 kN**
- **P_barra = 30,1 × 8 ÷ 3,6 = 66,9 kW**
- Com **η_t = 0,65**: **P_TDP = 102,9 kW ≈ 140 cv**

A Baldan indica 110 a 135 hp para o Garra 300 de 9 hastes [8]. A conta fica no topo da faixa, o que é aceitável para um modelo preliminar.

#### Exemplo com subsolador

5 hastes de ponteira estreita, **T = 40 cm**, **S = 5,5 km/h**, solo médio **F_i = 0,70**:

- **F = 0,70 × (226 + 1,8 × 5,5²) × 5 × 40 = 39.263 N ≈ 39,3 kN**
- **P_barra = 39,3 × 5,5 ÷ 3,6 = 60,0 kW**
- Com **η_t = 0,65**: **P_TDP = 92,3 kW ≈ 125 cv**

Esse valor fica na faixa do Baldan ASDA de 5 hastes (100 a 125 hp) [9], mas acima do ASTH de 5 hastes (70 a 80 hp) [9]. A diferença vem da geometria, da profundidade (45 cm na ASDA contra 40 cm na ASTH) e da margem de projeto. Para ponteira alada de 30 cm, o mesmo cálculo com **A = 294** e **C = 2,4** dá cerca de **51,3 kN** e **164 cv** na TDP, mostrando que a asa aumenta bastante a demanda.

### 4.4 Como tratar cada tipo no simulador

| Tipo | Modelo de força recomendado | Modelo de potência | Cuidado principal |
|---|---|---|---|
| **Aiveca** | k_eff por textura ou ASABE D497 | P_barra ÷ η_t | k_eff depende muito de umidade e compactação; usar 0,50 a 0,70 em η_t |
| **Discos** | k_eff empírico por solo; ASABE não tem coeficiente para disco de arado | P_barra ÷ η_t | k_eff menor que aiveca nos ensaios; não usar a tabela da aiveca sem calibrar |
| **Escarificador** | ASABE por haste, com A/B/C conforme ponteira | P_barra ÷ η_t | Hastes não cortam toda a área; não usar k_eff × B × d como se fosse aiveca |
| **Enxada rotativa** | Não usar tração como modelo principal | Potência requerida do fabricante; opcionalmente somar P_barra de rolamento | Rotor gira pela TDP; velocidade e rotação são independentes do avanço |
| **Subsolador** | ASABE por haste, estreita ou alada | P_barra ÷ η_t | Potência cresce muito com profundidade; usar espaçamento de 1,0 a 1,5 vez a profundidade para ponteira estreita |

## 5. Limitações e o que não encontrei

1. **Não existe ranking mundial por área de arado por tipo** nas fontes que consultei. A lista dos cinco é qualitativa e baseada em literatura, catálogos, extensão e dados de prática agrícola.
2. **Não encontrei estatística nacional brasileira atual por tipo de arado.** Os dados da Embrapa que comparei são levantamentos regionais de 1993 e 1998, úteis para mostrar a tendência de migração do arado de disco para a grade pesada, mas não para estimar área nacional em 2026.
3. **Não há coeficientes ASABE D497 para arado de discos nem para enxada rotativa** na tabela de implementos maiores. Para disco, usei ensaios de campo publicados; para rotativa, usei potência de catálogo.
4. **O valor de k_eff do escarificador e do subsolador depende da definição de área.** A Embrapa e a ASABE usam área nominal ou número de hastes; os artigos de resistência específica usam área efetivamente mobilizada. Os números de 70 a 140 kPa para hastes não devem ser comparados diretamente com os 35 a 98 kPa da aiveca sem converter a definição.
5. **A potência de catálogo é uma recomendação de trator**, não uma medição de potência na barra. Ela inclui margem para solo, lastro, declive e segurança. O modelo físico deve ser calibrado com ela, não substituído por ela.

## 6. Fontes

[1] EMBRAPA MILHO E SORGO. **Manejo de solos: equipamentos para o manejo do solo**. Sistemas de Produção, 2, 3. ed., set. 2007. Autoria de Evandro Chartuni Mantovani. Disponível em: https://ainfo.cnptia.embrapa.br/digital/bitstream/item/77352/1/Equipamentos-manejo.pdf. Acesso em: 22 dez. 2026. (Versão de 6 páginas: https://ainfo.cnptia.embrapa.br/digital/bitstream/item/27350/1/Manejo-de-solos-Equipamentos.pdf.)

[2] SENAR AR/PR; FURLANI, C. E. A.; ZERBATO, C. **Operação e manutenção de arados e grades**. Curitiba: SENAR AR/PR, 2020. Disponível em: https://www.sistemafaep.org.br/wp-content/uploads/2021/11/PR.0345-Operac%CC%A7a%CC%83o-e-Manutenc%CC%A7a%CC%83o-de-Arados-e-Grades.pdf. Acesso em: 22 dez. 2026.

[3] IKEDA IMPLEMENTOS. **Aiveca MF: arado de aivecas montado fixo**. Folheto 2022. Disponível em: https://ikedaimplementos.com.br/arquivos/folder_aiveca_mf_2022.pdf. Acesso em: 22 dez. 2026.

[4] IKEDA IMPLEMENTOS. **Aiveca AF HD: arado linha canavieira**. Folheto 2021. Disponível em: https://ikedaimplementos.com.br/arquivos/folder_aiveca_af_hd_2021.pdf. Acesso em: 22 dez. 2026.

[5] IKEDA IMPLEMENTOS. **Escarificador ESC**. Folheto 2022. Disponível em: https://ikedaimplementos.com.br/arquivos/folder_escarificador_2022.pdf. Acesso em: 22 dez. 2026.

[6] BALDAN. **Arado Fixo AF**. Página do produto e folheto técnico, 2025. Disponível em: https://baldan.com.br/produtos/af-arado-fixo/ e https://midias.baldan.com.br/wp-content/uploads/2025/08/baldan-folheto-af-1.pdf. Acesso em: 22 dez. 2026.

[7] BALDAN. **Arado Reversível Hidráulico ARH**. Página do produto e folheto técnico, 2020. Disponível em: https://baldan.com.br/produtos/arh-arado-reversivel-hidraulico/ e https://midias.baldan.com.br/wp-content/uploads/2025/08/baldan-folheto-arh.pdf. Acesso em: 22 dez. 2026.

[8] BALDAN. **Arado Escarificador Garra 300**. Página do produto e folheto técnico, 2025. Disponível em: https://baldan.com.br/produtos/garra-300-arado-escarificador-desarme-automatico/ e https://midias.baldan.com.br/wp-content/uploads/2025/08/baldan-folheto-GARRA-300-2.pdf. Acesso em: 22 dez. 2026.

[9] BALDAN. **Arado Subsolador ASDA** e **Arado Subsolador Tubular Hidráulico ASTH**. Páginas do produto, 2025. Disponível em: https://baldan.com.br/produtos/asda-arado-subsolador-c-desarme-e-rearme-automatico/ e https://baldan.com.br/produtos/asth-arado-subsolador-tubular-hidraulico/. Acesso em: 22 dez. 2026.

[10] VICON MÁQUINAS AGRÍCOLAS. **Enxada rotativa RS 160: dados técnicos e comparativo RS 125/RS 160**. Disponível em: https://www.vicon.com.br/pt/produto-detalhes/enxada-rotativa/rs-160/. Acesso em: 22 dez. 2026.

[11] WOODS EQUIPMENT. **Enxada Rotativa RTR60.40**. Folheto, 2021. Disponível em: https://woodsequipment.com.br/wp-content/uploads/Folheto-Enxada-Rotativa.pdf. Acesso em: 22 dez. 2026.

[12] CETAB+. WEILL, A. **A guide to successful subsoiling**. 2015. Disponível em: https://cetab.bio/system/files/publications/weill_2015._guide_to_successful_subsoiling._cetab.pdf. Acesso em: 22 dez. 2026.

[13] ASABE. **ASAE D497.5 FEB2006: Agricultural Machinery Management Data**. St. Joseph: ASABE, 2006. Resumo oficial: https://elibrary.asabe.org/abstract.asp?aid=36431. Cópia consultada: https://faculty.uobasrah.edu.iq/uploads/teaching/1722757166.pdf. Acesso em: 22 dez. 2026.

[14] GASSEN, J. R. F.; ALONÇO, A. dos S.; BAUMHARDT, U. B.; BELLÉ, M. P.; BONOTTO, G. J. **Resistência específica à tração na operação de escarificação do solo em camadas de forma simultânea**. Revista Brasileira de Engenharia Agrícola e Ambiental, v. 18, n. 1, p. 116-124, 2014. DOI: 10.1590/S1415-43662014000100015. Disponível em: https://www.scielo.br/j/rbeaa/a/kksh9pFW5fq4ThDbtn5RYyj/?lang=pt. Acesso em: 22 dez. 2026.

[15] ARVIDSSON, J.; HILLERSTRÖM, O. **Specific draught, soil fragmentation and straw incorporation for different tine and share types**. Soil and Tillage Research, v. 111, n. 2, p. 154-163, 2010. DOI: 10.1016/j.still.2010.07.003. Disponível em: https://doi.org/10.1016/j.still.2010.07.003. Acesso em: 22 dez. 2026. Valores do resumo: 65 kN/m² para aiveca, 140 kN/m² para haste rígida, 98 kN/m² para haste vibratória e 65 kN/m² para asa, em solo argiloso.

[16] OKOKO, P.; AJAV, E. A. **Determination of Draft Force for a 3-bottom Disc Plough Under Sandy Loam Soil Conditions**. American Journal of Agricultural and Biological Sciences, v. 15, p. 60-67, 2020. DOI: 10.3844/ajabssp.2020.60.67. Disponível em: https://thescipub.com/pdf/ajabssp.2020.60.67.pdf. Acesso em: 22 dez. 2026.

[17] OKOKO, P.; AJAV, E. A.; OLOSUNDE, W. A. **Draft and power requirements for some tillage implements operating in clay loam soil**. Agricultural Engineering International: CIGR Journal, v. 20, n. 1, p. 95-102, 2018. Disponível em: https://cigrjournal.org/index.php/Ejounral/article/download/4563/2699. Acesso em: 22 dez. 2026.

[18] EUROSTAT. **Agri-environmental indicator: tillage practices**. Statistics Explained, dados de 2023, extraídos em dezembro de 2026. Disponível em: https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Agri-environmental_indicator_-_tillage_practices. Acesso em: 22 dez. 2026.

[19] IRRI RICE KNOWLEDGE BANK. **The use of 2-wheel tractors**. Disponível em: http://www.knowledgebank.irri.org/ericeproduction/Tractors/2wheel.htm. Acesso em: 22 dez. 2026.

[20] Para o uso histórico do arado de disco de arrasto na Austrália antes da adoção do plantio direto nos anos 1980, ver GRDC. **Soil inversion by ploughing**. 2024. Disponível em: https://grdc.com.au/__data/assets/pdf_file/0024/602457/soil-inversion-by-ploughing-grdc-241121.pdf. Acesso em: 22 dez. 2026. O PDF bloqueou leitura automatizada no momento da consulta; a informação foi confirmada por trecho indexado do próprio documento.
