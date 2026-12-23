// Assina uma versão para estações e servidores e grava o versao.json que o painel busca.
// Roda no GitHub Actions, depois da aprovação do dono. A chave chega só pela variável
// ZAFE_CHAVE_ASSINATURA e nunca é gravada nem mostrada.
// Uso: node scripts/assinar-versao.cjs INSTALADOR.exe SHA256_ESPERADO VERSAO SAIDA.json
const { createHash, createPrivateKey, createPublicKey, sign } = require('node:crypto');
const { readFileSync, writeFileSync } = require('node:fs');

// Chave pública que os computadores e o Supabase já aceitam.
const CHAVE_ZAFE = 'f8b44c5e83630b1085357e2eeef0191bafea5888457333cb64f0e5deebbd3d1a';

const sha256 = b => createHash('sha256').update(b).digest('hex');

// Sempre cresce com a versão, sem consultar o banco: 3.0.17 vira 3000017.
function sequencia(versao) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(versao);
  if (!m) throw Error('Versão inválida.');
  return Number(m[1]) * 1e6 + Number(m[2]) * 1e3 + Number(m[3]);
}

function pacote(exe, esperado, versao, semente, { agora = Date.now(), confianca = CHAVE_ZAFE } = {}) {
  if (!/^[a-f0-9]{64}$/.test(semente || '')) throw Error('Chave de assinatura ausente ou inválida.');
  if (sha256(exe) !== esperado) throw Error('O instalador não é o que foi aprovado.');
  if (exe.length > 12 * 1024 * 1024) throw Error('O instalador passa de 12 MB.');
  const chave = createPrivateKey({ key: Buffer.concat([Buffer.from('302e020100300506032b657004220420', 'hex'), Buffer.from(semente, 'hex')]), format: 'der', type: 'pkcs8' });
  const publica = createPublicKey(chave).export({ format: 'der', type: 'spki' }).subarray(-32);
  if (publica.toString('hex') !== confianca) throw Error('Esta não é a chave de assinatura do ZAFE.');
  const sequence = sequencia(versao);
  // O agente recusa prazo acima de 90 dias.
  const expires_at = new Date(agora + 89 * 86400000).toISOString().replace(/\.\d+Z$/, 'Z');
  const releases = ['station', 'server'].map(artifact_type => {
    // A ordem dos campos faz parte da assinatura: é a mesma do agente e do Supabase.
    const manifest = { version: versao, sequence, artifact_type, channel: 'pilot', object_key: `releases/${artifact_type}/pilot/${sequence}-${versao}.exe`, sha256: esperado, size_bytes: exe.length, signing_key_id: sha256(publica), expires_at };
    const { sequence: sequence_no, ...campos } = manifest;
    return { ...campos, sequence_no, manifest, manifest_signature: sign(null, Buffer.from(JSON.stringify(manifest)), chave).toString('base64'), status: 'draft' };
  });
  return { format: 'zafe-versao-v1', releases };
}

module.exports = { pacote, sequencia };

if (require.main === module) {
  const [exe, esperado, versao, saida] = process.argv.slice(2);
  if (!saida) throw Error('Uso: assinar-versao.cjs INSTALADOR.exe SHA256 VERSAO SAIDA.json');
  const documento = pacote(readFileSync(exe), esperado, versao, (process.env.ZAFE_CHAVE_ASSINATURA || '').trim());
  writeFileSync(saida, JSON.stringify(documento), { flag: 'wx' });
  console.log(`Versão ${versao} assinada. Sequência ${documento.releases[0].sequence_no}`);
}
