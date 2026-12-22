"""Kontrollerar att alla facit i lessons.json stämmer. Kör: python3 tests/check_lessons.py"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "py"))
from harness import run  # noqa: E402


def norm(text):
    return "\n".join(line.rstrip() for line in text.strip().splitlines())


def check(step):
    kind = step["type"]
    if kind == "info":
        if "output" in step:
            r = json.loads(run(step["code"]))
            assert not r["error"], r["error"]
            assert norm(r["stdout"]) == step["output"], r["stdout"]
    elif kind == "choice":
        assert 0 <= step["answer"] < len(step["options"])
        assert len(set(step["options"])) == len(step["options"])
    elif kind == "output":
        r = json.loads(run(step["code"]))
        assert not r["error"], r["error"]
        assert norm(r["stdout"]) == step["answer"], r["stdout"]
    elif kind == "fill":
        assert step["code"].count("___") == 1
        for answer in step["accept"]:
            r = json.loads(run(step["code"].replace("___", answer)))
            assert not r["error"], (answer, r["error"])
    elif kind == "order":
        r = json.loads(run("\n".join(step["lines"])))
        assert not r["error"], r["error"]
    elif kind == "code":
        r = json.loads(run(step["solution"], step.get("tests", "")))
        assert not r["error"] and not r["failure"], r
        assert "stdout" in step or "tests" in step
        if "stdout" in step:
            assert norm(r["stdout"]) == step["stdout"], r["stdout"]
        for word in step.get("requires", []):
            assert word in step["solution"], word
        # Startkoden får inte redan vara rätt svar.
        s = json.loads(run(step["starter"], step.get("tests", "")))
        solved = not s["error"] and not s["failure"] and (
            "stdout" not in step or norm(s["stdout"]) == step["stdout"])
        assert not solved, "startkoden är redan rätt"
    else:
        raise AssertionError(f"okänd typ {kind}")


def load(name):
    return json.loads((ROOT / "data" / name).read_text("utf-8"))


paths = load("paths.json")["paths"]
base = [(lesson["id"], lesson) for unit in load("lessons.json")["units"] for lesson in unit["lessons"]]
levels = [(f"{p['id']}-{n}", level) for p in paths for n, level in enumerate(p["levels"], 1)]
ids = [i for i, _ in base + levels]
assert len(set(ids)) == len(ids), "dubbla id"

failed = total = 0
for lesson_id, lesson in base + levels:
    for i, step in enumerate(lesson["steps"], 1):
        total += 1
        try:
            check(step)
        except AssertionError as e:
            failed += 1
            print(f"FEL {lesson_id} steg {i}: {e}")

# Alla nivåer måste gå att låsa upp, annars väntar två stigar på varandra.
basic = {f"{p['id']}-{n}" for p in paths if "opensAt" not in p for n in range(1, len(p["levels"]) + 1)}
for p in paths:
    if "opensAt" not in p:
        assert all(r in basic for level in p["levels"] for r in level["requires"]), \
            f"basstigen {p['id']} kräver en avancerad nivå"
done = set()
progress = True
while progress:
    progress = False
    for p in paths:
        if len(done & basic) < p.get("opensAt", 0):
            continue
        for n, level in enumerate(p["levels"], 1):
            level_id = f"{p['id']}-{n}"
            if level_id not in done and (n == 1 or f"{p['id']}-{n - 1}" in done) \
                    and all(r in done for r in level["requires"]):
                done.add(level_id)
                progress = True
stuck = [i for i, _ in levels if i not in done]
if stuck:
    failed += 1
    print("FEL går aldrig att låsa upp:", ", ".join(stuck))

print(f"{len(base)} lektioner, {len(levels)} nivåer, {total} steg, {failed} fel")
sys.exit(bool(failed))
