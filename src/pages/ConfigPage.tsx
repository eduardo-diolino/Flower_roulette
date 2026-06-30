import { Link } from "react-router-dom";
import { PrizeItem, useWheelStore } from "../store/useWheelStore";

const palette = ["#FBCFE8", "#C7D2FE", "#BBF7D0", "#FDE68A", "#FECACA", "#A5B4FC", "#FEF08A"];

export default function ConfigPage() {
  const {
    namesText,
    names,
    balloonCount,
    startNumber,
    numbersText,
    numbers,
    prizeByNumber,
    prizes,
    balloonColors,
    drawMode,
    setNamesText,
    setBalloonCount,
    setStartNumber,
    setNumbersText,
    setBalloonColor,
    addPrize,
    updatePrize,
    removePrize,
    setPrize,
    resetPrizes,
    resetSequence,
    shuffleSequence,
    sequenceOrder,
    setDrawMode,
  } = useWheelStore();

  return (
    <main className="min-h-screen bg-[#F6F4F1] bg-cover bg-center" style={{ backgroundImage: "url(/assets/flower-coins.png)" }}>
      <div className="max-w-5xl mx-auto px-6 py-8">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <img src="/assets/logo-flower-coins.jpeg" alt="Logo" className="w-10 h-10 rounded object-cover" />
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Configuração da Roleta</h1>
              <p className="text-xs text-gray-600">Escolha o tipo de sorteio e personalize a rodada.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-white/70 backdrop-blur rounded-full px-3 py-1.5 border border-white/50">
              <span className="text-xs font-medium text-gray-700">Modo de sorteio</span>
              <div className="flex items-center gap-1">
                {[
                  { label: "Nomes", value: "names" },
                  { label: "Sequência", value: "sequence" },
                  { label: "Prêmios", value: "prizes" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDrawMode(opt.value as any)}
                    className={`text-xs px-2.5 py-1 rounded-full border transition ${drawMode === opt.value ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-700 border-gray-200 hover:border-gray-400"}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <Link to="/" className="text-sm px-3 py-2 rounded-md bg-gray-900 text-white">Ir para a Roleta</Link>
          </div>
        </header>

        {/* Names */}
        <section className="bg-white/70 backdrop-blur rounded-xl p-4 sm:p-6 border border-white/50 shadow-sm mb-6">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="text-lg font-semibold text-gray-900">Participantes</h2>
            <span className="text-xs text-gray-500">Usado quando o modo de sorteio for "Nomes".</span>
          </div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nomes (separe por vírgula ou linha)</label>
          <textarea value={namesText} onChange={(e) => setNamesText(e.target.value)} rows={4} className="w-full resize-y rounded-md border border-gray-300 p-2 text-sm" />
          <div className="text-xs text-gray-600 mt-2">Total: {names.length}</div>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-gray-600">
            <button onClick={resetSequence} className="px-3 py-1.5 rounded border">Reiniciar ordem</button>
            <button onClick={shuffleSequence} className="px-3 py-1.5 rounded border">Embaralhar ordem</button>
            <span>Ordem atual: {sequenceOrder.length ? sequenceOrder.join(" → ") : "(seguir ordem original)"}</span>
          </div>
        </section>

        {/* Numbers */}
        <section className="bg-white/70 backdrop-blur rounded-xl p-4 sm:p-6 border border-white/50 shadow-sm mb-6">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="text-lg font-semibold text-gray-900">Balões e Numeração</h2>
            <span className="text-xs text-gray-500">Defina sequência ou lista manual de números.</span>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Qtd de balões</label>
              <input
                type="number"
                min={1}
                value={balloonCount}
                onChange={(e) => setBalloonCount(parseInt(e.target.value || "1"))}
                className="w-full rounded-md border border-gray-300 p-2 text-sm"
              />
              <p className="text-[11px] text-gray-500 mt-1">Permite qualquer quantidade; use números manuais para pular valores.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Início da numeração</label>
              <input type="number" value={startNumber} onChange={(e) => setStartNumber(parseInt(e.target.value || "1"))} className="w-full rounded-md border border-gray-300 p-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Lista de números (opcional)</label>
              <input value={numbersText} onChange={(e) => setNumbersText(e.target.value)} placeholder="Ex.: 5,10,15,20" className="w-full rounded-md border border-gray-300 p-2 text-sm" />
            </div>
          </div>
          <div className="mt-6">
            <h3 className="text-sm font-semibold text-gray-800 mb-2">Cores dos balões</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {numbers.map((num, idx) => (
                <div key={num} className="flex flex-col gap-1 bg-white/70 border border-gray-200 rounded-lg p-3">
                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <span>Balão {num}</span>
                    <button
                      type="button"
                      className="rounded-full p-1 border border-gray-300 hover:border-gray-500"
                      onClick={() => setBalloonColor(num, palette[(idx + 1) % palette.length])}
                    >
                      <span className="block w-4 h-4 rounded-full" style={{ backgroundColor: palette[(idx + 1) % palette.length] }} />
                    </button>
                  </div>
                  <label className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full border border-gray-200" style={{ backgroundColor: balloonColors[num] }} />
                    <input
                      type="color"
                      value={balloonColors[num] ?? palette[idx % palette.length]}
                      onChange={(e) => setBalloonColor(num, e.target.value)}
                      className="h-9 w-16 border border-gray-200 rounded"
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>
          <div className="text-xs text-gray-600 mt-4">Números gerados: {numbers.join(", ")}</div>
        </section>

        {/* Prize catalog */}
        <section className="bg-white/70 backdrop-blur rounded-xl p-4 sm:p-6 border border-white/50 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Catálogo de prêmios</h2>
              <p className="text-xs text-gray-500">Cadastre cada prêmio com imagem para o sorteio dedicado.</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={addPrize} className="text-sm px-3 py-1.5 rounded-md bg-gray-900 text-white">Adicionar prêmio</button>
              <button onClick={resetPrizes} className="text-sm px-3 py-1.5 rounded border">Limpar tudo</button>
            </div>
          </div>
          <div className="space-y-3">
            {prizes.length === 0 && (
              <div className="text-sm text-gray-500 border border-dashed border-gray-300 rounded-lg p-4 text-center">
                Nenhum prêmio cadastrado ainda. Clique em “Adicionar prêmio” para começar.
              </div>
            )}
            {prizes.map((prize: PrizeItem, idx: number) => (
              <div key={prize.id} className="flex flex-col sm:flex-row gap-3 bg-white/80 border border-gray-200 rounded-xl p-3">
                <div className="flex-1 space-y-2">
                  <label className="block text-xs font-medium text-gray-600">Título do prêmio</label>
                  <input
                    value={prize.title}
                    onChange={(e) => updatePrize(prize.id, { title: e.target.value })}
                    className="w-full text-sm border border-gray-300 rounded-md px-2 py-1.5"
                    placeholder={`Prêmio ${idx + 1}`}
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <label className="block text-xs font-medium text-gray-600">URL da imagem</label>
                  <input
                    value={prize.imageUrl}
                    onChange={(e) => updatePrize(prize.id, { imageUrl: e.target.value })}
                    className="w-full text-sm border border-gray-300 rounded-md px-2 py-1.5"
                    placeholder="https://..."
                  />
                  {prize.imageUrl && (
                    <div className="rounded-lg border border-gray-200 overflow-hidden">
                      <img src={prize.imageUrl} alt={prize.title || `Prêmio ${idx + 1}`} className="w-full h-32 object-cover" onError={(event) => (event.currentTarget.style.display = "none")} />
                    </div>
                  )}
                </div>
                <div className="flex sm:flex-col justify-between items-end sm:items-center gap-2">
                  <button
                    onClick={() => removePrize(prize.id)}
                    className="text-xs px-3 py-1.5 rounded border border-red-200 text-red-600 hover:border-red-400"
                  >
                    Remover
                  </button>
                  <div className="text-[11px] text-gray-500">ID: {prize.id.slice(0, 8)}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
