/**
 * Formatadores numéricos reusados. Construir `Intl.NumberFormat` é caro; em
 * grids/listas o template chamaria o construtor por célula a cada render. Aqui
 * a instância é criada uma vez e reusada — saída idêntica, custo único.
 */
const numberFormatter = new Intl.NumberFormat("pt-BR");

/**
 * @param {number} value
 * @returns {string}
 */
export const formatNumber = (value) => numberFormatter.format(value);
