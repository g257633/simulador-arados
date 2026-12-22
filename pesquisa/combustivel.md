# Consumo de diesel nos cinco tipos de preparo do solo

**Data da pesquisa:** 22/12/2026  
**Objetivo:** complementar o relatório de arados com dados de diesel para o painel do simulador: L/ha, L/h, consumo específico do motor em função da carga, densidade do diesel e fórmula de cálculo.

## Resposta curta

Não existe um número único de diesel por hectare para cada tipo de arado. O mesmo implemento pode variar de 15 a 35 L/ha conforme profundidade, textura, umidade, largura, velocidade, regulagem e potência. Para o painel, o mais defensável é:

1. Usar **L/ha** como checagem principal, porque ele já embute a capacidade de trabalho.
2. Calcular **L/h** pela potência do motor, pela carga e pelo consumo específico, não por um valor fixo.
3. Tratar o consumo específico como função da carga: em carga alta fica perto de **245 a 265 g/kWh na base do motor**; em carga baixa sobe muito.

| Tipo | Faixa usual de diesel (L/ha) | Valor central sugerido (L/ha) | L/h de exemplo (condição do ensaio) | Fontes principais |
|---|---|---|---|---|
| **Arado de aiveca** | 15 a 35 | **25** | 8,7 a 10,6 L/h (105 cv, 3 corpos, 1,1 m, 20 cm, 4,7 a 7,4 km/h); 7,7 a 11,3 L/h (75 cv, 2 corpos, 0,9 m, 20 a 30 cm) | [1], [4], [5], [8] |
| **Arado de discos** | 15 a 29 | **22** | 10,6 a 12,0 L/h (105 cv, 4 discos, 1,4 m, 20 cm, 5,6 a 7,3 km/h) | [1], [4], [8] |
| **Escarificador** | 15 a 21 | **17** | 20,7 a 25,9 L/h (134 kW, 11 hastes, 3,3 m, 30 cm, 4,5 a 6 km/h); 10,8 a 12,8 L/h (105 cv, 5 hastes, 2,25 m, 28 cm) | [1], [2], [8] |
| **Enxada rotativa** | 23 a 26 em trator de 1,9 a 2,0 m e 8 a 15 cm; 8 a 9 em microtrator de 1 m e 12 cm | **25** em trator; **8,5** em microtrator | 17,5 a 30,3 L/h (82 kW, 1,9 a 2,0 m, 8 a 15 cm, 4,6 a 8,7 km/h); 1,5 a 2,1 L/h no microtrator de 16 cv | [6], [7] |
| **Subsolador** | 22 a 27 em 30 a 50 cm; cerca de 15 em 28 cm | **24** em subsolagem profunda | 21,9 a 24,8 L/h (134 kW, 5 hastes, 2,25 m, 40 cm, 5,1 a 6 km/h); 10,9 a 12,0 L/h (76,5 kW, 3 hastes, 2,1 m, 31 cm, 2,1 a 2,3 km/h) | [1], [2], [3] |

**Atenção:** as faixas juntam ensaios com tratores, larguras e profundidades diferentes. Elas servem para dar ordem de grandeza e para checar o resultado da fórmula. Não são uma comparação de eficiência entre implementos.

## 1. Como li os números

- **L/ha é uma medida de área.** Depende da largura, da velocidade e da profundidade. Serve bem para o painel e para comparar sistemas, desde que as condições sejam parecidas.
- **L/h é uma medida instantânea.** Depende da potência exigida no momento. Um arado de 2 m consome mais L/h que um de 1 m, mas pode consumir menos L/ha se trabalhar mais rápido ou mais largo.
- **Conversão entre os dois:** `L/ha = (L/h) ÷ (ha/h)`. A capacidade efetiva é `ha/h = largura (m) × velocidade (km/h) × eficiência de campo ÷ 10`.
- **Eficiência de campo:** usei 0,75 nos exemplos, valor usual para preparo primário. Se o simulador tiver eficiência própria, use a dele. A conta de L/h não depende desse fator; só a conversão para L/ha.
- **Medido e calculado:** os valores de L/ha e L/h abaixo vêm de ensaios com fluxômetro ou medição de tanque. Onde derivei L/h a partir de L/ha e da capacidade, está marcado como derivado. Os valores de consumo específico em g/kWh vêm de modelo ASABE e de teste Nebraska, não de uma medição de cada arado.

### 1.1 Base experimental usada

| Estudo | Local e solo | Trator | Implemento e condições | Consumo |
|---|---|---|---|---|
| Ramos (2023) [1] | Sinop-MT, solo argiloso, 17,8 a 19,2% de umidade | 105 cv | Aiveca de 3 corpos, 1,1 m, 20 cm, 4,7 a 7,4 km/h | 15,5 a 22,5 L/ha (média 19,5); 8,7 a 10,6 L/h corrigidos |
| Ramos (2023) [1] | Idem | 105 cv | Arado de discos de 4 discos, 1,4 m, 20 cm, 5,6 a 7,3 km/h | 15,5 a 18,1 L/ha (média 17,1); 10,6 a 12,0 L/h corrigidos |
| Ramos (2023) [1] | Idem | 105 cv | Subsolador de 5 hastes, 2,25 m, 28 cm, 4,3 a 5,1 km/h, classificado como escarificação pela profundidade | 14,9 a 15,1 L/ha; 10,8 a 12,8 L/h corrigidos |
| Fiorese et al. (2019) [2] | Sinop-MT, Latossolo | 134 kW (182 cv), 4x2 TDA | Escarificador de 11 hastes, 3,3 m, 30 cm, 4,5 a 6 km/h | 16,4 a 17,4 L/ha; 20,7 a 25,9 L/h |
| Fiorese et al. (2019) [2] | Idem | 134 kW | Subsolador de 5 hastes, 2,25 m, 40 cm, 5,1 a 6 km/h | 22,9 a 24,1 L/ha; 21,9 a 24,8 L/h |
| Salvador et al. (2008) [3] | Botucatu-SP, Nitossolo Vermelho argiloso | 76,5 kW na TDP | Subsolador de 3 hastes parabólicas com ponteiras aladas, 2,1 m, 31,2 cm, 2,1 a 2,3 km/h | 22,48 a 26,95 L/ha; 10,9 a 12,0 L/h derivados de L/ha e da capacidade |
| Fathollahzadeh et al. (2009) [4] | Karaj, Irã, solo argilo-arenoso, 18,35% de umidade | 72,3 kW | Arado de discos de 3 discos, 1,4 m, 15, 25 e 30 cm, 3 km/h | 19,67 a 28,65 L/ha (média 24,3; o artigo arredonda para 24) |
| Silva et al. (2014) [5] | Anápolis-GO, Latossolo Vermelho | 75 cv | Aiveca de 2 corpos, 0,9 m, 20 e 30 cm, 3,4 a 6,6 km/h | 7,66 a 11,26 L/h; média de 7,70 L/h a 20 cm e 10,12 L/h a 30 cm |
| Lacerda et al. (2014) [6] | Santa Teresa-ES, solo com 63% de argila | Microtrator de 16 cv a diesel | Enxada rotativa de 1,0 m, 12 cm, 1,76 a 2,65 km/h | 8,07 a 8,36 L/ha; 1,48 a 2,14 L/h |
| Hamid (2024) [7] | Iraque, solo argilo-siltoso | 82 kW (110 cv), 2000 rpm | Enxada rotativa de 1,92 a 2,0 m, 8 e 15 cm, 4,6 e 8,7 km/h | 23,44 a 26,28 L/ha (média geral 24,87); 17,5 a 30,3 L/h derivados |

### 1.2 Duas ressalvas de leitura

- **Fathollahzadeh et al. (2009) [4]** tem uma inconsistência de unidade: o texto e o resumo dizem L/ha, mas a equação de regressão e a conclusão aparecem como L/h. Os valores de 19,67, 24,72 e 28,65 fazem sentido como L/ha para um arado de 3 discos a 3 km/h; usei os valores em L/ha e não usei a equação de regressão. A inconsistência está registrada para quem for citar o artigo.
- **Embrapa (2007) [8], Tabela 3**, traz 1,4 a 2,8 L/ha para enxada rotativa. Não usei esse valor: ele é coerente com a energia na TDP calculada (3,7 a 7,4 kWh/ha), mas fica muito abaixo de todos os ensaios de campo que encontrei (8 a 26 L/ha) e não encontrei a memória de cálculo completa. Para o painel, os ensaios de campo são mais defensáveis.

## 2. Faixas por tipo de preparo

### 2.1 Arado de aiveca

**Faixa adotada:** 15 a 35 L/ha. **Valor central para o painel:** 25 L/ha.

- Em solo argiloso de Mato Grosso, com 3 corpos, 1,1 m e 20 cm, o ensaio de Ramos (2023) deu 15,5 a 22,5 L/ha, com média de 19,5 L/ha, e 8,7 a 10,6 L/h [1].
- Em Latossolo Vermelho de Goiás, com 2 corpos, 0,9 m e 20 a 30 cm, Silva et al. (2014) mediram 7,66 a 11,26 L/h [5]. O valor mais alto ocorreu a 30 cm; a profundidade é o fator mais forte.
- Estudos de campo compilados por Fathollahzadeh et al. (2009) [4] para arado de aiveca na Croácia, Turquia, África do Sul e Japão ficaram entre 23 e 34,45 L/ha. São valores de solos e tratores diferentes, mas ajudam a mostrar que 20 cm é mais leve que 30 cm.
- A Tabela 3 da Embrapa (2007) [8] estima 13,1 a 30,0 L/ha para arado de disco ou aiveca, dependendo da resistência do solo. É uma estimativa de energia, não uma medição direta.
- Em trabalho mais pesado, com 4 a 6 corpos, 30 cm ou solo argiloso, o valor deve ficar no topo da faixa, 25 a 34 L/ha. Em aração de 20 cm em solo médio, 18 a 22 L/ha é mais realista.

**Para o painel:** use 25 L/ha como padrão; se o simulador reduzir a profundidade para 20 cm, reduza para cerca de 20 L/ha; se aumentar para 30 cm em solo argiloso, suba para 28 a 32 L/ha.

### 2.2 Arado de discos

**Faixa adotada:** 15 a 29 L/ha. **Valor central para o painel:** 22 L/ha.

- No ensaio de Ramos (2023), com 4 discos, 1,4 m e 20 cm em solo argiloso, o consumo ficou em 15,5 a 18,1 L/ha, com média de 17,1 L/ha, e 10,6 a 12,0 L/h [1].
- No Irã, com 3 discos, 1,4 m e 3 km/h em solo argilo-arenoso, Fathollahzadeh et al. (2009) mediram 19,67 L/ha a 15 cm, 24,72 L/ha a 25 cm e 28,65 L/ha a 30 cm, média de 24 L/ha [4].
- A Embrapa (2007) registra 25,7 L/ha para arado de discos em condição brasileira, valor de levantamento clássico citado por Hoogmoed e Derpsch (1985) [8].
- Fathollahzadeh et al. (2009) também citam Kheiralla et al. (2007): 20,6 e 22,7 L/ha para um arado de 3 discos em 17,4 e 23,4 cm [4].
- O disco costuma consumir um pouco menos que a aiveca em condições leves, mas em solo duro, seco ou com obstáculos pode se aproximar da aiveca porque exige mais patinagem e mais potência.

**Para o painel:** use 22 L/ha como padrão; 17 a 20 L/ha em solo médio a 20 cm e 25 a 29 L/ha em solo argiloso, seco ou a 30 cm.

### 2.3 Escarificador

**Faixa adotada:** 15 a 21 L/ha. **Valor central para o painel:** 17 L/ha.

- Fiorese et al. (2019), com 11 hastes, 3,3 m, 30 cm e trator de 134 kW, mediram 16,4 a 17,4 L/ha e 20,7 a 25,9 L/h [2].
- Ramos (2023), com 5 hastes a 28 cm, mediu 14,9 a 15,1 L/ha e 10,8 a 12,8 L/h corrigidos [1]. Apesar de ser um subsolador, a autora classificou a operação como escarificação pela profundidade.
- A Embrapa (2007), Tabela 2, cita 17,1 a 20,6 L/ha para quatro escarificadores em levantamento clássico, e a Tabela 3 estima 8,9 a 20,0 L/ha conforme a resistência do solo [8].
- O valor de 8,9 L/ha é de solo de baixa resistência e não deve ser o padrão; em condições normais de campo, 15 a 21 L/ha é a faixa mais útil.

**Para o painel:** use 17 L/ha como padrão; 15 L/ha em solo solto ou raso e 20 a 21 L/ha em solo compactado, argiloso ou a 30 cm.

### 2.4 Enxada rotativa

**Faixa adotada:** 23 a 26 L/ha em trator de 1,9 a 2,0 m e 8 a 15 cm; 8 a 9 L/ha em microtrator de 1 m e 12 cm. **Valor central:** 25 L/ha no trator e 8,5 L/ha no microtrator.

- Hamid (2024), com trator de 82 kW, enxadas de 1,92 e 2,0 m, 8 e 15 cm, 4,6 e 8,7 km/h, mediu 23,44 a 26,28 L/ha, com média geral de 24,87 L/ha [7].
- As médias por fatores foram: 23,44 L/ha a 8,7 km/h e 26,28 L/ha a 4,6 km/h; 23,53 L/ha a 8 cm e 26,19 L/ha a 15 cm. As facas em L consumiram 24,33 L/ha e as em C, 25,40 L/ha [7].
- Abou Zaid e Al-ashry (2006), citados por Hamid (2024) [7], registraram 24,08 L/ha para uma enxada de 1,75 m e trator de 62 cv.
- Em microtrator de 16 cv, 1,0 m e 12 cm, Lacerda et al. (2014) mediram 8,07 a 8,36 L/ha e 1,48 a 2,14 L/h [6]. É um equipamento muito menor; não compare esse valor com o trator de 82 kW sem ajustar potência e largura.
- **Não encontrei** uma série de L/ha para enxada rotativa de 1,5 a 2,0 m a 20 cm com trator de 30 a 50 cv. O ensaio da UFV (2013), com 2,0 m e 20 cm, mediu consumo específico de 0,13 kg/kWh normalizado pela potência nominal, mas não publicou L/h ou L/ha de forma direta e a unidade não é uma SFC de motor convencional. Por isso, a faixa de 23 a 26 L/ha vale para 8 a 15 cm; a 20 cm o consumo tende a subir, e o valor de 25 L/ha do painel deve ser tratado como estimativa para profundidade intermediária.

**Para o painel:** use 25 L/ha para enxada tratorizada de 1,5 a 2,0 m em 8 a 15 cm; 8,5 L/ha para microtrator de 1 m; se o modelo tiver profundidade de 20 cm, aumente a faixa para 28 a 32 L/ha como extrapolação, não como dado medido.

### 2.5 Subsolador

**Faixa adotada:** 22 a 27 L/ha em 30 a 50 cm; cerca de 15 L/ha em 28 cm. **Valor central:** 24 L/ha em subsolagem profunda.

- Fiorese et al. (2019), com 5 hastes, 2,25 m, 40 cm e trator de 134 kW, mediram 22,9 a 24,1 L/ha e 21,9 a 24,8 L/h [2].
- Salvador et al. (2008), com 3 hastes parabólicas aladas, 2,1 m, 31,2 cm e trator de 76,5 kW, mediram 22,48 a 26,95 L/ha [3]. A potência de 76,5 kW na TDP e a velocidade de 2,1 a 2,3 km/h mostram o quanto a subsolagem é lenta e cara.
- Ramos (2023), com 5 hastes a 28 cm, mediu 14,9 a 15,1 L/ha [1]. A profundidade menor explica a diferença; a autora classificou como escarificação.
- Fiorese et al. (2019) citam ainda 27 L/ha para subsolagem a 0,5 m [2].
- A faixa de potência por haste do CETAB+ (50 cv a 30 cm, 75 cv a 40 cm e 125 cv a 50 cm) ajuda a explicar por que 40 a 50 cm consome muito mais que 28 cm; o trabalho por hectare cresce com a profundidade e com a potência exigida.

**Para o painel:** use 24 L/ha em 30 a 50 cm e 15 L/ha em 28 cm; se o simulador trabalhar com 50 cm em solo compactado, use 27 a 30 L/ha.

## 3. Consumo específico do trator e efeito da carga

### 3.1 Modelo ASABE D497.7

A norma ASABE D497.7 (R2025), seção 3.3.3, modela o consumo específico volumétrico de tratores e colhedoras a diesel assim [9], [10]:

**SFC_PTO = (0,22 + 0,096 ÷ X) × PTM**

onde:

- **SFC_PTO** = consumo específico por kWh de TDP equivalente, em L/kWh;
- **X** = potência de TDP exigida pela operação ÷ potência máxima de TDP disponível, ou seja, a fração de carga entre 0,2 e 1,0;
- **PTM** = multiplicador de acelerador parcial. Em acelerador pleno, PTM = 1. Para acelerador reduzido: **PTM = 1 − (N − 1) × (0,45X − 0,877)**, com **N = rotação parcial ÷ rotação plena** [10].

A ASABE indica que a equação é calibrada com dados de Nebraska Tractor Test Laboratory de 1980 a 2005 e vale acima de 20% de carga [10]. Ela é empírica: tratores modernos de injeção eletrônica podem ficar um pouco abaixo, mas o modelo é uma referência pública e citável para o simulador.

Com **PTM = 1**, densidade do diesel **840 g/L** e relação aproximada **P_TDP = 0,90 × P_motor** (PTO igual a 90% da potência líquida do volante), os valores ficam. Como a relação entre P_TDP e P_motor é praticamente constante, a fração X de carga na TDP é numericamente igual à fração de carga no motor quando ambas são referidas aos valores nominais.

| Carga X | SFC na base TDP (L/kWh) | SFC na base TDP (g/kWh) | SFC na base motor (g/kWh) | Consumo de um trator com 100 kW de motor nominal (L/h) |
|---|---|---|---|---|
| 100% | 0,316 | 265 | 239 | 28,4 |
| 90% | 0,327 | 274 | 247 | 26,5 |
| 75% | 0,348 | 292 | 263 | 23,5 |
| 50% | 0,412 | 346 | 311 | 18,5 |
| 25% | 0,604 | 507 | 457 | 13,6 |

**Como usar os valores:**

- **Na base da TDP:** use 0,316 a 0,348 L/kWh (265 a 292 g/kWh) em carga alta de 75 a 100%; use **290 g/kWh** como típico de estimativa em 75 a 80% de carga.
- **Na base do motor:** multiplicando a base TDP por 0,90, fica 239 a 263 g/kWh em carga alta; use **260 g/kWh** como típico de estimativa em 75 a 80% de carga.
- Em carga de 50%, a base motor sobe para cerca de 311 g/kWh; em 25%, cerca de 457 g/kWh. A 25% de carga, o trator gasta mais combustível por kWh útil porque as perdas fixas do motor pesam mais.
- Abaixo de 20% de carga, a equação não deve ser usada. Para marcha lenta, o painel precisa de um consumo de marcha lenta separado; no teste Nebraska 1755, um trator de 56 hp na TDP consumia cerca de 4 L/h em marcha lenta alta (praticamente sem carga) a 2.595 rpm [11]. É um exemplo, não uma regra para todos os motores.

### 3.2 Teste Nebraska 1755 como checagem real

O teste 1755 do Nebraska Tractor Test Laboratory ensaiou um John Deere 5310 a diesel em 1998, com densidade de combustível de 0,849 kg/L [11]. Na tomada de potência, a potência e o consumo variaram assim:

| Carga aproximada | Potência na TDP (kW) | Consumo específico (kg/kWh) | Consumo (L/h) |
|---|---|---|---|
| 100% | 41,72 | 0,265 | 13,01 |
| 88% | 36,77 | 0,281 | 12,19 |
| 67% | 27,86 | 0,308 | 10,10 |
| 45% | 18,81 | 0,369 | 8,18 |
| 23% | 9,49 | 0,560 | 6,25 |

A tabela confirma a tendência do modelo: o consumo específico sobe de 265 g/kWh a plena carga para 560 g/kWh a 23% de carga, enquanto o consumo horário absoluto cai de 13,01 para 6,25 L/h. O ponto importante para o painel é que **L/h não cai na mesma proporção que a carga**: a 23% de carga o trator ainda queima quase metade do combustível de plena carga.

### 3.3 Relação com a potência na barra de tração

O relatório de arados usa:

- **P_barra = F_t × v ÷ 3,6**;
- **P_TDP = P_barra ÷ η_t**, com η_t de 0,50 a 0,70, dependendo do tipo de solo e das condições;
- **P_motor ≈ P_TDP ÷ 0,90**, para estimativa do motor.

Na prática:

- Se o simulador já tem **P_TDP**, use **X = P_TDP ÷ P_TDP_nom** e a SFC na base TDP.
- Se o simulador tem **P_barra**, converta para P_TDP com η_t antes de usar a SFC.
- Se o simulador tem **P_motor**, converta para P_TDP com 0,90 ou use a coluna de SFC na base motor.
- **Não misture** P_motor com SFC na base TDP, nem P_TDP com SFC na base motor. Isso gera erros de 10% ou mais.

## 4. Fórmula para o painel

### 4.1 Fórmula simples, com densidade e consumo específico em g/kWh

A fórmula pedida é:

**Q (L/h) ≈ P_nom_motor (kW) × X × sfc_motor (g/kWh) ÷ ρ (g/L)**

onde:

- **Q** = consumo de diesel em L/h;
- **P_nom_motor** = potência nominal do motor em kW (não a potência na barra);
- **X** = carga do motor como fração da potência nominal (0,2 a 1,0; 0,75 para 75%);
- **sfc_motor** = consumo específico na base do motor, em g/kWh, para a carga X;
- **ρ** = densidade do diesel em g/L; use **840 g/L** como valor nominal;
- **Conferência de unidades:** (g/kWh) × kW = g/h; g/h ÷ (g/L) = L/h;
- Se **P_atual** já for a potência entregue no momento (por exemplo, 75 kW), não multiplique por X de novo: **Q = P_atual × sfc_motor ÷ ρ**.

**Valores típicos de sfc_motor:**

- 75 a 90% de carga: **247 a 263 g/kWh**; use **260 g/kWh** para estimativa rápida.
- 50% de carga: cerca de **311 g/kWh**.
- 25% de carga: cerca de **457 g/kWh**.
- 100% de carga: cerca de **239 g/kWh** na base motor (265 g/kWh na base TDP).

**Equivalência com a ASABE D497.7:** se quiser que a SFC varie com a carga sem tabela, use

**sfc_motor(X) = (0,22 + 0,096 ÷ X) × 0,90 × ρ** (g/kWh),

com ρ em g/L. Para X = 0,75 e ρ = 840, isso dá 263 g/kWh. Se usar a base TDP, omita o fator 0,90 e use **SFC_PTO(X) = 0,22 + 0,096 ÷ X** em L/kWh.

### 4.2 Fórmula direta com a potência da TDP

Se o simulador já calcula a potência de TDP, a forma mais curta e menos sujeita a erro é:

**Q (L/h) = P_TDP_nom (kW) × (0,22 × X + 0,096) × PTM**

com **X = P_TDP ÷ P_TDP_nom** e **PTM = 1** em acelerador pleno. Essa expressão é algebricamente igual a **P_TDP_nom × X × SFC_PTO(X)**, com SFC_PTO em L/kWh. Ela não precisa de densidade porque a ASABE D497.7 já devolve volume em litros.

### 4.3 Da potência ao consumo por hectare

**Capacidade efetiva:** `C_ef (ha/h) = B (m) × v (km/h) × η_f ÷ 10`

**Consumo por área:** `L/ha = Q (L/h) ÷ C_ef (ha/h)`

Se o painel mostra L/ha, use η_f de 0,70 a 0,80 para preparo primário. O valor de L/h não depende de η_f; o L/ha sim. Os L/ha dos ensaios citados já incluem a eficiência adotada por cada autor: Ramos (2023) usou 0,75 e Fiorese et al. (2019) usaram 0,80.

### 4.4 Exemplo numérico checado

**Cenário:** trator com potência nominal de **100 kW no motor**, operando a **75% de carga**, com arado de aiveca de **2,0 m** de largura, a **6 km/h**, eficiência de campo de **0,75**, diesel com **840 g/L**.

1. **Potência nominal na TDP:** P_TDP_nom = 0,90 × 100 = **90 kW**.
2. **Potência na TDP exigida:** P_TDP = 0,75 × 90 = **67,5 kW**; X = 0,75.
3. **SFC na base TDP:** 0,22 + 0,096 ÷ 0,75 = **0,348 L/kWh**; em massa, 0,348 × 840 = **292 g/kWh na TDP**.
4. **SFC na base motor:** 292 × 0,90 = **263 g/kWh no motor**.
5. **Consumo horário pela fórmula da densidade:** Q = 100 × 0,75 × 263 ÷ 840 = **23,48 L/h**.
6. **Checagem pela fórmula direta da TDP:** Q = 90 × (0,22 × 0,75 + 0,096) = 90 × 0,261 = **23,49 L/h**. As duas contas concordam.
7. **Capacidade efetiva:** C_ef = 2,0 × 6 × 0,75 ÷ 10 = **0,90 ha/h**.
8. **Consumo por hectare:** 23,49 ÷ 0,90 = **26,1 L/ha**.
9. **Checagem com SFC fixa de 260 g/kWh:** 100 × 0,75 × 260 ÷ 840 = **23,21 L/h**, ou 25,8 L/ha. Diferença de 1,2% em relação ao modelo com SFC variável.

O resultado de **26,1 L/ha** fica dentro da faixa de aiveca de 15 a 35 L/ha e próximo do centro de 25 L/ha. É uma checagem de ordem de grandeza, não uma garantia: a condição real de solo e de regulagem manda no consumo.

### 4.5 Erros comuns que o painel deve evitar

- **Multiplicar por carga duas vezes.** Se a potência informada já é a potência atual, não multiplique de novo por X.
- **Usar a SFC na base TDP com potência do motor.** A conta fica cerca de 10% baixa. Use a base compatível.
- **Usar L/ha de um ensaio em condição diferente.** 15 L/ha de subsolador raso não serve para subsolagem de 40 cm.
- **Esquecer a eficiência de campo.** Só afeta L/ha, mas pode mudar o resultado em 20 a 30%.
- **Usar a equação ASABE abaixo de 20% de carga.** Para marcha lenta, use um consumo de marcha lenta separado.
- **Tratar 840 g/L como constante perfeita.** A densidade varia com o tipo de diesel, o teor de biodiesel e a temperatura.

## 5. Densidade do diesel e conversões

- **Diesel S10 (óleo diesel A S10):** massa específica de **815 a 850 kg/m³ a 20 °C**, segundo a Petrobras e a especificação ANP aplicável [12], [13].
- **Valor para o simulador:** **840 g/L = 840 kg/m³ = 0,84 kg/L**. Fica dentro da faixa e simplifica a conta.
- **Diesel B (com biodiesel):** é uma mistura de diesel A com biodiesel, então a massa específica varia com o teor de mistura. Se o painel precisa de precisão alta, use a densidade medida do combustível, a especificação do lote ou a resolução ANP vigente [13].
- **Conversões:**
  - `1 L ≈ 0,84 kg` com ρ = 840 g/L;
  - `1 kg/kWh = 1.000 g/kWh`;
  - `1 L/kWh = 840 g/kWh` com ρ = 840 g/L;
  - `1 kW = 1,3596 cv`; `1 cv = 0,7355 kW`;
  - prefira guardar L/ha no painel e converter para L/h só na exibição, usando a capacidade efetiva.

## 6. Valores sugeridos para o painel

| Tipo | L/ha padrão | L/ha em condição mais leve | L/ha em condição mais pesada | SFC típica na base motor |
|---|---|---|---|---|
| Aiveca | 25 | 18 a 20 (20 cm, solo médio) | 28 a 32 (30 cm, solo argiloso) | 260 g/kWh a 75 a 80% de carga |
| Discos | 22 | 17 a 18 (20 cm, solo médio) | 26 a 29 (solo duro ou 30 cm) | 260 g/kWh |
| Escarificador | 17 | 15 (solo solto ou raso) | 20 a 21 (compactado ou 30 cm) | 260 g/kWh |
| Enxada rotativa | 25 (trator de 1,5 a 2,0 m, 8 a 15 cm) | 8,5 (microtrator de 1 m e 12 cm) | 28 a 32 (extrapolação para 20 cm) | 260 g/kWh |
| Subsolador | 24 (30 a 50 cm) | 15 (28 cm) | 27 a 30 (50 cm, solo compactado) | 260 g/kWh |

**Regra prática:** o valor de L/ha da tabela serve para checar a conta; o valor de L/h deve sair da fórmula com a potência e a carga do momento. Se os dois divergirem mais de 30%, provavelmente a profundidade, a largura ou a carga usada no modelo não corresponde ao valor de L/ha.

## 7. Limitações e o que não encontrei

1. **Não existe um censo internacional de L/ha por tipo de arado.** Os valores vêm de ensaios com solos, tratores e profundidades diferentes. A faixa de 15 a 35 L/ha para aiveca não é uma lei; é o intervalo que encontrei.
2. **Não encontrei uma série de L/ha para enxada rotativa de 1,5 a 2,0 m a 20 cm com trator de 30 a 50 cv.** Os ensaios que achei têm 8 a 15 cm em trator de 82 kW ou 12 cm em microtrator. O valor de 28 a 32 L/ha para 20 cm é uma extrapolação marcada, não um dado medido.
3. **A Tabela 3 da Embrapa para enxada rotativa (1,4 a 2,8 L/ha) não foi usada.** Ela destoa dos ensaios de campo e não encontrei a memória de cálculo. Fica registrada como inconsistência.
4. **Fathollahzadeh et al. (2009) troca L/ha por L/h em uma equação e na conclusão.** Usei os valores de L/ha do texto e do resumo; a inconsistência está documentada.
5. **O modelo ASABE D497.7 é baseado em testes Nebraska de 1980 a 2005.** Motores modernos de injeção eletrônica podem ter consumo específico menor; use o modelo como estimativa pública, não como promessa de precisão.
6. **O fator P_TDP/P_motor = 0,90 é aproximado.** Depende de transmissão, arrefecimento e acessórios. Para um trator específico, use o dado do fabricante ou do teste Nebraska.
7. **A densidade do diesel B varia com o teor de biodiesel.** 840 g/L é um valor nominal para o S10; para o combustível real, meça ou consulte a especificação do lote.
8. **A conversão para L/ha depende da eficiência de campo.** Usei 0,75 nos exemplos. O painel deve permitir ajustar η_f e a largura efetiva.

## 8. Fontes

[1] RAMOS, A. C. M. **Desempenho operacional e energético de diferentes operações para preparo de solo no município de Sinop-MT**. 2023. 51 p. Trabalho de Conclusão de Curso (Engenharia Agrícola e Ambiental), Universidade Federal de Mato Grosso, Sinop, 2023. Disponível em: https://bdm.ufmt.br/bitstream/1/3693/1/TCC_2023_ALINE%20CRISTINA%20MARTINS%20RAMOS.pdf. Acesso em: 22 dez. 2026. (Tabelas 1 e 2: grades, subsolador raso, arado de discos e arado de aivecas.)

[2] FIORESE, D. A.; MACHADO, T. M.; ZANDONADI, R. S.; ARAÚJO, R. F. A. de; RICARDO, G. F. S.; SCHIMITT, J. S. Desempenho de um trator agrícola em operações de preparo de solo no estado de Mato Grosso. **Nativa**, Sinop, v. 7, n. 3, p. 288-295, 2019. DOI: 10.31413/nativa.v7i3.7554. Disponível em: https://periodicoscientificos.ufmt.br/ojs/index.php/nativa/article/view/7554. Acesso em: 22 dez. 2026. (Tabelas 1, 4 e 5: escarificador, subsolador, grades; consumo horário, específico por área e por barra.)

[3] SALVADOR, N.; BENEZ, S. H.; MION, R. L. Consumo de combustível na operação de subsolagem realizada antes e depois de diferentes sistemas de preparo periódico do solo. **Engenharia Agrícola**, Jaboticabal, v. 28, n. 2, p. 256-262, abr./jun. 2008. DOI: 10.1590/S0100-69162008000200006. Disponível em: http://www.scielo.br/j/eagri/a/bVkDDk5rQ8YVTkxBr8ByRrR/?lang=pt. Acesso em: 22 dez. 2026. (Tabelas 2, 3 e 5: consumo de subsolador em L/ha e g/kWh; velocidade.)

[4] FATHOLLAHZADEH, H.; MOBLI, H.; TABATABAIE, S. M. H. Effect of ploughing depth on average and instantaneous tractor fuel consumption with three-share disc plough. **International Agrophysics**, v. 23, p. 399-402, 2009. Disponível em: https://www.international-agrophysics.org/pdf-106461-37303?filename=Effect-of-ploughing-depth.pdf. Acesso em: 22 dez. 2026. (Valores de L/ha em 15, 25 e 30 cm; compilação de estudos de arado de aiveca; ressalva de unidade na equação de regressão.)

[5] SILVA, G. E. C. da; COUTO, R. F.; HOLTZ, V.; OLIVEIRA, D. G. de; REIS, E. F. dos. **Consumo de combustível e mobilização de um Latossolo Vermelho em operação com arado de aivecas**. In: XLIII Congresso Brasileiro de Engenharia Agrícola, Campo Grande, 2014. Disponível em: https://conbea14.sbea.org.br/2014/anais/R0484-1.pdf. Acesso em: 22 dez. 2026. (Tabelas 1 e 2: consumo horário em função de velocidade e profundidade.)

[6] LACERDA, E. das G.; FERNANDES, H. C.; SIMON, C. da P.; PETERLE, G.; SANTOS, L. N. dos. **Avaliação da demanda energética e custos de produção de um trator de rabiças em função das velocidades de deslocamento no preparo do solo**. In: XLIII Congresso Brasileiro de Engenharia Agrícola, Campo Grande, 2014. Disponível em: https://conbea14.sbea.org.br/2014/anais/R0081-3.pdf. Acesso em: 22 dez. 2026. (Tabela 1: microtrator de 16 cv com enxada rotativa de 1 m a 12 cm.)

[7] HAMID, A. A. A. Field comparison between two rotary plows under different speed and number of shares. **Tikrit Journal for Agricultural Sciences**, v. 24, n. 3, p. 85-101, 2024. DOI: 10.25130/tjas.24.3.8. Disponível em: https://www.tjas.org/article_382.html. Acesso em: 22 dez. 2026. (Tabela 2: consumo em L/ha; Lâmina L, Lâmina C, velocidade e profundidade; texto cita Abou Zaid e Al-ashry, 2006.)

[8] EMBRAPA MILHO E SORGO. **Manejo de solos: equipamentos para o manejo do solo**. Sistemas de Produção, 2, 3. ed., set. 2007. Autoria de Evandro Chartuni Mantovani. Disponível em: https://ainfo.cnptia.embrapa.br/digital/bitstream/item/77352/1/Equipamentos-manejo.pdf. Acesso em: 22 dez. 2026. (Tabela 2: consumo de implementos em L/ha; Tabela 3: energia na TDP e consumo calculado; ressalva sobre o valor de enxada rotativa.)

[9] ASABE. **ASAE D497.7 (R2025): Agricultural Machinery Management Data**. St. Joseph, Michigan: American Society of Agricultural and Biological Engineers, mar. 2011, revisão 2025. Página oficial: https://elibrary.asabe.org/abstract.asp?aid=36431. Acesso em: 22 dez. 2026. (Seção 3.3.3: SFC = (0,22 + 0,096/X) × PTM, em L/kWh.)

[10] SMITH, B. J. **Fuel Consumption Models for Tractors with Partial Drawbar Loads**. 2015. 71 p. Dissertação (Mestrado), University of Nebraska-Lincoln, Lincoln, 2015. Disponível em: https://digitalcommons.unl.edu/biosysengdiss/56/. Acesso em: 22 dez. 2026. (Reproduz a equação da ASABE D497.7 e o PTM; discussão sobre dados NTTL de 1980 a 2005.)

[11] NEBRASKA TRACTOR TEST LABORATORY. **Nebraska Tractor Test 1755: John Deere 5310 Diesel, 9 Speed**. Lincoln: University of Nebraska, 1998. Disponível em: https://digitalcommons.unl.edu/tractormuseumlit/2063/. Acesso em: 22 dez. 2026. (Tabela PTO: 41,72 kW a 0,265 kg/kWh e 13,01 L/h; valores em cargas parciais; densidade de 0,849 kg/L.)

[12] PETROBRAS. **Óleo diesel: o combustível que movimenta o país**. Disponível em: https://petrobras.com.br/quem-somos/oleo-diesel. Acesso em: 22 dez. 2026. (Massa específica do diesel S10 de 815 a 850 kg/m³ a 20 °C.)

[13] AGÊNCIA NACIONAL DO PETRÓLEO, GÁS NATURAL E BIOCOMBUSTÍVEIS (ANP). **ANP aprova resolução que altera especificações do óleo diesel**. 25 abr. 2024. Disponível em: https://www.gov.br/anp/pt-br/canais_atendimento/imprensa/noticias-comunicados/anp-aprova-resolucao-que-altera-especificacoes-do-oleo-diesel. Acesso em: 22 dez. 2026. (Resolução ANP nº 968/2024; especificações dos óleos diesel S10 e S500; o diesel B é uma mistura com biodiesel e por isso sua massa específica não é constante.)

[14] Relatório interno **pesquisa/arados.md** (seções 4.1 e 4.2): fórmulas de esforço de tração, potência na barra, potência na TDP, η_t de 0,50 a 0,70 e relação P_motor ≈ P_TDP ÷ 0,90. Disponível no workspace: `pesquisa/arados.md`.
