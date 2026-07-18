import fetchNui from "./fetchNui";
import useColors, { applyColor } from "./useColors";
import { theme as themeState } from "./theme";

/**
 * Busca o tema no resource "vrp" e aplica as variáveis CSS no `:root`, derivando
 * --from/--to do matiz da cor principal e um tom de hover. `grayscaleCheck`
 * liga o modo cinza; `variable` grava o valor cru em `theme` (ex.: o mapa de
 * veículos). Quando o fetch falha, usa defaults da própria config.
 *
 * @param {Record<string, { rgb?: boolean, fromTo?: boolean, hover?: boolean, grayscaleCheck?: boolean, variable?: string, default?: any }>} config
 */
export default async function registerTheme(config) {
  const { rgbToHsl } = useColors;

  let response = await fetchNui("Theme", {}, "vrp");
  if (!response) {
    response = {
      main: "#5865f2",
      mainText: "#ffffff",
      ...Object.fromEntries(
        Object.entries(config).map(([key, conf]) => [key, conf.default]),
      ),
    };
  }

  const baseFrom = rgbToHsl(18, 4, 2);
  const baseTo = rgbToHsl(31, 6, 3);
  const resourceName =
    typeof GetParentResourceName === "function"
      ? GetParentResourceName()
      : "nui-fallback";

  const getDeep = (obj, path) =>
    path.reduce(
      (acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined),
      obj,
    );

  for (const key in config) {
    const conf = config[key];
    if (!conf) continue;
    const parts = key.split("-");
    let value = getDeep(response, parts);

    if (conf.rgb && parts[0] && response.scripts?.[resourceName]?.[parts[0]]) {
      const scriptValue = getDeep(response.scripts[resourceName], parts);
      if (typeof scriptValue === "string") value = scriptValue;
    }

    if (value === undefined || value === null || value === "")
      value = conf.default;
    if (key === "main") {
      const customColor = localStorage.getItem("races-color");
      if (customColor) value = customColor;
    }
    if (conf.variable) themeState.value[conf.variable] = value;
    if (typeof value !== "string") continue;

    applyColor(key, value, conf, baseFrom, baseTo);
  }
}
