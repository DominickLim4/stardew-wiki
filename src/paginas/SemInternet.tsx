import { useEffect } from 'react';
import { baixarTudo, instalar, useAplicativo, verCopia } from '../app/aplicativo';
import { Elo } from '../nucleo/Transicao';
import { Folha } from './Comuns';

const mega = (b: number) => `${Math.max(1, Math.round(b / 1e6))} MB`;
const iphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export default function SemInternet() {
  const { existe, copia, podeInstalar, instalado } = useAplicativo(), pronta = copia !== null && copia.falta === 0, feito = copia ? ((copia.total - copia.falta) / copia.total) * 100 : 0;
  useEffect(verCopia, []);
  return (
    <Folha titulo="No celular, sem internet" tema="junimo" classe="sem-internet" resumo="Deixe a wiki na tela de início, como um aplicativo, e consulte até no meio da viagem." figura={<img src="/icones/icone-192.png" alt="" />}>
      <ol className="si-passos">
        <li><h2>Ponha na tela de início</h2>
          {instalado ? <p className="si-pronto">Pronto: você já está usando o aplicativo.</p> : podeInstalar ? <><p>O seu navegador já deixa instalar. Leva poucos segundos.</p><button type="button" className="botao" onClick={() => void instalar()}>Instalar</button></> :
            iphone() ? <ol className="si-como"><li>Abra este site no Safari.</li><li>Toque no botão Compartilhar.</li><li>Escolha “Adicionar à Tela de Início”.</li></ol> :
              <><p>No Android, abra o menu do navegador e escolha “Instalar aplicativo” ou “Adicionar à tela inicial”.</p><p>No iPhone, abra no Safari, toque em Compartilhar e escolha “Adicionar à Tela de Início”.</p></>}</li>
        <li><h2>Baixe tudo para usar sem internet</h2>
          {!existe ? <p>Esta parte só funciona no site publicado, em navegadores que aceitam aplicativos. Aqui, por enquanto, a internet continua necessária.</p> : <>
            <p>{pronta ? 'O site inteiro já está neste aparelho. Pode desligar a internet e testar.' : `Os textos já ficam guardados na primeira visita. Faltam os desenhos${copia ? `, ${mega(copia.falta)}` : ''}.`}</p>
            {copia && <div className="centro-barra" role="progressbar" aria-label="Desenhos guardados neste aparelho" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(feito)}><i style={{ width: `${feito}%` }} /></div>}
            <p className="si-conta" role="status">{copia?.baixando ? 'Baixando. Pode continuar usando o site.' : copia?.erro ? 'Alguns desenhos não vieram. Confira a internet e tente de novo: continua de onde parou.' : pronta ? 'Tudo guardado.' : ''}</p>
            {!pronta && <button type="button" className="botao" disabled={!copia || copia.baixando} onClick={() => void baixarTudo()}>{copia?.baixando ? 'Baixando…' : copia?.erro ? 'Tentar de novo' : 'Baixar tudo'}</button>}</>}</li>
      </ol>
      <section className="mj-saber"><h2>Bom saber</h2><ul>
        <li><strong>As marcas ficam em cada aparelho</strong>O que você marca no computador não aparece no celular. Para preencher rápido, use o <Elo para="/meu-jogo">leitor de save</Elo>.</li>
        <li><strong>No iPhone</strong>O aplicativo e o Safari guardam marcas separadas. Escolha um dos dois e fique nele.</li>
        <li><strong>Quando o site mudar</strong>Com internet, aparece um aviso de versão nova. Você decide a hora de atualizar.</li>
      </ul></section>
    </Folha>
  );
}
