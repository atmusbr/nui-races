(() => {
  if (typeof window === "undefined" || window.invokeNative) return;

  const RESOURCE = "races";
  const realFetch = window.fetch.bind(window);
  window.GetParentResourceName ||= () => RESOURCE;

  const player = { Passport: 12345, Name: "Felipe", Lastname: "Medeiros", Tag: "ATM", Avatar: "", Points: 4200 };
  const ranks = [
    { Name: "Novato", Xp: 0 }, { Name: "Piloto", Xp: 1000 },
    { Name: "Competidor", Xp: 2500 }, { Name: "Profissional", Xp: 5000 },
    { Name: "Elite", Xp: 9000 },
  ];
  const modes = {
    training: { Name: "Treino", Description: "Treine livremente e melhore seus tempos.", Image: "training.jpg", Icon: "training.png", AgainstTime: true },
    ranked: { Name: "Ranqueada", Description: "Compita por experiência e posição no ranking.", Image: "ranked.jpg", Icon: "ranked.png", AgainstTime: false },
    clock: { Name: "Contra o tempo", Description: "Supere o melhor tempo de cada circuito.", Image: "clock.jpg", Icon: "clock.png", AgainstTime: true },
  };
  const routeImages = ["acceleratenorth.webp", "aerotrevor.webp", "avenue.webp", "deadzone.webp", "Dinosaur.webp", "ElRancho.webp", "Fabric.webp", "FarFarAway.webp", "FishDesert.webp", "Greenwitch.webp", "HighwayBeach.webp", "KortzToLine.webp"];
  const routes = routeImages.map((Image, index) => ({
    Name: ["Accelerate North", "Aero Trevor", "Avenue", "Dead Zone", "Dinosaur", "El Rancho", "Fabric", "Far Far Away", "Fish Desert", "Greenwitch", "Highway Beach", "Kortz to Line"][index],
    Image, Time: 105000 + index * 7300,
    Difficulty: Array.from({ length: index % 5 + 1 }, (_, i) => i),
    Coords: Array.from({ length: 9 + index }, (_, i) => ({ x: i, y: i, z: 30 })),
    Positions: Array.from({ length: 8 }, (_, i) => i),
  }));
  const vehicles = { gtr17: { Name: "Nissan GT-R", Image: "gtr17.png" }, skyline: { Name: "Nissan Skyline", Image: "skyline.png" }, zupra: { Name: "Toyota Supra", Image: "zupra.png" }, lfz: { Name: "Lexus LF-Z", Image: "lfz.png" } };
  const runners = (count = 12) => Array.from({ length: count }, (_, index) => ({ Passport: 2000 + index, Name: `Corredor ${index + 1}`, Lastname: "Mock", Tag: index % 3 === 0 ? "ATM" : "", Avatar: "./images/user.svg", Vehicle: Object.keys(vehicles)[index % 4], Points: 9200 - index * 430, Time: 101 + index * 5, BestTime: index === 4 ? 0 : 101 + index * 5, Position: index + 1, Status: index % 2 === 0 ? "Online" : "Offline" }));
  let crew = false;
  let profile = { Victories: 17, TotalRaces: 48 };

  const callbacks = {
    Theme: () => ({ main: "#5865f2", mainText: "#ffffff", shadow: true, vehicles }),
    Config: () => ({ Modes: modes, Routes: routes, Ranks: ranks, MaxRanking: 10, Crew: { MinLengthName: 3, MaxLengthName: 24 }, Profile: { MinLengthName: 0, MaxLengthName: 160 } }),
    Ranking: () => ({ Current: { ...player, Position: 4, Vehicle: "gtr17", Time: 123400 }, Runners: runners() }),
    RankingGlobal: () => ({ Runners: runners(), Crews: [{ Position: 1, Name: "Atmus Racing", Tag: "ATM", Members: 3, Points: 12800 }, { Position: 2, Name: "Velocity", Tag: "VEL", Members: 5, Points: 10400 }] }),
    Market: () => ({ Platinums: 8500, Vehicles: Object.fromEntries(Object.keys(vehicles).map((model, i) => [model, { Price: 1500 + i * 1750, Stock: i + 2 }])) }),
    Crew: () => crew,
    CreateCrew: body => (crew = { Name: body.Name, Tag: body.Tag, Leader: player.Passport, Points: 0, Members: [{ ...player, Status: "Online" }] }, true),
    UpdateCrew: body => crew ? (crew = { ...crew, ...body }, true) : false,
    InviteCrewMember: body => (console.log("[mock] InviteCrewMember", body), true),
    RemoveCrewMember: body => crew ? (crew.Members = crew.Members.filter(member => member.Passport !== body.Passport), body.Passport === player.Passport && (crew = false), true) : false,
    Profile: () => profile,
    UpdateProfile: body => (Object.assign(player, body), true),
    RentalVehicle: body => (console.log("[mock] RentalVehicle", body), true),
    Run: body => (console.log("[mock] Run", body), true),
    Close: () => true,
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input?.url || "";
    const match = /^https?:\/\/(?:races|vrp|nui-fallback)\/(.+)$/.exec(url);
    if (!match) return realFetch(input, init);
    let body = {};
    try { body = JSON.parse(init?.body || "{}"); } catch {}
    const handler = callbacks[match[1]];
    if (!handler) console.warn("[mock] callback sem handler:", match[1], body);
    return new Response(JSON.stringify(await (handler?.(body) ?? {})), { status: 200, headers: { "Content-Type": "application/json" } });
  };

  const send = (Action, Payload) => window.postMessage({ Action, Payload }, "*");
  window.nui = {
    send,
    open: () => send("Open", player), close: () => send("Close"),
    notify: (Type = "verde", Title = "Sucesso", Message = "Mock funcionando") => send("Notify", { Type, Title, Message }),
    countdown: (seconds = 3) => send("StartCountdown", seconds), stopCountdown: () => send("StopCountdown"),
    racing: () => send("Racing", { Position: 3, Runners: runners(), Stats: { Time: 185000, Checkpoint: { Current: 5, Total: 12 }, Laps: { Current: 1, Total: 3 } } }),
    results: () => send("Results", runners(10)),
  };

  const applyScene = () => {
    Object.assign(document.body.style, { backgroundImage: 'url("https://cdn.atmus.dev.br/background-blur.jpg")', backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat" });
  };
  document.body ? applyScene() : document.addEventListener("DOMContentLoaded", applyScene);
  setTimeout(() => { window.nui.open(); console.log("[mock] pronto: window.nui", window.nui); }, 100);
})();
