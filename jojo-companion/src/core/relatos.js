// Relatos para o João (0.49.3, decisão do João em 08/12/2026: "Envio automático (token GitHub)"). O resultado
// do teste da internet vira uma issue no repositório privado dele (oaovito/jojo-relatos). O token (fine-grained, só Issues do
// jojo-relatos) vem do segredo JOJO_RELATOS_TOKEN do Actions e é gravado embaralhado em assets/relatos.json
// só no build do CI (o arquivo não vai para o git). Sem o arquivo, nada é enviado e só fica o relatório local.
const CHAVE = 'JoJo-relatos-0.49.3';

const xor = (buf) => Buffer.from(buf.map((b, i) => b ^ CHAVE.charCodeAt(i % CHAVE.length)));

export function embaralharToken(token) {
  return xor(Buffer.from(String(token), 'utf8')).toString('base64');
}

export function lerConfigRelatos(json) {
  if (!json || typeof json !== 'object' || typeof json.t !== 'string' || !/^[\w.-]+\/[\w.-]+$/.test(json.repo || '')) return null;
  try {
    const token = xor(Buffer.from(json.t, 'base64')).toString('utf8');
    return /^(github_pat_|ghp_)[\w]+$/.test(token) ? { repo: json.repo, token } : null;
  } catch { return null; }
}

/** Abre a issue com o relatório. Devolve { ok, numero?, erro? }; nunca lança. */
export async function enviarRelato({ fetch, cfg, titulo, corpo, versao = '' }) {
  if (!cfg) return { ok: false, erro: 'sem_token' };
  try {
    const r = await fetch(`https://api.github.com/repos/${cfg.repo}/issues`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${cfg.token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json', 'User-Agent': `JoJoCompanion/${versao}` },
      body: JSON.stringify({ title: String(titulo).slice(0, 200), body: String(corpo).slice(0, 60000) }),
      signal: AbortSignal.timeout(20e3),
    });
    if (!r.ok) return { ok: false, erro: `http_${r.status}` };
    const j = await r.json().catch(() => ({}));
    return { ok: true, numero: j.number ?? null };
  } catch (e) { return { ok: false, erro: String(e.name === 'TimeoutError' ? 'tempo' : 'rede') }; }
}
