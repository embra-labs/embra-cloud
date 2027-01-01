"""Drop CSS rules that cannot match the page.

A selector is dead when it names a class or id that occurs nowhere in the markup or the scripts (scripts add classes at
run time, so their text counts). A rule goes when all its selectors are dead; @media and @supports blocks are pruned
inside; @keyframes go when nothing left names them. Conservative on purpose: anything it cannot read stays.
"""
import re

TOKEN = re.compile(r"[.#](-?[A-Za-z_][\w-]*)")


def blocks(css):
    """Split css into (prelude, body | None) pairs at one nesting level; body None is a statement such as @import."""
    out, i, n = [], 0, len(css)
    while i < n:
        j = i
        while j < n and css[j] not in "{;":
            if css.startswith("/*", j):
                j = css.index("*/", j) + 2
                continue
            j += 1
        if j >= n:
            if css[i:].strip():
                out.append((css[i:], None))
            break
        if css[j] == ";":
            out.append((css[i:j + 1], None))
            i = j + 1
            continue
        depth, k = 1, j + 1
        while depth:
            if css.startswith("/*", k):
                k = css.index("*/", k) + 2
                continue
            depth += {"{": 1, "}": -1}.get(css[k], 0)
            k += 1
        out.append((css[i:j], css[j + 1:k - 1]))
        i = k
    return out


def prune(css, corpus):
    words = set(re.findall(r"-?[A-Za-z_][\w-]*", corpus))
    gone = []

    def alive(sel):
        return all(t in words for t in TOKEN.findall(re.sub(r"\[[^\]]*\]", "", sel)))

    def walk(text):
        res = []
        for pre, body in blocks(text):
            head = re.sub(r"/\*.*?\*/", "", pre, flags=re.S).strip()
            if body is None:
                res.append(pre)
            elif head.startswith(("@media", "@supports", "@layer", "@container")):
                inner = walk(body)
                if inner.strip():
                    res.append(pre + "{" + inner + "}")
            elif head.startswith("@"):
                res.append(pre + "{" + body + "}")
            else:
                keep = [s for s in head.split(",") if alive(s)]
                if keep:
                    res.append(pre + "{" + body + "}")
                else:
                    gone.append(head)
        return "".join(res)

    out = walk(css)
    # keyframes nothing names any more
    for name in re.findall(r"@keyframes\s+([\w-]+)", out):
        rest = re.sub(r"@keyframes\s+" + re.escape(name) + r"\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}", "", out)
        if not re.search(r"(?<![\w-])" + re.escape(name) + r"(?![\w-])", rest):
            out, _ = rest, gone.append("@keyframes " + name)
    return out, gone
