// Visual e animação de cada anime concluído (0.49.0).
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeEnv } from './helpers.js';
import { AcompanhamentoAnime } from '../../src/core/anime-acompanhamento.js';
import { mediaSegura } from '../../src/core/anime-calendario.js';
import { RegistroPacotes, animAnime } from '../../src/core/anime-pacotes.js';
import { animesConcluidos, genesDosConcluidos, desbloqueiosDeAnime, idConcluido, animeDoId } from '../../src/core/anime-concluidos.js';
import { Loja } from '../../src/core/loja.js';

const T0 = Date.UTC(2026, 11, 1, 12, 0);
const midia = (id, titulo, extra = {}) => mediaSegura({ id, title: { romaji: titulo, english: titulo }, format: 'TV', status: 'FINISHED', episodes: 2, duration: 24, genres: ['Action'], coverImage: { color: '#1565c0' }, tags: [{ name: 'Ninja', rank: 90, isMediaSpoiler: false }], ...extra });

function concluir(ac, id, titulo, extra) {
  ac.seguir(midia(id, titulo, extra));
  const eps = extra?.episodes ?? 2;
  let r;
  for (let e = 1; e <= eps; e++) r = ac.registrarManual({ anime: id, episodio: e });
  return r;
}

test('todo anime concluído tem visual e animação; o jeito de tocar não repete entre animes', () => {
  const ac = new AcompanhamentoAnime({ now: () => T0, mono: () => 0 });
  for (let i = 1; i <= 60; i++) concluir(ac, 2000 + i, `Anime ${i}`);
  ac.seguir(midia(9999, 'Pela metade', { episodes: 12 }));
  ac.registrarManual({ anime: 9999, episodio: 1 });
  const lista = animesConcluidos(ac.st.animes);
  assert.equal(lista.length, 60, 'só os concluídos');
  const genes = genesDosConcluidos(lista);
  const combos = new Set([...genes.values()].map((g) => `${g.intensidade}:${g.ritmo}:${g.arremate}`));
  assert.equal(combos.size, 60, 'cada anime toca do seu jeito');
  const reg = new RegistroPacotes({});
  const d = desbloqueiosDeAnime(ac.st.animes, { pacoteDe: (a) => reg.doAnime(ac.anime(a.id)) });
  for (const x of d) {
    assert.ok(x.visual.pacote, `${x.titulo} tem visual`);
    assert.ok(x.animacao.estilo && x.animacao.contexto, `${x.titulo} tem animação`);
  }
  assert.equal(animeDoId(idConcluido(2001)), 2001);
});

test('companion: concluir libera o visual (carimbo), toca a comemoração e veste de vez até tirar', () => {
  const e = makeEnv({ settings: { speechFrequency: 'off' }, profile: { lembreteComida: { ativo: false }, lembreteTreino: { ativo: false } } });
  e.companion.start();
  e.clock.advance(3000);
  const agora = () => T0 + e.clock.now();
  const ac = new AcompanhamentoAnime({ now: agora, mono: () => e.clock.now() });
  e.companion.loja = new Loja({ now: agora });
  e.companion.animeConectar({ acomp: ac, registro: new RegistroPacotes({}) });
  ac.seguir(midia(77, 'Ninja Teste'));
  ac.registrarManual({ anime: 77, episodio: 1 });
  const r = ac.registrarManual({ anime: 77, episodio: 2 });
  const txt = e.companion._animeRespostaRegistro(r, { manual: true });
  assert.match(txt, /Desbloqueado: visual e comemoração de Ninja Teste/);
  const lista = e.companion.animeConcluidos();
  assert.equal(lista.length, 1);
  e.clock.advance(20000);
  const t = e.companion.animeTocarConcluido(lista[0].id);
  assert.equal(t.ok, true);
  const p = e.companion._animePacoteDe(77);
  assert.ok([animAnime(p.estilo, 'conquista'), animAnime(p.estilo, 'encerramento'), animAnime(p.estilo, 'moedas')].includes(e.companion.ambientItem?.id));
  assert.equal(e.companion.animeVestirConcluido(lista[0].id).ok, true);
  e.clock.advance(60000);
  assert.ok(e.companion._animeVestido(), 'fica vestido depois da visita');
  assert.equal(e.companion.animeConcluidos()[0].visual.vestido, true);
  e.companion.animeVestirConcluido(null);
  assert.equal(e.companion._animeVestido(), false);
  assert.equal(e.companion.animeVestirConcluido(idConcluido(12345)).ok, false, 'anime não concluído não veste');
});
