import { nextTick } from "vue";

/**
 * Diretiva de tooltip leve (sem dependência externa). Cria um elemento fixo no
 * `body`, mostra no `mouseenter` (após `delay`) e posiciona acima do alvo,
 * com clamp nas bordas da viewport.
 *
 * Uso: `v-tooltip="'texto'"` ou `v-tooltip="{ text, delay }"`.
 */
const createTooltip = (text) => {
  const el = document.createElement("div");
  el.className =
    "fixed z-[9999] px-3 py-1 text-sm text-white bg-from/90 ring-1 ring-white/10 rounded-md whitespace-nowrap pointer-events-none opacity-0 transition-opacity duration-200";
  el.textContent = text;
  document.body.appendChild(el);
  return el;
};

const position = (target, tooltip) => {
  const t = target.getBoundingClientRect();
  const p = tooltip.getBoundingClientRect();
  let left = t.left + t.width / 2 - p.width / 2;
  let top = t.top - p.height - 8;
  if (left < 2) left = 2;
  if (left + p.width > window.innerWidth - 2)
    left = window.innerWidth - p.width - 2;
  if (top < 2) top = t.bottom + 2;
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
};

const show = async (el) => {
  const inst = el._tooltipInstance;
  if (!inst) return;
  inst.tooltip.style.opacity = "1";
  await nextTick();
  position(el, inst.tooltip);
};

const hide = (el) => {
  const inst = el._tooltipInstance;
  if (!inst) return;
  if (inst.timeoutId) {
    clearTimeout(inst.timeoutId);
    inst.timeoutId = null;
  }
  inst.tooltip.style.opacity = "0";
};

export default {
  mounted(el, binding) {
    const opts =
      typeof binding.value === "string"
        ? { text: binding.value, delay: 50 }
        : { delay: 50, ...binding.value };
    if (!opts.text) return;

    const tooltip = createTooltip(opts.text);
    const onEnter = () => {
      if (el._tooltipInstance?.timeoutId)
        clearTimeout(el._tooltipInstance.timeoutId);
      el._tooltipInstance.timeoutId = window.setTimeout(
        () => show(el),
        opts.delay,
      );
    };
    const onLeave = () => hide(el);

    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    el._tooltipInstance = {
      tooltip,
      timeoutId: null,
      cleanup: () => {
        el.removeEventListener("mouseenter", onEnter);
        el.removeEventListener("mouseleave", onLeave);
        if (tooltip.parentNode) document.body.removeChild(tooltip);
        if (el._tooltipInstance?.timeoutId)
          clearTimeout(el._tooltipInstance.timeoutId);
      },
    };
  },
  updated(el, binding) {
    if (!el._tooltipInstance) return;
    const opts =
      typeof binding.value === "string"
        ? { text: binding.value }
        : { ...binding.value };
    el._tooltipInstance.tooltip.textContent = opts.text;
  },
  unmounted(el) {
    if (el._tooltipInstance) {
      el._tooltipInstance.cleanup();
      delete el._tooltipInstance;
    }
  },
};
