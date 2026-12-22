const TIMEOUT_MS = 5000;
let worker = null;
let ready = null;
let nextId = 0;

function reset() {
  worker?.terminate();
  worker = ready = null;
}

// Laddar Python i förväg. Anropas igen efter fel eller stopp.
export function preload() {
  if (ready) return ready;
  const w = (worker = new Worker(new URL("./py-worker.js", import.meta.url)));
  ready = new Promise((resolve, reject) => {
    const fail = () => {
      if (worker === w) reset();
      reject(new Error("Python kunde inte laddas. Kolla internetanslutningen och försök igen."));
    };
    w.addEventListener("message", ({ data }) => {
      if (data.type === "ready") resolve(w);
      if (data.type === "failed") fail();
    });
    w.addEventListener("error", fail);
  });
  return ready;
}

export async function runPython(code, tests = "") {
  const w = await preload();
  const id = ++nextId;
  return new Promise((resolve) => {
    const finish = (result) => {
      clearTimeout(timer);
      w.removeEventListener("message", onMessage);
      resolve(result);
    };
    const onMessage = ({ data }) => {
      if (data.type === "result" && data.id === id) finish(data.result);
    };
    const timer = setTimeout(() => {
      reset();
      preload().catch(() => {});
      finish({
        stdout: "", failure: null,
        error: { name: "Stopp", message: "Programmet tog för lång tid.", line: null,
                 hint: "Kolla att loopen verkligen tar slut." },
      });
    }, TIMEOUT_MS);
    w.addEventListener("message", onMessage);
    w.postMessage({ id, code, tests });
  });
}
