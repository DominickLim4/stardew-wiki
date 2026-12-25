import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { Novidade } from './app/Novidade';
import { Busca, ProvedorBusca } from './nucleo/Busca';
import { Cabecalho } from './nucleo/Cabecalho';
import { Carregamento } from './nucleo/Carregamento';
import { Cursor } from './nucleo/Cursor';
import { ProvedorCentro } from './nucleo/Centro';
import { ProvedorEstacao } from './nucleo/Estacao';
import { Rodape } from './nucleo/Rodape';
import { ProvedorTransicao } from './nucleo/Transicao';
import { Inicio } from './paginas/Inicio';

const Plantacoes = lazy(() => import('./paginas/Plantacoes'));
const DetalhePlantacao = lazy(() => import('./paginas/DetalhePlantacao'));
const Moradores = lazy(() => import('./paginas/Moradores'));
const DetalheMorador = lazy(() => import('./paginas/DetalheMorador'));
const Peixes = lazy(() => import('./paginas/Peixes'));
const DetalhePeixe = lazy(() => import('./paginas/DetalhePeixe'));
const Minerais = lazy(() => import('./paginas/Minerais'));
const DetalheMineral = lazy(() => import('./paginas/DetalheMineral'));
const Receitas = lazy(() => import('./paginas/Receitas'));
const DetalheReceita = lazy(() => import('./paginas/DetalheReceita'));
const Artesanato = lazy(() => import('./paginas/Artesanato'));
const DetalheFabricacao = lazy(() => import('./paginas/DetalheFabricacao'));
const Animais = lazy(() => import('./paginas/Animais'));
const DetalheAnimal = lazy(() => import('./paginas/DetalheAnimal'));
const ItensCatalogo = lazy(() => import('./paginas/ItensCatalogo'));
const DetalheItem = lazy(() => import('./paginas/DetalheItem'));
const Centro = lazy(() => import('./paginas/Centro'));
const Aprender = lazy(() => import('./paginas/Aprender'));
const MapaDaVila = lazy(() => import('./paginas/MapaDaVila'));
const Ilha = lazy(() => import('./paginas/Ilha'));
const Missoes = lazy(() => import('./paginas/Missoes'));
const NotasSecretas = lazy(() => import('./paginas/NotasSecretas'));
const Livros = lazy(() => import('./paginas/Livros'));
const Festivais = lazy(() => import('./paginas/Festivais'));
const Habilidades = lazy(() => import('./paginas/Habilidades'));
const Monstros = lazy(() => import('./paginas/Monstros'));
const Conquistas = lazy(() => import('./paginas/Conquistas'));
const Arvores = lazy(() => import('./paginas/Arvores'));
const Museu = lazy(() => import('./paginas/Museu'));
const Perfeicao = lazy(() => import('./paginas/Perfeicao'));
const PerfeicaoLista = lazy(() => import('./paginas/PerfeicaoLista'));
const MeuJogo = lazy(() => import('./paginas/MeuJogo'));
const Equipamentos = lazy(() => import('./paginas/Equipamentos'));
const Casamento = lazy(() => import('./paginas/Casamento'));
const Fazendas = lazy(() => import('./paginas/Fazendas'));
const SemInternet = lazy(() => import('./paginas/SemInternet'));
// Lista de trabalho das gravações: não vai para o site publicado.
const Gravacoes = import.meta.env.DEV ? lazy(() => import('./paginas/Gravacoes')) : null;
const NaoEncontrada = lazy(() => import('./paginas/NaoEncontrada'));

/** Baixa as outras páginas quando o navegador estiver livre, para a troca de tela não esperar rede. */
const adiantarPaginas = () => {
  for (const pagina of [
    () => import('./paginas/Plantacoes'), () => import('./paginas/DetalhePlantacao'), () => import('./paginas/Moradores'), () => import('./paginas/DetalheMorador'),
    () => import('./paginas/Peixes'), () => import('./paginas/DetalhePeixe'), () => import('./paginas/Minerais'), () => import('./paginas/DetalheMineral'), () => import('./paginas/Aprender'),
    () => import('./paginas/Receitas'), () => import('./paginas/DetalheReceita'), () => import('./paginas/Artesanato'), () => import('./paginas/DetalheFabricacao'), () => import('./paginas/Animais'), () => import('./paginas/DetalheAnimal'), () => import('./paginas/ItensCatalogo'), () => import('./paginas/DetalheItem'), () => import('./paginas/Centro'),
    () => import('./paginas/Perfeicao'), () => import('./paginas/PerfeicaoLista'), () => import('./paginas/MapaDaVila'), () => import('./paginas/Ilha'), () => import('./paginas/Missoes'), () => import('./paginas/NotasSecretas'), () => import('./paginas/Livros'), () => import('./paginas/Festivais'), () => import('./paginas/Habilidades'), () => import('./paginas/Monstros'), () => import('./paginas/Conquistas'), () => import('./paginas/Arvores'), () => import('./paginas/Museu'),
    () => import('./paginas/MeuJogo'), () => import('./paginas/Equipamentos'), () => import('./paginas/Casamento'), () => import('./paginas/Fazendas'), () => import('./paginas/SemInternet'),
  ]) void pagina();
};

export function App() {
  const { pathname } = useLocation();
  useEffect(() => { const id = setTimeout(adiantarPaginas, 2500); return () => clearTimeout(id); }, []);
  return (
    <ProvedorEstacao>
      <ProvedorTransicao>
        <ProvedorCentro><ProvedorBusca>
          <a className="pular" href="#conteudo">Ir para o conteúdo</a>
          <Cabecalho />
          <main id="conteudo" key={pathname}>
            <Suspense fallback={<div className="espera" aria-busy="true" />}>
              <Routes>
                <Route index element={<Inicio />} />
                <Route path="plantacoes" element={<Plantacoes />} />
                <Route path="plantacoes/:id" element={<DetalhePlantacao />} />
                <Route path="moradores" element={<Moradores />} />
                <Route path="moradores/:id" element={<DetalheMorador />} />
                <Route path="peixes" element={<Peixes />} />
                <Route path="peixes/:id" element={<DetalhePeixe />} />
                <Route path="minerais" element={<Minerais />} />
                <Route path="minerais/:id" element={<DetalheMineral />} />
                <Route path="receitas" element={<Receitas />} />
                <Route path="receitas/:id" element={<DetalheReceita />} />
                <Route path="artesanato" element={<Artesanato />} />
                <Route path="artesanato/:id" element={<DetalheFabricacao />} />
                <Route path="animais" element={<Animais />} />
                <Route path="animais/:id" element={<DetalheAnimal />} />
                <Route path="itens" element={<ItensCatalogo />} />
                <Route path="itens/:id" element={<DetalheItem />} />
                <Route path="centro-comunitario" element={<Centro />} />
                <Route path="vila" element={<MapaDaVila />} />
                <Route path="ilha-gengibre" element={<Ilha />} />
                <Route path="missoes" element={<Missoes />} />
                <Route path="notas-secretas" element={<NotasSecretas />} />
                <Route path="livros" element={<Livros />} />
                <Route path="festivais" element={<Festivais />} />
                <Route path="habilidades" element={<Habilidades />} />
                <Route path="monstros" element={<Monstros />} />
                <Route path="conquistas" element={<Conquistas />} />
                <Route path="arvores" element={<Arvores />} />
                <Route path="museu" element={<Museu />} />
                <Route path="perfeicao" element={<Perfeicao />} />
                <Route path="perfeicao/:id" element={<PerfeicaoLista />} />
                <Route path="meu-jogo" element={<MeuJogo />} />
                <Route path="equipamentos" element={<Equipamentos />} />
                <Route path="casamento" element={<Casamento />} />
                <Route path="fazendas" element={<Fazendas />} />
                <Route path="sem-internet" element={<SemInternet />} />
                {Gravacoes && <Route path="gravacoes" element={<Gravacoes />} />}
                <Route path="aprender" element={<Aprender />} />
                <Route path="*" element={<NaoEncontrada />} />
              </Routes>
            </Suspense>
          </main>
          <Rodape />
          <Busca />
          <Novidade />
        </ProvedorBusca></ProvedorCentro>
      </ProvedorTransicao>
      <Carregamento />
      <Cursor />
    </ProvedorEstacao>
  );
}
