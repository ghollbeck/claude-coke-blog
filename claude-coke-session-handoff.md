# Claude Coke blog session handoff

The November 2026 editorial review is recorded in [PR #1](https://github.com/ghollbeck/claude-coke-blog/pull/1).

## Start here

The editorial handoff explains who we wrote for, why the three experiments read as one story, and where we qualify the combined estimate. One question for the second reader is whether the Moltbook example earns its place. [Editorial handoff](editorial-handoff.md) · [Moltbook discussion](https://github.com/ghollbeck/claude-coke-blog/pull/1#discussion_r4712627346)

## Where to edit

Base new edits on the latest `main`. The article text lives in [the HTML](index.html).

| If the change concerns | Edit |
| --- | --- |
| Article, takeaways, footnotes, publication details, or the five-step tool spectrum | [Article](index.html) and [page styles](styles.css) |
| Chart values, captions, filters, or accessible data tables | [Chart code](app.js) and [fallback captions](index.html) |
| Beer Game or checkout replay, including phone layout | [Replay code](simulations.js), [replay styles](simulations.css), and [recorded Beer Game runs](phase1_real_data.js) |
| Staggered opening or red title smear | [Opening styles](opening-motion.css) and [title SVG](index.html). The motion has [its own commit](https://github.com/ghollbeck/claude-coke-blog/commit/9aa06c1). |

## Preview and release

GitHub Pages publishes the root of the `gh-pages` branch. The Cloudflare address redirects there. Publish approved site files to that branch, including the sitemap. Use the article’s full URL with the trailing slash as the URL-prefix property in Google Search Console. [Published article](https://ghollbeck.github.io/claude-coke-blog/) · [Sitemap](https://ghollbeck.github.io/claude-coke-blog/sitemap.xml)

To preview an edit locally, run `python3 -m http.server 8000 --bind 127.0.0.1` from the PR checkout. Compare phone and desktop widths and try the chart filter or replay control you changed. [Local page](http://127.0.0.1:8000/) · [Chromium screenshot script](capture_screenshots.py)

The author accepted the displayed author list and deferred revisions to the supporting copy.

## Suggested skills

Call the Skill tool for `unslop` when revising prose, `impeccable` for figure or layout changes, `fresh-eyes-review` for an independent read, or `reviewable-pr-delivery` when returning edits to the PR.
