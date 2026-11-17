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
  const THEME_URL = "https://cdn.atmus.dev.br/theme.json";
  const BACKGROUND_URL = "https://cdn.atmus.dev.br/background-blur.jpg";
  const FAVICON_URL = "https://cdn.atmus.dev.br/favicon.png";

  // 1) Stub do resource name.
  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => "races";
  }

  // 2) Intercepta as chamadas NUI (https://<resource>/<callback>).
  const realFetch = window.fetch.bind(window);

  // --- Dados fake (mesmos shapes que o client manda) -----------------------
  const ROUTE_IMAGES = ["acceleratenorth.webp", "aerotrevor.webp", "avenue.webp", "deadzone.webp", "Dinosaur.webp", "ElRancho.webp", "Fabric.webp", "FarFarAway.webp"];
  const VEHICLES = {
    gtr17: { Name: "Nissan GT-R" }, skyline: { Name: "Nissan Skyline" },
    zupra: { Name: "Toyota Supra" }, lfz: { Name: "Lexus LF-Z" },
    zlay_e36: { Name: "BMW E36" }, zlay_rx8zs: { Name: "Mazda RX-8" },
  };
  const MODELS = Object.keys(VEHICLES);

  const VEHICLE_TYPE_SAMPLES = [[], [], ["Car"], ["Bike"], ["Boat"], ["Car", "Bike"]];

  const makeRoute = (i) => ({
    Id: i + 1,
    Name: `Circuito ${i + 1}`,
    Image: ROUTE_IMAGES[i % ROUTE_IMAGES.length],
    Coords: Array.from({ length: 8 + i }, (_, k) => k),
    Positions: Array.from({ length: 6 + i }, (_, k) => k),
    Difficulty: Array.from({ length: (i % 5) + 1 }, (_, k) => k),
    Time: 105000 + i * 8500,
    Laps: i % 3 === 0 ? 3 : undefined,
    VehicleTypes: VEHICLE_TYPE_SAMPLES[i % VEHICLE_TYPE_SAMPLES.length],
  });

  const ROUTES = Array.from({ length: 12 }, (_, i) => makeRoute(i));

  const makeAdminRoute = (i) => ({
    id: i + 1,
    Name: `Circuito ${i + 1}`,
    Time: 180 + i * 15,
    Payment: 2500 + i * 400,
    Difficulty: (i % 5) + 1,
    Image: ROUTE_IMAGES[i % ROUTE_IMAGES.length],
    Laps: i % 3 === 0 ? 3 : null,
    VehicleTypes: VEHICLE_TYPE_SAMPLES[i % VEHICLE_TYPE_SAMPLES.length],
    Active: i !== 5,
  });

  let ADMIN_ROUTES = Array.from({ length: 12 }, (_, i) => makeAdminRoute(i));

  const makeRouteGeometry = (i) => ({
    Coords: Array.from({ length: 8 + i }, (_, k) => ({
      Left: { x: k, y: k, z: 30 },
      Center: { x: k, y: k + 1, z: 30 },
      Right: { x: k, y: k + 2, z: 30 },
      Distance: 6,
    })),
    Positions: Array.from({ length: 4 }, (_, k) => ({ x: k, y: 0, z: 30, w: 0 })),
    Init: { x: 0, y: 0, z: 30 },
  });

  const ADMIN_GEOMETRY = Object.fromEntries(
    ADMIN_ROUTES.map((route, i) => [route.id, makeRouteGeometry(i)])
  );
  const MODES = {
    training: { Name: "Treino", Description: "Treine livremente e melhore seus tempos.", Image: "training.jpg", Icon: "training.png", AgainstTime: true },
    ranked: { Name: "Ranqueada", Description: "Compita por experiência e posição no ranking.", Image: "ranked.jpg", Icon: "ranked.png", AgainstTime: false },
    clock: { Name: "Contra o tempo", Description: "Supere o melhor tempo de cada circuito.", Image: "clock.jpg", Icon: "clock.png", AgainstTime: true },
  };
  const RANKS = [
    { Name: "Novato", Xp: 0 }, { Name: "Piloto", Xp: 1000 },
    { Name: "Competidor", Xp: 2500 }, { Name: "Profissional", Xp: 5000 },
    { Name: "Elite", Xp: 9000 },
  ];
  const PLAYER = { Name: "Felipe", Lastname: "Medeiros", Tag: "ATM", Passport: 12345, Points: 4200, Avatar: "", Admin: true };
  const EXPERIENCE = { Xp: 4200, Levels: [0, 1000, 2500, 5000, 9000, 15000] };
  const MAX_RANKING = 10;
  const makeCrewMember = (i, overrides = {}) => ({
    Passport: i === 0 ? PLAYER.Passport : 2000 + i,
    Name: i === 0 ? `${PLAYER.Name} ${PLAYER.Lastname}` : `Piloto ${i + 1}`,
    Avatar: "",
    Points: 8200 - i * 730,
    Races: 64 - i * 5,
    Victories: Math.max(0, 21 - i * 3),
    Status: i % 3 === 2 ? "Offline" : "Online",
    ...overrides,
  });

  const makeCrew = () => ({
    Name: "Atmus Racing",
    Tag: "ATM",
    Leader: PLAYER.Passport,
    Members: Array.from({ length: 7 }, (_, i) => makeCrewMember(i)),
  });

  let CREW = makeCrew();
  let PROFILE = { Victories: 17, TotalRaces: 48 };

  const makeRunners = (n) =>
    Array.from({ length: n }, (_, i) => ({
      Passport: i === 7 ? PLAYER.Passport : 2000 + i,
      Name: `Corredor ${i + 1}`,
      Tag: i % 3 === 0 ? "ATM" : "",
      Avatar: "",
      Points: 9200 - i * 430,
      SeasonPoints: 4200 - i * 210,
      Vehicle: MODELS[i % MODELS.length],
      Time: 120 + i * 7,
      BestTime: i === 4 ? 0 : 120 + i * 7,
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
    Ghost: () => "Ok",
    Config: () => ({ Modes: MODES, Routes: ROUTES, Ranks: RANKS, MaxRanking: MAX_RANKING, Crew: { MinLengthName: 3, MaxLengthName: 15 }, Profile: { MinLengthName: 3, MaxLengthName: 15 } }),
    // Records.vue -> { Current, Runners }
    Ranking: () => ({
      Current: { ...PLAYER, Position: 14, Vehicle: "gtr17", Time: 210 },
      Runners: makeRunners(12),
    }),
    RankingGlobal: () => ({
      Runners: makeRunners(60),
      Crews: [{ Tag: "ATM", Name: "Atmus Racing", Members: 3, SeasonPoints: 5400 }, { Tag: "VEL", Name: "Velocity", Members: 5, SeasonPoints: 4100 }],
    }),
    Season: () => ({
      Number: 3,
      EndsAt: Math.floor(Date.now() / 1000) + 12 * 86400,
    }),
    SeasonHistory: (body) => {
      const seasons = [2, 1];
      const season = body?.Season ?? seasons[0];
      if (!seasons.includes(season)) {
        return { Season: null, AvailableSeasons: seasons, Runners: [], Crews: [] };
      }

      return {
        Season: season,
        AvailableSeasons: seasons,
        Runners: Array.from({ length: 24 }, (_, i) => ({
          Position: i + 1,
          Name: i === 0 ? `${PLAYER.Name} ${PLAYER.Lastname}` : `Corredor ${i + 1}`,
          Avatar: "",
          Tag: i % 3 === 0 ? "ATM" : "",
          Points: 9000 - season * 300 - i * 240,
          LifetimePoints: 8200 - i * 340,
          Reward: i < 10 ? 100000 - i * 8500 : 0,
          RewardItem: i < 3 ? `seasontrophy${i + 1}` : null,
        })),
        Crews: [
          { Position: 1, Tag: "ATM", Name: "Atmus Racing", Members: 7, Points: 24800 - season * 400 },
          { Position: 2, Tag: "VEL", Name: "Velocity", Members: 5, Points: 19100 - season * 300 },
          { Position: 3, Tag: "NOS", Name: "Nitro Squad", Members: 4, Points: 15400 - season * 200 },
        ],
      };
    },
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
    Crew: () => CREW,
    CreateCrew: (body) => { CREW = { Name: body.Name, Tag: body.Tag, Leader: PLAYER.Passport, Members: [makeCrewMember(0)] }; return true; },
    UpdateCrew: (body) => { if (!CREW) return false; CREW = { ...CREW, Name: body.Name || CREW.Name, Tag: body.Tag || CREW.Tag }; return true; },
    InviteCrewMember: (body) => { console.log("[mock] InviteCrewMember", body); return true; },
    RemoveCrewMember: (body) => { if (!CREW) return false; CREW.Members = CREW.Members.filter((member) => member.Passport !== body.Passport); if (body.Passport === PLAYER.Passport) CREW = false; return true; },
    Profile: () => PROFILE,
    UpdateProfile: (body) => { Object.assign(PLAYER, body); return true; },
    Run: (body) => {
      console.log("[mock] Run", body);
      return {};
    },
    AdminRoutes: () => ADMIN_ROUTES,
    RouteDetail: (body) => {
      const route = ADMIN_ROUTES.find((item) => item.id === body.Id);
      const geometry = ADMIN_GEOMETRY[body.Id];
      if (!route || !geometry) return false;

      return { ...route, ...geometry };
    },
    StartRouteCapture: (body) => {
      // Captura espacial (dirigir + marcar ponto) não existe fora do jogo — só loga e,
      // depois de um instante, simula a NUI reabrindo com uma captura fake (só o tipo
      // pedido em CaptureMode muda, o resto do Draft volta como veio) pra poder testar o
      // formulário no navegador.
      console.log("[mock] StartRouteCapture", body);

      setTimeout(() => {
        const draft = body?.Draft || {};
        const result = {
          Id: draft.Id || null,
          Coords: draft.Coords || [],
          Positions: draft.Positions || [],
          Init: draft.Init || null,
        };

        if (body?.CaptureMode === "Checkpoint") {
          result.Coords = Array.from({ length: result.Coords.length + 4 }, (_, i) => ({
            Left: { x: i, y: i, z: 30 },
            Center: { x: i, y: i + 1, z: 30 },
            Right: { x: i, y: i + 2, z: 30 },
            Distance: 6,
          }));
        } else if (body?.CaptureMode === "Grid") {
          result.Positions = Array.from({ length: result.Positions.length + 2 }, (_, i) => ({ x: i, y: 0, z: 30, w: 0 }));
        } else if (body?.CaptureMode === "Init") {
          result.Init = { x: 0, y: 0, z: 30 };
        }

        window.postMessage({ Action: "RouteCaptured", Payload: result }, "*");
      }, 300);

      return "Ok";
    },
    SaveRoute: (body) => {
      console.log("[mock] SaveRoute", body);

      const route = ADMIN_ROUTES.find((item) => item.id === body.Id && item.Active);
      if (body.Id && !route) {
        send("Notify", { Title: "Atenção", Message: "Rota não encontrada.", Type: "amarelo" });
        return false;
      }

      const name = body.Payload?.Name?.trim() ?? "";
      if (name.length < 3 || name.length > 50) {
        send("Notify", { Title: "Atenção", Message: "O nome precisa ter entre 3 e 50 caracteres.", Type: "amarelo" });
        return false;
      }

      if (route) {
        Object.assign(route, body.Payload);
        send("Notify", { Title: "Sucesso", Message: "Rota atualizada.", Type: "verde" });
      } else {
        const id = ADMIN_ROUTES.length + 1;
        ADMIN_ROUTES = [...ADMIN_ROUTES, { id, Active: true, ...body.Payload }];
        send("Notify", { Title: "Sucesso", Message: "Rota criada.", Type: "verde" });
      }

      return true;
    },
    ToggleRouteActive: (body) => {
      const route = ADMIN_ROUTES.find((item) => item.id === body.Id);
      if (!route || (!body.Active && !route.Active)) {
        send("Notify", { Title: "Atenção", Message: "Rota não encontrada.", Type: "amarelo" });
        return false;
      }

      route.Active = body.Active;
      return true;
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
        ...PLAYER,
        Modes: MODES,
        Routes: ROUTES,
        Ranks: RANKS,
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
        Runners: makeRunners(12),
        Stats: {
          Time: 185000,
          Checkpoint: { Current: 5, Total: 10 },
          Laps: { Current: 1, Total: 3 },
        },
      }),
    results: () => send("Results", makeRunners(10)),
    crew: () => callbacks.Crew(),
    resetCrew: () => { CREW = makeCrew(); return CREW; },
    emptyCrew: () => { CREW = false; return CREW; },
    profile: () => callbacks.Profile(),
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
        "  nui.crew() / nui.profile()                   // inspeciona dados mock",
        "  nui.resetCrew() / nui.emptyCrew()            // alterna estado da equipe",
        "  nui.send('MeuEvento', { ... })               // evento customizado",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  // Espera o mount/listeners (useNuiEvent registra no onMounted).
  setTimeout(seed, 50);
}
