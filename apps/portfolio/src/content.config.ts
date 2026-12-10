import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Daily build-log entries written by the /devlog Claude skill (see .claude/skills/devlog/SKILL.md).
// They live at the repo root so the log is independent of the site that displays it.
const devlog = defineCollection({
  loader: glob({ pattern: "*.md", base: "../../devlog/daily" }),
  schema: z.object({
    date: z.coerce.date(),
    title: z.string(),
    summary: z.string(),
    tags: z.array(z.string()).default([]),
    jira: z.array(z.string()).default([]),
    commits: z.array(z.string()).default([]),
    hoursActive: z.number().optional(),
  }),
});

export const collections = { devlog };
