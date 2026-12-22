"""Kör elevens kod och rättar den. Används både i webbläsaren och av testerna."""
import contextlib
import io
import json
import traceback

FILENAME = "din_kod.py"
MAX_OUTPUT = 20_000

HINTS = {
    "SyntaxError": "Python förstår inte raden. Kolla parenteser, citattecken och kolon.",
    "IndentationError": "Indraget stämmer inte. Använd fyra mellanslag.",
    "TabError": "Blanda inte tabbar och mellanslag i indraget.",
    "NameError": "Python känner inte igen namnet. Är det rättstavat, eller saknas citattecken?",
    "TypeError": "Värdena passar inte ihop, till exempel text plus tal.",
    "ValueError": "Värdet har fel innehåll för det du försöker göra.",
    "IndexError": "Platsen finns inte i listan. Kom ihåg att räkningen börjar på 0.",
    "KeyError": "Nyckeln finns inte.",
    "ZeroDivisionError": "Det går inte att dela med noll.",
    "AttributeError": "Värdet har ingen sådan funktion. Kolla stavningen efter punkten.",
    "RecursionError": "Funktionen anropar sig själv för många gånger.",
}


class TooMuchOutput(Exception):
    pass


class LimitedOutput(io.StringIO):
    def write(self, text):
        if self.tell() + len(text) > MAX_OUTPUT:
            raise TooMuchOutput("Programmet skriver ut för mycket. Tar loopen slut?")
        return super().write(text)


def _describe(error):
    name = type(error).__name__
    if isinstance(error, SyntaxError):
        line, message = error.lineno, error.msg
    else:
        lines = [f.lineno for f in traceback.extract_tb(error.__traceback__)
                 if f.filename == FILENAME]
        line, message = (lines[-1] if lines else None), str(error)
    if isinstance(error, TooMuchOutput):
        return {"name": "Stopp", "message": message, "line": line, "hint": ""}
    return {"name": name, "message": message, "line": line, "hint": HINTS.get(name, "")}


def run(code, tests=""):
    out = LimitedOutput()
    namespace = {"__name__": "__main__"}
    error = failure = None
    with contextlib.redirect_stdout(out):
        try:
            exec(compile(code, FILENAME, "exec"), namespace)
        except BaseException as e:
            error = _describe(e)
    if tests and error is None:
        # Utskrifter från rättningen ska inte synas för eleven.
        with contextlib.redirect_stdout(io.StringIO()):
            try:
                exec(compile(tests, "test.py", "exec"), namespace)
            except AssertionError as e:
                failure = str(e)
            except BaseException as e:
                error = _describe(e)
    return json.dumps({"stdout": out.getvalue(), "error": error, "failure": failure})
