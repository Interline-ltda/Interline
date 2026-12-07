(() => {
  'use strict';
  document.documentElement.classList.add('js');

  const WA_NUMBER = '5561991331033';
  const waLink = (msg) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Links diretos de WhatsApp
  document.querySelectorAll('[data-wa-msg]').forEach((el) => {
    el.href = waLink(el.dataset.waMsg);
    el.target = '_blank';
    el.rel = 'noopener';
  });

  // 2. Cabeçalho, progresso de leitura, botão flutuante e navegação ativa
  const header = document.getElementById('header');
  const progress = document.getElementById('progress');
  const waFloat = document.querySelector('.wa-float');
  const nav = document.getElementById('nav');
  const navLinks = [...nav.querySelectorAll(':scope > a[href^="#"]')];
  const tracked = navLinks
    .map((link) => ({ link, sec: document.querySelector(link.getAttribute('href')) }))
    .filter((item) => item.sec);

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 32);
    if (waFloat) waFloat.classList.toggle('is-visible', y > 560);

    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
      progress.style.transform = `scaleX(${ratio})`;
    }

    if (y < 260) {
      navLinks.forEach((a) => a.classList.remove('is-active'));
      return;
    }

    const probe = y + window.innerHeight * 0.34;
    let activeId = '';
    for (const { sec } of tracked) {
      const top = sec.offsetTop;
      if (probe >= top) activeId = sec.id;
    }
    navLinks.forEach((a) => {
      a.classList.toggle('is-active', a.getAttribute('href') === `#${activeId}`);
    });
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  // 3. Menu mobile
  const burger = document.getElementById('burger');
  const setMenu = (open) => {
    if (open) nav.style.top = `${Math.round(header.getBoundingClientRect().bottom)}px`;
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  window.matchMedia('(min-width: 981px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  // 4. Diagrama arquitetônico interativo no Hero
  const MODULES = [
    {
      title: 'Câmeras de Segurança Full HD e 4K',
      desc: 'Infravermelho noturno, gravação contínua 24h com backup e visualização ao vivo no celular.'
    },
    {
      title: 'Cerca Elétrica Perimetral Homologada',
      desc: 'Central certificada, sensor de corte de fio, sirene dedicada e integração ao monitoramento.'
    },
    {
      title: 'Motorização para Portão de Ferro',
      desc: 'Automação de portões deslizantes ou basculantes existentes, com controle remoto e aplicativo.'
    },
    {
      title: 'Automação & Controle de Acesso',
      desc: 'Iluminação, fechaduras, videoporteiro e reconhecimento facial operando em rede.'
    }
  ];

  const diagram = document.getElementById('diagram');
  if (diagram) {
    const pins = [...diagram.querySelectorAll('.pin')];
    const tabs = [...diagram.querySelectorAll('.diagram__tab')];
    const titleEl = document.getElementById('diag-title');
    const descEl = document.getElementById('diag-desc');

    const selectPin = (idx) => {
      const item = MODULES[idx];
      if (!item) return;
      pins.forEach((p, i) => p.classList.toggle('is-active', i === idx));
      tabs.forEach((t, i) => {
        t.classList.toggle('is-active', i === idx);
        t.setAttribute('aria-selected', String(i === idx));
      });
      titleEl.textContent = item.title;
      descEl.textContent = item.desc;
    };

    [...pins, ...tabs].forEach((btn) => {
      const idx = Number(btn.dataset.pin);
      btn.addEventListener('click', () => selectPin(idx));
      btn.addEventListener('mouseenter', () => selectPin(idx));
    });
  }

  // 5. Reveal ao rolar
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('is-in');
        reveal.unobserve(en.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });
  document.querySelectorAll('.reveal').forEach((el) => reveal.observe(el));

  // 7. Vídeos "Em campo"
  const clips = [...document.querySelectorAll('.clip')];
  clips.forEach((clip) => {
    const video = clip.querySelector('video');
    const btn = clip.querySelector('.clip__play');
    btn.addEventListener('click', () => {
      clips.forEach((c) => { if (c !== clip) c.querySelector('video').pause(); });
      video.controls = true;
      video.play();
    });
    video.addEventListener('play', () => clip.classList.add('is-playing'));
    video.addEventListener('ended', () => {
      clip.classList.remove('is-playing');
      video.controls = false;
      video.load();
    });
  });

  // 8. FAQ (abre um item por vez de forma limpa)
  const faqs = [...document.querySelectorAll('.faq__item')];
  faqs.forEach((det) => {
    det.addEventListener('toggle', () => {
      if (det.open) faqs.forEach((other) => { if (other !== det) other.open = false; });
    });
  });

  // 9. Atalhos de "Onde atuamos" -> pré-preenchem o formulário de orçamento
  const form = document.getElementById('form');
  document.querySelectorAll('[data-preset-type]').forEach((link) => {
    link.addEventListener('click', () => {
      if (!form) return;
      const tipo = link.dataset.presetType;
      const svcs = (link.dataset.presetServices || '').split('|').filter(Boolean);

      form.querySelectorAll('input[name="tipo"]').forEach((r) => {
        r.checked = r.value === tipo;
      });
      form.querySelectorAll('input[name="servicos"]').forEach((cb) => {
        cb.checked = svcs.includes(cb.value);
      });
      document.getElementById('fg-servicos')?.classList.remove('has-error');
    });
  });

  // 10. Máscara leve de telefone brasileiro + envio do formulário para WhatsApp
  if (form) {
    const telInput = form.elements.tel;
    if (telInput) {
      telInput.addEventListener('input', () => {
        const d = telInput.value.replace(/\D/g, '').slice(0, 11);
        if (!d) { telInput.value = ''; return; }
        if (d.length <= 2) telInput.value = `(${d}`;
        else if (d.length <= 6) telInput.value = `(${d.slice(0, 2)}) ${d.slice(2)}`;
        else if (d.length <= 10) telInput.value = `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
        else telInput.value = `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
      });
    }

    const fgServicos = document.getElementById('fg-servicos');
    form.addEventListener('change', (e) => {
      if (e.target.name === 'servicos') fgServicos?.classList.remove('has-error');
    });
    form.addEventListener('input', (e) => {
      e.target.closest('.field')?.classList.remove('has-error');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const selected = data.getAll('servicos');
      let ok = true;

      const noSvc = selected.length === 0;
      fgServicos?.classList.toggle('has-error', noSvc);
      if (noSvc) ok = false;

      ['nome', 'tel'].forEach((name) => {
        const input = form.elements[name];
        const val = String(data.get(name) || '').trim();
        const invalid = name === 'tel' ? val.replace(/\D/g, '').length < 8 : !val;
        input.closest('.field').classList.toggle('has-error', invalid);
        if (invalid && ok) { input.focus(); ok = false; }
      });

      if (!ok) {
        if (noSvc) form.querySelector('input[name="servicos"]')?.focus();
        return;
      }

      const lines = [
        'Olá! Gostaria de solicitar um orçamento com a Interline.',
        '',
        `*Tipo de imóvel:* ${data.get('tipo')}`,
        `*Serviços:* ${selected.join(', ')}`,
        `*Nome:* ${String(data.get('nome')).trim()}`,
        `*Telefone:* ${String(data.get('tel')).trim()}`
      ];
      const msg = String(data.get('msg') || '').trim();
      if (msg) lines.push(`*Detalhes:* ${msg}`);

      window.open(waLink(lines.join('\n')), '_blank', 'noopener');
    });
  }

  // 11. Ano atual no rodapé
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
