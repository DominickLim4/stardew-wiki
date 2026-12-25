import { useRef } from 'react';
import { Abertura } from '../inicio/Abertura';
import { Calendario } from '../inicio/Calendario';
import { CentroInicio } from '../inicio/CentroInicio';
import { ComoSeFaz } from '../inicio/ComoSeFaz';
import { Fecho } from '../inicio/Fecho';
import { Mar } from '../inicio/Mar';
import { Mina } from '../inicio/Mina';
import { Perguntas } from '../inicio/Perguntas';
import { Temporada } from '../inicio/Temporada';
import { Vila } from '../inicio/Vila';
import { useBrotar } from '../nucleo/revelar';

export function Inicio() {
  const raiz = useRef<HTMLDivElement>(null);
  useBrotar(raiz);
  return (
    <div ref={raiz}>
      <title>Stardew Wiki: tudo sobre o jogo, em português</title>
      <Abertura />
      <Perguntas />
      <Temporada />
      <ComoSeFaz />
      <Vila />
      <CentroInicio />
      <Mar />
      <Mina />
      <Calendario />
      <Fecho />
    </div>
  );
}
