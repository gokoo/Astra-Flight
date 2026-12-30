const TASTES = [
  { id: "meat", label: "肉", color: "#b81424", symbol: "骨" },
  { id: "wine", label: "酒", color: "#7b2e82", symbol: "杯" },
  { id: "sweet", label: "甜", color: "#c13a7a", symbol: "糖" },
  { id: "odd", label: "异", color: "#005e6c", symbol: "触" },
];

const DISH_POSITIONS = [
  ["34.8%", "19.5%"],
  ["50.5%", "19.2%"],
  ["65.6%", "19.4%"],
  ["14.8%", "47.0%"],
  ["84.6%", "47.2%"],
  ["32.7%", "75.8%"],
  ["50.5%", "75.9%"],
  ["67.4%", "75.9%"],
];

const COMBOS = [
  { id: "four_same_taste", name: "四同味", multiplier: 6.0 },
  { id: "four_run", name: "四连号", multiplier: 4.8 },
  { id: "four_tastes", name: "四色宴", multiplier: 3.6 },
  { id: "three_run", name: "三连号", multiplier: 2.8 },
  { id: "three_same_taste", name: "三同味", multiplier: 2.4 },
  { id: "pair", name: "对子", multiplier: 1.6 },
  { id: "scatter", name: "散盘", multiplier: 1.0 },
];

const ACTIVE_ITEMS = [
  {
    id: "taste_paper",
    name: "试味纸",
    charges: 2,
    icon: "./assets/item-taste-paper.svg",
    desc: "窥探一盘毒性",
    accent: "#27bfd1",
  },
  {
    id: "wax_seal",
    name: "蜡封赌注",
    charges: 1,
    icon: "./assets/item-wax-seal.svg",
    desc: "下次结算x2",
    accent: "#d33145",
  },
  {
    id: "receipt_clip",
    name: "账单夹",
    charges: 1,
    icon: "./assets/item-receipt-clip.svg",
    desc: "结算不换手",
    accent: "#d8a93f",
  },
  {
    id: "broken_bell",
    name: "裂铃",
    charges: 1,
    icon: "./assets/item-broken-bell.svg",
    desc: "逼庄家结算",
    accent: "#e8b54f",
  },
];

const PASSIVE_TOOLS = [
  {
    id: "black_napkin",
    name: "黑餐巾",
    rarity: "common",
    icon: "./assets/passive-black-napkin.svg",
    desc: "请客命中毒菜，下次结算x1.5",
  },
  {
    id: "bone_chopsticks",
    name: "尸骨筷",
    rarity: "common",
    icon: "./assets/passive-bone-chopsticks.svg",
    desc: "每揭毒菜，本桌结算+3",
  },
  {
    id: "cracked_plate",
    name: "裂瓷盘",
    rarity: "common",
    icon: "./assets/passive-cracked-plate.svg",
    desc: "两盘结算额外+12",
  },
  {
    id: "last_candle",
    name: "最后蜡烛",
    rarity: "rare",
    icon: "./assets/passive-last-candle.svg",
    desc: "只剩1心时倍率x2",
  },
  {
    id: "ledger_21",
    name: "二十一号账夹",
    rarity: "legendary",
    icon: "./assets/passive-ledger-21.svg",
    desc: "餐盘总和21时x4",
  },
];

const OPPONENT = {
  id: "toxicologist",
  name: "毒理师",
  trait: "擅长利用公开毒率和请客压力。",
};

const state = {
  seed: 20260626,
  tableIndex: 1,
  maxTables: 3,
  target: 60,
  turn: "player",
  selectedSlot: null,
  player: createActor(),
  opponent: createActor(),
  activeItems: createActiveItems(),
  passiveTools: PASSIVE_TOOLS,
  slots: [],
  eventLog: [],
  outcome: "playing",
  opponentMood: "idle",
  activePanel: "situation",
  inputLocked: false,
  audioReady: false,
  audioContext: null,
};

const els = {
  app: document.querySelector(".app"),
  seedLabel: document.querySelector("#seedLabel"),
  targetScore: document.querySelector("#targetScore"),
  newRunButton: document.querySelector("#newRunButton"),
  opponentName: document.querySelector("#opponentName"),
  opponentTrait: document.querySelector("#opponentTrait"),
  opponentIntent: document.querySelector("#opponentIntent"),
  opponentScore: document.querySelector("#opponentScore"),
  opponentHearts: document.querySelector("#opponentHearts"),
  opponentPlate: document.querySelector("#opponentPlate"),
  board: document.querySelector("#board"),
  enemyStage: document.querySelector("#enemyStage"),
  stageIntent: document.querySelector("#stageIntent"),
  dishLayer: document.querySelector("#dishLayer"),
  fxLayer: document.querySelector("#fxLayer"),
  riskBadge: document.querySelector("#riskBadge"),
  turnRibbon: document.querySelector("#turnRibbon"),
  playerScore: document.querySelector("#playerScore"),
  playerHearts: document.querySelector("#playerHearts"),
  playerPlate: document.querySelector("#playerPlate"),
  comboLabel: document.querySelector("#comboLabel"),
  settlePreview: document.querySelector("#settlePreview"),
  multiplierLabel: document.querySelector("#multiplierLabel"),
  tableLabel: document.querySelector("#tableLabel"),
  selectionPreview: document.querySelector("#selectionPreview"),
  quickItems: document.querySelector("#quickItems"),
  quickPassives: document.querySelector("#quickPassives"),
  sideTabs: document.querySelectorAll(".side-tab"),
  sidePanels: document.querySelectorAll(".side-panel"),
  activeItems: document.querySelector("#activeItems"),
  passiveTools: document.querySelector("#passiveTools"),
  eatButton: document.querySelector("#eatButton"),
  giveButton: document.querySelector("#giveButton"),
  settleButton: document.querySelector("#settleButton"),
  nextTableButton: document.querySelector("#nextTableButton"),
  eventLog: document.querySelector("#eventLog"),
};

function createActor() {
  return {
    hearts: 3,
    score: 0,
    plate: [],
    effects: {
      waxSeal: false,
      nextMultiplier: 1,
      flatBonus: 0,
    },
  };
}

function createActiveItems() {
  return ACTIVE_ITEMS.map((item) => ({ ...item }));
}

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function shuffle(items, rng) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDeck() {
  const deck = [];
  for (const taste of TASTES) {
    for (let value = 1; value <= 6; value += 1) {
      deck.push({
        id: `dish_${taste.id}_${value}`,
        taste: taste.id,
        tasteLabel: taste.label,
        value,
        color: taste.color,
      });
    }
  }
  return deck;
}

function dealTable() {
  const rng = seededRandom(state.seed + state.tableIndex * 9973);
  const deck = shuffle(buildDeck(), rng);
  const poisonSlots = new Set();
  while (poisonSlots.size < 2) {
    poisonSlots.add(Math.floor(rng() * 8));
  }
  state.slots = deck.slice(0, 8).map((dish, slot) => ({
    slot,
    dish,
    isPoison: poisonSlots.has(slot),
    revealed: false,
    scouted: false,
    justRevealed: false,
  }));
  state.selectedSlot = null;
  state.turn = "player";
  state.outcome = "playing";
  state.opponentMood = "idle";
  state.player.effects.flatBonus = 0;
  state.player.effects.waxSeal = false;
  state.opponent.effects.flatBonus = 0;
  state.opponent.effects.waxSeal = false;
  addLog(`第 ${state.tableIndex} 桌开席。`);
}

function resetRun(seed = Date.now() % 100000000) {
  state.seed = Number(seed);
  state.tableIndex = 1;
  state.target = 60;
  state.player = createActor();
  state.opponent = createActor();
  state.activeItems = createActiveItems();
  state.eventLog = [];
  state.activePanel = "situation";
  dealTable();
  render();
}

function nextTable() {
  if (state.tableIndex >= state.maxTables) {
    state.outcome = "win";
    render();
    return;
  }
  state.tableIndex += 1;
  state.target = Math.round(60 * Math.pow(2.15, state.tableIndex - 1));
  state.player.plate = [];
  state.opponent.plate = [];
  dealTable();
  render();
}

function remainingUnknown() {
  return state.slots.filter((slot) => !slot.revealed).length;
}

function remainingPoison() {
  return state.slots.filter((slot) => !slot.revealed && slot.isPoison).length;
}

function poisonProbability() {
  const unknown = remainingUnknown();
  return unknown === 0 ? 0 : remainingPoison() / unknown;
}

function detectCombo(plate) {
  if (!plate.length) return COMBOS.at(-1);
  const values = plate.map((dish) => dish.value).sort((a, b) => a - b);
  const tastes = plate.map((dish) => dish.taste);
  const tasteCounts = countBy(tastes);
  const valueCounts = countBy(values);

  const hasTasteCount = (needed) => Object.values(tasteCounts).some((count) => count >= needed);
  const hasValueCount = (needed) => Object.values(valueCounts).some((count) => count >= needed);
  const hasRun = (needed) => {
    const unique = [...new Set(values)].sort((a, b) => a - b);
    let streak = 1;
    for (let i = 1; i < unique.length; i += 1) {
      streak = unique[i] === unique[i - 1] + 1 ? streak + 1 : 1;
      if (streak >= needed) return true;
    }
    return false;
  };

  if (plate.length >= 4 && hasTasteCount(4)) return COMBOS[0];
  if (plate.length >= 4 && hasRun(4)) return COMBOS[1];
  if (new Set(tastes).size >= 4) return COMBOS[2];
  if (plate.length >= 3 && hasRun(3)) return COMBOS[3];
  if (plate.length >= 3 && hasTasteCount(3)) return COMBOS[4];
  if (hasValueCount(2)) return COMBOS[5];
  return COMBOS[6];
}

function countBy(items) {
  return items.reduce((acc, item) => {
    acc[item] = (acc[item] || 0) + 1;
    return acc;
  }, {});
}

function scorePlate(plate, actorId = "player") {
  const actor = getActor(actorId);
  const base = plate.reduce((sum, dish) => sum + dish.value, 0);
  const combo = detectCombo(plate);
  let multiplier = combo.multiplier;
  let flatBonus = 0;
  const modifiers = [];
  const usedEffects = [];

  if (actorId === "player") {
    if (actor.effects.waxSeal) {
      multiplier *= 2;
      modifiers.push("蜡封x2");
      usedEffects.push("waxSeal");
    }
    if (actor.effects.nextMultiplier > 1) {
      multiplier *= actor.effects.nextMultiplier;
      modifiers.push(`黑餐巾x${actor.effects.nextMultiplier.toFixed(1)}`);
      usedEffects.push("nextMultiplier");
    }
    if (actor.effects.flatBonus > 0) {
      flatBonus += actor.effects.flatBonus;
      modifiers.push(`尸骨筷+${actor.effects.flatBonus}`);
      usedEffects.push("flatBonus");
    }
    if (hasPassive("cracked_plate") && plate.length === 2) {
      flatBonus += 12;
      modifiers.push("裂瓷盘+12");
    }
    if (hasPassive("last_candle") && actor.hearts === 1) {
      multiplier *= 2;
      modifiers.push("最后蜡烛x2");
    }
    if (hasPassive("ledger_21") && base === 21) {
      multiplier *= 4;
      modifiers.push("账夹21x4");
    }
  }

  return {
    base,
    combo,
    multiplier,
    flatBonus,
    final: Math.round(base * multiplier + flatBonus),
    modifiers,
    usedEffects,
  };
}

function hasPassive(id) {
  return state.passiveTools.some((tool) => tool.id === id);
}

function getActor(id) {
  return id === "player" ? state.player : state.opponent;
}

function other(id) {
  return id === "player" ? "opponent" : "player";
}

function selectedSlot() {
  if (state.selectedSlot === null) return null;
  const slot = state.slots[state.selectedSlot] || null;
  return slot && !slot.revealed ? slot : null;
}

function actEat() {
  const slot = selectedSlot();
  if (!slot || state.turn !== "player") return;
  applyReveal("player", "player", slot);
}

function actGive() {
  const slot = selectedSlot();
  if (!slot || state.turn !== "player") return;
  applyReveal("player", "opponent", slot);
}

function actSettle(actorId = "player", options = {}) {
  if (state.outcome !== "playing") return;
  const actor = getActor(actorId);
  if (!actor.plate.length) return;
  const result = scorePlate(actor.plate, actorId);
  actor.score += result.final;
  actor.plate = [];
  consumeScoreEffects(actor, result);

  const chain = result.modifiers.length ? `（${result.modifiers.join("，")}）` : "";
  addLog(`${options.source ? `${options.source}：` : ""}${actorName(actorId)}结算 ${result.combo.name}${chain}，获得 ${result.final}。`);
  spawnScoreFx(actorId, result);
  pulseScore(actorId);
  setOpponentMood(actorId === "opponent" ? "smug" : "hurt");
  playTone(actorId === "player" ? 520 : 260, 0.12);

  state.turn = options.keepTurn ? actorId : other(actorId);
  evaluateOutcome();
  render();
  if (state.turn === "opponent" && state.outcome === "playing") scheduleOpponent();
}

function consumeScoreEffects(actor, result) {
  for (const effect of result.usedEffects) {
    if (effect === "waxSeal") actor.effects.waxSeal = false;
    if (effect === "nextMultiplier") actor.effects.nextMultiplier = 1;
    if (effect === "flatBonus") actor.effects.flatBonus = 0;
  }
}

function applyReveal(actorId, plateOwnerId, slot) {
  if (state.inputLocked || slot.revealed || state.outcome !== "playing") return;
  state.inputLocked = true;
  slot.revealed = true;
  slot.justRevealed = true;
  state.selectedSlot = null;

  if (slot.isPoison) {
    const target = getActor(plateOwnerId);
    target.hearts = Math.max(0, target.hearts - 1);
    target.plate = [];
    if (target.effects.waxSeal) {
      target.effects.waxSeal = false;
      addLog("蜡封遇毒碎裂，赌注失效。");
    }
    addLog(`${actorName(actorId)}揭开 ${dishName(slot.dish)}：有毒，${actorName(plateOwnerId)}失去 1 心。`);
    triggerPoisonPassives(actorId, plateOwnerId);
    spawnRevealFx(slot, true);
    setOpponentMood(plateOwnerId === "opponent" ? (target.hearts <= 0 ? "defeated" : "hurt") : "smug");
    playTone(98, 0.22);
    state.turn = other(actorId);
  } else {
    const owner = getActor(plateOwnerId);
    if (owner.plate.length < 4) owner.plate.push(slot.dish);
    addLog(`${actorName(actorId)}揭开 ${dishName(slot.dish)}：安全，进入${actorName(plateOwnerId)}餐盘。`);
    spawnRevealFx(slot, false);
    setOpponentMood(plateOwnerId === "opponent" ? "smug" : "idle");
    playTone(420, 0.08);
    if (plateOwnerId !== actorId) state.turn = other(actorId);
  }

  evaluateOutcome();
  render();
  window.setTimeout(() => {
    slot.justRevealed = false;
    state.inputLocked = false;
    render();
    if (state.turn === "opponent" && state.outcome === "playing") scheduleOpponent();
  }, 420);
}

function triggerPoisonPassives(actorId, plateOwnerId) {
  if (hasPassive("bone_chopsticks")) {
    state.player.effects.flatBonus += 3;
    addLog("尸骨筷记录毒性：本桌下次结算 +3。");
  }
  if (actorId === "player" && plateOwnerId === "opponent" && hasPassive("black_napkin")) {
    state.player.effects.nextMultiplier = Math.max(state.player.effects.nextMultiplier, 1.5);
    addLog("黑餐巾染毒：你的下次结算 x1.5。");
  }
}

function useActiveItem(id) {
  const item = state.activeItems.find((candidate) => candidate.id === id);
  if (!item || item.charges <= 0 || !isItemUsable(id)) return;
  item.charges -= 1;

  if (id === "taste_paper") {
    const slot = selectedSlot();
    slot.scouted = true;
    addLog(`试味纸探明 ${dishName(slot.dish)}：${slot.isPoison ? "有毒" : "安全"}。`);
    spawnRevealFx(slot, slot.isPoison, slot.isPoison ? "毒性确认" : "安全确认");
    playTone(slot.isPoison ? 160 : 620, 0.1);
  }

  if (id === "wax_seal") {
    state.player.effects.waxSeal = true;
    addLog("蜡封赌注已压下：你的下次结算 x2。");
    spawnFx("蜡封 x2", "score", "50%", "52%", "封");
    playTone(330, 0.12);
  }

  if (id === "receipt_clip") {
    actSettle("player", { keepTurn: true, source: "账单夹" });
    render();
    return;
  }

  if (id === "broken_bell") {
    addLog("裂铃响起，庄家被迫结算。");
    actSettle("opponent", { source: "裂铃" });
    render();
    return;
  }

  render();
}

function isItemUsable(id) {
  const playerTurn = state.turn === "player" && state.outcome === "playing" && !state.inputLocked;
  if (!playerTurn) return false;
  if (id === "taste_paper") return Boolean(selectedSlot());
  if (id === "wax_seal") return !state.player.effects.waxSeal;
  if (id === "receipt_clip") return state.player.plate.length > 0;
  if (id === "broken_bell") return state.opponent.plate.length > 0;
  return false;
}

function evaluateOutcome() {
  if (state.player.hearts <= 0) {
    state.outcome = "lose";
    setOpponentMood("smug");
    addLog("你倒在宴席上。");
    return;
  }
  if (state.opponent.hearts <= 0 || state.player.score >= state.target) {
    state.outcome = state.tableIndex >= state.maxTables ? "win" : "table-clear";
    setOpponentMood("defeated");
    addLog(state.outcome === "win" ? "你撑过了最后一道菜。" : "这一桌压过了庄家。");
    return;
  }
  if (remainingUnknown() === 0) {
    state.outcome = state.player.score >= state.opponent.score ? "table-clear" : "lose";
    addLog(state.outcome === "table-clear" ? "桌面清空，你赢下这一桌。" : "桌面清空，庄家分数更高。");
  }
}

function scheduleOpponent() {
  state.inputLocked = true;
  setOpponentMood("thinking");
  render();
  window.setTimeout(() => {
    const action = chooseOpponentAction();
    if (action.type === "settle") {
      state.inputLocked = false;
      actSettle("opponent");
    } else {
      const slot = state.slots[action.slot];
      state.inputLocked = false;
      render();
      applyReveal("opponent", action.type === "eat" ? "opponent" : "player", slot);
    }
  }, 650);
}

function chooseOpponentAction() {
  const plateScore = scorePlate(state.opponent.plate, "opponent").final;
  const pPoison = poisonProbability();
  if (state.opponent.plate.length && (state.opponent.plate.length >= 3 || pPoison >= 0.5 || plateScore >= 18)) {
    return { type: "settle" };
  }

  const unknown = state.slots.filter((slot) => !slot.revealed);
  const slot = unknown[Math.floor(seededRandom(state.seed + state.eventLog.length * 31)() * unknown.length)];
  if (pPoison >= 0.42 || state.player.plate.length >= 2) {
    return { type: "give", slot: slot.slot };
  }
  return { type: "eat", slot: slot.slot };
}

function actorName(id) {
  return id === "player" ? "你" : "庄家";
}

function dishName(dish) {
  return `${dish.tasteLabel}${dish.value}`;
}

function tasteMeta(id) {
  return TASTES.find((taste) => taste.id === id) || TASTES[0];
}

function addLog(message) {
  state.eventLog.unshift(message);
  state.eventLog = state.eventLog.slice(0, 9);
}

function setOpponentMood(mood) {
  state.opponentMood = mood;
}

function render() {
  els.app.dataset.outcome = state.outcome === "table-clear" ? "win" : state.outcome;
  els.seedLabel.textContent = `SEED ${state.seed}`;
  els.targetScore.textContent = state.target;
  els.playerScore.textContent = state.player.score;
  els.opponentScore.textContent = state.opponent.score;
  els.tableLabel.textContent = `${state.tableIndex} / ${state.maxTables}`;
  els.opponentName.textContent = OPPONENT.name;
  els.opponentTrait.textContent = OPPONENT.trait;
  els.opponentIntent.textContent = opponentIntentLabel();
  els.stageIntent.textContent = opponentIntentLabel();
  els.enemyStage.dataset.mood = state.opponentMood;

  renderHearts(els.playerHearts, state.player.hearts);
  renderHearts(els.opponentHearts, state.opponent.hearts);
  renderPlate(els.playerPlate, state.player.plate);
  renderPlate(els.opponentPlate, state.opponent.plate);
  renderDishes();
  renderReadout();
  renderSelectionPreview();
  renderItems();
  renderPassives();
  renderSidePanels();
  renderLog();
  renderControls();
}

function opponentIntentLabel() {
  if (state.outcome !== "playing") return "宴席结束";
  const pPoison = poisonProbability();
  const score = scorePlate(state.opponent.plate, "opponent").final;
  if (state.turn !== "opponent") return pPoison >= 0.45 ? "等待转嫁" : "观察毒率";
  if (state.opponent.plate.length && (score >= 18 || pPoison >= 0.5)) return "准备按铃";
  if (pPoison >= 0.42 || state.player.plate.length >= 2) return "准备请客";
  return "继续试菜";
}

function renderHearts(container, hearts) {
  container.innerHTML = "";
  for (let i = 0; i < 3; i += 1) {
    const item = document.createElement("span");
    item.className = `heart${i >= hearts ? " lost" : ""}`;
    container.append(item);
  }
}

function renderPlate(container, plate) {
  container.innerHTML = "";
  if (container.classList.contains("plate-slots")) {
    for (let i = 0; i < 4; i += 1) {
      const dish = plate[i] || null;
      const slot = document.createElement("span");
      slot.className = `plate-slot${dish ? ` filled taste-${dish.taste}` : " empty"}`;
      if (dish) {
        const meta = tasteMeta(dish.taste);
        slot.style.setProperty("--dish-color", dish.color);
        slot.innerHTML = `
          <span class="slot-symbol">${meta.symbol}</span>
          <strong>${dish.tasteLabel}${dish.value}</strong>
        `;
      } else {
        slot.innerHTML = `<span class="slot-empty">空</span>`;
      }
      container.append(slot);
    }
    return;
  }

  for (const dish of plate) {
    const chip = document.createElement("span");
    chip.className = `plate-chip taste-${dish.taste}`;
    chip.style.setProperty("--dish-color", dish.color);
    chip.innerHTML = `<span>${tasteMeta(dish.taste).symbol}</span><strong>${dish.value}</strong>`;
    container.append(chip);
  }
}

function renderDishes() {
  els.dishLayer.innerHTML = "";
  state.slots.forEach((slot) => {
    const button = document.createElement("button");
    const [x, y] = DISH_POSITIONS[slot.slot];
    const isScouted = slot.scouted && !slot.revealed;
    button.className = [
      "dish",
      `taste-${slot.dish.taste}`,
      state.selectedSlot === slot.slot ? "selected" : "",
      slot.revealed ? "revealed" : "",
      slot.justRevealed ? "just-revealed" : "",
      slot.revealed ? (slot.isPoison ? "poison" : "safe") : "",
      isScouted ? "scouted" : "",
      isScouted ? (slot.isPoison ? "danger-preview" : "safe-preview") : "",
    ].filter(Boolean).join(" ");
    button.style.setProperty("--x", x);
    button.style.setProperty("--y", y);
    button.style.setProperty("--dish-color", slot.dish.color);
    button.setAttribute("aria-label", `${dishName(slot.dish)}${slot.revealed ? (slot.isPoison ? " 有毒" : " 安全") : ""}`);
    button.disabled = slot.revealed || state.turn !== "player" || state.inputLocked || state.outcome !== "playing";
    const meta = tasteMeta(slot.dish.taste);
    button.innerHTML = `
      <span class="dish-plate" aria-hidden="true"></span>
      <span class="dish-cloche" aria-hidden="true"></span>
      <span class="dish-food" aria-hidden="true">${slot.revealed && slot.isPoison ? "骷" : meta.symbol}</span>
      <span class="dish-core">
        <span class="taste">${slot.revealed && slot.isPoison ? "毒" : slot.dish.tasteLabel}</span>
        <span class="value">${slot.dish.value}</span>
      </span>
      <span class="dish-state">${slot.revealed ? (slot.isPoison ? "有毒" : "安全") : "未揭"}</span>
      ${isScouted ? `<span class="scout-mark">${slot.isPoison ? "毒" : "安"}</span>` : ""}
    `;
    button.addEventListener("click", () => {
      state.selectedSlot = slot.slot;
      playTone(320, 0.04);
      render();
    });
    els.dishLayer.append(button);
  });
}

function renderReadout() {
  const playerScore = scorePlate(state.player.plate, "player");
  const risk = poisonProbability();
  els.comboLabel.textContent = `${playerScore.combo.name} x${playerScore.combo.multiplier.toFixed(1)}`;
  els.settlePreview.textContent = playerScore.final;
  els.multiplierLabel.textContent = multiplierText(playerScore);
  els.riskBadge.textContent = `${remainingPoison()}/${remainingUnknown()} 有毒 · ${(risk * 100).toFixed(1)}%`;
  els.riskBadge.className = `risk-badge ${riskLevel(risk)}`;
  if (state.outcome === "win") {
    els.turnRibbon.textContent = "通关";
  } else if (state.outcome === "lose") {
    els.turnRibbon.textContent = "败席";
  } else if (state.outcome === "table-clear") {
    els.turnRibbon.textContent = "桌面已赢";
  } else {
    els.turnRibbon.textContent = state.turn === "player" ? "你的回合" : "庄家思考";
  }
}

function riskLevel(risk) {
  if (risk >= 0.7) return "risk-critical";
  if (risk >= 0.5) return "risk-danger";
  if (risk >= 0.3) return "risk-warn";
  return "risk-low";
}

function renderSelectionPreview() {
  const slot = selectedSlot();
  const risk = poisonProbability();
  const riskPercent = `${(risk * 100).toFixed(1)}%`;
  if (!slot) {
    const current = scorePlate(state.player.plate, "player");
    els.selectionPreview.className = "selection-preview idle";
    els.selectionPreview.innerHTML = `
      <strong>选择一盘菜</strong>
      <span>${remainingPoison()}/${remainingUnknown()} 有毒 · 当前可结算 ${current.final}</span>
    `;
    return;
  }

  const hasRoom = state.player.plate.length < 4;
  const previewPlate = hasRoom ? [...state.player.plate, slot.dish] : state.player.plate.slice();
  const current = scorePlate(state.player.plate, "player");
  const preview = scorePlate(previewPlate, "player");
  const delta = preview.final - current.final;
  const meta = tasteMeta(slot.dish.taste);
  els.selectionPreview.className = `selection-preview active taste-${slot.dish.taste}`;
  els.selectionPreview.innerHTML = `
    <div class="preview-title">
      <span class="preview-symbol">${meta.symbol}</span>
      <strong>选择：${dishName(slot.dish)}</strong>
      <b>风险 ${riskPercent}</b>
    </div>
    <div class="preview-lines">
      <span>自己吃：安全入盘${hasRoom ? `，预估 ${preview.final}` : "，餐盘已满"}</span>
      <span>请客：命中扣庄家心，安全送庄家餐盘</span>
      <span>组合预览：${preview.combo.name} ${multiplierText(preview)}${delta > 0 ? ` · +${delta}` : ""}</span>
    </div>
  `;
}

function multiplierText(result) {
  const parts = [`x${result.multiplier.toFixed(1)}`];
  if (result.flatBonus) parts.push(`+${result.flatBonus}`);
  return parts.join(" ");
}

function renderItems() {
  els.activeItems.innerHTML = "";
  els.quickItems.innerHTML = "";
  for (const item of state.activeItems) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `item-card${item.id === "wax_seal" && state.player.effects.waxSeal ? " armed" : ""}`;
    button.style.setProperty("--accent", item.accent);
    button.disabled = item.charges <= 0 || !isItemUsable(item.id);
    button.innerHTML = `
      <img src="${item.icon}" alt="" />
      <span class="item-name">${item.name}</span>
      <small>${item.desc}</small>
      <b>x${item.charges}</b>
    `;
    button.addEventListener("click", () => useActiveItem(item.id));
    els.activeItems.append(button);

    const quick = document.createElement("button");
    quick.type = "button";
    quick.className = `quick-item${item.id === "wax_seal" && state.player.effects.waxSeal ? " armed" : ""}`;
    quick.style.setProperty("--accent", item.accent);
    quick.disabled = item.charges <= 0 || !isItemUsable(item.id);
    quick.title = `${item.name}：${item.desc}`;
    quick.innerHTML = `<img src="${item.icon}" alt="" /><b>${item.charges}</b>`;
    quick.addEventListener("click", () => useActiveItem(item.id));
    els.quickItems.append(quick);
  }
}

function renderPassives() {
  els.passiveTools.innerHTML = "";
  els.quickPassives.innerHTML = "";
  for (const tool of state.passiveTools) {
    const lit = isPassiveLit(tool.id);
    const card = document.createElement("div");
    card.className = `passive-card ${tool.rarity}${lit ? " lit" : ""}`;
    card.innerHTML = `
      <img src="${tool.icon}" alt="" />
      <span>${tool.name}</span>
      <small>${tool.desc}</small>
    `;
    els.passiveTools.append(card);

    const quick = document.createElement("span");
    quick.className = `quick-passive ${tool.rarity}${lit ? " lit" : ""}`;
    quick.title = `${tool.name}：${tool.desc}`;
    quick.innerHTML = `<img src="${tool.icon}" alt="" />`;
    els.quickPassives.append(quick);
  }
}

function renderSidePanels() {
  els.sideTabs.forEach((tab) => {
    const active = tab.dataset.panel === state.activePanel;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });
  els.sidePanels.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.panel === state.activePanel);
  });
}

function setSidePanel(panel) {
  state.activePanel = panel;
  renderSidePanels();
}

function isPassiveLit(id) {
  if (id === "black_napkin") return state.player.effects.nextMultiplier > 1;
  if (id === "bone_chopsticks") return state.player.effects.flatBonus > 0;
  if (id === "cracked_plate") return state.player.plate.length === 2;
  if (id === "last_candle") return state.player.hearts === 1;
  if (id === "ledger_21") return state.player.plate.reduce((sum, dish) => sum + dish.value, 0) === 21;
  return false;
}

function renderControls() {
  const hasSelection = Boolean(selectedSlot());
  const playerTurn = state.turn === "player" && state.outcome === "playing" && !state.inputLocked;
  els.eatButton.disabled = !playerTurn || !hasSelection;
  els.giveButton.disabled = !playerTurn || !hasSelection;
  els.settleButton.disabled = !playerTurn || !state.player.plate.length;
  els.nextTableButton.hidden = state.outcome !== "table-clear";
}

function renderLog() {
  els.eventLog.innerHTML = "";
  for (const item of state.eventLog) {
    const li = document.createElement("li");
    li.textContent = item;
    els.eventLog.append(li);
  }
}

function spawnRevealFx(slot, isPoison, overrideText = "") {
  const [x, y] = DISH_POSITIONS[slot.slot];
  spawnFx(overrideText || (isPoison ? "有毒!" : "安全!"), isPoison ? "poison" : "safe", x, y, isPoison ? "毒" : "安");
}

function spawnScoreFx(actorId, result) {
  const y = actorId === "player" ? "82%" : "17%";
  const text = `+${result.final} ${multiplierText(result)}`;
  spawnFx(text, "score", "50%", y, "×");
}

function spawnFx(text, type, x, y, symbol = "") {
  if (!els.fxLayer) return;
  const fx = document.createElement("div");
  fx.className = `fx-pop ${type}`;
  if (symbol) fx.dataset.symbol = symbol;
  fx.textContent = text;
  fx.style.left = x;
  fx.style.top = y;
  els.fxLayer.append(fx);
  window.setTimeout(() => fx.remove(), 920);
}

function pulseScore(actorId) {
  const el = actorId === "player" ? els.playerScore : els.opponentScore;
  el.classList.remove("score-pulse");
  void el.offsetWidth;
  el.classList.add("score-pulse");
}

function playTone(frequency, duration) {
  try {
    if (!state.audioReady) return;
    const context = state.audioContext || new AudioContext();
    state.audioContext = context;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency;
    oscillator.type = "triangle";
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.05, context.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  } catch {
    // Audio is decorative; silent failure keeps the game playable.
  }
}

function unlockAudio() {
  state.audioReady = true;
  if (!state.audioContext) {
    state.audioContext = new AudioContext();
  }
}

els.eatButton.addEventListener("click", actEat);
els.giveButton.addEventListener("click", actGive);
els.settleButton.addEventListener("click", () => actSettle("player"));
els.nextTableButton.addEventListener("click", nextTable);
els.newRunButton.addEventListener("click", () => resetRun());
els.sideTabs.forEach((tab) => {
  tab.addEventListener("click", () => setSidePanel(tab.dataset.panel));
});
document.addEventListener("pointerdown", unlockAudio, { once: true });

resetRun(20260626);
