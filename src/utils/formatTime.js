/**
 * Formata segundos em `mm:ss` (com zero à esquerda).
 * @param {number} seconds
 * @returns {string}
 */
export default function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m < 10 ? "0" + m : m}:${s < 10 ? "0" + s : s}`;
}
