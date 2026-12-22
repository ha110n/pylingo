import { preload, runPython } from "./runner.js";
import { completeLesson, currentStreak, progress } from "./progress.js";

const app = document.getElementById("app");
let units = [];
let lessons = [];

// ---------- Hjälpfunktioner ----------

function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== "list") el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...children.flat().filter((c) => c != null));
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

// ---------- Startsidan ----------

function home() {
  const next = lessons.find((l) => !progress.done.includes(l.id));
  const streak = currentStreak();
  let n = 0;
  show(
    h("header", { className: "top" },
      h("span", { className: "logo" }, "Pylingo"),
      h("span", { className: "stat" }, h("b", {}, String(streak)), streak === 1 ? " dag i rad" : " dagar i rad"),
      h("span", { className: "stat" }, h("b", {}, String(progress.xp)), " poäng")),
    h("main", { className: "home" },
      h("h1", {}, next ? "Lär dig Python, lite i taget" : "Du har klarat hela kursen!"),
      h("p", { className: "lead" }, next
        ? `${progress.done.length} av ${lessons.length} lektioner klara.`
        : "Gör om valfri lektion för att hålla kunskapen vid liv."),
      units.map((unit) =>
        h("section", { className: "unit" },
          h("h2", {}, unit.title),
          h("ol", { className: "path" }, unit.lessons.map((lesson) => {
            n++;
            const done = progress.done.includes(lesson.id);
            const open = done || lesson === next;
            const state = done ? "Klar" : open ? (progress.done.length ? "Fortsätt här" : "Börja här") : "Låst";
            return h("li", {},
              h("button", {
                className: `lesson ${done ? "done" : open ? "next" : "locked"}`,
                disabled: !open,
                onclick: () => startLesson(lesson),
              },
              h("span", { className: "badge", "aria-hidden": "true" }, done ? "✓" : String(n)),
              h("span", { className: "name" }, lesson.title),
              h("span", { className: "state" }, state)));
          }))))));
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

function startLesson(lesson) {
  const queue = lesson.steps.map((step) => ({ step, repeat: false }));
  const total = queue.length;
  const exercises = lesson.steps.filter((s) => s.type !== "info").length;
  let cleared = 0;
  let firstTry = 0;
  if (lesson.steps.some((s) => s.type === "code")) preload().catch(() => {});

  const quit = () => {
    if (cleared === 0 || confirm("Vill du avsluta? Det du gjort i lektionen sparas inte.")) home();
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
    const gained = completeLesson(lesson.id, firstTry);
    const streak = currentStreak();
    show(h("main", { className: "finish" },
      h("h1", {}, "Lektionen är klar!"),
      h("p", { className: "lead" }, lesson.title),
      h("dl", {},
        h("div", {}, h("dt", {}, "Poäng"), h("dd", {}, `+${gained}`)),
        h("div", {}, h("dt", {}, "Rätt direkt"), h("dd", {}, `${firstTry} av ${exercises}`)),
        h("div", {}, h("dt", {}, "Dagar i rad"), h("dd", {}, String(streak)))),
      h("button", { className: "primary", onclick: home }, "Till lektionerna")));
  }

  next();
}

// ---------- Start ----------

try {
  const res = await fetch("data/lessons.json");
  if (!res.ok) throw new Error(res.status);
  units = (await res.json()).units;
  lessons = units.flatMap((u) => u.lessons);
  home();
} catch (e) {
  console.error(e);
  show(h("main", {}, h("h1", {}, "Lektionerna kunde inte laddas"),
    h("p", {}, "Starta appen via en webbserver och ladda om sidan. Se README.md.")));
}
