// CLASSES DE TEXTURA DO SOLO
// -----------------------------------------------------------------------------
// Valores do relatório (seção 4):
//  - F_i ASABE D497.5 (tabela 4.3), por implemento:
//      aiveca:        argiloso 1,00 | médio 0,70 | arenoso 0,45
//      escarificador: argiloso 1,00 | médio 0,85 | arenoso 0,65
//      subsolador:    argiloso 1,00 | médio 0,70 | arenoso 0,45
//  - k_eff da aiveca (tabela 4.2, derivado da ASABE): 5 / 7 / 8 km/h
//      arenoso: 35,1 / 40,6 / 44,0 kPa
//      médio:   54,6 / 63,1 / 68,5 kPa
//      argiloso:78,0 / 90,2 / 97,8 kPa
//  - Arado de discos: a ASABE D497.5 não traz coeficientes para disco de arado.
//    O relatório cita ensaios de campo: 8–13 kPa em solo franco-arenoso e
//    12–28 kPa em solo franco-argiloso. Para o simulador usamos os pontos médios
//    (arenoso 10,5 kPa e argiloso 20,0 kPa). O valor de "médio" (15,3 kPa) é
//    uma interpolação linear entre esses dois pontos médios — adaptação
//    declarada no README, porque o relatório não mediu essa classe para discos.
// -----------------------------------------------------------------------------

export const SOLO_PADRAO = 'medio';

export const SOLOS = {
  arenoso: {
    id: 'arenoso',
    nome: 'Arenoso',
    descricao: 'Grosseiro, leve e solto',
    fi: { aiveca: 0.45, escarificador: 0.65, subsolador: 0.45 },
    kEffDiscosKPa: 10.5,
    kEffAivecaTabela: { 5: 35.1, 7: 40.6, 8: 44.0 },
  },
  medio: {
    id: 'medio',
    nome: 'Médio',
    descricao: 'Franco ou argilo-arenoso',
    fi: { aiveca: 0.7, escarificador: 0.85, subsolador: 0.7 },
    kEffDiscosKPa: 15.3,
    kEffAivecaTabela: { 5: 54.6, 7: 63.1, 8: 68.5 },
  },
  argiloso: {
    id: 'argiloso',
    nome: 'Argiloso',
    descricao: 'Fino, pesado e coeso',
    fi: { aiveca: 1.0, escarificador: 1.0, subsolador: 1.0 },
    kEffDiscosKPa: 20.0,
    kEffAivecaTabela: { 5: 78.0, 7: 90.2, 8: 97.8 },
  },
};

export function listarSolos(registro = SOLOS) {
  return Object.values(registro);
}

export function obterSolo(id, registro = SOLOS) {
  return registro[id] || registro[SOLO_PADRAO];
}
