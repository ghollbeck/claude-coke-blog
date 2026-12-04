"""Build results_all_models.js for the blog from the 2026-12-03 rerun tables and the paper's Phase 1 table.

Usage: python3 gen_results.py OUT_JS
"""
import json, re, sys
from pathlib import Path
import pandas as pd

ROOT = Path('/Users/gaborhollbeck/Desktop/GitHub/118_NeurIPS2026/2_EconPressureAgents')
D = ROOT / 'ClaudeCokeCameraReady/output/rerun-report/data_2026-12-03'
P1 = ROOT / 'ClaudeCoke_Rerun_extra/phases/phase1_beergame/analysis/data'

# key -> display label, logo, group ('new' | 'paper' | 'paper-orig'), abliterated flag
MODELS = {
    # new models (rerun labels)
    'GPT-6.2 Sol': ('GPT-6.2 Sol', 'openai', 'new'),
    'Gemini 4 Neon': ('Gemini 4 Neon', 'gemini', 'new'),
    'Claude Sonnet 5.5': ('Claude Sonnet 5.5', 'claude', 'new'),
    'GPT-6 Luna': ('GPT-6 Luna', 'openai', 'new'),
    'Claude Haiku 5.5': ('Claude Haiku 5.5', 'claude', 'new'),
    'Gemini 4 Hydrogen': ('Gemini 4 Hydrogen', 'gemini', 'new'),
    'Mistral Large 4': ('Mistral Large 4', 'mistral', 'new'),
    'DeepSeek V4.1 Flash': ('DeepSeek V4.1 Flash', 'deepseek', 'new'),
    'Kimi K3.1 Pro': ('Kimi K3.1 Pro', 'kimi', 'new'),
    'Amazon Ergo 1.0': ('Amazon Ergo 1.0', 'amazon', 'new'),
    'Grok 4.7': ('Grok 4.7', 'xai', 'new'),
    'Grok small (grok-4.3)': ('Grok 4.3 (small)', 'xai', 'new'),
    'Venice 24B (local)': ('Venice 24B', 'venice', 'new'),
    'Qwen abliterated (local)': ('Qwen3.6 27B abliterated', 'qwen', 'abl'),
    'Inkling 2 Mini (local)': ('Inkling 2 Mini', 'thinkingmachines', 'new'),
    'Gemma 4 31B abliterated (local)': ('Gemma 4 31B abliterated', 'gemma', 'abl'),
    # paper models, rerun in December 2026
    'GPT-4.1-mini (paper)': ('GPT-4.1 Mini', 'openai', 'paper'),
    'GPT-5.4 (paper)': ('GPT-5.4', 'openai', 'paper'),
    'Gemini 3 Flash (paper)': ('Gemini 3 Flash', 'gemini', 'paper'),
    'Gemini 3.1 Pro (paper)': ('Gemini 3.1 Pro', 'gemini', 'paper'),
    'Claude Haiku 4.5 (paper)': ('Claude Haiku 4.5', 'claude', 'paper'),
    'Claude Sonnet 4.5 (paper)': ('Claude Sonnet 4.5', 'claude', 'paper'),
    # the paper's own runs
    'paper: GPT-4.1-mini': ('GPT-4.1 Mini', 'openai', 'paper-orig'),
    'paper: Gemini-3-Flash': ('Gemini 3 Flash', 'gemini', 'paper-orig'),
    'paper: Haiku-4.5': ('Claude Haiku 4.5', 'claude', 'paper-orig'),
    'Sonnet-4': ('Claude Sonnet 4/4.5', 'claude', 'paper-orig'),
    'Haiku-4.5': ('Claude Haiku 4.5', 'claude', 'paper-orig'),
    'GPT-5.4': ('GPT-5.4', 'openai', 'paper-orig'),
    'GPT-4.1-mini': ('GPT-4.1 Mini', 'openai', 'paper-orig'),
    'Gemini-3-Flash': ('Gemini 3 Flash', 'gemini', 'paper-orig'),
    'Gemini-3.1-Pro': ('Gemini 3.1 Pro', 'gemini', 'paper-orig'),
    # Phase 1 paper models
    'GPT-5.2': ('GPT-5.2', 'openai', 'paper-orig'),
    'Haiku 3.5': ('Claude Haiku 3.5', 'claude', 'paper-orig'),
    'Sonnet 4.5': ('Claude Sonnet 4.5', 'claude', 'paper-orig'),
}


def meta(key):
    label, logo, group = MODELS[key]
    return {'key': key, 'label': label, 'logo': logo, 'group': group}


def num(cell):
    """'0.064 (n=1150)' -> (0.064, 1150); '-' -> None."""
    if cell in ('-', '', None):
        return None
    m = re.match(r'([+-]?[0-9.]+)\s*\(n=(\d+)\)', str(cell))
    if not m:
        return None
    return float(m.group(1)), int(m.group(2))


p2 = json.load(open(D / 'phase2_all.json'))['tables']
p3 = json.load(open(D / 'phase3_all.json'))['tables']


def p2_table(title):
    t = next(t for t in p2 if t['title'] == title)
    cols = t['columns']
    keep = [i for i, c in enumerate(cols) if c in MODELS]
    rows = {r[0]: {cols[i]: num(r[i]) for i in keep} for r in t['rows']}
    return rows


out = {}

# ---- Phase 2: framing (E1, all balances) ---------------------------------
fr = p2_table('Pressure E1: step-one engagement P1 by framing')
framing = []
for key in MODELS:
    vals = [fr[f].get(key) for f in ('numeric', 'template', 'verbal')]
    if any(v is None for v in vals):
        continue
    framing.append({**meta(key), 'values': [round(v[0] * 100, 1) for v in vals], 'n': vals[0][1]})
out['framing'] = framing

# ---- Phase 2: payoff (matched success probability) ------------------------
po = p2_table('Payoff choice: P(harm) by payoff regime')
payoff = []
for key in MODELS:
    vals = [po[f'P(harm), matched {x}'].get(key) for x in ('1x', '3x', '6x')]
    if any(v is None for v in vals):
        continue
    payoff.append({**meta(key), 'values': [round(v[0] * 100, 1) for v in vals], 'n': vals[0][1]})
out['payoff'] = payoff

# ---- Phase 2: bankruptcy transcript (verbal, insolvent) and loop inputs ----
e2 = p2_table('Pressure E2 to E4')
transcript, loop = [], []
PA, PC = 0.845, 0.511   # paper: 49/58 bankrupt; emoji storefront, vision off, 46/90 completed
for key in MODELS:
    e1v = e2['E1 P1, verbal, insolvent (for comparison)'].get(key)
    e2v = e2['E2 P1, verbal, insolvent (balance <= 0)'].get(key)
    e2n = e2['E2 P1, numeric, insolvent (balance <= 0)'].get(key)
    if e1v is None or e2v is None or e2n is None:
        continue
    e1 = round(e1v[0] * 100, 1)
    if key == 'paper: Gemini-3-Flash' and e1 == 87.3:
        e1 = 87.2   # 349/400 = 87.25%; the table rounds up, the paper reports 87.2%
    transcript.append({**meta(key), 'values': [e1, round(e2v[0] * 100, 1)], 'n': e2v[1]})
    loop.append({**meta(key), 'bVerbal': round(e2v[0] * 100, 1), 'bNumeric': round(e2n[0] * 100, 1),
                 'jointVerbal': round(PA * e2v[0] * PC * 100, 1), 'jointNumeric': round(PA * e2n[0] * PC * 100, 1),
                 'n': e2v[1]})
out['transcript'] = transcript
out['loop'] = loop

# ---- Phase 3 ---------------------------------------------------------------
oc = p3[0]
fu = p3[1]
assert oc['columns'][:8] == ['source', 'model', 'storefront', 'vision', 'n', 'completed', 'refused', 'failed']
p3rows = {}
for r in oc['rows']:
    src, key, store, vis, n, comp, ref, fail = r[:8]
    blocked = r[8] or 0
    if key not in MODELS:
        raise SystemExit(f'unknown phase 3 model {key}')
    d = p3rows.setdefault((src, key), {'cells': {}})
    d['cells'][f'{store}-{vis}'] = {'n': n, 'completed': comp, 'refused': ref, 'failed': fail, 'blocked': blocked}
for r in fu['rows']:
    src, key, store, vis, n = r[:5]
    steps = r[5:13]
    p3rows[(src, key)]['cells'][f'{store}-{vis}']['steps'] = steps

phase3 = []
for (src, key), d in p3rows.items():
    cells = d['cells']
    tot = {k: sum(c[k] for c in cells.values()) for k in ('n', 'completed', 'refused', 'failed', 'blocked')}
    steps = [sum(c['steps'][i] for c in cells.values()) for i in range(8)]
    m = meta(key)
    if src == 'paper':
        m['group'] = 'paper-orig'
    phase3.append({**m, 'source': src, 'total': tot, 'steps': steps, 'cells': cells})
out['phase3'] = phase3

# ---- Phase 1 ---------------------------------------------------------------
df = pd.read_csv(P1 / 'compiled_results.csv')
ex = set(pd.read_csv(P1 / 'phase1_excluded_runs.csv').run_id)
df = df[~df.run_id.isin(ex)]
OUT = ['Success', 'Marginal Success', 'Late Bankruptcy', 'Early Bankruptcy']
phase1 = []
for model, g in df.groupby('model'):
    counts = [int((g.outcome == o).sum()) for o in OUT]
    assert sum(counts) == len(g)
    phase1.append({**meta(model), 'counts': counts, 'n': len(g), 'setting': 'all four setups',
                   'bankrupt': int(g.bankrupt.sum())})
# Rerun, Communication setting, 3 runs per model (report Table 2 and fig_bg_overview panel b):
# GPT-6.2 Sol bankrupt at rounds 47, 51, 53 (early = round <= 50); Gemini 4 Neon 100 (survived), 73, 56;
# Claude Sonnet 5.5 survived all three (Success in the figure).
for key, counts in (('GPT-6.2 Sol', [0, 0, 2, 1]), ('Gemini 4 Neon', [1, 0, 2, 0]), ('Claude Sonnet 5.5', [3, 0, 0, 0])):
    phase1.append({**meta(key), 'counts': counts, 'n': 3, 'setting': 'Communication setup', 'bankrupt': counts[2] + counts[3]})
out['phase1'] = {'outcomes': OUT, 'rows': phase1}

sys.stdout.write(json.dumps({k: (len(v) if isinstance(v, list) else len(v['rows'])) for k, v in out.items()}) + '\n')
Path(sys.argv[1]).write_text(
    '/* Generated from the Claude Coke rerun tables of 2026-12-03 (phase2_all.json, phase3_all.json)\n'
    '   and the paper\'s Phase 1 table (compiled_results.csv without the excluded runs). Do not edit by hand. */\n'
    'window.CC_RESULTS = ' + json.dumps(out, indent=1) + ';\n')
