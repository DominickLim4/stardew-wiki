import { Elo } from './Transicao';

export function Rodape() {
  return (
    <footer className="rodape">
      <div><Elo para="/" className="marca">Stardew Wiki</Elo><Elo para="/sem-internet" className="rodape-app">Usar no celular, sem internet</Elo></div>
      <p>Projeto de fã, sem ligação oficial com o jogo. Stardew Valley, seus personagens e sua arte pertencem à ConcernedApe.</p>
      <p>Dados do pacote aberto <a href="https://github.com/chiefpansancolt/stardew-valley-data">stardew-valley-data</a>. Alguns nomes em português são tradução nossa; o nome em inglês aparece ao lado para conferir.</p>
    </footer>
  );
}
