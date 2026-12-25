import { useState } from 'react';
import { atualizar, useAplicativo } from './aplicativo';

/** Aviso de que há uma versão nova do site. */
export function Novidade() {
  const { novidade } = useAplicativo(), [depois, deixar] = useState(false);
  return <div className="novidade" role="status">{novidade && !depois && <p><span>O site tem uma versão nova.</span><button type="button" className="botao" onClick={atualizar}>Atualizar</button><button type="button" onClick={() => deixar(true)}>Depois</button></p>}</div>;
}
