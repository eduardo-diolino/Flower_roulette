# Roleta Flower Coins – Guia do Projeto

Este projeto entrega uma roleta interativa com seleção de nomes, boneca AGNA como gatilho de giro, balões flutuando no fundo (FLOWER COINS) e uma grade de balões numerados para revelação de prêmios após o giro.

## Comandos do projeto
- Instalar dependências: `npm install`
- Build de produção: `npm run build`
- Pré-visualização do build: `npm run preview` (serve o conteúdo de `dist/`)
- Não há lint nem testes configurados neste template.

## Arquitetura de alto nível
- Framework: React 18 + TypeScript + Vite 7
- Estilos: Tailwind CSS + regras CSS adicionais em `src/index.css`
- Entrada: `src/main.tsx`
- Navegação e páginas: React Router
  - `/` (WheelPage): fluxo do sorteio (vídeo de giro → nome dourado → balões)
  - `/config` (ConfigPage): configuração de nomes, numeração e prêmios por número
- Estado global: Zustand em `src/store/useWheelStore.ts` (sincroniza `names`, `numbers` e `prizeByNumber`)
- Assets: `public/assets/` (em produção, referencie com caminhos absolutos `/assets/...`)
- Saída do build: `dist/`

### Fluxo principal
1. Configuração (em `/config`)
   - Nomes (separados por vírgula/linhas)
   - Quantidade de balões e numeração (automática ou manual)
   - Prêmios por número (um a um)
2. Sorteio (em `/`)
   - Clique no botão “Girar” (ou AGNA) inicia `showVideo` e toca `/assets/spin.mp4`
   - Ao fim do vídeo, mostra overlay com o nome sorteado (dourado flutuante)
   - Abre modal com grid de balões numerados para revelar o prêmio
3. Escolha do balão
   - Balão “estoura” e revela `prizeByNumber[n]`
   - Nome sorteado é removido da lista para a próxima rodada

## Diretrizes importantes
- Caminhos de assets em produção DEVEM ser absolutos: `/assets/...`
- Após qualquer alteração de código, execute `npm run build` e verifique erros de TypeScript
- Textos de UI em português; código (variáveis, comentários) em inglês
- Não há backend; mapeamento número→prêmio ocorre em memória por rodada

## UI/Estilo
- Botão “Girar” com visual premium (gradiente dourado, brilho e microinterações):
  - Marcação em `src/pages/WheelPage.tsx` (classe `spin-btn`, `spinner`, `btn-shine`)
  - Estilos em `src/index.css` na seção “Premium Spin Button styles” (`.spin-btn`, `.spinner`, animações `spin360` e `sheenSweep`)
- Overlays e celebração:
  - Nome dourado flutuante: classes `prize-hero` e `float-gold`
  - Confetes: `confetti-layer` e `confetti-piece`
  - Balões do modal: classe `balloon` com `--bg`

## Evoluções sugeridas
- Persistir configurações no navegador (localStorage)
- Som de giro/estouro
- Proteção simples de `/config`
