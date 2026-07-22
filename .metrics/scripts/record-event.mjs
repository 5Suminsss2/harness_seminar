#!/usr/bin/env node
// Single entry point for every Claude Code hook event this measurement
// system listens to (SessionStart, UserPromptSubmit, PreToolUse, PostToolUse,
// PostToolUseFailure, Stop). Only ever OBSERVES — it never prints a
// hookSpecificOutput/permissionDecision, so it can never block or gate
// anything, and it only writes while a metrics run is armed.

import { appendEvent, redact, classifyCommand, readJSON, writeJSON, CURRENT_RUN_FILE } from './lib.mjs';

function readStdin() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.on('data', (c) => (data += c));
    process.stdin.on('end', () => resolve(data));
    setTimeout(() => resolve(data), 3000).unref();
  });
}

function safeParse(s) {
  try {
    return JSON.parse(s || '{}');
  } catch {
    return {};
  }
}

async function main() {
  const hookArg = process.argv.find((a) => a.startsWith('--hook='));
  const hook = hookArg ? hookArg.slice('--hook='.length) : 'unknown';
  const input = safeParse(await readStdin());

  try {
    switch (hook) {
      case 'SessionStart':
        appendEvent('session_start', {});
        break;

      case 'UserPromptSubmit': {
        const prompt = typeof input.prompt === 'string' ? input.prompt : '';
        appendEvent('user_prompt', { length: prompt.length });
        break;
      }

      case 'PreToolUse': {
        const toolName = input.tool_name || 'unknown';
        const ti = input.tool_input || {};
        const target = ti.file_path
          ? redact(ti.file_path, 300)
          : ti.command
            ? redact(ti.command, 300)
            : ti.pattern
              ? redact(ti.pattern, 120)
              : undefined;
        appendEvent('pre_tool', { tool: toolName, target });
        break;
      }

      case 'PostToolUse': {
        const toolName = input.tool_name || 'unknown';
        const ti = input.tool_input || {};
        const target = ti.file_path
          ? redact(ti.file_path, 300)
          : ti.command
            ? redact(ti.command, 300)
            : undefined;
        appendEvent('post_tool', { tool: toolName, target, success: true });

        if (toolName === 'Bash' && ti.command) {
          const kind = classifyCommand(ti.command);
          if (kind === 'run') appendEvent('run_result', { passed: true });
          else if (kind) appendEvent('check_result', { check: kind, passed: true });
        }
        break;
      }

      case 'PostToolUseFailure': {
        const toolName = input.tool_name || 'unknown';
        const ti = input.tool_input || {};
        const errRaw =
          (input.error && (input.error.message || String(input.error))) ||
          input.tool_response?.error ||
          '';
        const err = redact(String(errRaw), 200);
        let errorType = 'unknown';
        if (/permission|denied|eacces/i.test(err)) errorType = 'permission';
        else if (/enoent|not found/i.test(err)) errorType = 'not_found';
        else if (/timeout|timed out/i.test(err)) errorType = 'timeout';
        else if (/network|econnrefused|enotfound/i.test(err)) errorType = 'network';

        const target = ti.file_path ? redact(ti.file_path, 300) : undefined;
        appendEvent('post_tool_failure', { tool: toolName, target, errorType, errorSnippet: err });

        if (toolName === 'Bash' && ti.command) {
          const kind = classifyCommand(ti.command);
          if (kind === 'run') appendEvent('run_result', { passed: false });
          else if (kind) appendEvent('check_result', { check: kind, passed: false });
        }
        break;
      }

      case 'Stop': {
        appendEvent('session_stop', {});
        // Stash the transcript path on current-run.json (single write, at
        // the natural end of a session) so end-run.mjs can later analyze it
        // without needing its own copy of the hook input.
        const transcriptPath = input.transcript_path;
        if (transcriptPath) {
          const cur = readJSON(CURRENT_RUN_FILE, null);
          if (cur && cur.startedAt && !cur.endedAt) {
            cur.transcriptPath = transcriptPath;
            writeJSON(CURRENT_RUN_FILE, cur);
          }
        }
        break;
      }

      default:
        break;
    }
  } catch {
    // never let metrics recording throw
  }

  process.exit(0);
}

main();
