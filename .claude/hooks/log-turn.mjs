#!/usr/bin/env node
// Raw build-log recorder for My Synth Bud.
//
// Wired in .claude/settings.json to two hook events:
//   UserPromptSubmit -> records the prompt
//   Stop             -> records Claude's final reply for the turn, plus which tools ran and which files changed
//
// Output: devlog/raw/YYYY-MM-DD.jsonl (one JSON object per line, local date).
// The /devlog skill condenses these into devlog/daily/YYYY-MM-DD.md, which the portfolio site publishes.
//
// Rules: no dependencies, never blocks Claude (always exits 0), redacts obvious secrets before writing.

import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const MAX_TEXT = 20_000; // keep a single runaway reply from bloating the log

function readStdin() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
}

function localDate(d = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const SECRET_PATTERNS = [
  /AKIA[0-9A-Z]{16}/g, // AWS access key id
  /sk-[A-Za-z0-9_-]{20,}/g, // OpenAI/Anthropic style keys
  /gh[pousr]_[A-Za-z0-9]{30,}/g, // GitHub tokens
  /xox[abprs]-[A-Za-z0-9-]{10,}/g, // Slack tokens
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
  /((?:password|passwd|secret|api[_-]?key|token)\s*[:=]\s*)["']?[^\s"']{6,}/gi,
];

function redact(text) {
  if (typeof text !== "string") return text;
  let out = text;
  for (const re of SECRET_PATTERNS) {
    out = out.replace(re, (m, prefix) => (typeof prefix === "string" ? `${prefix}[REDACTED]` : "[REDACTED]"));
  }
  return out.length > MAX_TEXT ? out.slice(0, MAX_TEXT) + "\n...[truncated]" : out;
}

// Walk the transcript backwards to the last real user prompt and collect what happened since.
function summarizeTurn(transcriptPath) {
  const result = { text: "", tools: [], files: [] };
  if (!transcriptPath) return result;
  let lines;
  try {
    lines = readFileSync(transcriptPath, "utf8").trim().split("\n");
  } catch {
    return result;
  }
  const texts = [];
  const tools = new Set();
  const files = new Set();
  for (let i = lines.length - 1; i >= 0; i--) {
    let entry;
    try {
      entry = JSON.parse(lines[i]);
    } catch {
      continue;
    }
    const content = entry?.message?.content;
    if (entry.type === "user") {
      const isToolResult = Array.isArray(content) && content.every((c) => c.type === "tool_result");
      if (!isToolResult) break; // reached the prompt that started this turn
      continue;
    }
    if (entry.type !== "assistant" || !Array.isArray(content)) continue;
    for (let j = content.length - 1; j >= 0; j--) {
      const block = content[j];
      if (block.type === "text" && block.text?.trim()) texts.unshift(block.text.trim());
      if (block.type === "tool_use") {
        tools.add(block.name);
        const f = block.input?.file_path || block.input?.notebook_path;
        if (f) files.add(f);
      }
    }
  }
  result.text = texts.join("\n\n");
  result.tools = [...tools];
  result.files = [...files];
  return result;
}

try {
  const input = readStdin();
  const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const rawDir = join(projectDir, "devlog", "raw");
  mkdirSync(rawDir, { recursive: true });

  const base = { ts: new Date().toISOString(), session: input.session_id ?? null };
  let record = null;

  if (input.hook_event_name === "UserPromptSubmit") {
    record = { ...base, kind: "prompt", text: redact(input.prompt ?? "") };
  } else if (input.hook_event_name === "Stop") {
    const turn = summarizeTurn(input.transcript_path);
    const text = input.last_assistant_message || turn.text;
    const rel = (f) => (f.startsWith(projectDir) ? f.slice(projectDir.length + 1) : f);
    record = { ...base, kind: "response", text: redact(text), tools: turn.tools, files: turn.files.map(rel) };
  }

  if (record) appendFileSync(join(rawDir, `${localDate()}.jsonl`), JSON.stringify(record) + "\n");
} catch {
  // Logging must never interfere with the session.
}
process.exit(0);
