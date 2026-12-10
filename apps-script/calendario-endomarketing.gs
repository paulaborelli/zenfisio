/**
 * ZenFisio — Calendário e Endomarketing (API do calendário do Portal de RH)
 *
 * O que faz:
 *  - GET  (público): aniversários, tempo de casa e férias/folgas, SEM quem já foi desligado,
 *                    + datas comemorativas e ações de endomarketing (as ações só vão para o RH logado).
 *  - POST (só RH):   salvar / arquivar / excluir ações e datas próprias da empresa.
 *
 * De onde vêm os dados:
 *  - Aniversários, admissões e férias: script atual do calendário (CAL_FONTE).
 *  - Quem está desligado: planilha "RH: gestão de colaboradores e remuneração",
 *    aba "Colaboradores" (coluna B = nome, coluna M = data de desligamento).
 *  - Login do RH: o mesmo login do Portal (script de Solicitações). Nenhuma senha fica aqui.
 *  - Ações e datas: abas "Ações" e "Datas" desta planilha.
 */

const CAL_FONTE   = 'https://script.google.com/macros/s/AKfycbzGKY4jACd0Zp-U1mTZ63dImg8Kj7ZrDTRKn3U-SBGNZrRUaq_tRasCSDvr5Z_vsfnkyA/exec';
const LOGIN_URL   = 'https://script.google.com/macros/s/AKfycbyzI5AplyuA2-mc8G8S2zCiC1yj-g60zCJ30YdS8S4IlyXNz_Rg_fuqXmkMnLN_5jcbhQ/exec';
const RH_ID       = '1PBvli1SeKVcrgBFD-LnN231X3hU5ZBlPabvC7jhLGT4';
const RH_ABA      = 'Colaboradores';
const RH_COL_NOME = 2;   // coluna B
const RH_COL_DESL = 13;  // coluna M

const ABA_ACOES = 'Ações';
const ABA_DATAS = 'Datas';
const CAB_ACOES = ['id', 'data', 'texto', 'status', 'ordem', 'atualizado', 'por'];
const CAB_DATAS = ['id', 'nome', 'dia', 'mes', 'atualizado', 'por'];

/* ---------- Datas comemorativas padrão (regra: dia/mes fixos ou móvel) ---------- */
const COMEMORATIVAS = [
  { chave: 'ano-novo',         nome: 'Confraternização Universal',      dia: 1,  mes: 1 },
  { chave: 'carnaval',         nome: 'Carnaval',                         regra: 'carnaval' },
  { chave: 'mulher',           nome: 'Dia Internacional da Mulher',      dia: 8,  mes: 3 },
  { chave: 'pascoa',           nome: 'Páscoa',                           regra: 'pascoa' },
  { chave: 'saude',            nome: 'Dia Mundial da Saúde',             dia: 7,  mes: 4 },
  { chave: 'trabalhador',      nome: 'Dia do Trabalhador',               dia: 1,  mes: 5 },
  { chave: 'maes',             nome: 'Dia das Mães',                     regra: 'maes' },
  { chave: 'junina',           nome: 'Festa Junina',                     dia: 24, mes: 6 },
  { chave: 'pais',             nome: 'Dia dos Pais',                     regra: 'pais' },
  { chave: 'setembro-amarelo', nome: 'Setembro Amarelo',                 dia: 10, mes: 9 },
  { chave: 'programador',      nome: 'Dia do Programador',               dia: 13, mes: 9 },
  { chave: 'farroupilha',      nome: 'Semana Farroupilha',               dia: 20, mes: 9 },
  { chave: 'outubro-rosa',     nome: 'Outubro Rosa',                     dia: 1,  mes: 10 },
  { chave: 'criancas',         nome: 'Dia das Crianças',                 dia: 12, mes: 10 },
  { chave: 'fisioterapeuta',   nome: 'Dia do Fisioterapeuta',            dia: 13, mes: 10 },
  { chave: 'novembro-azul',    nome: 'Novembro Azul',                    dia: 1,  mes: 11 },
  { chave: 'natal',            nome: 'Natal',                            dia: 25, mes: 12 }
];

const ACOES_PADRAO = {
  'ano-novo':         ['Mensagem de abertura do ano com as metas da empresa', 'Café de boas-vindas no primeiro dia útil', 'Mural com os desejos da equipe para o ano'],
  'carnaval':         ['Avisar com antecedência como fica o expediente', 'Café temático com confete e serpentina', 'Lembrete de cuidados com saúde e trânsito no feriado'],
  'mulher':           ['Roda de conversa sobre carreira e equilíbrio', 'Mensagem personalizada para cada colaboradora', 'Post contando a história de mulheres da equipe'],
  'pascoa':           ['Caça aos ovos na empresa', 'Chocolate com cartão de agradecimento', 'Arrecadação de chocolates para uma instituição local'],
  'saude':            ['Palestra de fisioterapeuta sobre ergonomia', 'Desafio de alongamento da semana', 'Ginástica laboral de 10 minutos'],
  'trabalhador':      ['Vídeo curto de agradecimento da liderança', 'Reconhecimento por tempo de casa', 'Avisar como fica o expediente no feriado'],
  'maes':             ['Mimo para as mães da equipe', 'Mural com fotos das mães', 'Saída mais cedo na sexta-feira anterior'],
  'junina':           ['Arraial com comidas típicas', 'Concurso de traje caipira', 'Pipoca e quentão no fim do expediente'],
  'pais':             ['Café da manhã para os pais da equipe', 'Mural com fotos dos pais', 'Mensagem de homenagem no grupo da equipe'],
  'setembro-amarelo': ['Palestra com psicóloga sobre saúde mental', 'Divulgar canais de apoio, como o CVV (188)', 'Roda de conversa sobre bem-estar no trabalho'],
  'programador':      ['Reconhecimento ao time de Produto e P&D', 'Lanche especial para o time de tecnologia', 'Post com os bastidores do produto'],
  'farroupilha':      ['Chimarrão e almoço campeiro', 'Traje gaúcho no dia 20', 'Conversa sobre as tradições do RS'],
  'outubro-rosa':     ['Palestra sobre prevenção do câncer de mama', 'Dia de usar rosa, com foto da equipe', 'Facilitar horário para exames preventivos'],
  'criancas':         ['Dia da família, com os filhos na empresa', 'Kit para os filhos da equipe', 'Arrecadação de brinquedos'],
  'fisioterapeuta':   ['Homenagem aos fisioterapeutas clientes', 'Post com depoimentos de clientes', 'Conteúdo técnico especial para a base de clientes'],
  'novembro-azul':    ['Palestra sobre saúde do homem', 'Dia de usar azul, com foto da equipe', 'Facilitar horário para consultas preventivas'],
  'natal':            ['Amigo secreto da equipe', 'Confraternização de fim de ano', 'Cesta ou kit natalino']
};

/* ---------- utilidades ---------- */
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function planilha_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function aba_(nome, cab) {
  const ss = planilha_();
  let sh = ss.getSheetByName(nome);
  if (!sh) {
    sh = ss.insertSheet(nome);
    sh.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight('bold').setBackground('#2d5a4e').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}
function linhas_(sh) {
  const n = sh.getLastRow();
  if (n < 2) return [];
  const cab = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  return sh.getRange(2, 1, n - 1, cab.length).getValues().map(function (r, i) {
    const o = { _linha: i + 2 };
    cab.forEach(function (c, j) { o[c] = r[j]; });
    return o;
  });
}
function acharLinha_(sh, id) {
  const n = sh.getLastRow();
  if (n < 2) return 0;
  const ids = sh.getRange(2, 1, n - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return 0;
}
function novoId_() { return Utilities.getUuid().slice(0, 8); }

/* ---------- quem está desligado ---------- */
function norm_(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(function (t) { return t.length > 1; });
}
function situacao_() {
  const sh = SpreadsheetApp.openById(RH_ID).getSheetByName(RH_ABA);
  const v = sh.getDataRange().getValues();
  const ativos = [], inativos = [];
  for (let i = 1; i < v.length; i++) {
    const nome = String(v[i][RH_COL_NOME - 1] || '').trim();
    if (!nome) continue;
    const desl = v[i][RH_COL_DESL - 1];
    (desl !== '' && desl !== null ? inativos : ativos).push(norm_(nome));
  }
  return { ativos: ativos, inativos: inativos };
}
function contido_(a, b) { return a.length > 0 && a.every(function (x) { return b.indexOf(x) >= 0; }); }
function combina_(t, p) { return contido_(t, p) || contido_(p, t); }
function desligado_(nome, sit) {
  const t = norm_(nome);
  if (!t.length) return false;
  if (sit.ativos.some(function (p) { return combina_(t, p); })) return false;
  return sit.inativos.some(function (p) { return combina_(t, p); });
}

/* ---------- dados de pessoas (com cache de 10 minutos) ---------- */
function pessoas_() {
  const cache = CacheService.getScriptCache();
  const salvo = cache.get('pessoas_v1');
  if (salvo) return JSON.parse(salvo);
  const fonte = JSON.parse(UrlFetchApp.fetch(CAL_FONTE, { muteHttpExceptions: true }).getContentText());
  let sit = null;
  try { sit = situacao_(); } catch (e) { sit = null; }
  const fora = function (x) { return sit ? !desligado_(x.nome, sit) : true; };
  const out = {
    aniversarios: (fonte.aniversarios || []).filter(fora),
    admissoes: (fonte.admissoes || []).filter(fora),
    ferias: (fonte.ferias || []).filter(fora),
    filtroDesligados: !!sit
  };
  try { cache.put('pessoas_v1', JSON.stringify(out), 600); } catch (e) {}
  return out;
}

/* ---------- ações e datas ---------- */
function semear_() {
  const sh = aba_(ABA_ACOES, CAB_ACOES);
  if (sh.getLastRow() > 1) return;
  const agora = new Date(), linhas = [];
  Object.keys(ACOES_PADRAO).forEach(function (k) {
    ACOES_PADRAO[k].forEach(function (t, i) { linhas.push([novoId_(), k, t, 'ativa', i + 1, agora, 'padrão']); });
  });
  sh.getRange(2, 1, linhas.length, CAB_ACOES.length).setValues(linhas);
}
function lerAcoes_() {
  semear_();
  return linhas_(aba_(ABA_ACOES, CAB_ACOES)).filter(function (r) { return r.id; }).map(function (r) {
    return { id: String(r.id), data: String(r.data), texto: String(r.texto), status: String(r.status || 'ativa'), ordem: Number(r.ordem) || 0 };
  });
}
function lerDatas_() {
  return linhas_(aba_(ABA_DATAS, CAB_DATAS)).filter(function (r) { return r.id; }).map(function (r) {
    return { chave: 'empresa-' + r.id, id: String(r.id), nome: String(r.nome), dia: Number(r.dia), mes: Number(r.mes), propria: true };
  });
}

/* ---------- login do RH (confere a sessão no script de Solicitações) ---------- */
function ehRH_(sessao) {
  if (!sessao) return false;
  const cache = CacheService.getScriptCache();
  const k = 'ss_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(sessao))).slice(0, 40);
  if (cache.get(k) === '1') return true;
  try {
    const r = UrlFetchApp.fetch(LOGIN_URL + '?acao=listar&aba=' + encodeURIComponent('__teste__') + '&sessao=' + encodeURIComponent(sessao), { muteHttpExceptions: true });
    const d = JSON.parse(r.getContentText());
    const ok = !!(d && d.ok && !d.semAcesso);
    if (ok) cache.put(k, '1', 1800);
    return ok;
  } catch (e) { return false; }
}

/* ---------- entrada ---------- */
function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    const rh = ehRH_(p.sessao);
    const base = pessoas_();
    return json_({
      ok: true,
      aniversarios: base.aniversarios,
      admissoes: base.admissoes,
      ferias: base.ferias,
      filtroDesligados: base.filtroDesligados,
      comemorativas: COMEMORATIVAS.concat(lerDatas_()),
      acoes: rh ? lerAcoes_() : [],
      rh: rh
    });
  } catch (err) {
    return json_({ ok: false, erro: String(err.message || err) });
  }
}

function doPost(e) {
  let b = {};
  try { b = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, erro: 'Pedido inválido' }); }
  if (!ehRH_(b.sessao)) return json_({ ok: false, erro: 'Acesso negado', semAcesso: true });
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const agora = new Date(), por = String(b.por || 'RH').slice(0, 60);
    if (b.acao === 'salvarAcao') {
      const sh = aba_(ABA_ACOES, CAB_ACOES);
      const texto = String(b.texto || '').trim().slice(0, 300);
      if (!texto) return json_({ ok: false, erro: 'Escreva a ação.' });
      const status = b.status === 'arquivada' ? 'arquivada' : 'ativa';
      const i = b.id ? acharLinha_(sh, b.id) : 0;
      if (i) {
        sh.getRange(i, 3, 1, 5).setValues([[texto, status, Number(b.ordem) || sh.getRange(i, 5).getValue(), agora, por]]);
        return json_({ ok: true, id: String(b.id) });
      }
      const id = novoId_();
      sh.appendRow([id, String(b.data || ''), texto, status, Number(b.ordem) || 99, agora, por]);
      return json_({ ok: true, id: id });
    }
    if (b.acao === 'statusAcao') {
      const sh = aba_(ABA_ACOES, CAB_ACOES), i = acharLinha_(sh, b.id);
      if (!i) return json_({ ok: false, erro: 'Ação não encontrada.' });
      sh.getRange(i, 4).setValue(b.status === 'arquivada' ? 'arquivada' : 'ativa');
      sh.getRange(i, 6, 1, 2).setValues([[agora, por]]);
      return json_({ ok: true });
    }
    if (b.acao === 'excluirAcao') {
      const sh = aba_(ABA_ACOES, CAB_ACOES), i = acharLinha_(sh, b.id);
      if (i) sh.deleteRow(i);
      return json_({ ok: true });
    }
    if (b.acao === 'salvarData') {
      const sh = aba_(ABA_DATAS, CAB_DATAS);
      const nome = String(b.nome || '').trim().slice(0, 80), dia = Number(b.dia), mes = Number(b.mes);
      if (!nome || !(dia >= 1 && dia <= 31) || !(mes >= 1 && mes <= 12)) return json_({ ok: false, erro: 'Preencha nome, dia e mês.' });
      const i = b.id ? acharLinha_(sh, b.id) : 0;
      if (i) { sh.getRange(i, 2, 1, 5).setValues([[nome, dia, mes, agora, por]]); return json_({ ok: true, id: String(b.id) }); }
      const id = novoId_();
      sh.appendRow([id, nome, dia, mes, agora, por]);
      return json_({ ok: true, id: id, chave: 'empresa-' + id });
    }
    if (b.acao === 'excluirData') {
      const sh = aba_(ABA_DATAS, CAB_DATAS), i = acharLinha_(sh, b.id);
      if (i) sh.deleteRow(i);
      const sa = aba_(ABA_ACOES, CAB_ACOES);
      linhas_(sa).filter(function (r) { return String(r.data) === 'empresa-' + b.id; })
        .sort(function (x, y) { return y._linha - x._linha; }).forEach(function (r) { sa.deleteRow(r._linha); });
      return json_({ ok: true });
    }
    return json_({ ok: false, erro: 'Ação desconhecida' });
  } catch (err) {
    return json_({ ok: false, erro: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

/** Rode uma vez pelo editor para autorizar e criar as abas com as ações padrão. */
function configurar() {
  semear_();
  aba_(ABA_DATAS, CAB_DATAS);
  const p = pessoas_();
  Logger.log('Aniversários: ' + p.aniversarios.length + ' | Admissões: ' + p.admissoes.length + ' | Filtro de desligados: ' + p.filtroDesligados);
}

/** Limpa o cache depois de atualizar a planilha de RH (opcional). */
function limparCache() { CacheService.getScriptCache().remove('pessoas_v1'); }
