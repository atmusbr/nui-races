import { ref } from "vue";

/**
 * Estado global de tema fora da store de settings: `grayscale` (ativado quando a
 * cor principal é acromática) e `vehicles` (mapa modelo → dados, vindo do Theme).
 * É um ref simples compartilhado entre componentes, diretivas e utils.
 */
export const theme = ref({ grayscale: false, shadow: true, vehicles: {} });
