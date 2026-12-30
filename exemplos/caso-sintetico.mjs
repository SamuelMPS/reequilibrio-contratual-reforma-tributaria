// Caso sintético e fictício, só para conferir a instalação. Nenhum contrato real.
import { rebalanceContract, compararCargaEfetiva, classificarInstrumento } from '../src/contratos.mjs';

console.log(classificarInstrumento({ alteracaoTributaria: true }));

const r = rebalanceContract({ ano: 2027, mes: 3, contratantePublico: true, issPercent: 5,
  bdiOriginal: { ac: 0.04, s: 0.008, r: 0.01, g: 0.008, df: 0.012, l: 0.08, t: 0.0865 },
  bdiReequilibrado: { ac: 0.04, s: 0.008, r: 0.01, g: 0.008, df: 0.012, l: 0.08, t: 0.05 },
  indiceReajuste: 'IPCA', variacaoIndicePercent: 0,
  itens: [{ descricao: 'Serviço fictício', quantidade: 12, custoUnitarioBase: 10000 }] });
console.log('BDI original', r.bdiOriginalPercent, 'reequilibrado', r.bdiReequilibradoPercent);
console.log('Valor global', r.valorGlobalOriginal, '->', r.valorGlobalReequilibrado);
console.log(r.observacoesLegais);

console.log(compararCargaEfetiva({
  antes: { debitos: 8650, creditosAproveitaveis: 0, baseEconomica: 100000 },
  depois: { debitos: 6331, creditosAproveitaveis: 2000, baseEconomica: 100000 } })); // débito: 6,331% de 100 mil (compra pública geral)
