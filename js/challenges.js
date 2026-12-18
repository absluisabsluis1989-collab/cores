export const LINES = {
  J01: "Oi! Bem-vindo ao jogo das Cores!",
  J02: "A floresta da Mádia perdeu as cores. Com o pincel mágico, você vai pintar cada coisa com a cor certa!",
  J03: "Qual é o seu ano?",
  J04: "E qual matéria você quer?",
  J05: "Tudo pronto? Toque em Vamos jogar!",
  J06: "Pinte a borboleta com a cor do céu em um dia claro.",
  J07: "Pinte o girassol com a cor do sol.",
  J08: "Misture amarelo e azul. Que cor aparece? Pinte a folha com ela!",
  J09: "Pinte o céu com o azul mais claro e o lago com o azul mais escuro.",
  J10: "O pôr do sol chegou! Escolha a cor que fica entre o vermelho e o amarelo.",
  J11: "Escute de novo:",
  J12: "Isso! Você acertou a cor!",
  J13: "Quase! Escute a pista de novo e tente outra cor.",
  J14: "Parabéns! A floresta ficou colorida de novo!",
  M01: "Venha comigo! Pegue o pincel mágico.",
  M02: "Olhe bem para este objeto.",
  M03: "Que lindo! Olha como ficou!",
  M04: "Tudo bem, vamos tentar de novo juntos.",
  M05: "Você conseguiu! Vamos comemorar!",
  T_JOANINHA: "Pinte a joaninha com a cor de uma maçã madura.",
  T_FOLHA: "Pinte a folha com a cor da grama.",
  T_PEIXE: "Misture vermelho e amarelo. Que cor aparece? Pinte o peixe com ela!",
  T_COGUMELO: "Misture vermelho e azul. Que cor aparece? Pinte o cogumelo com ela!",
  T_PASSARO: "Misture amarelo e azul outra vez. Pinte o passarinho com essa cor!",
  T_BALAO: "Pinte o balão com o azul mais clarinho.",
  T_PEIXE_ESCURO: "Pinte o peixe com o azul mais escuro.",
  T_BORBOLETA_MEIO: "Pinte a borboleta com o azul do meio, nem claro nem escuro.",
  T_MACA_BALAO: "Pinte a maçã de vermelho e o balão de rosa.",
  T_COGUMELO_FRIO: "Pinte o cogumelo com a cor fria, o roxo.",
  T_PEIXE_PASSARO: "Pinte o peixe de laranja e o passarinho de amarelo.",
};

export const DUR = {
  J01: 2612,
  J02: 6766,
  J03: 1332,
  J04: 1646,
  J05: 2612,
  J06: 3579,
  J07: 2299,
  J08: 4545,
  J09: 4545,
  J10: 4584,
  J11: 1332,
  J12: 2299,
  J13: 3579,
  J14: 3265,
  M01: 2926,
  M02: 1985,
  M03: 2299,
  M04: 2612,
  M05: 2612,
  T_JOANINHA: 3265,
  T_FOLHA: 2299,
  T_PEIXE: 4859,
  T_COGUMELO: 4545,
  T_PASSARO: 4545,
  T_BALAO: 2612,
  T_PEIXE_ESCURO: 2612,
  T_BORBOLETA_MEIO: 4206,
  T_MACA_BALAO: 2926,
  T_COGUMELO_FRIO: 2926,
  T_PEIXE_PASSARO: 2926,
};

export const COLORS = {
  vermelho: { hex: "#E23D3D", nome: "vermelha", rotulo: "Vermelho", ref: "maca" },
  azul: { hex: "#2F6FE0", nome: "azul", rotulo: "Azul", ref: "ceu" },
  amarelo: { hex: "#FFD23A", nome: "amarela", rotulo: "Amarelo", ref: "sol" },
  verde: { hex: "#2E9B4A", nome: "verde", rotulo: "Verde", ref: "folha" },
  laranja: { hex: "#F08A18", nome: "laranja", rotulo: "Laranja", ref: "laranja" },
  roxo: { hex: "#7A3EC8", nome: "roxa", rotulo: "Roxo", ref: "noite" },
  rosa: { hex: "#FF6FA5", nome: "rosa", rotulo: "Rosa", ref: "flor" },
  "azul-claro": { hex: "#7EC8F8", nome: "azul-clara", rotulo: "Azul-claro", ref: "ceu-claro" },
  "azul-escuro": { hex: "#1B3F8F", nome: "azul-escura", rotulo: "Azul-escuro", ref: "lago" },
  lama: { hex: "#8A7560", nome: "misturada", rotulo: "Mistura", ref: "noite" },
};

export const NAMES = {
  borboleta: "Borboleta",
  girassol: "Girassol",
  folha: "Folha",
  maca: "Maçã",
  peixe: "Peixe",
  joaninha: "Joaninha",
  cogumelo: "Cogumelo",
  balao: "Balão",
  passaro: "Passarinho",
  ceu: "Céu",
  lago: "Lago",
  "por-do-sol": "Pôr do sol",
};

export const SUBJECTS = [
  { id: "portugues", nome: "Português" },
  { id: "matematica", nome: "Matemática" },
  { id: "ciencias", nome: "Ciências" },
  { id: "historia", nome: "História" },
  { id: "geografia", nome: "Geografia" },
  { id: "ingles", nome: "Inglês" },
];

const GRADES = {
  1: {
    palette: ["vermelho", "azul", "amarelo"],
    challenges: [
      { line: "J06", targets: [{ id: "borboleta", sprite: "borboleta", color: "azul" }] },
      { line: "J07", targets: [{ id: "girassol", sprite: "girassol", color: "amarelo" }] },
      { line: "T_JOANINHA", targets: [{ id: "joaninha", sprite: "joaninha", color: "vermelho" }] },
    ],
  },
  2: {
    palette: ["azul", "amarelo", "verde", "laranja"],
    challenges: [
      { line: "J06", targets: [{ id: "borboleta", sprite: "borboleta", color: "azul" }] },
      { line: "J07", targets: [{ id: "girassol", sprite: "girassol", color: "amarelo" }] },
      { line: "T_FOLHA", targets: [{ id: "folha", sprite: "folha", color: "verde" }] },
    ],
  },
  3: {
    palette: ["vermelho", "amarelo", "azul", "rosa", "azul-claro"],
    challenges: [
      {
        line: "J08",
        mix: ["amarelo", "azul"],
        targets: [{ id: "folha", sprite: "folha", color: "verde" }],
      },
      {
        line: "T_PEIXE",
        mix: ["vermelho", "amarelo"],
        targets: [{ id: "peixe", sprite: "peixe", color: "laranja" }],
      },
      {
        line: "T_COGUMELO",
        mix: ["vermelho", "azul"],
        targets: [{ id: "cogumelo", sprite: "cogumelo", color: "roxo" }],
      },
      {
        line: "T_PASSARO",
        mix: ["amarelo", "azul"],
        targets: [{ id: "passaro", sprite: "passaro", color: "verde" }],
      },
    ],
  },
  4: {
    palette: ["azul-claro", "azul", "azul-escuro", "amarelo", "verde", "laranja"],
    challenges: [
      {
        line: "J09",
        targets: [
          { id: "ceu", shape: "ceu", color: "azul-claro" },
          { id: "lago", shape: "lago", color: "azul-escuro" },
        ],
      },
      { line: "T_BALAO", targets: [{ id: "balao", sprite: "balao", color: "azul-claro" }] },
      { line: "T_PEIXE_ESCURO", targets: [{ id: "peixe", sprite: "peixe", color: "azul-escuro" }] },
      { line: "T_BORBOLETA_MEIO", targets: [{ id: "borboleta", sprite: "borboleta", color: "azul" }] },
    ],
  },
  5: {
    palette: ["laranja", "roxo", "amarelo", "vermelho", "rosa", "azul-claro"],
    challenges: [
      {
        line: "J10",
        choice: true,
        targets: [{ id: "por-do-sol", shape: "por-do-sol", color: "laranja" }],
      },
      { line: "J07", targets: [{ id: "girassol", sprite: "girassol", color: "amarelo" }] },
      {
        line: "T_MACA_BALAO",
        targets: [
          { id: "maca", sprite: "maca", color: "vermelho" },
          { id: "balao", sprite: "balao", color: "rosa" },
        ],
      },
      { line: "T_COGUMELO_FRIO", targets: [{ id: "cogumelo", sprite: "cogumelo", color: "roxo" }] },
      {
        line: "T_PEIXE_PASSARO",
        targets: [
          { id: "peixe", sprite: "peixe", color: "laranja" },
          { id: "passaro", sprite: "passaro", color: "amarelo" },
        ],
      },
    ],
  },
};

export function mixOf(a, b) {
  const key = [a, b].sort().join("+");
  return (
    {
      "amarelo+azul": "verde",
      "amarelo+vermelho": "laranja",
      "azul+vermelho": "roxo",
    }[key] || null
  );
}

export function makeRound(ano, materia) {
  const grade = GRADES[ano] || GRADES[1];
  const list = grade.challenges.map((c) => ({
    ...c,
    targets: c.targets.map((t) => ({ ...t })),
    mix: c.mix ? c.mix.slice() : null,
  }));
  if (materia === "geografia") {
    list.sort((a, b) => geo(b) - geo(a));
  } else if (materia === "arte") {
    list.sort((a, b) => Number(!!b.mix) - Number(!!a.mix));
  } else if (materia === "ciencias") {
    list.sort((a, b) => nature(b) - nature(a));
  } else if (materia === "historia") {
    list.reverse();
  } else if (materia === "ingles") {
    list.push(list.shift());
  }
  return { palette: grade.palette.slice(), challenges: list };
}

function geo(ch) {
  return ch.targets.some((t) => t.shape === "ceu" || t.shape === "lago" || t.shape === "por-do-sol") ? 1 : 0;
}

function nature(ch) {
  return ch.targets.some((t) =>
    ["borboleta", "folha", "peixe", "joaninha", "cogumelo", "passaro"].includes(t.sprite)
  )
    ? 1
    : 0;
}

export function lineMs(key) {
  if (DUR[key]) return DUR[key];
  const text = LINES[key] || "";
  return Math.min(7000, 900 + text.length * 62);
}

export function badge(name) {
  const common = `viewBox="0 0 64 64" aria-hidden="true"`;
  const body = {
    ceu: `<ellipse cx="32" cy="38" rx="22" ry="12" fill="#98D3FB"/><ellipse cx="22" cy="34" rx="12" ry="10" fill="#C5E7FD"/><ellipse cx="42" cy="32" rx="14" ry="11" fill="#98D3FB"/>`,
    "ceu-claro": `<ellipse cx="32" cy="38" rx="22" ry="12" fill="#E7F6FF"/><ellipse cx="22" cy="34" rx="12" ry="10" fill="#fff"/><ellipse cx="42" cy="32" rx="14" ry="11" fill="#D6F0FF"/>`,
    sol: `<circle cx="32" cy="32" r="12" fill="#FFD23A"/><g stroke="#FFD23A" stroke-width="4" stroke-linecap="round"><path d="M32 8 v8M32 48 v8M8 32 h8M48 32 h8M14 14 l6 6M44 44 l6 6M14 50 l6 -6M44 20 l6 -6"/></g>`,
    maca: `<circle cx="32" cy="36" r="16" fill="#E23D3D"/><path d="M32 22 q8 -12 12 -8" stroke="#2E4A38" stroke-width="3" fill="none"/><ellipse cx="40" cy="20" rx="6" ry="3" fill="#2E9B4A"/>`,
    folha: `<path d="M14 40 Q32 8 50 40 Q32 36 14 40" fill="#2E9B4A"/><path d="M32 16 v26" stroke="#1F2944" stroke-width="2"/>`,
    laranja: `<circle cx="32" cy="34" r="16" fill="#F08A18"/><ellipse cx="32" cy="20" rx="4" ry="5" fill="#2E9B4A"/>`,
    noite: `<path d="M36 12 a16 16 0 1 0 0 40 a12 12 0 1 1 0 -40z" fill="#7A3EC8"/>`,
    flor: `<circle cx="32" cy="32" r="6" fill="#FFD23A"/><g fill="#FF6FA5"><circle cx="32" cy="16" r="8"/><circle cx="32" cy="48" r="8"/><circle cx="16" cy="32" r="8"/><circle cx="48" cy="32" r="8"/></g>`,
    lago: `<path d="M8 28 q8 8 16 0 t16 0 t16 0" fill="none" stroke="#1B3F8F" stroke-width="6" stroke-linecap="round"/><path d="M8 42 q8 8 16 0 t16 0 t16 0" fill="none" stroke="#2F6FE0" stroke-width="6" stroke-linecap="round"/>`,
  }[name] || "";
  return `<svg ${common}>${body}</svg>`;
}

export function subjectIcon(id) {
  const icons = {
    portugues: `<path d="M16 14 h32 v36 h-32 z" fill="#FFF7EA" stroke="#3A2E2A" stroke-width="3"/><path d="M22 24 h20 M22 32 h20 M22 40 h12" stroke="#FF9474" stroke-width="3" stroke-linecap="round"/>`,
    matematica: `<circle cx="22" cy="26" r="8" fill="#98D3FB"/><rect x="34" y="34" width="16" height="16" rx="3" fill="#FFCF56"/><path d="M34 18 l10 12" stroke="#FF9474" stroke-width="4" stroke-linecap="round"/>`,
    ciencias: `<path d="M32 10 C18 28 16 36 32 54 C48 36 46 28 32 10Z" fill="#A5E1C7" stroke="#2E4A38" stroke-width="3"/><path d="M32 18 v28" stroke="#2E4A38" stroke-width="2"/>`,
    historia: `<circle cx="32" cy="32" r="18" fill="none" stroke="#C4A36A" stroke-width="4"/><path d="M32 18 v16 l10 6" stroke="#3A2E2A" stroke-width="3" stroke-linecap="round"/>`,
    geografia: `<circle cx="32" cy="32" r="18" fill="#98D3FB" stroke="#1F2944" stroke-width="3"/><path d="M20 30 q8 -10 16 0 t12 4" fill="#A5E1C7"/><path d="M18 40 q10 6 16 -2 t14 2" fill="#2E9B4A"/>`,
    ingles: `<ellipse cx="24" cy="28" rx="14" ry="10" fill="#FFCF56"/><ellipse cx="40" cy="40" rx="14" ry="10" fill="#FF9474"/>`,
  };
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${icons[id] || ""}</svg>`;
}

export function shapeSvg(kind) {
  if (kind === "ceu") {
    return `<svg viewBox="0 0 160 100" aria-hidden="true"><ellipse cx="80" cy="62" rx="58" ry="26"/><ellipse cx="52" cy="52" rx="28" ry="22"/><ellipse cx="108" cy="48" rx="34" ry="24"/></svg>`;
  }
  if (kind === "lago") {
    return `<svg viewBox="0 0 180 90" aria-hidden="true"><ellipse cx="90" cy="48" rx="78" ry="28"/><ellipse cx="90" cy="48" rx="46" ry="12" fill="#fff" opacity=".28"/></svg>`;
  }
  return `<svg viewBox="0 0 140 140" aria-hidden="true"><g stroke="currentColor" stroke-width="8" stroke-linecap="round"><path d="M70 18 v18M70 104 v18M18 70 h18M104 70 h18M32 32 l12 12M96 96 l12 12M32 108 l12 -12M96 44 l12 -12"/></g><circle cx="70" cy="70" r="28"/></svg>`;
}
