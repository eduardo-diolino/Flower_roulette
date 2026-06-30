import { CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useWheelStore } from "../store/useWheelStore";

const SAFE_AREA_INSETS: CSSProperties = {
  paddingTop: "env(safe-area-inset-top)",
  paddingBottom: "env(safe-area-inset-bottom)",
  paddingLeft: "env(safe-area-inset-left)",
  paddingRight: "env(safe-area-inset-right)",
};

export default function WheelPage() {
  const {
    names,
    numbers,
    prizeByNumber,
    prizes,
    balloonColors,
    drawMode,
    removeNameByIndex,
    isMusicEnabled,
    toggleMusic,
    sequenceOrder,
  } = useWheelStore();

  const audioEl = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = audioEl.current;
    if (!audio) return;

    audio.volume = 0.6;

    if (!isMusicEnabled) {
      audio.pause();
      return;
    }

    const play = () => {
      audio.play().catch(() => {
        /* Autoplay prevented until user gesture */
      });
    };

    play();

    const unlock = () => {
      play();
    };

    if (audio.paused) {
      window.addEventListener("pointerdown", unlock, { once: true });
      window.addEventListener("keydown", unlock, { once: true });
    }

    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [isMusicEnabled]);

  const [showVideo, setShowVideo] = useState(false);
  const [showResultOverlay, setShowResultOverlay] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [selectedNumber, setSelectedNumber] = useState<string | null>(null);

  const [popped, setPopped] = useState<Record<string, boolean>>({});
  const [chosenPrize, setChosenPrize] = useState<string | null>(null);
  const [pickedNumber, setPickedNumber] = useState<string | null>(null);
  const [directPrize, setDirectPrize] = useState<string | null>(null);
  const [directPrizeImage, setDirectPrizeImage] = useState<string | null>(null);
  const [revealedSequence, setRevealedSequence] = useState<string[]>([]);
  const [roundSequence, setRoundSequence] = useState<string[]>([]);
  const [roundNamesOrder, setRoundNamesOrder] = useState<string[]>([]);
  const [sequenceCursor, setSequenceCursor] = useState(0);

  const isNamesMode = drawMode === "names";
  const isSequenceMode = drawMode === "sequence";
  const isPrizesMode = drawMode === "prizes";

  useEffect(() => {
    setSequenceCursor(0);
    setRevealedSequence([]);
    setRoundSequence([]);
    setRoundNamesOrder([]);
  }, [names, sequenceOrder, isSequenceMode, isNamesMode]);

  const currentSequence = useMemo(() => {
    if (sequenceOrder.length) return sequenceOrder;
    return roundSequence.length ? roundSequence : names;
  }, [sequenceOrder, roundSequence, names]);

  const sequenceRemaining = Math.max(currentSequence.length - sequenceCursor, 0);

  const prizeEntries = useMemo(
    () => Object.entries(prizeByNumber).filter(([, value]) => value && value.trim()),
    [prizeByNumber]
  );

  const availableNumbers = useMemo(
    () => numbers.filter((n) => !popped[n]),
    [numbers, popped]
  );

  const canStart = useMemo(() => {
    if (isNamesMode) return names.length > 0;
    if (isSequenceMode) {
      const base = sequenceOrder.length ? sequenceOrder : names;
      return base.length > 0;
    }
    return prizes.length > 0;
  }, [isNamesMode, isSequenceMode, names.length, numbers.length, sequenceOrder.length, prizes.length]);

  const overlayText = useMemo(() => {
    if (isPrizesMode) return directPrize;
    if (isSequenceMode) return selectedName;
    return selectedName;
  }, [isPrizesMode, isSequenceMode, selectedName, directPrize]);

  const drawModeLabel = isNamesMode
    ? "Sorteio por Balões"
    : isSequenceMode
    ? "Sorteio de Sequência"
    : "Sorteio de Prêmios";

  const busy = showVideo || showResultOverlay;

  const ambient = useMemo(
    () =>
      new Array(12).fill(0).map((_, i) => {
        const left = Math.round((i / 12) * 100);
        const dur = 10000 + Math.floor(Math.random() * 8000);
        const delay = Math.floor(Math.random() * 6000);
        const hue = 330 + Math.floor(Math.random() * 40);
        const bg = `hsl(${hue} 80% 85%)`;
        return { left, dur, delay, bg };
      }),
    []
  );

  const confettiPieces = useMemo(() => {
    if (!chosenPrize) return [] as Array<Record<string, string>>;
    const colors = [
      "#f59e0b",
      "#fbbf24",
      "#fde68a",
      "#fcd34d",
      "#d97706",
      "#ef4444",
      "#60a5fa",
      "#34d399",
      "#a78bfa",
      "#f472b6",
    ];
    const count = 150;
    return Array.from({ length: count }).map((_, i) => {
      const left = Math.random() * 100;
      const size = 6 + Math.random() * 6;
      const dur = 2200 + Math.random() * 1600;
      const delay = Math.random() * 300;
      const rot = Math.floor(Math.random() * 360);
      const color = colors[i % colors.length];
      return {
        "--left": `${left}%`,
        "--size": `${size}px`,
        "--dur": `${dur}ms`,
        "--delay": `${delay}ms`,
        "--rot": `${rot}deg`,
        "--color": color,
      } as Record<string, string>;
    });
  }, [chosenPrize]);

  useEffect(() => {
    if (!isSequenceMode) {
      setRevealedSequence([]);
    }
  }, [isSequenceMode]);

  function resetRound() {
    setShowModal(false);
    setChosenPrize(null);
    setPickedNumber(null);
    setSelectedName(null);
    setSelectedNumber(null);
    setDirectPrize(null);
    setDirectPrizeImage(null);
  }

  function handleStart() {
    if (busy || !canStart) return;

    setChosenPrize(null);
    setPickedNumber(null);
    setSelectedName(null);
    setSelectedNumber(null);
    setDirectPrize(null);
    setDirectPrizeImage(null);

    if (isNamesMode) {
      if (!roundNamesOrder.length) {
        const shuffled = [...names];
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        setRoundNamesOrder(shuffled);
        setSelectedName(shuffled[0] ?? null);
      } else {
        setSelectedName(roundNamesOrder[0] ?? null);
      }
    } else if (isSequenceMode) {
      if (!roundSequence.length) {
        const base = sequenceOrder.length ? sequenceOrder : names;
        const shuffled = [...base];
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        setRoundSequence(shuffled);
        setSequenceCursor(0);
        setSelectedName(shuffled[0]);
      } else {
        const nextName = roundSequence[Math.min(sequenceCursor, roundSequence.length - 1)];
        if (!nextName) return;
        setSelectedName(nextName);
      }
    } else {
      const prize = prizes[Math.floor(Math.random() * prizes.length)];
      if (!prize) return;
      setDirectPrize(prize.title);
      setDirectPrizeImage(prize.imageUrl || null);
    }

    setShowVideo(true);
    if (audioEl.current && isMusicEnabled) {
      audioEl.current.currentTime = 0;
      audioEl.current.play().catch(() => {});
    }
  }

  function handleVideoEnded() {
    setShowVideo(false);
    setShowResultOverlay(true);
    window.setTimeout(() => {
      setShowResultOverlay(false);
      if (isPrizesMode && directPrize) {
        setChosenPrize(directPrize);
      }
      if (isNamesMode && roundNamesOrder.length) {
        setRevealedSequence(roundNamesOrder);
      }
      setShowModal(true);
    }, 1500);
  }

  function pickBalloon(num: string) {
    if (!isNamesMode || chosenPrize) return;
    setPopped((prev) => ({ ...prev, [num]: true }));
    setPickedNumber(num);
    const prize = prizeByNumber[num];
    setChosenPrize(prize && prize.trim() ? prize : "Sem prêmio definido");
  }

  function handleSequenceContinue() {
    if (selectedName) {
      setRevealedSequence((prev) => (prev.includes(selectedName) ? prev : [...prev, selectedName]));
    }
    setSequenceCursor((prev) => Math.min(prev + 1, roundSequence.length));
    resetRound();
  }

  function handlePrizeContinue() {
    resetRound();
  }

  return (
    <main
      className="relative min-h-screen overflow-hidden bg-[#F6F4F1]"
      style={{
        backgroundImage: "url(/assets/flower-coins.png)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="relative flex flex-col min-h-dvh" style={SAFE_AREA_INSETS}>
        <div className="relative z-20 flex-1">
          <div className="max-w-6xl mx-auto px-6 pt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs sm:text-sm px-3 py-1.5 rounded-full bg-gray-900 text-white">{drawModeLabel}</span>
            {isSequenceMode && (
              <span className="text-xs sm:text-sm px-3 py-1.5 rounded-full bg-white/80 border border-white/60 text-gray-700">
                Restam {sequenceRemaining} nomes
              </span>
            )}
            <Link
              to="/config"
              className="text-xs sm:text-sm px-3 py-1.5 rounded-full bg-white/70 backdrop-blur border border-white/50 hover:bg-white"
            >
              Configuração
            </Link>
            <button
              type="button"
              onClick={toggleMusic}
              className="ml-auto text-xs sm:text-sm px-3 py-1.5 rounded-full border border-white/60 bg-white/80 backdrop-blur-sm hover:bg-white focus-visible:outline-none focus-visible:ring focus-visible:ring-amber-200"
            >
              Música: {isMusicEnabled ? "Ligada" : "Desligada"}
            </button>
            <audio ref={audioEl} src="/assets/game-theme.mpeg" loop preload="auto" aria-hidden="true" />
          </div>
        </div>

        <div className="pointer-events-none absolute inset-0">
          {ambient.map((b, i) => (
            <div
              key={i}
              className="animate-float rounded-full opacity-70"
              style={{
                position: "absolute",
                bottom: -120,
                left: `${b.left}%`,
                width: 22 + ((i % 3) + 1) * 10,
                height: 28 + ((i % 3) + 1) * 12,
                background: b.bg,
                filter: "blur(0.5px)",
                animationDuration: `${b.dur}ms`,
                animationDelay: `${b.delay}ms`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6 py-16 flex items-center justify-center">
          <button
            onClick={handleStart}
            disabled={busy || !canStart}
            aria-busy={busy}
            className={`spin-btn group ${busy || !canStart ? "is-busy" : ""}`}
          >
            <span className="btn-shine" aria-hidden></span>
            <span className="btn-content">
              <svg className={`spinner ${busy ? "on" : ""}`} viewBox="0 0 24 24" width="18" height="18" aria-hidden>
                <circle cx="12" cy="12" r="9" strokeWidth="3" fill="none"></circle>
              </svg>
              <span className="label">Girar</span>
            </span>
          </button>
        </div>

        {showModal && (
          <div className="fixed inset-0 z-30 flex items-center justify-center" style={SAFE_AREA_INSETS}>
            <div className="absolute inset-0 modal-backdrop" onClick={resetRound} />
            <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-100 w-[92%] max-w-3xl p-5 sm:p-6">
              {isNamesMode && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                      Ordem sorteada
                    </h2>
                    <button onClick={resetRound} className="text-gray-500 hover:text-gray-700">
                      Fechar
                    </button>
                  </div>
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-700 space-y-3">
                    <div className="font-semibold">Resultado da rodada</div>
                    <ol className="space-y-1 list-inside">
                      {revealedSequence.length === 0 && (
                        <li className="text-gray-500">Nenhum nome sorteado. Clique em "Nova rodada" para girar novamente.</li>
                      )}
                      {revealedSequence.map((name, idx) => (
                        <li key={name} className="font-semibold text-gray-900">
                          <span className="mr-2 text-gray-500">{idx + 1}º</span>
                          <span>{name}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="mt-2 flex items-center justify-end gap-3">
                    <button onClick={resetRound} className="px-3 py-2 text-sm rounded-md border">
                      Fechar
                    </button>
                    <button
                      onClick={() => {
                        setRoundNamesOrder([]);
                        setRevealedSequence([]);
                        setShowModal(false);
                      }}
                      className="px-3 py-2 text-sm rounded-md bg-gray-900 text-white"
                    >
                      Nova rodada
                    </button>
                  </div>
                </div>
              )}

              {isSequenceMode && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Ordem sorteada</h2>
                    <button onClick={resetRound} className="text-gray-500 hover:text-gray-700">
                      Fechar
                    </button>
                  </div>
                  <div className="prize-hero text-center">{selectedName}</div>
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-700 space-y-3">
                    <div className="font-semibold">Ranking do sorteio</div>
                    <ol className="space-y-1 list-decimal list-inside">
                      {roundNamesOrder.length === 0 && revealedSequence.length === 0 && (
                        <li className="text-gray-500">Rodada atual sem nomes exibidos.</li>
                      )}
                      {revealedSequence.map((name, idx) => (
                        <li key={name} className="font-semibold text-gray-900">
                          {idx + 1}º {name}
                        </li>
                      ))}
                    </ol>
                    {sequenceRemaining > 0 && (
                      <div className="mt-2 text-xs text-gray-500">
                        Restam {sequenceRemaining} nomes para revelar nesta rodada.
                      </div>
                    )}
                  </div>
                  <div className="mt-2 flex items-center justify-end gap-3">
                    <button onClick={resetRound} className="px-3 py-2 text-sm rounded-md border">
                      Fechar
                    </button>
                    <button
                      onClick={handleSequenceContinue}
                      className="px-3 py-2 text-sm rounded-md bg-gray-900 text-white"
                    >
                      Próximo nome
                    </button>
                  </div>
                </div>
              )}

              {isPrizesMode && (
                <div className="flex flex-col gap-4 items-center text-center">
                  <button onClick={resetRound} className="self-end text-gray-500 hover:text-gray-700">
                    Fechar
                  </button>
                  <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Prêmio sorteado</h2>
                  <div className="prize-hero text-center">{directPrize}</div>
                  {directPrizeImage && (
                    <div className="w-full max-w-sm rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <img src={directPrizeImage} alt={directPrize ?? "Prêmio"} className="w-full h-56 object-cover" />
                    </div>
                  )}
                  <div className="mt-2 flex items-center justify-center gap-3">
                    <button onClick={resetRound} className="px-3 py-2 text-sm rounded-md border">
                      Fechar
                    </button>
                    <button onClick={handlePrizeContinue} className="px-3 py-2 text-sm rounded-md bg-gray-900 text-white">
                      Nova rodada
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {showVideo && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-white" style={SAFE_AREA_INSETS}>
            <div className="h-full w-full bg-white">
              <video
                src="/assets/spin.mp4"
                autoPlay
                muted
                playsInline
                className="h-full w-full object-contain"
                style={{ maxHeight: "100%", maxWidth: "100%" }}
                onEnded={handleVideoEnded}
                onError={handleVideoEnded}
              />
            </div>
          </div>
        )}

        {showResultOverlay && overlayText && (
          <div className="fixed inset-0 z-40 flex items-center justify-center" style={SAFE_AREA_INSETS}>
            <div className="prize-hero float-gold text-center">{overlayText}</div>
          </div>
        )}

        {chosenPrize && (
          <>
            <div className="confetti-layer" style={SAFE_AREA_INSETS}>
              {confettiPieces.map((s, i) => (
                <div key={i} className="confetti-piece" style={s as any} />
              ))}
            </div>
            <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none" style={SAFE_AREA_INSETS}>
              <div className="prize-hero text-center">{chosenPrize}</div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
