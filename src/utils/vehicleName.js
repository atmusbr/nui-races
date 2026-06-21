import { theme } from "@utils/theme";

/**
 * Resolve o nome de exibição de um veículo a partir do mapa `theme.vehicles`.
 * Cai no próprio modelo quando não há entrada.
 * @param {string} model
 * @returns {string}
 */
export default function vehicleName(model) {
  const entry = theme.value.vehicles?.[model];
  return entry ? entry.Name : model;
}
