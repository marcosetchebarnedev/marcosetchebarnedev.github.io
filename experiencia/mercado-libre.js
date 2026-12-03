const locale = document.documentElement.lang.startsWith("en") ? "en-US" : "es-UY";
const demoCopy = {
  "es-UY": {
    received: "Mensaje recibido",
    supportReply: "Respuesta de CX",
    waitingOnCoupons: "En espera del equipo de Cupones",
    buyerWaiting: "El comprador sigue esperando",
    couponsReplied: "El equipo de Cupones respondió",
    replySent: "Respuesta enviada",
    playing: "En curso",
    replay: "Repetir",
    buyerTyping: "El comprador está escribiendo…",
    supportTyping: "El equipo de CX está escribiendo…",
    agentTyping: "El agente está escribiendo…",
    courtesySent: "Cupón de cortesía entregado",
    resolved: "Consulta resuelta",
    goalRequired: "Ingresá un objetivo comercial.",
    pendingApproval: "Para aprobar",
    dateUpdated: "Fecha de fin actualizada.",
    campaignComplete: "Campaña completada",
    couponApproved: "Cupón aprobado.",
    couponPrefix: "Impulso",
    currencyPrefix: "$ ",
    inactiveBuyers: "Compradores inactivos",
    recentVisitors: "Visitantes recientes sin compra",
    categories: {
      other: { name: "Compras seleccionadas", segment: "Ítems relacionados con el objetivo", discount: "10%" },
      electronics: { name: "Electrónica", segment: "Ítems de electrónica", discount: "15%" },
      fitness: { name: "Fitness", segment: "Ítems de deporte y fitness", discount: "20%" }
    }
  },
  "en-US": {
    received: "Message received",
    supportReply: "Customer support replied",
    waitingOnCoupons: "Waiting for the coupons team",
    buyerWaiting: "The shopper is still waiting",
    couponsReplied: "The coupons team replied",
    replySent: "Reply sent",
    playing: "Playing",
    replay: "Replay",
    buyerTyping: "The shopper is typing…",
    supportTyping: "Customer support is typing…",
    agentTyping: "The agent is typing…",
    courtesySent: "Courtesy coupon issued",
    resolved: "Request resolved",
    goalRequired: "Enter a business goal.",
    pendingApproval: "Awaiting approval",
    dateUpdated: "End date updated.",
    campaignComplete: "Campaign complete",
    couponApproved: "Coupon approved.",
    couponPrefix: "Boost",
    currencyPrefix: "UYU ",
    inactiveBuyers: "Inactive shoppers",
    recentVisitors: "Recent visitors who haven't bought",
    categories: {
      other: { name: "Selected purchases", segment: "Items relevant to the goal", discount: "10%" },
      electronics: { name: "Electronics", segment: "Electronics items", discount: "15%" },
      fitness: { name: "Fitness", segment: "Sports and fitness items", discount: "20%" }
    }
  }
};
const copy = demoCopy[locale];

const nodes = [...document.querySelectorAll("[data-support-node]")];
const wait = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

function showStage(active) {
  nodes.forEach((node, index) => {
    node.dataset.state = index < active ? "done" : index === active ? "active" : "";
  });
}

async function runManualChat({ say, deliver }) {
  await say("question", "buyer", 520, copy.received);
  await wait(420);
  await say("acknowledge", "agent", 650, copy.supportReply);
  await wait(480);

  deliver("escalate", copy.waitingOnCoupons);
  await wait(1600);
  await say("followup", "buyer", 600, copy.buyerWaiting);
  await wait(2100);

  deliver("eligibility", copy.couponsReplied);
  await wait(600);
  await say("courtesy", "agent", 820, copy.supportReply);
}

async function runAgentChat({ say, startTyping, deliver }) {
  showStage(-1);

  async function respond(answer) {
    startTyping("agent");
    for (let index = 0; index < nodes.length; index++) {
      showStage(index);
      await wait(210);
    }
    showStage(nodes.length);
    deliver(answer, copy.replySent);
  }

  await say("question", "buyer", 520, copy.received);
  await wait(350);
  await respond("answer");
  await wait(1150);
  await say("followup", "buyer", 550, copy.received);
  await wait(350);
  await respond("followup-answer");
  await wait(1150);
  await say("thanks", "buyer", 450, copy.received);
}

function setupChat(chat, runChat, responder, outcome) {
  const play = chat.querySelector("[data-support-play]");
  const transcript = chat.querySelector("[data-support-transcript]");
  const turns = Object.fromEntries(
    [...chat.querySelectorAll("[data-support-turn]")].map(turn => [turn.dataset.supportTurn, turn])
  );
  const typing = chat.querySelector("[data-support-typing]");
  const statusLine = chat.querySelector("[data-support-status]");

  function startTyping(speaker) {
    typing.dataset.speaker = speaker;
    typing.hidden = false;
    statusLine.textContent = speaker === "buyer" ? copy.buyerTyping : responder;
  }

  function deliver(name, status) {
    typing.hidden = true;
    turns[name].hidden = false;
    statusLine.textContent = status;
  }

  async function say(name, speaker, pause, status) {
    startTyping(speaker);
    await wait(pause);
    deliver(name, status);
  }

  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.intersectionRatio >= .06)) playDemo();
  }, { threshold: .06, rootMargin: "-64px 0px 0px" });

  async function playDemo() {
    if (play.disabled) return;
    observer.disconnect();
    const restoreFocus = document.activeElement === play;
    play.disabled = true;
    play.textContent = copy.playing;
    delete chat.dataset.complete;
    transcript.dataset.playing = "";
    Object.values(turns).forEach(turn => { turn.hidden = true; });

    await runChat({ say, startTyping, deliver });

    delete transcript.dataset.playing;
    chat.dataset.complete = "";
    statusLine.textContent = outcome;
    play.textContent = copy.replay;
    play.disabled = false;
    if (restoreFocus && document.activeElement === document.body) play.focus({ preventScroll: true });
  }

  play.hidden = false;
  play.addEventListener("click", playDemo);
  observer.observe(chat);
}

setupChat(document.querySelector('[data-support-chat="manual"]'), runManualChat, copy.supportTyping, copy.courtesySent);
setupChat(document.querySelector('[data-support-chat="agent"]'), runAgentChat, copy.agentTyping, copy.resolved);

function dateAfter(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

function configureCoupon(goal, budget) {
  const objective = goal.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  let category = copy.categories.other;
  if (/electron|tecnolog|technolog|celular|notebook|auricular|phone|laptop|headphone/.test(objective)) {
    category = copy.categories.electronics;
  } else if (/gimnas|deport|fitness|entren|gym|sport|workout/.test(objective)) {
    category = copy.categories.fitness;
  }
  const audience = /reac[t]?iv|inactiv|volv|win back|lapsed|returning/.test(objective)
    ? copy.inactiveBuyers : copy.recentVisitors;
  return {
    name: copy.couponPrefix + " · " + category.name,
    goal,
    discount: category.discount,
    segment: category.segment,
    audience,
    cap: Math.min(600, Math.floor(budget * .02)),
    start: dateAfter(1),
    end: dateAfter(7)
  };
}

function setupCampaign(demo) {
  const form = demo.querySelector("[data-campaign-form]");
  const goal = form.elements.goal;
  const empty = demo.querySelector("[data-campaign-empty]");
  const result = demo.querySelector("[data-campaign-result]");
  const state = demo.querySelector("[data-campaign-state]");
  const actions = demo.querySelector("[data-campaign-actions]");
  const feedback = demo.querySelector("[data-campaign-feedback]");
  const editor = demo.querySelector("[data-campaign-editor]");
  const dateInput = editor.elements.end;
  const edit = demo.querySelector("[data-campaign-edit]");
  const approve = demo.querySelector("[data-campaign-approve]");
  const fields = Object.fromEntries(
    [...result.querySelectorAll("[data-campaign-field]")].map(field => [field.dataset.campaignField, field])
  );
  const money = new Intl.NumberFormat(locale);
  const calendar = new Intl.DateTimeFormat(locale, {day:"numeric", month:"short", year:"numeric", timeZone:"UTC"});
  const formatDate = date => calendar.format(new Date(date + "T12:00:00Z"));
  let proposal;

  goal.addEventListener("input", () => goal.setCustomValidity(""));

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!goal.value.trim()) {
      goal.setCustomValidity(copy.goalRequired);
      goal.reportValidity();
      return;
    }
    proposal = configureCoupon(goal.value.trim(), form.elements.budget.valueAsNumber);
    for (const field of ["name", "goal", "discount", "segment", "audience"]) {
      fields[field].textContent = proposal[field];
    }
    fields.cap.textContent = copy.currencyPrefix + money.format(proposal.cap);
    fields.start.textContent = formatDate(proposal.start);
    fields.end.textContent = formatDate(proposal.end);
    state.textContent = copy.pendingApproval;
    delete result.dataset.approved;
    actions.hidden = false;
    editor.hidden = true;
    feedback.textContent = "";
    empty.hidden = true;
    result.hidden = false;
    fields.name.tabIndex = -1;
    fields.name.focus();
  });

  edit.addEventListener("click", () => {
    dateInput.min = proposal.start;
    dateInput.value = proposal.end;
    feedback.textContent = "";
    actions.hidden = true;
    editor.hidden = false;
    dateInput.focus();
  });

  function closeEditor() {
    editor.hidden = true;
    actions.hidden = false;
    edit.focus();
  }

  demo.querySelector("[data-campaign-cancel]").addEventListener("click", closeEditor);
  editor.addEventListener("submit", event => {
    event.preventDefault();
    proposal.end = dateInput.value;
    fields.end.textContent = formatDate(proposal.end);
    feedback.textContent = copy.dateUpdated;
    closeEditor();
  });

  approve.addEventListener("click", () => {
    result.dataset.approved = "";
    state.textContent = copy.campaignComplete;
    feedback.textContent = copy.couponApproved;
    actions.hidden = true;
    fields.name.focus({ preventScroll: true });
  });

  demo.hidden = false;
}

setupCampaign(document.querySelector("[data-campaign-demo]"));
