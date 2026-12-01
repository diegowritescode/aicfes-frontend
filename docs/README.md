# Docs — the web client

These are integration notes: what the web expects from
[the API](https://github.com/diegowritescode/aicfes-backend), and why.
Architecture and decisions live in the API's repo, in
[`docs/`](https://github.com/diegowritescode/aicfes-backend/tree/main/docs)
and [`docs/adr`](https://github.com/diegowritescode/aicfes-backend/tree/main/docs/adr).

Every page carries a status note at the top, with the date it was last
checked against the running code. A spec with no note has not been
verified, and a note is worth more than a tidy page: these documents are
read when something does not work, and a plausible wrong answer costs more
than a missing one.

| Page | Status | What it covers |
|---|---|---|
| [AI_FEEDBACK_BACKEND_SPEC](AI_FEEDBACK_BACKEND_SPEC.md) | ✅ implemented | the feedback contract: metrics, strengths, weaknesses, plan |
| [BACKEND_NEST_SSE_CORS](BACKEND_NEST_SSE_CORS.md) | ✅ implemented | dashboard over SSE, and why CORS and cookies interact the way they do |
| [TIME_TRIAL_BACKEND_SPEC](TIME_TRIAL_BACKEND_SPEC.md) | ✅ implemented | time trial: the five modes, and seconds versus minutes |
| [FEEDBACK_PROMPT_ENHANCEMENTS](FEEDBACK_PROMPT_ENHANCEMENTS.md) | ⚠️ unknown | proposed prompt changes; not confirmed against the running prompt |
| [BACKEND_IMPROVEMENTS](BACKEND_IMPROVEMENTS.md) | ⚠️ outdated | a proposal that was not built as written — kept for what it got right |

## The one thing worth knowing

**The time trial shows minutes and the API speaks seconds.** It has caught
people before. The conversion belongs at the boundary, not spread through
the components.
