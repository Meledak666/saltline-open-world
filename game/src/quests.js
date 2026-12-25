// The task chain: light seven lighthouses in any order you can route to.
// Each lit light turns the harbor wind, so the order you choose rewrites which
// skiff legs are fast — then return and ring the Harbor Bell of Lastberth.
export function createQuestState() {
  return {
    lit: new Set(), pearls: 0, startedAt: performance.now(),
    windAngle: -0.5, finished: false, finishSeconds: 0,
    message: "", messageUntil: 0, dialogue: null,
  };
}

export function lightLighthouse(quest, light, now) {
  if (quest.lit.has(light.id)) return false;
  quest.lit.add(light.id);
  quest.windAngle += (Math.PI * 2) / 7;
  quest.message = `${light.name} is lit (${quest.lit.size} of 7) — the wind turns with it.`;
  quest.messageUntil = now + 5200;
  return true;
}

export function questTrackerText(quest, next) {
  if (quest.finished) return "The harbor remembers the sea kindly. Press R to run it again.";
  if (quest.lit.size >= 7) return "All 7 lighthouses lit — return and ring the Harbor Bell of Lastberth";
  if (next) return `Light the ${ordinal(quest.lit.size + 1)} lighthouse — ${next.light.name.replace(" Light", "")} · ${Math.round(next.dist)} paces`;
  return "Light the seven lighthouses";
}

export function ordinal(n) {
  return ["first","second","third","fourth","fifth","sixth","seventh"][n - 1] || `${n}th`;
}

export function ringHarborBell(quest, now) {
  if (quest.lit.size < 7 || quest.finished) return false;
  quest.finished = true;
  quest.finishSeconds = Math.round((now - quest.startedAt) / 1000);
  quest.message = `Seven lights burning, bell rung in ${quest.finishSeconds}s with ${quest.pearls} salt pearls.`;
  quest.messageUntil = now + 9000;
  return true;
}

export function windCompassLabel(windAngle) {
  const dirs = ["east","south-east","south","south-west","west","north-west","north","north-east"];
  const i = ((Math.round(windAngle / (Math.PI / 4)) % 8) + 8) % 8;
  return dirs[i];
}

export function saveProgress(quest, player) {
  try {
    localStorage.setItem("saltline-save", JSON.stringify({
      lit: [...quest.lit], pearls: quest.pearls, x: player.x, y: player.y,
    }));
  } catch { /* offline file play may refuse storage; the game still runs */ }
}

export function loadProgress() {
  try { return JSON.parse(localStorage.getItem("saltline-save") || "null"); }
  catch { return null; }
}
