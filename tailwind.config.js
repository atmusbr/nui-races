/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  blocklist: ["visible", "bg-neutral-300", "resize"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Manrope",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
      },
      // Cores de tema como string `rgb(var(--x))` SEM <alpha-value>: a utility base
      // sai limpa (`rgb(var(--main))`) sem a maquinaria --tw-*-opacity — idêntico ao
      // bundle original. Modificadores (`bg-main/50`) ainda funcionam via parse loose.
      colors: {
        main: "rgb(var(--main))",
        mainText: "rgb(var(--mainText))",
        mainHover: "rgb(var(--mainHover))",
        from: "rgb(var(--from))",
        to: "rgb(var(--to))",
        gold: "rgb(var(--gold))",
        silver: "rgb(var(--silver))",
        bronze: "rgb(var(--bronze))",
      },
      backgroundImage: {
        default:
          "linear-gradient(to bottom right, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / var(--tw-bg-opacity, 0.9)))",
        "default-left":
          "linear-gradient(to right, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / 0) 60%)",
        "shadow-circle":
          "radial-gradient(circle, rgb(var(--main)), rgb(var(--main) / 0) 75%)",
        "shadow-circle-grayscale":
          "radial-gradient(circle, #c8c8c8, #c8c8c800 75%)",
        sensors:
          "radial-gradient(farthest-corner at 20% 20%, #6074bf 0, transparent 40%), radial-gradient(farthest-corner at 80% 80%, #513785 0, #24555e 20%, transparent 50%)",
      },
      boxShadow: {
        // Valores em `--tw-shadow` (custom property) NÃO são minificados pelo
        // cssnano — então escrevemos `.5`/`/.5` já na forma final do original
        // (e o espaço ao fim reproduz o quirk `;;` do bundle).
        tablet:
          "inset 0 0 0 0.0625rem rgb(var(--from)), inset 0 0 0.0625rem 0.1875rem rgb(var(--main) / .5)",
        "tablet-grayscale":
          "inset 0 0 0 0.0625rem rgb(var(--from)), inset 0 0 0.0625rem 0.1875rem rgb(255 255 255 / .5)",
        sensors:
          "0 3.75rem rgb(255 255 255 / 0.05), 0 4.875rem rgb(255 255 255 / 0.05)",
        sensors2: "0 0 0.0625rem 0.0625rem rgb(255 255 255 / 0.05)",
        btn: "2.75rem 0 rgb(0 0 0 / 0.5)",
      },
      dropShadow: {
        light: "0.125rem 0.125rem 0.0625rem rgb(0 0 0 / 0.5)",
        trophy: "0 0 0.5rem var(--tw-shadow-color)",
      },
      borderWidth: { DEFAULT: "0.0625rem" },
      ringWidth: { 1: "0.0625rem", 2: "0.125rem" },
      keyframes: {
        dash: {
          "0%": { strokeDasharray: "1, 200", strokeDashoffset: "0" },
          "50%": { strokeDasharray: "89, 200", strokeDashoffset: "-35" },
          "100%": { strokeDasharray: "89, 200", strokeDashoffset: "-124" },
        },
        progress: {
          "0%": { width: "100%" },
          "100%": { width: "0%" },
        },
        rotate: {
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        dash: "dash 1.75s ease-in-out infinite",
        progress: "progress var(--timeout, 5s) linear",
        rotate: "rotate 1.5s linear infinite",
      },
    },
  },
  plugins: [],
};
