(() => {
  const C = window.SALA;
  const $ = (id) => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const replay = q.has('replay');
  // Cada pessoa vê o vídeo do zero a partir do momento em que entra na sala (Junior, 2026-12-31).
  // Recarregar a página no meio continua de onde estava; voltar depois que o vídeo acabou começa de novo.
  // Teste: ?em=3900 entra direto em 1h05 do vídeo.
  let inicio = null;
  const salvo = Number(localStorage.getItem('sala_inicio'));
  if (q.has('em')) inicio = Date.now() - Number(q.get('em')) * 1000;
  else if (!replay && salvo && Date.now() - salvo < (C.duracao || 3 * 3600) * 1000) inicio = salvo;

  const video = $('video');
  let chat = [], proximo = 0, duracao = C.duracao, somAtivo = false, estado = '';
  const nome = () => localStorage.getItem('sala_nome') || '';

  // ---------- textos ----------
  document.title = C.titulo;
  $('titulo').textContent = C.titulo;
  $('entradaTitulo').textContent = C.titulo;
  const o = C.oferta;
  $('ofertaTitulo').textContent = o.titulo;
  $('ofertaDe').textContent = o.de;
  $('ofertaParcela').textContent = o.parcela;
  $('ofertaAvista').textContent = o.avista;
  $('ofertaBotao').textContent = o.botao;
  $('ofertaBotao').href = o.checkout || '#';
  if (replay) document.querySelector('.ao-vivo').innerHTML = '<i></i> REPLAY';

  // ---------- entrada ----------
  $('nome').value = nome();
  if (inicio === null && !replay) $('entrada').hidden = false;
  if (replay && !nome()) $('entrada').hidden = false;
  $('formEntrada').onsubmit = (e) => {
    e.preventDefault();
    const n = $('nome').value.trim().split(/\s+/)[0];
    if (!n) return;
    localStorage.setItem('sala_nome', n);
    $('entrada').hidden = true;
    if (!replay && inicio === null) { inicio = Date.now(); localStorage.setItem('sala_inicio', String(inicio)); }
    ativarSom(); // o toque no botão vale como gesto: o vídeo já começa com som
    tick();
  };

  // ---------- vídeo ----------
  function carregarVideo() {
    const src = C.video;
    if (/\.m3u8(\?|$)/.test(src) && !video.canPlayType('application/vnd.apple.mpegurl')) {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js';
      s.onload = () => { const h = new Hls(); h.loadSource(src); h.attachMedia(video); };
      document.head.appendChild(s);
    } else video.src = src;
  }
  carregarVideo();
  video.addEventListener('loadedmetadata', () => { if (!duracao) duracao = video.duration; });
  if (replay) video.controls = true;

  function ativarSom() {
    video.muted = false;
    somAtivo = true;
    $('ativarSom').hidden = true;
    if (estado === 'aovivo' || replay) video.play().catch(() => {});
  }
  $('ativarSom').onclick = ativarSom;
  $('telaCheia').onclick = () => {
    const el = $('palco');
    if (video.webkitEnterFullscreen && !el.requestFullscreen) return video.webkitEnterFullscreen();
    (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
  };
  // Ao vivo não se pausa: se pausar (ex.: tela cheia do iPhone), volta a tocar no ponto certo.
  video.addEventListener('pause', () => { if (!replay && estado === 'aovivo') setTimeout(() => video.play().catch(() => {}), 300); });

  function posicaoAoVivo() { return (Date.now() - inicio) / 1000; }

  function mudarEstado(novo) {
    if (novo === estado) return;
    estado = novo;
    $('telaFim').hidden = novo !== 'fim';
    $('barraVideo').hidden = novo !== 'aovivo';
    $('formChat').hidden = novo === 'fim';
    $('chatFim').hidden = novo !== 'fim';
    $('mensagens').hidden = novo === 'fim';
    if (novo === 'fim') { video.pause(); video.removeAttribute('src'); video.load(); $('ativarSom').hidden = true; $('oferta').hidden = true; }
    if (novo === 'aovivo') { video.play().catch(() => {}); $('ativarSom').hidden = somAtivo && !video.muted; }
  }

  // ---------- chat ----------
  fetch('chat.json').then((r) => r.json()).then((d) => { chat = d; });
  const lista = $('mensagens');
  function addMsg(n, m, minha) {
    const perto = lista.scrollHeight - lista.scrollTop - lista.clientHeight < 80;
    const li = document.createElement('li');
    if (minha) li.className = 'minha';
    const b = document.createElement('b'); b.textContent = n;
    li.append(b, document.createTextNode(m));
    lista.appendChild(li);
    while (lista.children.length > 150) lista.firstChild.remove();
    if (perto || minha) lista.scrollTop = lista.scrollHeight;
  }
  function andarChat(pos) {
    const t = pos - (C.chatAtraso || 0);
    if (proximo > 0 && chat[proximo - 1] && chat[proximo - 1].t > t + 2) { lista.innerHTML = ''; proximo = 0; } // voltou no replay
    let fim = proximo;
    while (fim < chat.length && chat[fim].t <= t) fim++;
    if (fim - proximo > 40) proximo = fim - 40; // entrou no meio: mostra só as últimas
    for (; proximo < fim; proximo++) addMsg(chat[proximo].n, chat[proximo].m);
  }
  $('formChat').onsubmit = (e) => {
    e.preventDefault();
    const m = $('texto').value.trim();
    if (!m) return;
    addMsg(nome() || 'Você', m, true);
    $('texto').value = '';
    if (C.receberMensagens) {
      const f = new FormData(); f.append('nome', nome()); f.append('mensagem', m); f.append('quando', new Date().toISOString());
      fetch(C.receberMensagens, { method: 'POST', mode: 'no-cors', body: f }).catch(() => {});
    }
  };

  // ---------- público e oferta ----------
  function publico(pos) {
    const p = C.publico, pico = p.minutosAtePico * 60;
    let v = pos < pico ? p.inicial + (p.pico - p.inicial) * (1 - Math.pow(1 - pos / pico, 2))
      : p.pico * (1 - 0.12 * Math.min(1, (pos - pico) / 3600));
    v += Math.sin(pos / 7) * 9 + Math.sin(pos / 23) * 14; // oscila um pouco, como gente entrando e saindo
    return Math.max(1, Math.round(v));
  }
  function oferta(pos) {
    const ver = pos >= C.ofertaEm && estado !== 'fim';
    if (ver && $('oferta').hidden) $('oferta').hidden = false;
    if (!ver) { $('oferta').hidden = true; return; }
    const pct = o.vagasDe + (o.vagasAte - o.vagasDe) * Math.min(1, (pos - C.ofertaEm) / 1200);
    $('vagasTexto').textContent = pct.toFixed(1).replace('.', ',') + '%';
    $('vagasBarra').style.width = pct + '%';
  }

  // ---------- relógio ----------
  function tick() {
    if (replay) {
      if (Date.now() > Date.parse(C.replayAte)) return mudarEstado('fim');
      mudarEstado('aovivo');
      $('barraVideo').hidden = true;
      const pos = video.currentTime;
      andarChat(pos); oferta(pos);
      return;
    }
    if (inicio === null) return mudarEstado('entrada');
    const pos = posicaoAoVivo();
    if (duracao && pos >= duracao) { localStorage.removeItem('sala_inicio'); return mudarEstado('fim'); }
    mudarEstado('aovivo');
    if (video.readyState >= 1 && Math.abs(video.currentTime - pos) > 4) video.currentTime = pos;
    if (video.paused) video.play().catch(() => {});
    $('ativarSom').hidden = !video.muted;
    $('assistindo').textContent = publico(pos).toLocaleString('pt-BR');
    andarChat(pos); oferta(pos);
  }
  setInterval(tick, 250);
  tick();
})();
