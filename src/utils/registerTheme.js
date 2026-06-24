import fetchNui from "./fetchNui";
import useColors from "./useColors";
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
  const { hexToRgb, rgbToHsl, hslToRgb, darkenColor } = useColors;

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
    if (conf.variable) themeState.value[conf.variable] = value;
    if (typeof value !== "string") continue;

    const rgb = hexToRgb(value);
    if (!rgb) continue;
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

    if (conf.rgb)
      document.documentElement.style.setProperty(
        `--${key}`,
        `${rgb.r} ${rgb.g} ${rgb.b}`,
      );
    if (conf.fromTo) {
      const from = hslToRgb(
        hsl.h,
        hsl.s === 0 ? hsl.s : baseFrom.s,
        baseFrom.l,
      );
      const to = hslToRgb(hsl.h, hsl.s === 0 ? hsl.s : baseTo.s, baseTo.l);
      document.documentElement.style.setProperty(
        "--from",
        `${from.r} ${from.g} ${from.b}`,
      );
      document.documentElement.style.setProperty(
        "--to",
        `${to.r} ${to.g} ${to.b}`,
      );
    }
    if (conf.grayscaleCheck && hsl.s === 0) themeState.value.grayscale = true;
    if (conf.hover) {
      const d = darkenColor(rgb.r, rgb.g, rgb.b, 20);
      if (d)
        document.documentElement.style.setProperty(
          `--${key}Hover`,
          `${d.r} ${d.g} ${d.b}`,
        );
    }
  }
}
