// Verificação anti-robô (Cloudflare Turnstile) dos formulários públicos da ZenFisio.
// Cada formulário tem um <div class="zf-robo"></div> logo antes do botão de enviar.
// O envio passa pela função "portal-formulario", que confere a verificação antes de gravar no banco.
(function () {
  const SITE_KEY = '0x4AAAAAAG64XfIvB61LM_9v';
  const FUNCAO = 'https://olvpwjrtbxisapyuiejw.supabase.co/functions/v1/portal-formulario';
  const CHAVE = 'sb_publishable_ZHC16g2ZLNEHbGE__5F8Mg_KxiDBBrr'; // chave pública
  const widgets = new Map();

  const css = document.createElement('style');
  css.textContent = '.zf-robo{display:flex;justify-content:center;margin:16px 0 12px;min-height:65px}';
  document.head.appendChild(css);

  window.zfRoboPronto = function () {
    document.querySelectorAll('.zf-robo').forEach(el => {
      if (widgets.has(el)) return;
      widgets.set(el, turnstile.render(el, { sitekey: SITE_KEY, language: 'pt-br', theme: 'light' }));
    });
  };
  const s = document.createElement('script');
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=zfRoboPronto';
  s.async = true; s.defer = true;
  document.head.appendChild(s);

  function caixaDo(botao) {
    let el = botao && botao.previousElementSibling;
    while (el && !el.classList.contains('zf-robo')) el = el.previousElementSibling;
    return el || (botao && botao.closest('form, .card, .modal, section, div')?.querySelector('.zf-robo')) || document.querySelector('.zf-robo');
  }

  // Envia um formulário: zfEnviar('portal_solicitar', { p_slug: 'zenfisio', p: {...} }, botao)
  window.zfEnviar = async function (fn, args, botao) {
    const caixa = caixaDo(botao);
    const id = caixa && widgets.get(caixa);
    const token = (window.turnstile && id !== undefined) ? turnstile.getResponse(id) : '';
    if (!token) throw new Error('Confirme a verificação "não sou um robô" logo acima do botão e tente de novo.');
    let r, d;
    try {
      r = await fetch(FUNCAO, { method: 'POST', headers: { apikey: CHAVE, 'Content-Type': 'application/json' },
        body: JSON.stringify({ fn, args, token }) });
      d = await r.json().catch(() => null);
    } finally {
      if (window.turnstile && id !== undefined) turnstile.reset(id); // cada verificação vale para um envio
    }
    if (!r.ok || !d) throw new Error((d && d.erro) || 'Erro de conexão. Tente novamente.');
    return d;
  };
})();
