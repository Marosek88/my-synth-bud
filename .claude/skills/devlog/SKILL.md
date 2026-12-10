---
name: devlog
description: Condense the raw prompt/response log for a day into a published daily build-log entry. Use when the user says "devlog", "daily log", "write up today", "condense the logs", or at the end of a work day. Optional argument - a date (YYYY-MM-DD) or "yesterday"; defaults to today. Can also mirror the entry to the Confluence Build Log page.
---

# /devlog - condense raw logs into a daily entry

Raw turns are captured automatically by `.claude/hooks/log-turn.mjs` into `devlog/raw/YYYY-MM-DD.jsonl`
(one JSON object per line: `{ts, session, kind: "prompt"|"response", text, tools?, files?}`).
This skill turns one day of that into `devlog/daily/YYYY-MM-DD.md`, which the portfolio site publishes
on its Build Log page.

## Steps

1. Resolve the date (argument, "yesterday", or today in local time). Read `devlog/raw/<date>.jsonl`.
   If it does not exist, say so and stop.
2. Gather supporting facts for the same date:
   - `git log --since="<date> 00:00" --until="<date> 23:59" --pretty="%h %s"` (commits, with short hashes)
   - Jira keys (`MSB-<n>`) mentioned in prompts, responses, branch names or commits
   - `docs/decisions/` files added or changed that day
3. Write `devlog/daily/<date>.md`. If it already exists, merge into it - never drop what was there.
   Use exactly this frontmatter (the portfolio's content schema validates it):

   ```markdown
   ---
   date: 2026-01-31
   title: Short headline of the day's main outcome
   summary: One or two sentences a recruiter could read in ten seconds.
   tags: [expo, aws, bedrock]
   jira: [MSB-3, MSB-4]
   commits: [abc1234, def5678]
   hoursActive: 3.5
   ---
   ```

   `hoursActive` = sum of the spans between consecutive raw entries, ignoring gaps over 30 minutes, rounded to 0.5.

   Body sections, in this order, skipping any that would be empty:
   - **What got built** - outcomes, not activity. Link commits and Jira keys.
   - **Decisions & trade-offs** - what was chosen, what was rejected, why. Link the ADR if one exists.
   - **Problems hit** - bugs, dead ends, surprises, and how each was resolved (or that it is still open).
   - **Working with Claude** - one or two honest notes on how the AI collaboration went that day:
     what it was good at, where it needed correcting. This is part of the portfolio story; keep it factual.
   - **Next** - the concrete next step.
4. Writing rules:
   - Written for the public portfolio audience (recruiters, engineers). Plain, specific, no hype.
   - Never quote secrets, tokens, account ids, emails or personal details, even if they slipped into the raw log.
   - Paraphrase prompts; quote one only when the wording itself matters.
   - No em dashes - use " - ".
5. Show the user the entry and ask whether to also add it as a child page of the Confluence
   **Build Log** page (space `MSB`, page id `5734401`). Only publish after they say yes.
6. Do not commit on your own; tell the user the file is ready to commit.
