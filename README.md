# Block Rush

Jogo arcade original de blocos em React 19, TypeScript, Vite e Canvas 2D. Sem backend, contas, imagens ou áudio externo.

## Executar

Requer Node.js 22.12+ (ou uma versão mais recente compatível com Vite e Vitest).

```sh
npm install
npm run dev
```

Abra o endereço exibido pelo Vite. Para validação:

```sh
npm test
npm run typecheck
npm run build
```

`dist/` contém o resultado estático de produção. Não há publicação automática.

## Jogabilidade

- Tabuleiro 10 × 20, com duas linhas ocultas de entrada.
- Sete peças, distribuição 7-bag, rotação SRS nos dois sentidos e wall kicks específicos para I.
- Cinco próximas peças, reserva uma vez por peça colocada e silhueta da posição de queda.
- Gravidade de `max(60, 1000 × 0,8^(nível − 1))` milissegundos por célula.
- Fixação após 500 ms em contato com o chão. Movimentos e giros válidos enquanto apoiada renovam esse prazo até 15 vezes por peça; descer não renova o prazo.
- Linhas eliminadas piscam durante 160 ms; a próxima peça entra após a animação.
- Fim de jogo ao bloquear a entrada ou permanecerem blocos nas linhas ocultas após a remoção das linhas completas.
- A partida pausa ao perder o foco ou esconder a aba. O tempo contabiliza apenas a partida ativa.

## Pontuação

| Ação | Pontos |
| --- | --- |
| Uma linha | 100 × nível |
| Duas linhas | 300 × nível |
| Três linhas | 500 × nível |
| Quatro linhas | 800 × nível |
| Combo | 50 × índice do combo × nível |
| Descida suave | 1 por célula |
| Queda rápida | 2 por célula |

A primeira eliminação tem índice de combo 0; a segunda eliminação consecutiva, 1; a terceira, 2. Colocar uma peça sem eliminar linhas encerra o combo. A pontuação de uma eliminação usa o nível anterior à subida. O nível começa em 1 e aumenta a cada 10 linhas. Não há bônus de T-spin ou back-to-back.

## Controles

| Tecla | Ação |
| --- | --- |
| ← / → | Mover |
| ↓ | Descida suave |
| ↑ / X | Girar no sentido horário |
| Z | Girar no sentido anti-horário |
| Espaço | Queda rápida |
| C / Shift | Reservar |
| P / Esc | Pausar ou continuar |
| R | Reiniciar, com confirmação durante uma partida |
| Enter | Iniciar na tela inicial ou após fim de jogo |

Teclado usa repetição própria: DAS de 150 ms, ARR de 40 ms, descida suave a cada 35 ms. A direção pressionada por último tem prioridade. O jogo impede a rolagem pelas teclas de controle. Dispositivos móveis contam com botões de toque e repetição enquanto pressionados.

## Estrutura

```text
src/
  game/
    types.ts           Contratos compartilhados e cores
    pieces.ts          Formas, rotação, tabelas SRS e 7-bag
    engine.ts          Tabuleiro, colisões, tempo, pontuação e estado
    input.ts           Relógio de repetição DAS/ARR
    renderer.ts        Desenho Canvas, silhueta e efeitos
    *.test.ts          Testes das regras e entrada
  services/
    audio.ts           Síntese original via Web Audio API
    storage.ts         Preferências, recorde e estatísticas persistentes
    storage.test.ts    Dados inválidos e armazenamento indisponível
  components/
    PiecePreview.tsx   Miniaturas das peças
  useGame.ts           Integração React, eventos, foco e loop rAF
  App.tsx              Interface, telas e controles
  style.css            Temas e layout responsivo
```

O motor não usa DOM ou React e aceita uma fonte aleatória injetada. Atualizações recebem delta em milissegundos; o integrador limita o delta de um quadro a 100 ms para evitar saltos após travamentos. Não há simulação em segundo plano.

## Persistência e áudio

Chave localStorage: `block-rush.v1`. Guarda recorde, partidas encerradas, linhas, peças, tempo total, som, tema e parâmetros DAS/ARR. Recordes são salvos durante o jogo; totais são consolidados ao terminar, reiniciar ou sair da página. Dados corrompidos, armazenamento bloqueado e limite de espaço não interrompem o jogo. Uma partida em andamento não é restaurada após recarregar.

Sons são sintetizados e liberados apenas após interação do usuário. Podem ser silenciados no cabeçalho; a escolha fica salva. Navegadores sem Web Audio continuam sem som.

## Validação e limites

Testes automatizados cobrem distribuição, limites, colisões, rotação e kicks, gravidade, lock delay e limite de renovações, reserva, silhueta, eliminação, combos, níveis, game over, pausa, determinismo e persistência. O build verifica tipos antes de empacotar.

A validação visual e funcional em navegador real permanece pendente nesta sessão porque o serviço de navegador está indisponível. Não foram verificados áudio em dispositivos reais, gestos multitoque nem compatibilidade entre navegadores. Não há garantia de ausência de erros no console sem essa execução.
