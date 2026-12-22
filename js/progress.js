const KEY = "pylingo-v1";
const day = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("sv-SE");
};

function load() {
  const empty = { xp: 0, streak: 0, lastDay: null, done: [] };
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return empty;
  }
}

export const progress = load();

export function currentStreak() {
  return [day(), day(-1)].includes(progress.lastDay) ? progress.streak : 0;
}

export function completeLesson(id, firstTryCount) {
  const isNew = !progress.done.includes(id);
  const gained = firstTryCount * 2 + (isNew ? 10 : 0);
  if (progress.lastDay !== day()) {
    progress.streak = currentStreak() + 1;
    progress.lastDay = day();
  }
  progress.xp += gained;
  if (isNew) progress.done.push(id);
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch { /* Privat läge: framstegen gäller tills sidan stängs. */ }
  return gained;
}
