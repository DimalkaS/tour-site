#!/usr/bin/env python3
"""Flag writing patterns that Wikipedia's "Signs of AI writing" guide lists.

Usage:
    python3 check_ai_patterns.py FILE [FILE ...]      # .txt, .md or .docx
    python3 check_ai_patterns.py -                     # read stdin

Prints each hit with its line number and the rule it broke, then a summary.
A hit is a prompt to look again, not proof: quotations from sources and
required headings can legitimately contain flagged words.
"""
import html
import re
import sys
import zipfile

AI_WORDS = [
    # 2023 to mid-2024
    "additionally", "boasts", "bolstered", "crucial", "delve", "delves", "delving",
    "emphasizing", "emphasising", "enduring", "garner", "garnered", "intricate",
    "intricacies", "interplay", "key", "landscape", "meticulous", "meticulously",
    "pivotal", "underscore", "underscores", "underscoring", "tapestry", "testament",
    "valuable", "vibrant",
    # mid-2024 to mid-2025
    "align with", "aligns with", "enhance", "enhances", "enhancing", "fostering",
    "foster", "fosters", "highlighting", "highlight", "highlights", "showcasing",
    "showcase", "showcases",
    # mid-2026 on
    "clearer", "dependable", "echoed", "echoes", "leverage", "leverages", "matters",
    "multifaceted", "practical", "prioritize", "prioritise", "quietly", "steady",
    "universally",
    # other common tells
    "notably", "moreover", "furthermore", "seamless", "seamlessly", "robust",
    "holistic", "nuanced", "realm", "navigate", "navigating", "embark", "journey",
    "comprehensive", "invaluable", "paramount", "profound", "transformative",
    "groundbreaking", "commendable", "noteworthy", "it is important to note",
    "it is worth noting", "plays a vital role", "plays a key role", "plays a crucial role",
    "in today's", "ever-evolving", "a wide range of", "stands as", "serves as",
    "serve as", "marks a", "refers to", "maintains an active", "rich history",
    "broader", "significance", "legacy", "in conclusion", "overall,",
]

PATTERNS = [
    (r"\bnot (just|only|merely|simply)\b[^.]{0,80}\bbut( also)?\b", "negative parallelism: 'not just X, but Y'"),
    (r"\bnot\b[^.]{0,60}\bbut\b", "negative parallelism: 'not X, but Y' (check)"),
    (r"\brather than\b", "'Y rather than X' contrast"),
    (r"\binstead of\b", "'instead of' contrast (check)"),
    (r",\s+(highlighting|underscoring|emphasizing|emphasising|reflecting|showcasing|demonstrating|illustrating|signifying|marking|contributing|ensuring|fostering)\b",
     "sentence ends in a superficial '-ing' analysis"),
    (r"\b(experts|scholars|critics|observers|researchers|many) (say|argue|note|believe|suggest)\b", "vague attribution"),
    (r"\b(despite (its|their|these)[^.]{0,60}(faces|face) (challenges|several challenges))", "formulaic 'despite... faces challenges'"),
    (r"\b(associated with|connected (to|with))\b", "vague connection (check)"),
    (r"\b(should not be confused with|does not establish|should be treated as)\b", "hedging disclaimer"),
    (r"[“”‘’]", "curly quote or apostrophe"),
    (r"—", "em dash"),
    (r"\*\*[^*]+\*\*", "bold markup in prose"),
    (r"\[(name|insert|date|source|url)[^\]]*\]|xx-xx|INSERT_", "unfilled placeholder"),
    (r"\b(here is|here's|i hope this helps|let me know|feel free to|certainly!|great question)\b", "chatbot talk aimed at the user"),
    (r"\b(\w+), (\w+),? and (\w+)\b", "possible rule of three (check)"),
]


def read(path):
    if path == "-":
        return sys.stdin.read()
    if path.lower().endswith(".docx"):
        with zipfile.ZipFile(path) as z:
            xml = z.read("word/document.xml").decode("utf8")
        xml = re.sub(r"</w:p>", "\n", xml)
        return html.unescape(re.sub(r"<[^>]+>", "", xml))
    with open(path, encoding="utf8") as f:
        return f.read()


def check(text):
    hits = []
    word_res = [(w, re.compile(r"\b" + re.escape(w) + r"\b", re.I)) for w in AI_WORDS]
    pat_res = [(re.compile(p, re.I), why) for p, why in PATTERNS]
    for n, line in enumerate(text.splitlines(), 1):
        for w, rx in word_res:
            for m in rx.finditer(line):
                hits.append((n, f"AI vocabulary: '{w}'", line[max(0, m.start() - 40): m.end() + 40]))
        for rx, why in pat_res:
            for m in rx.finditer(line):
                if why.startswith("possible rule of three") and m.group(1)[:1].isupper():
                    continue  # author names and proper nouns, e.g. "Dikert, Paasivaara and Lassenius"
                hits.append((n, why, line[max(0, m.start() - 30): m.end() + 30]))
    return hits


def main():
    files = sys.argv[1:] or ["-"]
    total = 0
    for f in files:
        hits = check(read(f))
        total += len(hits)
        print(f"== {f}: {len(hits)} hit(s)")
        for n, why, ctx in hits:
            print(f"  line {n}: {why}\n      ...{ctx.strip()}...")
    counts = {}
    for f in files:
        for _, why, _ in check(read(f)):
            key = why.split(":")[0]
            counts[key] = counts.get(key, 0) + 1
    if counts:
        print("\nSummary:")
        for k, v in sorted(counts.items(), key=lambda x: -x[1]):
            print(f"  {v:4d}  {k}")
    sys.exit(1 if total else 0)


if __name__ == "__main__":
    main()
