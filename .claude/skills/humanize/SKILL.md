---
name: humanize
description: Rewrite text so it reads as plain, natural human writing and avoids the patterns that Wikipedia's "Signs of AI writing" guide lists (AI vocabulary, "serves as", "not just X but Y", rule of three, "-ing" analysis tails, vague attributions, bold-heavy lists, curly quotes, em dashes, summary endings). Use when the user asks to "humanize", "make it sound human", "write like a person", or to remove AI-sounding patterns from an essay, report, email or page.
---

# Humanize

Rewrite text so it sounds like a careful person wrote it: plain words, direct
statements, varied sentences and a real point of view. The rules below come from
Wikipedia's "Signs of AI writing" guide (WP:AISIGNS), read in December 2026.

This skill changes style only. It does not change who wrote the text. If the
reader is a university, employer or publisher with rules on AI use, the user
still has to follow those rules and declare AI help where they are asked to.
Say this once, briefly, when the text is coursework or something to be submitted.

## Workflow

1. Read the whole text first. Note the facts, quotes, numbers and citations.
   These must survive the rewrite exactly. Never change a direct quotation.
2. Rewrite paragraph by paragraph using the rules below.
3. Run the checker on the result:
   `python3 .claude/skills/humanize/scripts/check_ai_patterns.py FILE`
   (works on .txt, .md and .docx; `-` reads stdin).
4. Fix every hit that is in your own prose. Hits inside direct quotations,
   author names, required headings or factual lists can stay. Say which ones
   you left and why.
5. Check length limits again. Plain rewrites often get longer, so cut whole
   sentences of padding first.

## Content rules

- **No puffery about importance.** Do not say a topic "represents", "reflects",
  "contributes to" or "plays a vital role in" a wider trend. State the specific
  fact instead ("inventor of the first train-coupling device", not "a
  revolutionary titan of industry").
- **No "-ing" analysis tails.** Cut endings like ", highlighting its impact",
  ", underscoring the need for", ", reflecting a broader shift". If the point
  matters, make it its own sentence with a source.
- **No vague attributions.** Not "experts say" or "critics note". Name who said
  it, or say it as your own view ("I think...").
- **No vague links.** Not "associated with" or "connected to". Say what the
  relationship was: "was the CEO of", "taught at".
- **No formula endings.** No "Despite its..., X faces challenges..." and no
  upbeat "future prospects" wrap-up. No paragraph that ends by restating itself.
- **No "Awards and recognition" style "X and Y" headings** unless the
  structure really needs them.
- **No hedging disclaimers** such as "it is important to note", "should be
  treated as... rather than...", "the available information does not
  establish...", or "should not be confused with...".

## Language rules

- **Avoid AI vocabulary.** In particular: additionally, boasts, bolstered,
  crucial, delve, emphasizing, enduring, garner, intricate, interplay, key,
  landscape, meticulous, pivotal, underscore, tapestry, testament, valuable,
  vibrant, align with, enhance, foster, highlight, showcase, clearer,
  dependable, echoed, leverage, matters, multifaceted, practical, prioritize,
  quietly, steady, universally, notably, moreover, furthermore, seamless,
  robust, holistic, nuanced, realm, navigate, journey, comprehensive,
  transformative. Only these exact words are tells. Their synonyms are fine.
- **Use plain "is", "are" and "has".** Not "serves as", "stands as", "marks",
  "features", "offers", "boasts", or "refers to" in a definition.
- **No negative parallelisms.** Avoid "not just X, but also Y", "not X, but Y"
  and "Y rather than X". Write the positive statement on its own.
- **Break the rule of three.** Do not keep listing three adjectives or three
  short phrases. Use one, two or four, or split the list into sentences.
- **Prefer plain words to stiff ones:** wrote (not authored), used (not
  utilized), tried (not attempted), moved (not relocated), died (not passed away).
- **Allow normal human habits:** "there is", "it has", qualifiers like "very",
  "perhaps" and "tends to", definite claims like "the first" and "the only", and
  the odd wordy phrase like "in order to" or "the fact that".
- **Repeat words when that is the natural word.** Do not rotate synonyms
  (elegant variation) just to avoid saying the same noun twice.
- **Vary sentence length.** Mix short sentences with longer ones. Do not hold
  every sentence to the same 10-20 words.

## Style and formatting rules

- Sentence case for headings ("Analysis of the approach"), not Title Case.
- No bold inside paragraphs. No lists where each item starts with a bold label.
- No emoji in headings or lists.
- Straight quotes and apostrophes (" and '), not curly ones.
- No em dashes. Use a full stop, comma, colon or brackets. Do not
  over-correct into only commas and full stops: some colons, brackets and
  semicolons are normal.
- No Markdown symbols (`**`, `#`, `---`) in documents that are not Markdown.
- Never leave placeholders such as [Name], INSERT_URL or 2025-xx-xx.
- Never leave chatbot talk in the text ("Here is...", "I hope this helps",
  "Let me know").

## Citations

- Every reference must be real and checkable. Give page numbers for quotes.
- No links with `utm_source=chatgpt.com`, `openai` or `copilot.com`.
- Check that DOIs and ISBNs resolve to the work cited.
- Access dates should be the real date the source was read.

## Voice for essays and reports

- Use the first person for opinions where the brief allows it ("In my view",
  "I think"). Back each opinion with evidence.
- Point out limits and doubts honestly ("this is one case", "the figure comes
  from people on the project").
- Keep the structure the brief requires. Required headings stay, even if a word
  in them is on the vocabulary list.

## What does not prove anything

The Wikipedia guide warns that these are weak signs on their own: perfect
grammar, a formal tone, transition words used now and then, missing sources,
and odd formatting. AI detection tools such as GPTZero have real error rates.
Do not promise the user that a text will "pass" any detector.
