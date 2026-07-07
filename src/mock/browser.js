/**
 * Mock de ambiente NUI (FiveM) para rodar no navegador durante o dev.
 *
 * Fora do jogo não existe `GetParentResourceName`, o `fetch` para
 * `https://<resource>/<callback>` não resolve, e o client nunca dispara os
 * `SendNUIMessage`. Este módulo simula tudo isso. Todo o corpo fica atrás de
 * `import.meta.env.DEV && isBrowser()`, então em produção (`vite build`) vira
 * código morto e some do bundle, e dentro do CEF do FiveM não ativa.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const THEME_URL = "https://atmusbr.github.io/theme.json";
  const BACKGROUND_URL = "https://atmusbr.github.io/background-blur.jpg";
  const FAVICON_URL = "https://atmusbr.github.io/favicon.png";

  // 1) Stub do resource name.
  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => "races";
  }

  // 2) Intercepta as chamadas NUI (https://<resource>/<callback>).
  const realFetch = window.fetch.bind(window);

  // --- Dados fake (mesmos shapes que o client manda) -----------------------
  const ROUTE_IMAGES = [
    "Downtown.webp",
    "MirrorPark.webp",
    "Sunset.webp",
    "Pier.webp",
  ];
  const VEHICLES = {
    adder: { Name: "Adder" },
    zentorno: { Name: "Zentorno" },
    t20: { Name: "T20" },
    osiris: { Name: "Osiris" },
    tyrus: { Name: "Tyrus" },
    italigtb: { Name: "Itali GTB" },
  };
  const MODELS = Object.keys(VEHICLES);

  const makeRoute = (i) => ({
    Name: `Circuito ${i + 1}`,
    Image: ROUTE_IMAGES[i % ROUTE_IMAGES.length],
    Coords: Array.from({ length: 8 + i }, (_, k) => k),
    Positions: Array.from({ length: 6 + i }, (_, k) => k),
  });

  const ROUTES = Array.from({ length: 9 }, (_, i) => makeRoute(i));
  const PLAYER = { Name: "Felipe Medeiros", Passport: 12345 };
  const EXPERIENCE = { Xp: 4200, Levels: [0, 1000, 2500, 5000, 9000, 15000] };
  const MAX_RANKING = 10;

  const makeRunners = (n) =>
    Array.from({ length: n }, (_, i) => ({
      Name: `Corredor ${i + 1}`,
      Vehicle: MODELS[i % MODELS.length],
      Time: 120 + i * 7,
    }));

  let themeCache = null;
  const getTheme = async () => {
    if (themeCache) return themeCache;
    let base = {};
    try {
      const res = await realFetch(THEME_URL);
      base = await res.json();
    } catch (err) {
      console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
    }
    themeCache = {
      main: "#5865f2",
      mainText: "#ffffff",
      ...base,
      vehicles: VEHICLES,
    };
    return themeCache;
  };

  const callbacks = {
    Theme: () => getTheme(),
    Avatar: () => FAVICON_URL,
    // Records.vue -> { Current, Runners }
    Ranking: () => ({
      Current: { Position: 14, Name: PLAYER.Name, Vehicle: "tyrus", Time: 210 },
      Runners: makeRunners(12),
    }),
    // Ranking.vue -> { routeKey: [{ Passport, Name, Points }] }
    RankingGlobal: () => ({
      r1: makeRunners(8).map((r, i) => ({
        Passport: 1000 + i,
        Name: r.Name,
        Points: i + 1,
      })),
      r2: makeRunners(6).map((r, i) => ({
        Passport: 1000 + i,
        Name: r.Name,
        Points: (i + 2) % 6,
      })),
    }),
    // Market.vue -> { Platinums, Vehicles }
    Market: () => ({
      Platinums: 8500,
      Vehicles: Object.fromEntries(
        MODELS.map((key, i) => [
          key,
          { Price: 1000 + i * 1500, Stock: i % 3 === 0 ? 0 : 3 + i },
        ]),
      ),
    }),
    RentalVehicle: (body) => {
      console.log("[mock] RentalVehicle", body);
      return true;
    },
    Run: (body) => {
      console.log("[mock] Run", body);
      return {};
    },
    Close: (body) => {
      console.log("[mock] Close", body);
      return {};
    },
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const match = /^https?:\/\/(?:races|vrp|mugshot|nui-fallback)\/(.+)$/.exec(
      url,
    );
    if (!match) return realFetch(input, init);

    const method = match[1];
    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      /* corpo não-JSON, ignora */
    }
    const handler = callbacks[method];
    if (!handler) console.warn("[mock] callback sem handler:", method);
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? {}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  // 3) Favicon + fundo (simula a cena do jogo atrás da NUI transparente).
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  // 4) Helpers para testar QUALQUER message pelo console (window.nui).
  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  window.nui = {
    send,
    open: () =>
      send("Open", {
        Routes: ROUTES,
        Player: PLAYER,
        Experience: EXPERIENCE,
        MaxRanking: MAX_RANKING,
      }),
    close: () => send("Close"),
    notify: (type, title, message) =>
      send("Notify", { Type: type, Title: title, Message: message }),
    startCountdown: (s = 3) => send("StartCountdown", s),
    stopCountdown: () => send("StopCountdown"),
    racing: () =>
      send("Racing", {
        Position: 3,
        Runners: makeRunners(12).map((r) => ({ Name: r.Name })),
        Stats: { Time: 185, Checkpoint: { Current: 5, Total: 10 } },
      }),
    results: () => send("Results", makeRunners(10)),
  };

  const seed = () => {
    window.nui.open();

    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.open()                                   // abre o tablet (Home)",
        "  nui.close()                                  // fecha",
        "  nui.notify('verde', 'Título', 'Mensagem')    // toast verde",
        "  nui.notify('vermelho', 'Erro', 'Falhou')     // toast vermelho",
        "  nui.notify('amarelo', 'Aviso', 'Atenção')    // toast amarelo",
        "  nui.racing()                                 // tela de corrida",
        "  nui.startCountdown(3) / nui.stopCountdown()  // contagem regressiva",
        "  nui.results()                                // tela de resultados",
        "  nui.send('MeuEvento', { ... })               // evento customizado",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  // Espera o mount/listeners (useNuiEvent registra no onMounted).
  setTimeout(seed, 50);
}
