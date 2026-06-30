import { create } from "zustand";

function parseList(input: string): string[] {
  return input
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const DEFAULT_BALLOON_COLORS = [
  "#FBCFE8",
  "#C7D2FE",
  "#BBF7D0",
  "#FDE68A",
  "#FECACA",
  "#A5B4FC",
  "#FEF08A",
];

function generateNumbers(balloonCount: number, startNumber: number): string[] {
  return Array.from({ length: Math.max(1, balloonCount) }, (_, i) => String(startNumber + i));
}

function buildBalloonColors(numbers: string[], previous: Record<string, string>): Record<string, string> {
  const next: Record<string, string> = {};
  numbers.forEach((num, idx) => {
    next[num] = previous[num] ?? DEFAULT_BALLOON_COLORS[idx % DEFAULT_BALLOON_COLORS.length];
  });
  return next;
}

function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2, 10);
}

export type DrawMode = "names" | "sequence" | "prizes";

export type PrizeItem = {
  id: string;
  title: string;
  imageUrl: string;
};

export type WheelState = {
  // names
  namesText: string;
  names: string[];

  // numbers
  balloonCount: number;
  startNumber: number;
  numbersText: string;
  numbers: string[];
  balloonColors: Record<string, string>;

  // prizes per number / catalog
  prizeByNumber: Record<string, string>;
  prizes: PrizeItem[];

  // sequence control
  sequenceOrder: string[];

  // draw modes
  drawMode: DrawMode;
  isMusicEnabled: boolean;

  // actions
  setNamesText: (text: string) => void;
  setBalloonCount: (n: number) => void;
  setStartNumber: (n: number) => void;
  setNumbersText: (text: string) => void;
  setBalloonColor: (num: string, color: string) => void;
  addPrize: () => void;
  updatePrize: (id: string, patch: Partial<PrizeItem>) => void;
  removePrize: (id: string) => void;
  setPrize: (num: string, prize: string) => void;
  resetPrizes: () => void;
  resetSequence: () => void;
  shuffleSequence: () => void;
  removeNameByIndex: (idx: number) => void;
  toggleMusic: () => void;
  setDrawMode: (mode: DrawMode) => void;
};

export const useWheelStore = create<WheelState>()((set, get) => ({
  namesText: "Alice, Bruno, Carla, Daniel, Erica, Fabio",
  names: ["Alice", "Bruno", "Carla", "Daniel", "Erica", "Fabio"],

  balloonCount: 6,
  startNumber: 1,
  numbersText: "",
  numbers: generateNumbers(6, 1),
  balloonColors: buildBalloonColors(generateNumbers(6, 1), {}),

  prizeByNumber: {},
  prizes: [],
  drawMode: "names",
  isMusicEnabled: true,

  sequenceOrder: [],

  setNamesText: (text) => {
    const names = parseList(text);
    set({ namesText: text, names });
  },
  setBalloonCount: (n) => {
    const { startNumber, numbersText, prizeByNumber, balloonColors } = get();
    const parsed = Number.isFinite(n) && n > 0 ? Math.min(Math.floor(n), 120) : 1;
    const computed = numbersText.trim() ? parseList(numbersText) : generateNumbers(parsed, startNumber);
    const nextPrize: Record<string, string> = {};
    for (const num of computed) nextPrize[num] = prizeByNumber[num] ?? "";
    set({
      balloonCount: parsed,
      numbers: computed,
      prizeByNumber: nextPrize,
      balloonColors: buildBalloonColors(computed, balloonColors),
    });
  },
  setStartNumber: (n) => {
    const { balloonCount, numbersText, prizeByNumber, balloonColors } = get();
    const parsed = Number.isFinite(n) ? Math.floor(n) : 1;
    const computed = numbersText.trim() ? parseList(numbersText) : generateNumbers(balloonCount, parsed);
    const nextPrize: Record<string, string> = {};
    for (const num of computed) nextPrize[num] = prizeByNumber[num] ?? "";
    set({
      startNumber: parsed,
      numbers: computed,
      prizeByNumber: nextPrize,
      balloonColors: buildBalloonColors(computed, balloonColors),
    });
  },
  setNumbersText: (text) => {
    const { balloonCount, startNumber, prizeByNumber, balloonColors } = get();
    const cleaned = text.trim();
    const computed = cleaned ? parseList(cleaned) : generateNumbers(balloonCount, startNumber);
    const nextPrize: Record<string, string> = {};
    for (const num of computed) nextPrize[num] = prizeByNumber[num] ?? "";
    set({
      numbersText: text,
      numbers: computed,
      prizeByNumber: nextPrize,
      balloonColors: buildBalloonColors(computed, balloonColors),
    });
  },
  setBalloonColor: (num, color) => {
    set((state) => ({ balloonColors: { ...state.balloonColors, [num]: color } }));
  },
  addPrize: () => {
    set((state) => ({
      prizes: state.prizes.concat({ id: createId(), title: "Novo prêmio", imageUrl: "" }),
    }));
  },
  updatePrize: (id, patch) => {
    set((state) => ({
      prizes: state.prizes.map((prize) => (prize.id === id ? { ...prize, ...patch } : prize)),
    }));
  },
  removePrize: (id) => {
    set((state) => ({ prizes: state.prizes.filter((prize) => prize.id !== id) }));
  },
  setPrize: (num, prize) => {
    const { prizeByNumber } = get();
    set({ prizeByNumber: { ...prizeByNumber, [num]: prize } });
  },
  resetPrizes: () => set({ prizeByNumber: {}, prizes: [] }),
  resetSequence: () => set((state) => ({ sequenceOrder: [...state.names] })),
  shuffleSequence: () => {
    set((state) => {
      const shuffled = [...state.names];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return { ...state, sequenceOrder: shuffled };
    });
  },
  removeNameByIndex: (idx) => {
    const { names } = get();
    if (idx < 0 || idx >= names.length) return;
    const next = names.slice(0, idx).concat(names.slice(idx + 1));
    set({
      names: next,
      namesText: next.join(", "),
      sequenceOrder: next,
    });
  },
  toggleMusic: () => set((state) => ({ isMusicEnabled: !state.isMusicEnabled })),
  setDrawMode: (mode) => set({ drawMode: mode }),
}));
