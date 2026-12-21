"use strict";

function scoreInCents(raw, maximum) {
  if (typeof raw !== "string") return null;
  const match = /^(\d+)(?:[.,](\d{0,2}))?$|^[.,](\d{1,2})$/.exec(raw.trim());
  if (!match) return null;
  const whole = Number(match[1] ?? 0);
  const fraction = Number((match[2] ?? match[3] ?? "").padEnd(2, "0"));
  const cents = whole * 100 + fraction;
  return cents <= maximum * 100 ? cents : null;
}

function evaluateMarks(preset, scores) {
  let entered = 0;
  let remaining = 0;
  let finalEarned = 0;
  let finalRemaining = 0;
  let total = 0;
  let finalTotal = 0;
  const invalid = [];
  const minimum = Math.round(preset.finalPass.minimum * 100);

  for (const section of preset.sections) {
    const capacity = section.max * 100;
    const isFinal = preset.finalPass.sectionIds.includes(section.id);
    const raw = scores[section.id] ?? "";
    const value = scoreInCents(raw, section.max);
    total += capacity;
    if (isFinal) finalTotal += capacity;
    if (value !== null) {
      entered += value;
      if (isFinal) finalEarned += value;
    } else {
      remaining += capacity;
      if (isFinal) finalRemaining += capacity;
      if (raw !== "") invalid.push(section.id);
    }
  }
  const needsFinal = Math.max(0, minimum - finalEarned);
  const finalPossible = finalRemaining >= needsFinal;
  const targets = Object.entries(preset.boundaries).map(([grade, threshold]) => {
    const needed = Math.max(threshold * 100 - entered, needsFinal);
    const status = !finalPossible || needed > remaining ? "out-of-reach" : needed ? "possible" : "achieved";
    return { grade, threshold, needed, status };
  });
  return {
    entered, remaining, total, finalEarned, finalTotal, needsFinal, invalid, targets,
    gate: finalPossible ? needsFinal ? "pending" : "passed" : "failed",
    guaranteed: targets.find(target => target.status === "achieved")?.grade ?? "Fail",
    potential: targets.find(target => target.status !== "out-of-reach")?.grade ?? "Fail"
  };
}

if (typeof module !== "undefined") module.exports = { scoreInCents, evaluateMarks };
