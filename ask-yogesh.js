(() => {
  const init = () => {
  const apps = document.querySelectorAll("[data-rag-app]");
  const knowledge = [
    ["Professional profile", "Yogesh Kumar is a Senior Frontend Engineer based in Ghaziabad, India, with 7+ years of product-shipping experience. He has delivered 18+ mobile apps and works across web and mobile with a product-minded approach.", "profile summary experience years mobile apps about hire location"],
    ["Core frontend skills", "Yogesh's core toolkit includes React.js, React Native, Next.js, TypeScript, JavaScript, TanStack Query, Redux, Zustand, REST APIs, Jest, Cucumber, Stripe, React Native Charts and CI/CD. His strengths include reusable UI systems, state, API integration, testing and performance-focused UX.", "skills stack technology frontend react typescript testing strengths"],
    ["iOL Edge and B2B travel", "For iOL Edge and its B2B travel platform, Yogesh worked on hotel search, rate comparison, booking lifecycle, tenant administration and AI assistant configuration using React, TypeScript, Next.js and TanStack Query.", "iol edge travel b2b hotel booking tenant ai assistant"],
    ["AI product and engineering experience", "Yogesh has integrated AI-facing configuration and assistant interfaces into travel workflows. He uses AI for component scaffolding, test drafting, UI and content QA, and faster iteration with human review. His AI projects include a Gemini invoice parser and a voice-first macOS agent.", "ai artificial intelligence rag gemini assistant claude automation invoice voice"],
    ["OTT and streaming products", "Yogesh contributed frontend architecture and delivery for Chaupal and EvolvX across mobile, TV and web. Chaupal currently has 10M+ Google Play installs and EvolvX has 10K+. The work includes content discovery, profiles, subscriptions, API and state patterns, and cross-device journeys.", "ott streaming chaupal evolvx video tv subscriptions playback"],
    ["Thiink Energy", "Thiink Energy is a React Native app for real-time energy insight. Yogesh integrated REST APIs, handled large live datasets, built interactive charts and shipped through Play Store and App Store pipelines.", "thiink energy charts live data react native api app store play store"],
    ["Mobile product range", "Across 18+ mobile apps, Yogesh has worked on commerce, payments, education, automotive communication, content and community products. CarChat24 is among his React Native work, with communication and lead-context workflows for dealership teams.", "mobile apps react native commerce stripe chat carchat carchat24 projects"],
    ["Independent engineering projects", "Yogesh's lab includes FDE Invoice Parser, DSA Step Visualizer, NOVA Voice Assistant, Orbital Cosmic Atlas and CatTerm, demonstrating initiative across AI, developer tools, data visualization and accessibility.", "projects github lab invoice dsa nova orbital catterm personal"],
    ["Complete project library", "The portfolio documents 26 projects across professional products and independent engineering. Named work includes iOL Edge, Chaupal, EvolvX, Thiink Energy, 21Kshared, Ambrosia, Pravarah, Xpresso, Appliketroveskin, Arctic Juice, Edyou, Rafftar E-commerce, CarChat24, Medisinpedia, FDE Invoice Parser, DSA Step Visualizer, NOVA Voice Assistant, Orbital Cosmic Atlas, CatTerm, CV Maker, PDFWala, LLM Chatbot, MockCraft, YOGIWAY, Solae Social Platform and NOVA Cosmic Intelligence.", "all complete portfolio project list 21kshared ambrosia pravarah xpresso appliketroveskin arctic edyou rafftar medisinpedia pdfwala mockcraft yogiway"],
    ["Engineering approach", "Yogesh works between architecture and UX. His principles are clarity over cleverness, reusable before repeated, performance as UX, and AI with human judgment. He collaborates closely with backend, product and design teams.", "approach work style collaboration principles architecture ux why hire team"],
  ];
  const ignored = new Set("a an and are about can did do does for has have he his how i in is me of on the to what where which with yogesh".split(" "));
  const words = (value) => value.toLowerCase().replace(/[^a-z0-9+]+/g, " ").split(/\s+/).filter((word) => word.length > 1 && !ignored.has(word));
  const retrieve = (question) => {
    const query = words(question);
    return knowledge.map(([title, content, keywords]) => {
      const haystack = new Set(words(`${title} ${content} ${keywords}`));
      return { title, content, score: query.reduce((sum, word) => sum + (haystack.has(word) ? 2 : 0), 0) };
    }).filter((item) => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
  };
  const sourcePaths = ["/about/","/experience/","/projects/iol-edge/","/projects/#independent","/projects/ott-streaming/","/projects/thiink-energy/","/projects/","/projects/#independent","/projects/","/about/"];
  const sourceHref = title => sourcePaths[knowledge.findIndex(item => item[0] === title)] || "/projects/";
  const localAnswer = (question) => {
    const context = retrieve(question);
    return {
      answer: context.length ? `Based on the portfolio: ${context.slice(0, 2).map((item) => item.content).join(" ")}` : "I don't have enough verified information in this portfolio to answer that. Try asking about Yogesh's experience, skills, apps, AI work or projects.",
      sources: context.map((item) => ({ title: item.title, href: sourceHref(item.title) })),
      mode: "retrieval",
    };
  };

  apps.forEach((app) => {
    if (app.dataset.bound) return;
    app.dataset.bound = "true";
    const form = app.querySelector("[data-rag-form]");
    const input = app.querySelector("[data-rag-input]");
    const messages = app.querySelector("[data-rag-messages]");
    const mode = app.querySelector("[data-rag-mode]");
    const submit = form.querySelector("button[type='submit']");
    const addMessage = (role, content, meta, loading = false) => {
      const row = document.createElement("div");
      row.className = `rag-message ${role}${loading ? " loading" : ""}`;
      const avatar = document.createElement("span");
      avatar.textContent = role === "user" ? "YOU" : "AI";
      const bubble = document.createElement("div");
      const text = document.createElement("p");
      text.textContent = content;
      bubble.append(text);
      if (meta) {
        const small = document.createElement("small");
        small.textContent = meta;
        bubble.append(small);
      }
      row.append(avatar, bubble);
      messages.append(row);
      messages.scrollTop = messages.scrollHeight;
      return row;
    };
    const ask = async (question) => {
      addMessage("user", question, "Recruiter question");
      const pending = addMessage("assistant", "Searching verified portfolio context", "Retrieving relevant evidence", true);
      submit.disabled = true;
      let result;
      try {
        const configured = window.PORTFOLIO_ASSISTANT_ENDPOINT;
        if (location.hostname === "yogesh0333.github.io" && !configured) throw new Error("Local knowledge mode");
        const endpoint = configured || "/api/ask";
        const response = await fetch(endpoint, { method: "POST", signal: AbortSignal.timeout(20000), headers: { "content-type": "application/json" }, body: JSON.stringify({ question }) });
        if (!response.ok) throw new Error("Fallback");
        result = await response.json();
      } catch {
        result = localAnswer(question);
      }
      pending.remove();
      const evidence = result.sources?.length ? `Sources: ${result.sources.map((source) => source.title).join(" · ")}` : "No matching portfolio source";
      const row = addMessage("assistant", result.answer || "I couldn't find a grounded answer.", evidence);
      for (const source of result.sources || []) { const link=document.createElement("a"); const href=source.href || sourceHref(source.title); if(!href.startsWith("/") || href.startsWith("//"))continue; link.href=href;link.textContent=source.title;link.className="rag-source";row.lastElementChild.append(link); }
      app.querySelectorAll("[data-rag-question]").forEach((button,index)=>{const qs=["What did Yogesh build for iOL Edge?","What is Yogesh’s experience with testing?","Tell me about Thiink Energy"];button.dataset.ragQuestion=qs[index];button.textContent=["Explore Edge","Testing experience","Energy project"][index];});
      mode.textContent = result.mode === "claude-rag" ? "Claude + grounded portfolio retrieval" : "Portfolio knowledge · Retrieved answers";
      submit.disabled = false;
      input.focus();
    };
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const question = input.value.trim();
      if (!question || submit.disabled) return;
      input.value = "";
      ask(question);
    });
    app.querySelectorAll("[data-rag-question]").forEach((button) => button.addEventListener("click", () => {
      input.value = button.dataset.ragQuestion;
      form.requestSubmit();
    }));
  });
  };
  if (document.readyState === "complete") init();
  else window.addEventListener("load", init, { once: true });
})();
