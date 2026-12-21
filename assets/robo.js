// Verificação anti-robô (Cloudflare Turnstile) dos formulários públicos da ZenFisio.
// Cada formulário tem um <div class="zf-robo"></div> logo antes do botão de enviar.
// O envio passa pela função "portal-formulario", que confere a verificação antes de gravar no banco.
(function () {
  const SITE_KEY = '0x4AAAAAAG64XfIvB61LM_9v';
  const FUNCAO = 'https://olvpwjrtbxisapyuiejw.supabase.co/functions/v1/portal-formulario';
  const CHAVE = 'sb_publishable_ZHC16g2ZLNEHbGE__5F8Mg_KxiDBBrr'; // chave pública
  const widgets = new Map();
  const caixaDoBotao = new Map();

  // Se a caixa ficou numa linha de botões, leva ela para uma linha própria, acima.
  function organizar() {
    document.querySelectorAll('.zf-robo').forEach(el => {
      if (el.dataset.ok) return;
      el.dataset.ok = '1';
      const botao = el.nextElementSibling;
      if (botao) caixaDoBotao.set(botao, el);
      const pai = el.parentElement, st = pai && getComputedStyle(pai);
      if (st && st.display.includes('flex') && !st.flexDirection.startsWith('column') && pai.children.length >= 2) {
        el.style.justifyContent = st.justifyContent === 'normal' ? 'center' : st.justifyContent;
        pai.parentElement.insertBefore(el, pai);
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', organizar); else organizar();

  const css = document.createElement('style');
  css.textContent = '.zf-robo{display:flex;justify-content:center;width:100%;margin:16px 0 12px;min-height:65px}';
  document.head.appendChild(css);

  window.zfRoboPronto = function () {
    organizar();
    document.querySelectorAll('.zf-robo').forEach(el => {
      if (widgets.has(el)) return;
      let tentativas = 0;
      const id = turnstile.render(el, {
        sitekey: SITE_KEY, language: 'pt-br', theme: 'light', 'refresh-expired': 'auto',
        // falha passageira da Cloudflare: tenta de novo sozinha algumas vezes
        'error-callback': () => { if (tentativas++ < 4) setTimeout(() => turnstile.reset(id), 2500); return true; },
      });
      widgets.set(el, id);
    });
  };
  const s = document.createElement('script');
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=zfRoboPronto';
  s.async = true; s.defer = true;
  document.head.appendChild(s);

  function caixaDo(botao) {
    if (botao && caixaDoBotao.has(botao)) return caixaDoBotao.get(botao);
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
