
(() => {
  const toggle = document.getElementById("accessibilityToggle");
  const panel = document.getElementById("accessibilityPanel");
  if (!toggle || !panel) return;

  const status = document.getElementById("readingStatus");
  const speed = document.getElementById("readingSpeed");
  const supported = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

  toggle.addEventListener("click", () => {
    const willOpen = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(willOpen));
    panel.hidden = !willOpen;
    if (willOpen) document.getElementById("readPage")?.focus();
  });

  function buildAccessibleText() {
    const main = document.querySelector("main") || document.body;
    const clone = main.cloneNode(true);

    // Remove controles e elementos que não fazem parte do conteúdo a ser narrado.
    clone.querySelectorAll(
      "script, style, button, nav, footer, input, select, textarea, [aria-hidden='true']"
    ).forEach(element => element.remove());

    // Converte imagens informativas em texto na posição em que aparecem.
    clone.querySelectorAll("img").forEach(image => {
      const description = image.getAttribute("alt")?.trim();
      const replacement = document.createTextNode(
        description ? ` Descrição da imagem: ${description}. ` : " "
      );
      image.replaceWith(replacement);
    });

    return (clone.innerText || clone.textContent || "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function speakPage() {
    if (!supported) {
      if (status) status.textContent = "A leitura por voz não é compatível com este navegador.";
      return;
    }
    const text = buildAccessibleText();
    if (!text) {
      if (status) status.textContent = "Não encontrei conteúdo para narrar nesta página.";
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "pt-BR";
    utterance.rate = Number(speed?.value || 1);
    utterance.onstart = () => { if (status) status.textContent = "Leitura em andamento."; };
    utterance.onend = () => { if (status) status.textContent = "Leitura concluída."; };
    utterance.onerror = () => { if (status) status.textContent = "Não foi possível reproduzir a leitura."; };
    window.speechSynthesis.speak(utterance);
  }

  document.getElementById("readPage")?.addEventListener("click", speakPage);
  document.getElementById("pauseReading")?.addEventListener("click", () => {
    if (supported && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      if (status) status.textContent = "Leitura pausada.";
    }
  });
  document.getElementById("resumeReading")?.addEventListener("click", () => {
    if (supported && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      if (status) status.textContent = "Leitura retomada.";
    }
  });
  document.getElementById("stopReading")?.addEventListener("click", () => {
    if (supported) window.speechSynthesis.cancel();
    if (status) status.textContent = "Leitura interrompida.";
  });

  // Evita que a narração continue tocando ao sair da página.
  window.addEventListener("pagehide", () => {
    if (supported) window.speechSynthesis.cancel();
  });
})();
