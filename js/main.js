/* ===== Número do WhatsApp que recebe os orçamentos ===== */
var WHATSAPP = "5564999786097";

/* ===== Perguntas do formulário ===== */
var PERGUNTAS = [
  { chave: "terreno", q: "Você já possui um terreno para construir?", opcoes: ["Sim, já tenho terreno.", "Estou negociando a compra.", "Ainda estou procurando terreno."] },
  { chave: "projeto", q: "Você já tem projeto arquitetônico?", opcoes: ["Sim, já aprovado na prefeitura.", "Sim, mas ainda não aprovado.", "Ainda não tenho projeto."] },
  { chave: "local", q: "Onde pretende construir?", opcoes: ["Condomínio fechado.", "Bairro aberto.", "Área rural.", "Ainda não defini."] },
  { chave: "cidade" },
  { chave: "tamanho", q: "Qual será o tamanho aproximado da construção?", opcoes: ["Até 150 m².", "De 151 a 250 m².", "De 251 a 300 m².", "Acima de 300 m².", "Ainda não defini."] },
  { chave: "prazo", q: "Quando pretende iniciar sua construção?", opcoes: ["Nos próximos 30 dias.", "Entre 2 e 6 meses.", "Entre 6 e 12 meses.", "Mais de 1 ano.", "Ainda estou planejando."] },
  { chave: "contato" }
];

/* ===== Quadros do vídeo de abertura =====
   Os primeiros "intro" quadros (as camadas da parede se juntando) rodam sozinhos ao abrir o site;
   o restante (a parede vira a casa pronta) anda com a rolagem. */
var FRAMES = { total: 234, intro: 90, introSegundos: 3.2, casa: 136, desktop: "frames/desktop/f_{n}.webp?v=30", mobile: "frames/mobile/f_{n}.webp?v=30" };

/* Espera a página carregar (título, fonte e estilo) antes de baixar as centenas de quadros */
function depoisDeCarregar(f) {
  if (document.readyState === "complete") f();
  else addEventListener("load", function () { setTimeout(f, 0); });
}

/* ===== Abertura: o vídeo anda conforme a pessoa rola a página =====
   Roda mesmo com "reduzir animações" ligado no sistema (pedido do usuário nos outros sites). */
(function () {
  var cine = document.querySelector(".cine");
  var canvas = cine && cine.querySelector(".cine-canvas");
  if (!cine || !canvas) return;
  var ctx = canvas.getContext("2d");
  var total = FRAMES.total;
  var celular = matchMedia("(max-width: 760px)").matches;
  var padrao = celular ? FRAMES.mobile : FRAMES.desktop;
  var src = function (i) { return padrao.replace("{n}", String(i + 1).padStart(4, "0")); };
  var quadros = new Array(total);
  var momentos = [].slice.call(cine.querySelectorAll(".momento"));
  var atual = 0, desenhado = -1;
  var fimIntro = FRAMES.intro - 1, intro = 0, rolado = 0, antes = 0, nasceu = Infinity, tocando = false;

  function carregar(i) {
    if (quadros[i]) return quadros[i];
    var img = new Image();
    img.decoding = "async";
    img.src = src(i);
    img.onload = function () { if (Math.round(atual) === i || desenhado === -1) desenhar(i, true); };
    return (quadros[i] = img);
  }
  // primeiro a parte que roda sozinha; depois o resto em passadas (1 a cada 8, 1 a cada 4...)
  carregar(0);
  var fila = [];
  [4, 2, 1].forEach(function (p) { for (var i = 0; i <= fimIntro; i += p) if (fila.indexOf(i) < 0) fila.push(i); });
  [8, 4, 2, 1].forEach(function (p) { for (var i = 0; i < total; i += p) if (fila.indexOf(i) < 0) fila.push(i); });
  var k = 0;
  function lote() { for (var n = 0; n < 6 && k < fila.length; n++) carregar(fila[k++]); if (k < fila.length) setTimeout(lote, 40); }
  depoisDeCarregar(function () { nasceu = performance.now(); lote(); });

  function pronto(i) { return quadros[i] && quadros[i].complete && quadros[i].naturalWidth; }
  function maisProximo(i) {
    for (var d = 0; d < total; d++) { if (pronto(i - d)) return i - d; if (pronto(i + d)) return i + d; }
    return -1;
  }
  function ajustar() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    desenhado = -1;
    desenhar(Math.round(atual), true);
  }
  /* ----- Símbolo da VCR na passagem da parede para a casa -----
     O contorno se desenha no escuro, a casa aparece dentro dele (como no site da VCR) e depois a tela toda clareia. */
  var FORMAS = [
    [[27, 122], [0, 84], [5, 76], [5, 36], [27, 36], [27, 45], [57, 0], [109, 0]],
    [[58, 168], [31, 128], [117, 0], [173, 0]],
    [[128, 110], [174, 110], [174, 155], [128, 155]]
  ];
  var CASA = FRAMES.casa, ultimoG = -1;
  function suave(a, b, v) { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }
  function simbolo(g) { // g = posição no filme, contada a partir do 1º quadro da casa
    if (g < -21 || g > 46) return;
    var cw = canvas.width, ch = canvas.height, dpr = cw / canvas.clientWidth;
    var contorno = suave(-21, -2, g), dentro = suave(-10, 8, g), fora = suave(16, 42, g);
    var esc = Math.min(cw * 0.74 / 174, ch * 0.62 / 168) * (1 + 0.28 * suave(-21, 46, g));
    var ox = cw / 2 - 87 * esc, oy = ch * 0.53 - 84 * esc;
    var caminho = function (f) { f.forEach(function (p, n) { ctx[n ? "lineTo" : "moveTo"](ox + p[0] * esc, oy + p[1] * esc); }); ctx.closePath(); };
    if (g < 0 && dentro > 0 && pronto(CASA)) { // a placa ainda está apagando: a casa já entra dentro do símbolo
      var casa = quadros[CASA], e = Math.max(cw / casa.naturalWidth, ch / casa.naturalHeight), w = casa.naturalWidth * e, h = casa.naturalHeight * e;
      ctx.save(); ctx.beginPath(); FORMAS.forEach(caminho); ctx.clip();
      ctx.globalAlpha = dentro; ctx.drawImage(casa, (cw - w) / 2, (ch - h) / 2, w, h); ctx.restore();
    }
    if (g >= 0) {
      ctx.fillStyle = "rgba(0,0,0," + (1 - Math.max(fora, 0.1 * dentro)) + ")"; // fora do símbolo
      ctx.beginPath(); ctx.rect(0, 0, cw, ch); FORMAS.forEach(caminho); ctx.fill("evenodd");
      if (dentro < 1) { ctx.fillStyle = "rgba(0,0,0," + (1 - dentro) + ")"; ctx.beginPath(); FORMAS.forEach(caminho); ctx.fill(); }
    }
    ctx.strokeStyle = "rgba(236,238,241," + 0.9 * (1 - suave(24, 44, g)) + ")";
    ctx.lineWidth = 1.5 * dpr;
    FORMAS.forEach(function (f) {
      var t = 0;
      f.forEach(function (p, n) { var q = f[(n + 1) % f.length]; t += Math.hypot(q[0] - p[0], q[1] - p[1]) * esc; });
      ctx.setLineDash(contorno < 1 ? [t * contorno, t] : []);
      ctx.beginPath(); caminho(f); if (contorno > 0) ctx.stroke();
    });
    ctx.setLineDash([]);
  }

  function desenhar(i, forcar) {
    var g = atual - CASA, noSimbolo = g > -23 && g < 48 && Math.abs(g - ultimoG) > 0.01;
    var j = maisProximo(i);
    if (j < 0 || (j === desenhado && !forcar && !noSimbolo)) return;
    ultimoG = g;
    var img = quadros[j], cw = canvas.width, ch = canvas.height;
    var e = Math.max(cw / img.naturalWidth, ch / img.naturalHeight); // preenche a tela ("cover")
    var w = img.naturalWidth * e, h = img.naturalHeight * e;
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    if (g < 0 && j >= CASA) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, cw, ch); }
    simbolo(g);
    desenhado = j;
  }
  function progresso() {
    var r = cine.getBoundingClientRect(), curso = cine.offsetHeight - innerHeight;
    return Math.min(1, Math.max(0, -r.top / (curso || 1)));
  }
  var ultimoP = -1;
  function atualizarMomentos(p) {
    if (p === ultimoP) return;
    ultimoP = p;
    momentos.forEach(function (m, i) {
      var de = parseFloat(m.dataset.de || 0), ate = parseFloat(m.dataset.ate || 1);
      var on = p >= de && (p < ate || (ate >= 1 && p >= 1));
      m.classList.toggle("ativo", on);
      cine.classList.toggle("m" + (i + 1), on); // escurece o lado do vídeo onde está o texto
    });
    cine.classList.toggle("andou", p > 0.02);
  }
  function introPronta() {
    var n = 0;
    for (var i = 0; i <= fimIntro; i++) if (pronto(i)) n++;
    return n >= fimIntro * 0.9;
  }
  function quadro(agora) {
    var dt = Math.min(0.1, Math.max(0, (agora - antes) / 1000)), alvo = progresso();
    antes = agora;
    if (intro < fimIntro) {
      // espera os quadros chegarem (no máximo 4 s) para a parede montar sem engasgar
      if (!tocando && (introPronta() || agora - nasceu > 4000 || alvo > 0.01)) tocando = true;
      if (alvo > 0.3) intro = fimIntro; // a página já abriu rolada: não precisa montar
      else if (tocando) intro = Math.min(fimIntro, intro + dt * fimIntro / FRAMES.introSegundos * (alvo > 0.01 ? 4 : 1)); // rolou antes do fim: acelera
      atual = intro;
    } else {
      rolado += (alvo - rolado) * 0.18; // suaviza: sensação de filme, não de slide
      if (Math.abs(alvo - rolado) < 0.0003) rolado = alvo;
      atual = fimIntro + rolado * (total - 1 - fimIntro);
    }
    desenhar(Math.round(atual));
    atualizarMomentos(rolado);
    cine.classList.toggle("montada", intro >= fimIntro); // só então aparece o "role"
    rodando = intro < fimIntro || rolado !== alvo; // parado: descansa até a próxima rolagem (poupa bateria)
    if (rodando) requestAnimationFrame(quadro);
  }
  var rodando = false;
  function acordar() {
    if (rodando) return;
    rodando = true;
    antes = performance.now();
    requestAnimationFrame(quadro);
  }
  addEventListener("scroll", acordar, { passive: true });
  addEventListener("resize", function () { ajustar(); acordar(); });
  ajustar();
  acordar();
})();

/* ===== Vídeos que andam com a rolagem dentro das seções (ex.: a parede montando) =====
   O filme começa quando a figura entra na tela e termina quando ela passa do meio para cima. */
(function () {
  var celular = matchMedia("(max-width: 760px)").matches;
  document.querySelectorAll(".filme-rolagem").forEach(function (fig) {
    var canvas = fig.querySelector("canvas"), ctx = canvas.getContext("2d");
    var total = Number(fig.dataset.total);
    var padrao = celular ? fig.dataset.mobile : fig.dataset.desktop;
    var quadros = new Array(total), atual = 0, desenhado = -1, iniciou = false;
    var src = function (i) { return padrao.replace("{n}", String(i + 1).padStart(4, "0")); };

    function carregar(i) {
      if (quadros[i]) return;
      var img = new Image();
      img.decoding = "async";
      img.src = src(i);
      img.onload = function () { if (desenhado === -1 || Math.round(atual) === i) desenhar(i, true); };
      quadros[i] = img;
    }
    function carregarTudo() {
      if (iniciou) return;
      iniciou = true;
      ajustar();
      carregar(0);
      var fila = [];
      [8, 4, 2, 1].forEach(function (p) { for (var i = 0; i < total; i += p) if (fila.indexOf(i) < 0) fila.push(i); });
      var k = 0;
      (function lote() { for (var n = 0; n < 6 && k < fila.length; n++) carregar(fila[k++]); if (k < fila.length) setTimeout(lote, 40); })();
    }
    function pronto(i) { return quadros[i] && quadros[i].complete && quadros[i].naturalWidth; }
    function desenhar(i, forcar) {
      var j = -1;
      for (var d = 0; d < total; d++) { if (pronto(i - d)) { j = i - d; break; } if (pronto(i + d)) { j = i + d; break; } }
      if (j < 0 || (j === desenhado && !forcar)) return;
      var img = quadros[j], cw = canvas.width, ch = canvas.height;
      var e = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      var w = img.naturalWidth * e, h = img.naturalHeight * e;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
      desenhado = j;
    }
    function ajustar() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      desenhado = -1;
      desenhar(Math.round(atual), true);
    }
    var trilho = celular ? null : fig.closest(".filme-trilho"); // no celular o vídeo não fica parado: anda enquanto passa pela tela
    function progresso() {
      var vh = innerHeight, r;
      if (trilho) { // vídeo parado na tela: anda do começo ao fim enquanto o trilho passa
        r = trilho.getBoundingClientRect();
        var f = fig.getBoundingClientRect(), topoFixo = parseFloat(getComputedStyle(fig).top) || 0;
        var curso = trilho.offsetHeight - fig.offsetHeight;
        return Math.min(1, Math.max(0, (topoFixo - r.top) / (curso || 1)));
      }
      r = fig.getBoundingClientRect();
      var ini = celular ? vh * 0.85 : vh * 0.9, fim = celular ? vh * 0.12 : vh * 0.5 - r.height;
      return Math.min(1, Math.max(0, (ini - r.top) / (ini - fim)));
    }
    var visivel = false, rodando = false;
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) carregarTudo(); }, { rootMargin: "800px 0px" }).observe(fig);
    new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; if (visivel && !rodando) { rodando = true; requestAnimationFrame(quadro); } }).observe(fig);
    function quadro() { // só trabalha enquanto o filme está na tela
      if (!visivel) { rodando = false; return; }
      var alvo = progresso() * (total - 1);
      atual += (alvo - atual) * 0.2;
      if (Math.abs(alvo - atual) < 0.05) atual = alvo;
      desenhar(Math.round(atual));
      requestAnimationFrame(quadro);
    }
    addEventListener("resize", ajustar);
  });
})();

(function () {
  var page = document.querySelector(".vcr-page");

  /* ----- Perguntas frequentes (abre uma, fecha as outras) e botões que abrem o formulário ----- */
  page.addEventListener("click", function (e) {
    var t = e.target;
    var faq = t.closest("[data-faq]");
    if (faq) {
      var estavaAberta = faq.getAttribute("aria-expanded") === "true";
      page.querySelectorAll("[data-faq]").forEach(function (b) {
        b.setAttribute("aria-expanded", "false");
        var s = b.querySelector('[aria-hidden="true"] span');
        if (s) s.textContent = "+";
        var r = b.nextElementSibling;
        if (r && r.hasAttribute("data-faq-a")) r.hidden = true;
      });
      if (!estavaAberta) {
        faq.setAttribute("aria-expanded", "true");
        var s2 = faq.querySelector('[aria-hidden="true"] span');
        if (s2) s2.textContent = "–";
        var r2 = faq.nextElementSibling;
        if (r2) r2.hidden = false;
      }
      return;
    }
    if (t.closest("[data-cta]")) abrir();
    var a = t.closest("a");
    if (a && a.getAttribute("href") === "#") e.preventDefault();
  });

  /* ----- Botão fixo no celular: aparece depois que a abertura termina
           e some quando a chamada final ou o rodapé aparecem ----- */
  var barra = document.querySelector(".barra-cel");
  if (barra) {
    barra.addEventListener("click", function (e) { if (e.target.closest("[data-cta]")) abrir(); });
    var abertura = page.querySelectorAll("section")[0];
    var fim = page.querySelector("footer").previousElementSibling;
    var atualizar = function () {
      var passouTopo = abertura.getBoundingClientRect().bottom < window.innerHeight * 0.5;
      var chegouFim = fim.getBoundingClientRect().top < window.innerHeight;
      barra.classList.toggle("on", passouTopo && !chegouFim);
    };
    window.addEventListener("scroll", atualizar, { passive: true });
    window.addEventListener("resize", atualizar);
    depoisDeCarregar(atualizar);
  }

  /* ----- Carrossel das obras: setas, pontos e troca automática a cada 4 s ----- */
  page.querySelectorAll(".carrossel").forEach(function (car) {
    var trilho = car.querySelector(".carrossel-trilho");
    var fotos = trilho.querySelectorAll("figure");
    var pontosBox = car.querySelector(".carrossel-pontos");
    var pausado = false, timer;

    function porTela() { return Math.max(1, Math.round(trilho.clientWidth / fotos[0].offsetWidth)); }
    function paginas() { return Math.max(1, fotos.length - porTela() + 1); }
    function atual() {
      var x = trilho.scrollLeft, melhor = 0;
      fotos.forEach(function (f, i) { if (Math.abs(f.offsetLeft - trilho.offsetLeft - x) < Math.abs(fotos[melhor].offsetLeft - trilho.offsetLeft - x)) melhor = i; });
      return melhor;
    }
    function ir(i) {
      var n = paginas();
      i = ((i % n) + n) % n;
      trilho.scrollTo({ left: fotos[i].offsetLeft - fotos[0].offsetLeft, behavior: "smooth" });
    }
    function montarPontos() {
      pontosBox.innerHTML = "";
      for (var i = 0; i < paginas(); i++) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "Ir para a foto " + (i + 1));
        b.dataset.i = i;
        pontosBox.appendChild(b);
      }
      marcar();
    }
    function marcar() {
      var a = Math.min(atual(), paginas() - 1);
      pontosBox.querySelectorAll("button").forEach(function (b, i) { b.classList.toggle("on", i === a); });
    }

    car.querySelectorAll(".carrossel-seta").forEach(function (b) {
      b.addEventListener("click", function () { ir(atual() + Number(b.dataset.dir)); });
    });
    pontosBox.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) ir(Number(b.dataset.i)); });
    trilho.addEventListener("scroll", function () { clearTimeout(trilho._t); trilho._t = setTimeout(marcar, 80); }, { passive: true });
    window.addEventListener("resize", montarPontos);

    // pausa quando o mouse está em cima ou a pessoa está arrastando com o dedo
    car.addEventListener("mouseenter", function () { pausado = true; });
    car.addEventListener("mouseleave", function () { pausado = false; });
    trilho.addEventListener("touchstart", function () { pausado = true; }, { passive: true });
    trilho.addEventListener("touchend", function () { setTimeout(function () { pausado = false; }, 5000); });

    // só troca sozinho quando o carrossel está na tela
    new IntersectionObserver(function (e) {
      clearInterval(timer);
      if (e[0].isIntersecting) timer = setInterval(function () { if (!pausado) ir(atual() + 1); }, 4000);
    }, { threshold: 0.4 }).observe(car);

    // monta os pontos só quando o carrossel está chegando na tela
    var perto = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { perto.disconnect(); montarPontos(); } }, { rootMargin: "800px 0px" });
    perto.observe(car);
  });

  /* ----- Números da faixa contam de 0 até o valor quando aparecem ----- */
  var numeros = page.querySelectorAll("[data-conta]");
  if (numeros.length) {
    numeros.forEach(function (n) { n.textContent = "0"; });
    var contar = function (el) {
      var alvo = Number(el.dataset.conta), dur = 2400, ini = null;
      var passo = function (t) {
        if (!ini) ini = t;
        var p = Math.min(1, (t - ini) / dur);
        el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 2)));
        if (p < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    };
    var obs = new IntersectionObserver(function (itens) {
      itens.forEach(function (it) { if (it.isIntersecting) { contar(it.target); obs.unobserve(it.target); } });
    }, { threshold: 0.6, rootMargin: "0px 0px -18% 0px" }); // começa quando já está bem visível
    numeros.forEach(function (n) { obs.observe(n); });
  }

  /* ----- Vídeos tocam sem som quando aparecem na tela ----- */
  var io = new IntersectionObserver(function (itens) {
    itens.forEach(function (it) {
      var v = it.target;
      if (it.isIntersecting && it.intersectionRatio >= 0.5) { var p = v.play(); if (p) p.catch(function () {}); }
      else if (!v.paused) v.pause();
    });
  }, { threshold: [0, 0.5] });
  // a capa do vídeo só baixa quando ele está chegando na tela
  var capas = new IntersectionObserver(function (itens) {
    itens.forEach(function (it) { if (it.isIntersecting) { it.target.poster = it.target.dataset.poster; capas.unobserve(it.target); } });
  }, { rootMargin: "1000px 0px" });
  page.querySelectorAll("video").forEach(function (v) { v.muted = true; io.observe(v); if (v.dataset.poster) capas.observe(v); });

  /* ----- Formulário de orçamento ----- */
  var vazio = function () { return { terreno: "", projeto: "", local: "", cidade: "", tamanho: "", prazo: "", nome: "", whats: "" }; };
  var etapa = 0, resp = vazio(), erro = {}, quiz = null;

  function digitos(v) { return (v || "").replace(/\D/g, "").slice(0, 11); }
  function mascara(v) {
    var d = digitos(v);
    if (d.length <= 2) return d.length ? "(" + d : "";
    if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function abrir() {
    if (quiz) return;
    quiz = document.createElement("div");
    quiz.className = "quiz";
    quiz.setAttribute("role", "dialog");
    quiz.setAttribute("aria-modal", "true");
    quiz.setAttribute("aria-label", "Orçamento gratuito");
    quiz.innerHTML = '<div class="quiz-box"></div>';
    quiz.addEventListener("click", function (e) { if (e.target === quiz) fechar(); });
    document.body.appendChild(quiz);
    if (window.fbq && !abrir.feito) { abrir.feito = true; fbq("trackCustom", "AbriuFormulario"); }
    desenhar();
  }
  function fechar() { if (quiz) { quiz.remove(); quiz = null; } }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fechar(); });

  function desenhar() {
    var box = quiz.querySelector(".quiz-box");
    var cur = PERGUNTAS[etapa] || { chave: "contato" };
    var html = '<div class="quiz-top">' +
      (etapa > 0 && etapa < 7 ? '<button type="button" class="quiz-back" data-q="voltar">← Voltar</button>' : "<span></span>") +
      '<button type="button" class="quiz-close" aria-label="Fechar" data-q="fechar">×</button></div>';

    if (etapa < 7) {
      var n = Math.min(etapa + 1, 7);
      html += '<p class="quiz-label">Etapa ' + n + ' de 7</p><div class="quiz-bar"><div style="width:' + Math.round(n / 7 * 100) + '%"></div></div>';
    }

    if (cur.opcoes && etapa < 7) {
      html += "<h3>" + cur.q + '</h3><div class="quiz-opts">';
      cur.opcoes.forEach(function (o, i) {
        html += '<button type="button" class="quiz-opt' + (resp[cur.chave] === o ? " on" : "") + '" data-opt="' + i + '"><span>' + o + '</span><span aria-hidden="true">→</span></button>';
      });
      html += "</div>";
    } else if (etapa === 3) {
      html += "<h3>Em qual cidade/região pretende construir?</h3>" +
        '<input id="q-cidade" value="' + esc(resp.cidade) + '" placeholder="Ex.: Rio Verde - GO" aria-label="Cidade/região">' +
        (erro.cidade ? '<p class="quiz-err">Informe a cidade ou região.</p>' : "") +
        '<button type="button" class="btn" data-q="cidade">Continuar →</button>';
    } else if (etapa === 6) {
      html += "<h3>Para onde enviamos sua avaliação?</h3><div class=\"quiz-fields\">" +
        '<div><p class="quiz-label">Nome completo</p><input id="q-nome" value="' + esc(resp.nome) + '" aria-label="Nome completo" autocomplete="name">' +
        (erro.nome ? '<p class="quiz-err">Informe nome e sobrenome.</p>' : "") + "</div>" +
        '<div><p class="quiz-label">WhatsApp</p><input id="q-whats" value="' + esc(resp.whats) + '" inputmode="tel" placeholder="(00) 00000-0000" aria-label="WhatsApp" autocomplete="tel">' +
        (erro.whats ? '<p class="quiz-err">Informe um WhatsApp válido com DDD.</p>' : "") + "</div></div>" +
        '<button type="button" class="btn" data-q="fim">Ver resultado →</button>' +
        '<p class="quiz-lgpd">Seus dados são usados apenas para retornar o contato, conforme a LGPD. <a href="privacidade.html" target="_blank" rel="noopener">Política de privacidade</a></p>';
    } else if (etapa === 7) {
      var msg = "Olá! Tenho interesse em construir com a VCR Construtora e gostaria de solicitar um orçamento.\n\nNome: " + resp.nome.trim() +
        "\nPossui terreno: " + resp.terreno + "\nProjeto arquitetônico: " + resp.projeto + "\nLocal da construção: " + resp.local +
        "\nCidade/região: " + resp.cidade.trim() + "\nTamanho aproximado: " + resp.tamanho + "\nPrevisão de início: " + resp.prazo +
        "\n\nGostaria de conversar com a equipe sobre meu projeto.";
      html += '<div class="quiz-end"><h3>Tudo pronto, <span class="sv">' + esc(resp.nome.trim().split(/\s+/)[0]) + "!</span></h3>" +
        "<p>Clique abaixo para enviar suas respostas à equipe da VCR pelo WhatsApp e receber a avaliação do seu projeto.</p>" +
        '<a class="btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + WHATSAPP + "?text=" + encodeURIComponent(msg) + '">Enviar pelo WhatsApp →</a></div>';
    }

    box.innerHTML = html;
    var envia = box.querySelector(".quiz-end .btn");
    if (envia) envia.addEventListener("click", function () {
      if (window.fbq) fbq("track", "Lead", { content_name: "Orçamento WhatsApp", content_category: resp.prazo || "" });
    });

    box.querySelectorAll("[data-opt]").forEach(function (b) {
      b.addEventListener("click", function () {
        resp[cur.chave] = cur.opcoes[+b.dataset.opt];
        b.classList.add("on");
        setTimeout(function () { etapa++; desenhar(); }, 180);
      });
    });
    var cidade = box.querySelector("#q-cidade");
    if (cidade) { cidade.addEventListener("input", function () { resp.cidade = cidade.value; }); cidade.focus(); }
    var nome = box.querySelector("#q-nome");
    if (nome) nome.addEventListener("input", function () { resp.nome = nome.value; });
    var whats = box.querySelector("#q-whats");
    if (whats) whats.addEventListener("input", function () { whats.value = mascara(whats.value); resp.whats = whats.value; });

    box.querySelectorAll("[data-q]").forEach(function (b) {
      b.addEventListener("click", function () {
        var acao = b.dataset.q;
        if (acao === "fechar") return fechar();
        if (acao === "voltar") { etapa = Math.max(0, etapa - 1); erro = {}; }
        if (acao === "cidade") {
          if (resp.cidade.trim().length < 2) { erro = { cidade: true }; } else { erro = {}; etapa = 4; }
        }
        if (acao === "fim") {
          var n = resp.nome.trim();
          erro = {};
          if (n.split(/\s+/).length < 2 || n.length < 3) erro.nome = true;
          if (digitos(resp.whats).length < 10) erro.whats = true;
          if (!Object.keys(erro).length) { etapa = 7; if (window.fbq) fbq("track", "CompleteRegistration", { content_name: "Formulário 7 etapas" }); }
        }
        desenhar();
      });
    });
  }
})();

/* ===== Menu do topo: destaca a seção que está na tela ===== */
(function () {
  var links = [].slice.call(document.querySelectorAll(".topo-menu a"));
  var secoes = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  function marcar() {
    var linha = innerHeight * 0.35, atual = -1;
    secoes.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= linha) atual = i; });
    // depois das Dúvidas (chamada final e rodapé) nada fica marcado
    if (atual === secoes.length - 1 && secoes[atual].getBoundingClientRect().bottom < linha) atual = -1;
    links.forEach(function (a, i) { a.classList.toggle("atual", i === atual); });
  }
  addEventListener("scroll", marcar, { passive: true });
  depoisDeCarregar(marcar);
})();
