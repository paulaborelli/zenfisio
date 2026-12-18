// Login e acesso ao banco do Portal de RH (GoTrampo) para as páginas do portal que exigem login.
// O login é o mesmo da Área do RH (https://paulaborelli.github.io/rh/).
// A chave abaixo é a chave PÚBLICA do banco: quem pode ver ou gravar o quê é decidido pelas regras do banco.
(function () {
  const URL = 'https://olvpwjrtbxisapyuiejw.supabase.co';
  const CHAVE = 'sb_publishable_ZHC16g2ZLNEHbGE__5F8Mg_KxiDBBrr';
  const SLUG = 'zenfisio';
  const sb = supabase.createClient(URL, CHAVE);
  const Z = { sb, slug: SLUG, user: null, usuario: null, empresa: null, pessoas: [] };

  // true = pronto · false = precisa entrar · 'sem-acesso' / 'trocar-senha' = avisos
  Z.carregar = async function () {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) return false;
    Z.user = session.user;
    const { data: u } = await sb.from('usuarios').select('*').eq('id', session.user.id).maybeSingle();
    if (!u || !u.ativo) return 'sem-acesso';
    if (u.trocar_senha) return 'trocar-senha';
    Z.usuario = u;
    const { data: e } = await sb.from('empresas').select('*').eq('slug', SLUG).maybeSingle();
    if (!e) return 'sem-acesso';
    Z.empresa = e;
    const { data: p } = await sb.from('pessoas').select('id,nome,cargo,ativo,gestor_id').eq('empresa_id', e.id).eq('ativo', true).order('nome');
    Z.pessoas = p || [];
    return true;
  };
  Z.entrar = async function (email, senha) {
    const { error } = await sb.auth.signInWithPassword({ email, password: senha });
    if (error) throw new Error(error.message.includes('Invalid') ? 'E-mail ou senha incorretos.' : error.message);
    return Z.carregar();
  };
  Z.sair = () => sb.auth.signOut();
  Z.perfil = () => Z.usuario && Z.usuario.perfil;
  Z.minhaPessoa = () => Z.pessoas.find(p => p.id === (Z.usuario && Z.usuario.pessoa_id));
  // Pessoas para quem este login pode registrar (gestor: só a própria equipe)
  Z.pessoasAlvo = () => Z.perfil() === 'gestor'
    ? Z.pessoas.filter(p => p.gestor_id === Z.usuario.pessoa_id)
    : Z.pessoas;
  Z.acharPessoa = nome => {
    const k = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
    return Z.pessoasAlvo().find(p => k(p.nome) === k(nome));
  };
  Z.mensagemAcesso = r => r === 'trocar-senha'
    ? 'Antes de usar, entre uma vez na Área do RH (paulaborelli.github.io/rh) para criar a sua senha.'
    : 'Este login não tem acesso a esta página. Fale com o RH.';
  window.ZFBanco = Z;
})();
