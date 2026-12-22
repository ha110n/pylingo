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


failed = total = 0
ids = set()
for unit in json.loads((ROOT / "data/lessons.json").read_text("utf-8"))["units"]:
    for lesson in unit["lessons"]:
        assert lesson["id"] not in ids, f"dubbelt id {lesson['id']}"
        ids.add(lesson["id"])
        for i, step in enumerate(lesson["steps"], 1):
            total += 1
            try:
                check(step)
            except AssertionError as e:
                failed += 1
                print(f"FEL {lesson['id']} steg {i}: {e}")
print(f"{len(ids)} lektioner, {total} steg, {failed} fel")
sys.exit(bool(failed))
