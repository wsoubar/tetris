import type { ReactNode } from 'react';
import { useGame } from './useGame';
import { PiecePreview } from './components/PiecePreview';
import type { Action } from './game/types';
import './style.css';

function Icon({ name }: { name: 'sound' | 'mute' | 'sun' | 'moon' | 'pause' | 'play' | 'restart' | 'trophy' }) {
  const paths: Record<string, ReactNode> = {
    sound: <><path d="m11 5-6 4H2v6h3l6 4z"/><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></>,
    mute: <><path d="m11 5-6 4H2v6h3l6 4z"/><path d="m16 9 6 6m0-6-6 6"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>,
    moon: <path d="M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5Z"/>,
    pause: <><path d="M8 5v14M16 5v14"/></>, play: <path d="m8 4 12 8-12 8z"/>,
    restart: <><path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/></>,
    trophy: <><path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v3a4 4 0 0 0 4 4m10-7h4v3a4 4 0 0 1-4 4M12 14v6m-4 1h8"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
const number = (n: number) => Math.floor(n).toLocaleString('pt-BR');
const clock = (ms: number) => `${Math.floor(ms / 60000).toString().padStart(2, '0')}:${Math.floor(ms / 1000 % 60).toString().padStart(2, '0')}`;

export default function App() {
  const game = useGame();
  const { state, settings, best } = game;
  const playing = state.status === 'playing';
  const paused = state.status === 'paused';
  const over = state.status === 'over';
  const touchButton = (action: Action, label: string, symbol: string, repeat = false) => <button key={action} className={`touch-button touch-${action}`} aria-label={label} disabled={!playing}
    onPointerDown={event => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); if (repeat) game.press(action); else game.action(action); }}
    onPointerUp={() => game.release(action)} onPointerCancel={() => game.release(action)} onLostPointerCapture={() => game.release(action)}>{symbol}<span>{label}</span></button>;

  return <div className="app-shell" data-theme={settings.theme}>
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <header className="site-header">
      <a className="brand" href="#" aria-label="Block Rush — início"><span className="brand-symbol"><i/><i/><i/><i/></span><span>block<span className="brand-light">rush</span></span></a>
      <div className="header-center"><span className="status-dot"/> SEU PRÓXIMO RECORDE COMEÇA AQUI</div>
      <div className="header-actions"><button className="icon-button" onClick={game.toggleSound} aria-label={settings.sound ? 'Desativar som' : 'Ativar som'} title={settings.sound ? 'Desativar som' : 'Ativar som'}><Icon name={settings.sound ? 'sound' : 'mute'}/></button><button className="icon-button" onClick={game.toggleTheme} aria-label={settings.theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'} title="Alternar tema"><Icon name={settings.theme === 'dark' ? 'sun' : 'moon'}/></button><span className="header-divider"/><span className="local-badge">100% no seu navegador</span></div>
    </header>

    <main>
      <section className="game-heading"><div><div className="eyebrow"><span/> MENOS DISTRAÇÃO. MAIS RITMO.</div><h1>Encontre seu <em>ritmo.</em></h1><p>Encaixe as peças. Limpe as linhas. Supere seus limites.</p></div><div className="record-badge"><span className="trophy-icon"><Icon name="trophy"/></span><div><span className="micro-label">SEU RECORDE</span><strong>{number(best)}</strong></div><span className="record-unit">PTS</span></div></section>

      <section className="game-layout" aria-label="Área do jogo">
        <aside className="left-panel">
          <div className="panel hold-panel"><div className="panel-title">RESERVA <kbd>C</kbd></div><div className="hold-piece"><PiecePreview type={state.hold} muted={state.holdUsed}/></div><p className="panel-caption">Uma troca por peça</p></div>
          <div className="panel score-panel"><span className="micro-label">PONTUAÇÃO</span><strong className="score-value" aria-live="off">{number(state.score)}</strong><div className="score-accent"/><div className="stat-pair"><span>Nível</span><strong className="level-value">{state.level.toString().padStart(2, '0')}</strong></div><div className="level-progress" role="progressbar" aria-label="Progresso para o próximo nível" aria-valuenow={state.lines % 10} aria-valuemin={0} aria-valuemax={10}><i style={{width: `${state.lines % 10 * 10}%`}}/></div><p className="level-hint">{10 - state.lines % 10} linhas para subir de nível</p><div className="stat-pair"><span>Linhas</span><strong>{number(state.lines).padStart(2, '0')}</strong></div><div className="stat-pair"><span>Tempo</span><strong>{clock(state.elapsed)}</strong></div><div className="stat-pair"><span>Peças</span><strong>{number(state.pieces).padStart(2, '0')}</strong></div></div>
          <div className="session-note"><span className="sparkle">✧</span><p>Cada peça é uma<br/><strong>nova possibilidade.</strong></p></div>
        </aside>

        <div className="board-column"><div className="board-status"><span><i className={`status-dot ${playing ? 'live' : ''}`}/>{playing ? 'EM JOGO' : paused ? 'EM PAUSA' : over ? 'FIM DE JOGO' : 'PRONTO PARA JOGAR'}</span><span>10 × 20</span></div><div className={`board-frame ${paused ? 'is-paused' : ''}`}><canvas ref={game.canvasRef} className="game-canvas" aria-label="Tabuleiro de Block Rush com 10 colunas e 20 linhas"/>
          {!playing && <div className={`board-overlay ${state.status === 'ready' ? 'intro-overlay' : ''}`}><div className="overlay-art"><i/><i/><i/><i/></div><span className="eyebrow">{paused ? 'RESPIRE UM POUCO' : over ? 'MAIS UMA TENTATIVA?' : 'ENTRE NO RITMO'}</span><h2>{paused ? 'Sem pressa.' : over ? 'Fim de jogo.' : <>Tudo se<br/>encaixa.</>}</h2><p>{paused ? 'Seu jogo está esperando por você.' : over ? `Você conquistou ${number(state.score)} pontos e eliminou ${state.lines} linhas.` : 'Um bloco de cada vez, um novo recorde a cada partida.'}</p><button className="primary-button" onClick={paused ? game.pause : game.start}><Icon name="play"/>{paused ? 'Continuar partida' : over ? 'Jogar novamente' : 'Começar a jogar'}<span>↗</span></button><span className="overlay-hint">{paused ? 'ou pressione P' : 'Teclado ou toque. Você escolhe.'}</span></div>}
          {playing && state.combo > 0 && state.clearTimer > 0 && <div className="combo-toast">COMBO ×{state.combo + 1}</div>}
        </div><div className="board-actions"><button className="secondary-button" onClick={game.pause} disabled={state.status === 'ready' || over}><Icon name={paused ? 'play' : 'pause'}/>{paused ? 'Continuar' : 'Pausar'}<kbd>P</kbd></button><button className="secondary-button" onClick={game.restart}><Icon name="restart"/>Reiniciar<kbd>R</kbd></button></div></div>

        <aside className="right-panel"><div className="panel next-panel"><div className="panel-title">A SEGUIR <span className="next-count">05</span></div><div className="next-list">{state.queue.slice(0, 5).map((type, index) => <div className={`next-piece ${index === 0 ? 'next-first' : ''}`} key={`${index}-${type}`}><span className="queue-number">{(index + 1).toString().padStart(2, '0')}</span><PiecePreview type={type}/></div>)}</div></div><div className="panel controls-panel"><div className="panel-title">NO CONTROLE <span>⌘</span></div><div className="control-row"><span>Mover</span><div><kbd>←</kbd><kbd>→</kbd></div></div><div className="control-row"><span>Girar</span><div><kbd>↑</kbd><kbd>Z</kbd><kbd>X</kbd></div></div><div className="control-row"><span>Descer</span><kbd>↓</kbd></div><div className="control-row"><span>Soltar</span><kbd className="space-key">ESPAÇO</kbd></div><div className="control-row"><span>Reservar</span><kbd>C</kbd></div><p className="controls-tip">A silhueta indica onde<br/>sua peça vai cair.</p></div></aside>
      </section>

      <div className="touch-controls" aria-label="Controles de toque">{touchButton('hold', 'Reservar', '⇄')}{touchButton('rotateCCW', 'Girar ↶', '↶')}{touchButton('rotateCW', 'Girar ↷', '↷')}{touchButton('left', 'Esquerda', '←', true)}{touchButton('down', 'Descer', '↓', true)}{touchButton('right', 'Direita', '→', true)}{touchButton('drop', 'Soltar peça', '⇣')}</div>
      <details className="rules"><summary>Como jogar e regras de pontuação <span>+</span></summary><div className="rules-content"><p>Complete linhas horizontais para eliminá-las. O jogo termina quando não há espaço para uma nova peça. As sete peças são distribuídas em grupos embaralhados, com uma de cada tipo por grupo.</p><p><strong>Pontuação:</strong> 1 / 2 / 3 / 4 linhas valem 100 / 300 / 500 / 800 pontos × nível. Eliminações consecutivas rendem 50 × combo × nível. Descida suave: 1 ponto por célula. Queda rápida: 2 pontos por célula. A cada 10 linhas, o nível e a velocidade aumentam.</p><p><strong>Controles:</strong> ← → movem; ↓ desce; ↑ ou X gira no sentido horário; Z gira no sentido anti-horário; Espaço solta; C ou Shift reserva; P ou Esc pausa; R reinicia. No celular, use os botões abaixo do tabuleiro.</p><div className="lifetime-stats" aria-label="Estatísticas gerais"><span>Partidas <strong>{number(game.totals.games)}</strong></span><span>Linhas <strong>{number(game.totals.lines)}</strong></span><span>Peças <strong>{number(game.totals.pieces)}</strong></span><span>Tempo total <strong>{clock(game.totals.time)}</strong></span></div><p>A peça fixa após 0,5 s no chão, com até 15 renovações por movimento ou giro. Sua reserva pode ser trocada uma vez por peça. Recorde, estatísticas, som e tema ficam salvos neste navegador.</p></div></details>
    </main>
    <footer><span>FEITO PARA O SEU PRÓXIMO <strong>“SÓ MAIS UMA”.</strong></span><span><i className="status-dot"/>Sem cadastro. Sem distrações. Só blocos.</span></footer>
  </div>;
}
