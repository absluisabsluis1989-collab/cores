const KEY = "mochila-magica.cores";

export function defaultAvatar() {
  return {
    corpo: "menina",
    pele: "#E7B48C",
    cabelo: "cacheado",
    cabeloCor: "#5C3A28",
    olhos: "#5A3A1E",
    blusa: "#FFF7EA",
    calca: "#C6A36E",
    boina: false,
  };
}

export function defaultState() {
  return {
    avatar: defaultAvatar(),
    avatarSaved: false,
    estrelas: 0,
    inventory: { boina: false },
    introVista: false,
    ano: null,
    materia: "",
    settings: {
      sound: "all",
      motion: "full",
      motionChosen: false,
      legendas: false,
    },
  };
}

export function loadState() {
  const base = defaultState();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const data = JSON.parse(raw);
    return {
      ...base,
      ...data,
      avatar: { ...base.avatar, ...(data.avatar || {}) },
      inventory: { ...base.inventory, ...(data.inventory || {}) },
      settings: { ...base.settings, ...(data.settings || {}) },
    };
  } catch {
    return base;
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* modo privado: o jogo segue sem gravar */
  }
}
