import { useBusca } from '../nucleo/Busca';
import { Elo } from '../nucleo/Transicao';

export default function NaoEncontrada() {
  const { abrir } = useBusca();
  return (
    <div className="perdida">
      <title>Página não encontrada | Stardew Wiki</title>
      <img src="/sprites/cena/espantalho.png" alt="" width="144" height="288" />
      <div><h1>Só tem o espantalho aqui</h1><p>Este endereço não existe na wiki.</p><p><button type="button" className="botao" onClick={() => abrir()}>Buscar no guia</button> <Elo para="/">Voltar à fazenda</Elo></p></div>
    </div>
  );
}
