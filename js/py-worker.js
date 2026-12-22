// Kör Python i en egen tråd, så att en oändlig loop inte låser sidan.
const BASE = "https://cdn.jsdelivr.net/pyodide/v0.29.0/full/";

const ready = (async () => {
  importScripts(BASE + "pyodide.js");
  const py = await loadPyodide({ indexURL: BASE });
  const res = await fetch("../py/harness.py");
  if (!res.ok) throw new Error("harness.py saknas");
  py.runPython(await res.text());
  return py.globals.get("run");
})();

ready.then(
  () => postMessage({ type: "ready" }),
  (e) => postMessage({ type: "failed", message: String(e) })
);

onmessage = async ({ data }) => {
  const run = await ready;
  postMessage({ type: "result", id: data.id, result: JSON.parse(run(data.code, data.tests)) });
};
