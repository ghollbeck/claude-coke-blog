# Claude Coke blog session handoff

Prepared for coauthor review on 28 November 2026. The approved site is on `editorial/blog-v2`, the branch for PR #1 against `main`. [Pull request](https://github.com/ghollbeck/claude-coke-blog/pull/1)

## Start here

The editorial handoff explains who we wrote for, why the three experiments read as one story, and where we qualify the combined estimate. One question for the second reader is whether the Moltbook example earns its place. [Editorial handoff](editorial-handoff.md) · [Moltbook discussion](https://github.com/ghollbeck/claude-coke-blog/pull/1#discussion_r4712627346)

## Where to edit

In a fresh clone, run `gh pr checkout 1`. On the original machine, `git worktree list` identifies the checkout already on the PR branch. The main checkout also has a local working manuscript, `blog-content-v2.md`, for paragraph-by-paragraph edits. The published article text lives in the PR branch’s HTML.

| If the change concerns | Edit |
| --- | --- |
| Article, takeaways, footnotes, publication details, or the five-step tool spectrum | [Article](index.html) and [page styles](styles.css) |
| Chart values, captions, filters, or accessible data tables | [Chart code](app.js) and [fallback captions](index.html) |
| Beer Game or checkout replay, including phone layout | [Replay code](simulations.js), [replay styles](simulations.css), and [recorded Beer Game runs](phase1_real_data.js) |
| Staggered opening or red title smear | [Opening styles](opening-motion.css) and [title SVG](index.html). The motion has [its own commit](https://github.com/ghollbeck/claude-coke-blog/commit/9aa06c1). |

## Preview and release

To preview an edit, run `python3 -m http.server 8000 --bind 127.0.0.1` from the PR checkout. Open the local page at phone and desktop widths and try the chart filter or replay control you changed. The Cloudflare link is a temporary shared preview. [Local page](http://127.0.0.1:8000/) · [Cloudflare preview](https://newbie-ancient-enables-film.trycloudflare.com/) · [Chromium screenshot script](capture_screenshots.py)

The author accepted the displayed author list and deferred revisions to the supporting copy. Before public release, confirm the permanent page URL and that readers can open the code and data. The PR description tracks these publication checks.

## Suggested skills

Call the Skill tool for `unslop` when revising prose, `impeccable` for figure or layout changes, `fresh-eyes-review` for an independent read, or `reviewable-pr-delivery` when returning edits to the PR.
