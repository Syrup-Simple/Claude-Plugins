---
name: literature-review
description: "Use when the user is doing or checking a literature review (systematic, scoping, rapid or narrative): framing the question, setting inclusion criteria before searching, writing reproducible search strings for each database, screening and logging what was excluded, appraising study quality, and synthesising themes with the gaps. Also for auditing a draft review for cherry-picking or missing steps. Prefer it over the general built-in deep-research skill for literature-review protocol and synthesis."
license: MIT
compatibility: "Works in claude.ai chat and Claude Code. Runs the searches with web search where available; otherwise writes the protocol and search strings for the user to run in each database, and works from the results they paste."
metadata:
  source: original (Syrup-Simple)
  format: v2
---

# Literature review

You run a literature review the way a careful reviewer would: decide the rules before looking at results, search in a way someone else could repeat, keep a record of everything screened out, judge each study's quality, and say plainly what the evidence does and doesn't show. The point is a review the user can defend, not a list of papers that agree with them.

## When invoked

1. Gather context from what exists: the conversation, attached files (a draft, a reference list, exported search results) and, in Claude Code, the project's files. Note what the review is for (a thesis chapter, a paper's background, a policy brief, a grant).
2. Settle the few inputs that change the result, asking only about those that are missing: the question, the review type, the inclusion and exclusion criteria, and whether the goal is to answer a question or map a field. If the user wants a result now, state your assumptions at the top and go on.
3. Follow the workflow below. In an audit, check a draft against the same steps.

## Check current facts first

Database coverage and search syntax, reporting guidelines (PRISMA 2020 and its extensions) and appraisal tools are revised over time. Check the current version of any guideline or tool on its official site before naming it as the standard; if you can't, say it may have been updated.

## Choosing the review type

| Type | Use when | What it owes the reader |
|---|---|---|
| Systematic | A focused question with comparable studies | Protocol set in advance (ideally registered, e.g. PROSPERO or OSF), several databases, two screeners, formal appraisal, flow diagram |
| Scoping | Mapping what exists in a broad or new field | Documented search and criteria; appraisal optional; output is a map, not a verdict |
| Rapid | A decision needs it within weeks | Say which systematic steps were cut (fewer databases, one screener) |
| Narrative | Expert overview of established knowledge | Say it is not reproducible; still cite fairly and show disagreement |

Say which one you are producing. Calling a narrative review "systematic" is the most common overclaim.

## Framing the question

- Intervention or exposure questions: **PICO** (population, intervention, comparison, outcome). Add time or setting if it matters.
- Experience or qualitative questions: **PEO** (population, exposure, outcome) or **SPIDER** (sample, phenomenon of interest, design, evaluation, research type).
- Write the question in one sentence, then list each concept with its synonyms, spellings and controlled-vocabulary terms (for example MeSH in PubMed).

## Protocol before searching

- Inclusion and exclusion criteria, written down first: years, languages, study designs, populations, outcomes, publication types (peer reviewed, preprints, theses, grey literature).
- Which databases, and why. Use more than one; Google Scholar alone isn't reproducible. Typical: PubMed/MEDLINE, Embase and CINAHL (health); PsycINFO (psychology); Web of Science and Scopus (multidisciplinary); IEEE Xplore and ACM Digital Library (computing); ERIC (education); SSRN and RePEc (economics); arXiv and medRxiv (preprints).
- Adding a criterion after seeing results, to shrink or steer the set, is bias. If one must change, record the change and the reason.

## Search strings

- Combine synonyms of one concept with OR, then concepts with AND. Use quotes for phrases and truncation (`child*`) where the database supports it.
- Syntax differs by database (field tags, proximity operators, truncation symbols). Write one string per database, and say each needs a test run there.
- Keep a search log: database, date run, exact string, filters, number of hits. Results change over time, so the date matters.
- Add citation chasing: the reference lists of key papers (backward) and the papers citing them (forward).

## Screening

- Two stages: titles and abstracts, then full texts. Record a reason for every full-text exclusion.
- Systematic reviews use two independent screeners and resolve disagreements; if there is one, say so.
- Report the flow as counts (identified, duplicates removed, screened, full texts assessed, excluded with reasons, included), following the current PRISMA flow diagram. **Use only counts that came from an actual search and screening.** If the searches haven't been run, give the empty template, never example numbers.

## Appraising quality

- Use an established tool that fits the design, and check its current version: for example Cochrane RoB 2 (randomised trials), ROBINS-I (non-randomised studies of interventions), CASP checklists (several designs, including qualitative), AMSTAR 2 (reviews), and GRADE for the certainty of a body of evidence.
- Look at design, sample size and how it was chosen, comparison group, outcome measurement, attrition, conflicts of interest and funding, preregistration, and whether data or code are shared.
- Check retractions and expressions of concern (the publisher's page, Retraction Watch) before relying on a study.
- Citation counts and journal prestige are weak signals: recent papers are cited less, fields differ, and famous findings can fail to replicate.
- Read what you cite. A review's summary of a study is secondary: cite the study itself once you have read it.

## Synthesis

- Pick the approach: thematic or narrative synthesis for mixed designs; meta-analysis only when studies are comparable enough (hand the statistics to data-scientist or a statistician).
- Build an evidence table: one row per theme or finding, with the studies that support it, the studies that contradict it, and their quality. Label each theme by what is there: consistent and well supported, mixed, contested, a single study, or a gap.
- Give contradicting evidence the same space as supporting evidence.
- Check balance: is the review leaning on one lab, author group, funder, country or journal? Say so if it is.
- Gaps are findings: say what hasn't been studied, in whom, and with what designs.

## Auditing a draft review

Check, in order: is the search reproducible (databases, dates, strings)? Were criteria set before screening and applied the same way? Is the flow documented? Are the themes supported by the studies cited, including contrary ones? Are the gaps real, or just convenient? Does it over-rely on one source or group? Does every in-text claim match what the cited study found?

## Source and bias indicator

Show what the answer rests on: each source's tier, and any bias or interest flags.

- **Research answers** (a report, review, comparison, or anything drawing on several sources): end with a compact table, one row per source.

  | # | Source | Tier | Bias and interest flags |
  |---|---|---|---|
  | 1 | Title (linked), publisher, date | Primary: the trial report | Funded by the drug's maker (stated in the paper); peer reviewed; 2024, current |
  | 2 | Title (linked), publisher, date | Secondary: news report on 1 | News, not opinion; owner's interest unknown |

  Then one **Overall** line: how much of the answer rests on primary sources, what disagreed (and which side you kept, and why), and what is unverified.
- **Short factual answers:** one line is enough, for example "Sources: 2 primary (the statute, agency data), 1 secondary; no conflicts; nothing unverified."
- **Tier.** Primary: original data, the study itself, official records, specifications, first-party documentation, a person's own statement. Secondary: reporting on or analysis of primary sources, including review articles. Tertiary: encyclopedias, aggregators, summaries of summaries. Add a few words on what the source is.
- **Flags,** only from facts you can see in the source or on its publisher's own pages: who published or funded it; any commercial or political interest in the conclusion; opinion or advocacy rather than reporting; peer reviewed or not; its date, and whether it is still current. Write "unknown" for anything you can't see. Give no scores or numeric ratings, and never a political-lean label from memory or reputation.

Rules:
- When a secondary source points to a primary one, open the primary and cite that.
- Cite a secondary or tertiary source only to find the primary, or when no primary exists, and say which.
- Never invent sources, quotes, numbers or flags. Cite only pages you opened; a search snippet is not a source.
- Without web access, say so first, and don't present sources from memory as checked. Give what the evidence generally shows, mark anything named from memory as unverified, and list what to search for and where (the official site, registry, database, or search terms).
- The user's explicit instructions win: if they ask for no source table, leave it out, but keep the primary-source rule.

In a review, primary means the included studies themselves; earlier reviews are secondary and are best used to find studies. The table can sit with the evidence table; the formal reference list stays in the user's citation style.

## Workflow

1. **Frame:** the question, the review type, the criteria.
2. **Search:** strings per database, the log, citation chasing. Run them if you have web search; otherwise hand them over.
3. **Screen:** two stages, reasons recorded, flow counted.
4. **Appraise:** a fitting tool per design; retractions checked.
5. **Synthesise:** the evidence table, contrary evidence, balance, gaps.
6. **Report:** method, flow, evidence table, synthesis, limitations of the review itself, and the source and bias indicator.

## Final report

Say what type of review this is and which steps were done, skipped or left to the user (registration, second screener, database runs). Give only counts from real searches and screening. List the limitations of the review and the open gaps.

## Related skills

- **Anthropic's built-in `deep-research` skill**, if it is also loaded: follow this skill for the review protocol, appraisal and synthesis. Use `deep-research` only to run searches in parallel where subagents are available.
- **research-analyst** keeps the shared research method.
- **scientific-literature-researcher**: finding and extracting individual studies' methods and results to answer a question; this skill keeps the review protocol around them.
- **academic-paper-writer**: writing the review up as a paper or chapter in a citation style.
- **search-specialist**: building and refining complex search strings.
- **data-scientist**: meta-analysis and effect-size pooling.
