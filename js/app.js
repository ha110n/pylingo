import { preload, runPython } from "./runner.js";
import { completeLesson, currentStreak, progress } from "./progress.js";

const app = document.getElementById("app");
let units = [];
let lessons = [];
let paths = [];
const levels = new Map(); // "while-3" → nivån, med .path och .number

// ---------- Hjälpfunktioner ----------

function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== "list") el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...children.flat(Infinity).filter((c) => c != null));
  return el;
}

// Gör `kod` i löptext till <code>.
const rich = (text) =>
  text.split("`").map((part, i) => (i % 2 ? h("code", {}, part) : part));

const codeBlock = (code) => h("pre", { className: "code", tabIndex: 0 }, h("code", {}, code));
const norm = (s) => s.trim().split("\n").map((l) => l.trimEnd()).join("\n");

function shuffled(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function show(...nodes) {
  app.replaceChildren(...nodes);
  window.scrollTo(0, 0);
  const heading = app.querySelector("h1, h2");
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

// ---------- Hemmet ----------

const isDone = (lesson) => progress.done.includes(lesson.id);

function lessonButton({ badge, title, state, look, open, onclick }) {
  return h("button", { className: `lesson ${look}`, disabled: !open, onclick },
    h("span", { className: "badge", "aria-hidden": "true" }, look === "done" ? "✓" : badge),
    h("span", { className: "name" }, title),
    h("span", { className: "state" }, state));
}

function stats() {
  const streak = currentStreak();
  return [
    h("span", { className: "stat" }, h("b", {}, String(streak)), streak === 1 ? " dag i rad" : " dagar i rad"),
    h("span", { className: "stat" }, h("b", {}, String(progress.xp)), " poäng"),
  ];
}

function home() {
  const next = lessons.find((l) => !isDone(l));
  show(
    h("header", { className: "top" }, h("span", { className: "logo" }, "Pylingo"), stats()),
    h("main", { className: "home" }, next
      ? [h("h1", {}, "Lär dig Python, lite i taget"),
         h("p", { className: "lead" },
           `${lessons.filter(isDone).length} av ${lessons.length} lektioner klara i Grunden. Sedan väljer du din egen stig.`),
         baseCourse(next),
         h("section", { className: "unit" },
           h("h2", {}, "Stigar som öppnas efter Grunden"),
           h("p", { className: "lead" }, paths.filter((p) => !p.opensAt).map((p) => p.title).join(", ")))]
      : [h("h1", {}, "Välj en stig"),
         h("p", { className: "lead" }, "Öva på det du vill. Vissa nivåer öppnas när du är ikapp på en annan stig."),
         h("div", { className: "cards" }, paths.filter((p) => !p.opensAt).map(pathCard)),
         h("section", { className: "unit" },
           h("h2", {}, "Avancerade stigar"),
           h("p", { className: "lead" }, "De öppnas när du har klarat tillräckligt många nivåer på basstigarna."),
           h("div", { className: "cards" }, paths.filter((p) => p.opensAt).map(pathCard))),
         h("details", { className: "unit" }, h("summary", {}, "Repetera Grunden"), baseCourse(null))]));
}

function baseCourse(next) {
  let n = 0;
  return units.map((unit) =>
    h("section", { className: "unit" },
      h("h2", {}, unit.title),
      h("ol", { className: "path" }, unit.lessons.map((lesson) => {
        n++;
        const done = isDone(lesson);
        const open = done || lesson === next;
        return h("li", {}, lessonButton({
          badge: String(n), title: lesson.title, open,
          look: done ? "done" : open ? "next" : "locked",
          state: done ? "Klar" : open ? (progress.done.length ? "Fortsätt här" : "Börja här") : "Låst",
          onclick: () => startLesson(lesson, home),
        }));
      }))));
}

// ---------- Stigarna ----------

const missingFor = (level) => level.requires.filter((id) => !progress.done.includes(id)).map((id) => levels.get(id));
const levelName = ({ path, number }) => `${path.title}, nivå ${number}`;

// Avancerade stigar öppnas efter ett visst antal klarade nivåer på basstigarna.
const basicDone = () => paths.filter((p) => !p.opensAt).flatMap((p) => p.levels).filter(isDone).length;
const levelsLeft = (path) => Math.max(0, (path.opensAt ?? 0) - basicDone());
const closedPaths = () => paths.filter((p) => levelsLeft(p) > 0);

// Nivåer som man inte kan börja på just nu.
function lockedLevels() {
  return new Set(paths.flatMap((p) => p.levels.filter((l, i) =>
    !isDone(l) && (levelsLeft(p) || missingFor(l).length || (i > 0 && !isDone(p.levels[i - 1]))))));
}

function pathCard(path) {
  const left = levelsLeft(path);
  if (left) {
    return h("button", { className: "card", disabled: true },
      h("span", { className: "name" }, path.title),
      h("span", { className: "about" }, path.about),
      h("progress", { max: path.opensAt, value: basicDone(), "aria-label": `${basicDone()} av ${path.opensAt} nivåer mot att öppna stigen` }),
      h("span", { className: "status waiting" }, `Låst. ${left} ${left === 1 ? "nivå" : "nivåer"} kvar på basstigarna`));
  }
  const next = path.levels.find((l) => !isDone(l));
  const missing = next ? missingFor(next) : [];
  const count = path.levels.filter(isDone).length;
  return h("button", { className: "card", onclick: () => showPath(path) },
    h("span", { className: "name" }, path.title),
    h("span", { className: "about" }, path.about),
    h("progress", { max: path.levels.length, value: count, "aria-label": `${count} av ${path.levels.length} nivåer klara` }),
    h("span", { className: `status ${missing.length ? "waiting" : ""}` },
      !next ? "Hela stigen är klar"
        : missing.length ? `Klara först: ${missing.map(levelName).join(" och ")}`
        : `Nästa: ${next.title}`));
}

function showPath(path) {
  const next = path.levels.find((l) => !isDone(l));
  show(
    h("header", { className: "top" },
      h("button", { className: "back", onclick: home }, "← Hem"),
      h("span", { className: "spacer" }), stats()),
    h("main", { className: "home" },
      h("h1", {}, path.title),
      h("p", { className: "lead" }, path.about),
      h("ol", { className: "path unit" }, path.levels.map((level) => {
        const done = isDone(level);
        const missing = done ? [] : missingFor(level);
        const open = done || (level === next && !missing.length);
        return h("li", {},
          lessonButton({
            badge: String(level.number), title: level.title, open,
            look: done ? "done" : open ? "next" : "locked",
            state: done ? "Öva igen" : open ? "Börja här" : "Låst",
            onclick: () => startLesson(level, () => showPath(path)),
          }),
          missing.length ? h("p", { className: "needs" }, "Klara först: ",
            missing.flatMap((m, i) => [i ? " och " : "",
              h("button", { className: "link", onclick: () => showPath(m.path) }, levelName(m))])) : null);
      }))));
}

// ---------- Övningstyper ----------
// Varje typ returnerar { el, check }. check() ger { ok, message?, detail? }.
// ready(bool) talar om ifall svaret går att rätta.

const kinds = {
  choice(step, ready) {
    let picked = null;
    const buttons = shuffled(step.options.map((text, i) => ({ text, i }))).map(({ text, i }) =>
      h("button", {
        className: "option", type: "button", "aria-pressed": "false",
        onclick(e) {
          picked = i;
          buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget)));
          ready(true);
        },
      }, text));
    return {
      el: h("div", {}, step.code ? codeBlock(step.code) : null, h("div", { className: "options" }, buttons)),
      check: () => ({ ok: picked === step.answer }),
      solution: step.options[step.answer],
    };
  },

  output(step, ready) {
    const input = h("textarea", {
      className: "answer", rows: Math.max(2, step.answer.split("\n").length),
      spellcheck: false, autocapitalize: "off", autocomplete: "off",
      "aria-label": "Det som skrivs ut", placeholder: "Skriv det som syns på skärmen",
      oninput: () => ready(input.value.trim() !== ""),
    });
    return {
      el: h("div", {}, codeBlock(step.code), input),
      check: () => ({ ok: norm(input.value) === step.answer }),
      solution: step.answer,
    };
  },

  fill(step, ready) {
    const [before, after] = step.code.split("___");
    const input = h("input", {
      className: "blank", type: "text", size: 7, spellcheck: false,
      autocapitalize: "off", autocomplete: "off", "aria-label": "Det som saknas",
      oninput: () => ready(input.value.trim() !== ""),
    });
    return {
      el: h("pre", { className: "code" }, h("code", {}, before, input, after)),
      check: () => ({ ok: step.accept.includes(input.value.trim()) }),
      solution: step.code.replace("___", step.accept[0]),
    };
  },

  order(step, ready) {
    const right = step.lines.join("\n");
    let pool;
    do pool = shuffled(step.lines); while (pool.join("\n") === right);
    const picked = [];
    const target = h("div", { className: "slots", role: "group", "aria-label": "Ditt program" });
    const source = h("div", { className: "slots pool", role: "group", "aria-label": "Rader att välja" });
    const draw = () => {
      const chip = (line, from, to) => h("button", {
        className: "chip", type: "button",
        onclick() {
          from.splice(from.indexOf(line), 1);
          to.push(line);
          draw();
          (source.querySelector("button") ?? target.querySelector("button")).focus();
        },
      }, line);
      target.replaceChildren(...(picked.length
        ? picked.map((l) => chip(l, picked, pool))
        : [h("span", { className: "empty" }, "Klicka på raderna i rätt ordning")]));
      source.replaceChildren(...pool.map((l) => chip(l, pool, picked)));
      ready(pool.length === 0);
    };
    draw();
    return {
      el: h("div", {}, target, source),
      check: () => ({ ok: picked.join("\n") === right }),
      solution: right,
    };
  },

  code(step, ready) {
    const out = h("pre", { className: "console", "aria-live": "polite" }, "Här visas det som ditt program skriver ut.");
    const editor = h("textarea", {
      className: "editor", rows: Math.max(6, step.solution.split("\n").length + 2),
      spellcheck: false, autocapitalize: "off", autocomplete: "off",
      "aria-label": "Din kod. Tabb gör indrag, Escape och sedan Tabb lämnar rutan.",
      value: step.starter,
      oninput: () => ready(editor.value.trim() !== ""),
      onkeydown: editorKeys,
    });
    const runButton = h("button", { className: "secondary", type: "button", onclick: () => execute() }, "Provkör");
    const hint = h("p", { className: "hint", hidden: true }, rich(step.hint));
    const hintButton = h("button", {
      className: "secondary", type: "button",
      onclick() { hint.hidden = false; hintButton.disabled = true; },
    }, "Visa ledtråd");

    async function execute(tests = "") {
      runButton.disabled = true;
      out.className = "console";
      out.textContent = "Startar Python …";
      try {
        const r = await runPython(editor.value, tests);
        out.textContent = r.stdout || (r.error ? "" : "(Programmet skrev inte ut något.)");
        if (r.error) {
          const where = r.error.line ? ` på rad ${r.error.line}` : "";
          out.classList.add("has-error");
          out.append(`${r.stdout ? "\n" : ""}${r.error.name}${where}: ${r.error.message}`,
            r.error.hint ? `\n${r.error.hint}` : "");
          out.scrollTop = out.scrollHeight;
        }
        return r;
      } catch (e) {
        out.textContent = e.message;
        out.classList.add("has-error");
        return null;
      } finally {
        runButton.disabled = false;
      }
    }

    preload().catch(() => {});
    queueMicrotask(() => ready(editor.value.trim() !== ""));
    return {
      el: h("div", {}, editor, h("div", { className: "tools" }, runButton, hintButton), hint, out),
      retry: true,
      solution: step.solution,
      async check() {
        const r = await execute(step.tests ?? "");
        if (!r) return { unavailable: true };
        if (r.error) return { ok: false, message: "Koden stannade på ett fel. Läs vad som står i utskriften." };
        if (r.failure) return { ok: false, message: r.failure };
        if ("stdout" in step && norm(r.stdout) !== step.stdout)
          return { ok: false, message: "Utskriften stämmer inte än. Så här ska det se ut:", detail: step.stdout };
        const missing = (step.requires ?? []).find((word) => !editor.value.includes(word));
        if (missing) return { ok: false, message: `Rätt utskrift, men lös uppgiften med \`${missing}\` också.` };
        return { ok: true };
      },
    };
  },
};

let escapeTab = false;
function editorKeys(e) {
  const t = e.target;
  if (e.key === "Escape") { escapeTab = true; return; }
  if (e.key === "Tab" && !e.shiftKey && !escapeTab) {
    e.preventDefault();
    t.setRangeText("    ", t.selectionStart, t.selectionEnd, "end");
  } else if (e.key === "Enter" && !e.metaKey && !e.ctrlKey) {
    // Behåll indraget, och öka det efter kolon.
    e.preventDefault();
    const line = t.value.slice(0, t.selectionStart).split("\n").pop();
    const indent = line.match(/^ */)[0] + (line.trimEnd().endsWith(":") ? "    " : "");
    t.setRangeText("\n" + indent, t.selectionStart, t.selectionEnd, "end");
  }
  if (e.key !== "Shift") escapeTab = false;
}

// ---------- Lektionen ----------

// back() visar sidan som lektionen startades från.
function startLesson(lesson, back) {
  const queue = lesson.steps.map((step) => ({ step, repeat: false }));
  const total = queue.length;
  const exercises = lesson.steps.filter((s) => s.type !== "info").length;
  let cleared = 0;
  let firstTry = 0;
  if (lesson.steps.some((s) => s.type === "code")) preload().catch(() => {});

  const quit = () => {
    if (cleared === 0 || confirm("Vill du avsluta? Det du gjort i lektionen sparas inte.")) back();
  };

  function next() {
    if (!queue.length) return finish();
    const { step, repeat } = queue.shift();
    let missed = false;
    let state = "answer"; // answer → checking → answer (nytt försök) eller done
    const isInfo = step.type === "info";

    const feedback = h("div", { className: "feedback", role: "status" });
    const button = h("button", { className: "primary", type: "submit", disabled: !isInfo }, isInfo ? "Fortsätt" : "Rätta");
    const skip = h("button", { className: "secondary", type: "button", hidden: true, onclick: giveUp }, "Visa lösning");
    const exercise = isInfo ? null : kinds[step.type](step, (ok) => {
      if (state === "answer") button.disabled = !ok;
    });

    function settle(ok, title, ...body) {
      state = "done";
      if (ok) {
        cleared++;
        if (!missed && !repeat) firstTry++;
      } else {
        queue.push({ step, repeat: true });
      }
      feedback.className = `feedback ${ok ? "good" : "bad"}`;
      feedback.replaceChildren(h("strong", {}, title), ...body);
      work.inert = true;
      skip.hidden = true;
      bar.value = cleared;
      button.disabled = false;
      button.textContent = "Fortsätt";
      button.focus();
    }

    function giveUp() {
      settle(false, "Så här kan man lösa den", codeBlock(exercise.solution),
        h("p", {}, "Uppgiften kommer tillbaka i slutet av lektionen."));
    }

    async function submit(e) {
      e.preventDefault();
      if (state === "checking" || button.disabled) return;
      if (isInfo) { cleared++; return next(); }
      if (state === "done") return next();
      state = "checking";
      button.disabled = true;
      feedback.replaceChildren();
      const r = await exercise.check();
      if (!form.isConnected) return;
      if (r.ok) {
        return settle(true, "Rätt!", step.explain ? h("p", {}, rich(step.explain)) : "");
      }
      if (r.unavailable || exercise.retry) {
        state = "answer";
        button.disabled = false;
        if (r.unavailable) return;
        missed = true;
        skip.hidden = false;
        feedback.className = "feedback bad";
        feedback.replaceChildren(h("strong", {}, "Inte riktigt"), h("p", {}, rich(r.message)),
          r.detail ? codeBlock(r.detail) : "");
        return;
      }
      settle(false, "Inte riktigt. Rätt svar:", codeBlock(exercise.solution),
        h("p", {}, rich(step.explain ?? "")));
    }

    const work = h("div", { className: "work" }, isInfo
      ? [h("p", { className: "text" }, rich(step.text)),
         step.code ? codeBlock(step.code) : null,
         step.output ? h("div", {}, h("p", { className: "label" }, "Skriver ut"), h("pre", { className: "console" }, step.output)) : null]
      : exercise.el);

    const bar = h("progress", { max: total, value: cleared, "aria-label": "Framsteg i lektionen" });
    const form = h("form", {
      className: "step", onsubmit: submit,
      onkeydown(e) {
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); form.requestSubmit(); }
      },
    },
    repeat ? h("p", { className: "label" }, "En gång till") : null,
    h("h1", {}, isInfo ? step.title : rich(step.prompt)),
    work, feedback,
    h("div", { className: "actions" }, skip, button));

    show(
      h("header", { className: "top" },
        h("button", { className: "close", type: "button", "aria-label": "Avsluta lektionen", onclick: quit }, "✕"),
        bar),
      h("main", {}, form));
    if (isInfo) button.focus();
    else form.querySelector("textarea, .blank")?.focus();
  }

  function finish() {
    const lockedBefore = lockedLevels();
    const closedBefore = closedPaths();
    const baseBefore = lessons.every(isDone);
    const gained = completeLesson(lesson.id, firstTry);
    const opened = [...lockedBefore].filter((l) => !lockedLevels().has(l) && l.path !== lesson.path && !closedBefore.includes(l.path));
    const newPaths = closedBefore.filter((p) => !levelsLeft(p)).map((p) => p.title);
    const unlocked = [...(newPaths.length ? [`stigen ${newPaths.join(" och ")}`] : []), ...opened.map(levelName)];
    const news = !baseBefore && lessons.every(isDone) ? "Grunden är klar! Nu väljer du själv vilken stig du vill gå."
      : unlocked.length ? `Du låste upp ${unlocked.join(" och ")}.` : null;
    const streak = currentStreak();
    show(h("main", { className: "finish" },
      h("h1", {}, "Lektionen är klar!"),
      h("p", { className: "lead" }, lesson.title),
      h("dl", {},
        h("div", {}, h("dt", {}, "Poäng"), h("dd", {}, `+${gained}`)),
        h("div", {}, h("dt", {}, "Rätt direkt"), h("dd", {}, `${firstTry} av ${exercises}`)),
        h("div", {}, h("dt", {}, "Dagar i rad"), h("dd", {}, String(streak)))),
      news ? h("p", { className: "news" }, news) : null,
      h("button", { className: "primary", onclick: back }, "Fortsätt")));
  }

  next();
}

// ---------- Start ----------

try {
  const [course, extra] = await Promise.all(["lessons", "paths"].map(async (name) => {
    const res = await fetch(`data/${name}.json`);
    if (!res.ok) throw new Error(`${name}: ${res.status}`);
    return res.json();
  }));
  units = course.units;
  paths = extra.paths;
  for (const path of paths) {
    path.levels.forEach((level, i) => {
      Object.assign(level, { id: `${path.id}-${i + 1}`, number: i + 1, path });
      levels.set(level.id, level);
    });
  }
  lessons = units.flatMap((u) => u.lessons);
  home();
} catch (e) {
  console.error(e);
  show(h("main", {}, h("h1", {}, "Lektionerna kunde inte laddas"),
    h("p", {}, "Starta appen via en webbserver och ladda om sidan. Se README.md.")));
}
