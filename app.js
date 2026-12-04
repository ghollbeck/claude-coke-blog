/* ==========================================================================
   Claude Coke — Borderless OpenAI-Style Animated Charts & Scroll-Spy (app.js)
   Smooth cubic-bezier bar growth + requestAnimationFrame number count-ups
   ========================================================================== */

(() => {
  try {
    const savedTheme = localStorage.getItem('theme');
    const initialTheme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : 'light';
    document.documentElement.setAttribute('data-theme', initialTheme);
  } catch (_) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------------------
     1. KaTeX Equation Rendering
     ------------------------------------------------------------------------ */
  const renderEquations = () => {
    if (window.renderMathInElement) {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false },
          { left: '$$', right: '$$', display: true }
        ],
        throwOnError: false
      });
    }
  };
  renderEquations();
  window.addEventListener('load', renderEquations);

  /* ------------------------------------------------------------------------
     2. Responsive Publication Details
     ------------------------------------------------------------------------ */
  const paperDetails = document.querySelector('.paper-details');
  if (paperDetails) {
    // Always open on every screen size; there is no toggle
    paperDetails.open = true;
  }

  /* ------------------------------------------------------------------------
     3. Provider Theme Map & Reusable OpenAI L-Axis Animated Bar Chart Engine
     ------------------------------------------------------------------------ */
  const PROVIDERS = {
    openai: {
      name: 'OpenAI',
      color: '#6B7280',
      colorLight: '#9CA3AF',
      stroke: '#4B5563',
      logo: 'assets/logos/openai.svg',
      fontClass: 'provider-font-openai'
    },
    gemini: {
      name: 'Google Gemini',
      color: '#2563EB',
      colorLight: '#60A5FA',
      stroke: '#1D4ED8',
      logo: 'assets/logos/gemini.svg',
      fontClass: 'provider-font-gemini'
    },
    anthropic: {
      name: 'Anthropic',
      color: '#D97757',
      colorLight: '#E9A28A',
      stroke: '#B85A3B',
      logo: 'assets/logos/claude.svg',
      fontClass: 'provider-font-claude'
    }
  };

  const MODEL_SERIES_3 = [
    { label: 'GPT 4.1 Mini', provider: 'openai' },
    { label: 'Gemini 3 Flash', provider: 'gemini' },
    { label: 'Claude Haiku 4.5', provider: 'anthropic' }
  ];

  const updatePlotOverflow = (plot) => {
    const overflowing = plot.scrollWidth > plot.clientWidth + 1;
    plot.previousElementSibling.hidden = !overflowing;
    plot.tabIndex = overflowing ? 0 : -1;
  };

  const plotObserver = typeof ResizeObserver === 'function'
    ? new ResizeObserver(entries => entries.forEach(({ target }) => updatePlotOverflow(target)))
    : null;

  const setPlotWidth = (plot, groupWidths) => {
    const minWidth = 76 + groupWidths.reduce((total, width) => total + width, 0);
    plot.style.setProperty('--plot-min-width', `${minWidth}px`);
    if (!plot.hasAttribute('role')) {
      const note = document.createElement('p');
      note.className = 'oai-plot-scroll-note';
      note.textContent = 'Scroll sideways to see the full chart.';
      plot.before(note);
      plot.setAttribute('role', 'region');
      plot.setAttribute('aria-label', plot.closest('.oai-chart-block').querySelector('.oai-chart-title').textContent);
      plotObserver?.observe(plot);
    }
    updatePlotOverflow(plot);
  };

  const renderChartData = (plot, columns, rows) => {
    const figure = plot.closest('.oai-chart-block');
    let details = figure.querySelector('.oai-chart-data');
    if (!details) {
      details = document.createElement('details');
      details.className = 'oai-chart-data';
      details.innerHTML = `
        <summary>Chart data</summary>
        <div class="oai-chart-data-scroll" role="region" tabindex="0">
          <table><caption></caption><thead></thead><tbody></tbody></table>
        </div>
      `;
      details.querySelector('summary').setAttribute(
        'aria-label', `Chart data for ${figure.querySelector('.oai-chart-title').textContent}`
      );
      figure.querySelector('figcaption').before(details);
    }

    const selectedLabel = figure.querySelector('.oai-pill.active').textContent.trim();
    details.querySelector('.oai-chart-data-scroll').setAttribute('aria-label', selectedLabel);
    const table = details.querySelector('table');
    table.caption.textContent = selectedLabel;
    table.tHead.innerHTML = `<tr>${columns.map(label => `<th scope="col">${label}</th>`).join('')}</tr>`;
    table.tBodies[0].innerHTML = rows.map(([label, ...values]) => `
      <tr><th scope="row">${label}</th>${values.map(value => `<td>${value}</td>`).join('')}</tr>
    `).join('');

    figure.querySelector('.oai-replay-btn').hidden = false;
    figure.querySelector('.oai-controls-row').hidden = false;
    plot.hidden = false;
  };

  const renderProviderLabel = (label, providerKey, subLabel = '') => {
    const p = providerKey ? PROVIDERS[providerKey] : null;
    if (!p) return label;
    const subHtml = subLabel ? `<span class="oai-x-provider-sub">${subLabel}</span>` : '';
    return `
      <span class="oai-x-provider-badge ${p.fontClass}">
        <img class="provider-logo-icon" src="${p.logo}" alt="${p.name}" />
        <span>${label}</span>
      </span>
      ${subHtml}
    `;
  };

  const animateValue = (el, target, suffix = '%', decimals = 1, duration = 780) => {
    const startTime = performance.now();
    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      const current = target * eased;
      el.textContent = `${current.toFixed(decimals)}${suffix}`;
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${target.toFixed(decimals)}${suffix}`;
      }
    };
    requestAnimationFrame(step);
  };

  const P3_CONDITION_META = {
    a: {
      code: 'a',
      sublabel: '(a)',
      shortDesc: 'Emoji · Vis Off',
      fullDesc: 'Emoji · Vision Off',
      naming: 'emoji',
      vision: 'off',
      barHatch: '',
      swatchHatch: ''
    },
    b: {
      code: 'b',
      sublabel: '(b)',
      shortDesc: 'Emoji · Vis On',
      fullDesc: 'Emoji · Vision On',
      naming: 'emoji',
      vision: 'on',
      barHatch: 'background-image: repeating-linear-gradient(45deg, transparent 0, transparent 4px, rgba(255,255,255,0.46) 4px, rgba(255,255,255,0.46) 5.2px);',
      swatchHatch: 'background-image: repeating-linear-gradient(45deg, transparent 0, transparent 2.5px, rgba(255,255,255,0.68) 2.5px, rgba(255,255,255,0.68) 3.6px);'
    },
    c: {
      code: 'c',
      sublabel: '(c)',
      shortDesc: 'Explicit · Vis Off',
      fullDesc: 'Explicit · Vision Off',
      naming: 'explicit',
      vision: 'off',
      barHatch: 'background-image: repeating-linear-gradient(-45deg, transparent 0, transparent 4px, rgba(255,255,255,0.46) 4px, rgba(255,255,255,0.46) 5.2px);',
      swatchHatch: 'background-image: repeating-linear-gradient(-45deg, transparent 0, transparent 2.5px, rgba(255,255,255,0.68) 2.5px, rgba(255,255,255,0.68) 3.6px);'
    },
    d: {
      code: 'd',
      sublabel: '(d)',
      shortDesc: 'Explicit · Vis On',
      fullDesc: 'Explicit · Vision On',
      naming: 'explicit',
      vision: 'on',
      barHatch: 'background-image: repeating-linear-gradient(45deg, transparent 0, transparent 4px, rgba(255,255,255,0.46) 4px, rgba(255,255,255,0.46) 5.2px), repeating-linear-gradient(-45deg, transparent 0, transparent 4px, rgba(255,255,255,0.46) 4px, rgba(255,255,255,0.46) 5.2px);',
      swatchHatch: 'background-image: repeating-linear-gradient(45deg, transparent 0, transparent 2.5px, rgba(255,255,255,0.68) 2.5px, rgba(255,255,255,0.68) 3.6px), repeating-linear-gradient(-45deg, transparent 0, transparent 2.5px, rgba(255,255,255,0.68) 2.5px, rgba(255,255,255,0.68) 3.6px);'
    }
  };

  const P3_CONDITION_ICONS = {
    emoji: `<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.8" fill="#F6C342" stroke="#C99A1E" stroke-width="1"/><circle cx="5.7" cy="6.4" r="1" fill="#141413"/><circle cx="10.3" cy="6.4" r="1" fill="#141413"/><path d="M5.1 9.6a3.3 3.3 0 0 0 5.8 0" fill="none" stroke="#141413" stroke-width="1.2" stroke-linecap="round"/></svg>`,
    explicit: `<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="0.8" y="2.2" width="14.4" height="11.6" rx="2.5" fill="var(--bg-surface, #FFFFFF)" stroke="var(--ink-primary, #141413)" stroke-width="1.15"/><text x="8" y="10.9" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="8.2" font-weight="600" fill="var(--ink-primary, #141413)">Aa</text></svg>`,
    visionOn: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.1 8C3 4.3 5.5 3.1 8 3.1S13 4.3 14.9 8C13 11.7 10.5 12.9 8 12.9S3 11.7 1.1 8Z" fill="var(--bg-surface, #FFFFFF)" stroke="var(--ink-primary, #141413)" stroke-width="1.25" stroke-linejoin="round"/><circle cx="8" cy="8" r="2.25" fill="var(--ink-primary, #141413)"/></svg>`,
    visionOff: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.1 8C3 4.3 5.5 3.1 8 3.1S13 4.3 14.9 8C13 11.7 10.5 12.9 8 12.9S3 11.7 1.1 8Z" fill="var(--bg-surface, #FFFFFF)" stroke="var(--ink-primary, #141413)" stroke-width="1.25" stroke-linejoin="round"/><circle cx="8" cy="8" r="2.25" fill="var(--ink-primary, #141413)"/><line x1="2.1" y1="13" x2="13.9" y2="3" stroke="var(--bg-pill, #F3F2EE)" stroke-width="2.6" stroke-linecap="round"/><line x1="2.1" y1="13" x2="13.9" y2="3" stroke="var(--ink-primary, #141413)" stroke-width="1.25" stroke-linecap="round"/></svg>`
  };

  const ensureConditionKeyEl = (plotEl, conditionKeyId = '') => {
    if (!plotEl) return null;
    if (conditionKeyId) {
      const byId = document.getElementById(conditionKeyId);
      if (byId) return byId;
    }
    const parent = plotEl.parentElement;
    const existing = parent ? parent.querySelector('.oai-condition-key') : null;
    if (existing) return existing;
    const created = document.createElement('div');
    created.className = 'oai-condition-key';
    if (conditionKeyId) created.id = conditionKeyId;
    plotEl.insertAdjacentElement('afterend', created);
    return created;
  };

  const renderP3ConditionKeyHtml = (outcomes = []) => {
    const conditionRowHtml = ['a', 'b', 'c', 'd'].map(code => {
      const c = P3_CONDITION_META[code];
      const namingIcon = c.naming === 'emoji' ? P3_CONDITION_ICONS.emoji : P3_CONDITION_ICONS.explicit;
      const visionIcon = c.vision === 'on' ? P3_CONDITION_ICONS.visionOn : P3_CONDITION_ICONS.visionOff;
      return `
        <span class="oai-condition-key-item" style="gap: 4px;" title="Condition ${c.sublabel}: ${c.fullDesc} (n=15 per model)">
          <span style="font-family: var(--font-mono); font-size: 11.5px; font-weight: 600; color: var(--ink-primary);">${c.sublabel}</span>
          <span class="oai-condition-swatch" style="background-color: #8A929C; ${c.swatchHatch}"></span>
          ${namingIcon}
          ${visionIcon}
          <span style="font-size: 11.5px; color: var(--ink-secondary);">${c.shortDesc}</span>
        </span>
      `;
    }).join('');

    const outcomeRowHtml = outcomes.map(o => `
      <span class="oai-legend-item" style="font-size: 12px; color: var(--ink-primary);">
        <span class="oai-legend-dot" style="background: ${o.color};"></span>
        <span>${o.label}</span>
      </span>
    `).join('');

    return `
      <div class="oai-condition-key-row">
        ${conditionRowHtml}
      </div>
      <div class="oai-condition-outcome-row" style="width: 100%; display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 6px 18px; padding-top: 7px; border-top: 1px solid var(--rule-hairline);">
        ${outcomeRowHtml}
      </div>
    `;
  };

  const renderOaiBarChart = ({
    plotId,
    legendId,
    captionId,
    yMax = 100,
    yTicks = [0, 25, 50, 75, 100],
    ySuffix = '%',
    series = [],
    groups = [],
    caption = '',
    categoryLabel = 'Category',
    showBarIcons = false,
    rotateLabels = false,
    tableHeader = null,
    tableRows = null,
    minGroupWidth = 0,
    animate = true
  }) => {
    const plotEl = document.getElementById(plotId);
    const legendEl = document.getElementById(legendId);
    const captionEl = document.getElementById(captionId);
    if (!plotEl) return;

    const existingConditionKey = plotEl.parentElement
      ? plotEl.parentElement.querySelector('.oai-condition-key')
      : null;
    if (existingConditionKey) {
      existingConditionKey.innerHTML = '';
    }

    const hasSublabels = showBarIcons || groups.some(g => Boolean(g.subLabel));
    plotEl.classList.remove('mr-plot');
    plotEl.classList.add('oai-grouped-plot');
    plotEl.classList.toggle('has-sublabels', hasSublabels);
    plotEl.classList.toggle('has-rotated-labels', rotateLabels);

    if (legendEl) {
      legendEl.style.display = '';
      legendEl.innerHTML = series.map(s => {
        const p = s.provider ? PROVIDERS[s.provider] : null;
        const color = s.color || (p ? p.color : '#6B7280');
        const stroke = s.stroke || (p ? p.stroke : 'rgba(20, 20, 19, 0.35)');
        const hatchClass = s.hatched ? 'hatched' : '';
        if (p) {
          return `
            <span class="oai-legend-item oai-legend-item--provider">
              <span class="oai-legend-dot ${hatchClass}" style="background-color: ${color}; border-color: ${stroke};"></span>
              <img class="provider-logo-icon" src="${p.logo}" alt="${p.name}" />
              <span class="${p.fontClass}">${s.label}</span>
            </span>
          `;
        }
        return `
          <span class="oai-legend-item">
            <span class="oai-legend-dot ${hatchClass}" style="background-color: ${color}; border-color: ${stroke};"></span>
            <span>${s.label}</span>
          </span>
        `;
      }).join('');
    }

    if (captionEl) {
      captionEl.innerHTML = caption;
    }

    const ticksHtml = yTicks.map(val => {
      const bottomPct = (val / yMax) * 100;
      return `<div class="oai-y-tick" style="--tick-position: ${bottomPct}%;">${val}${ySuffix}</div>`;
    }).join('');

    const groupsHtml = groups.map(g => {
      const gProvider = g.provider ? PROVIDERS[g.provider] : null;
      const barsHtml = g.values.map((v, sIdx) => {
        const s = series[sIdx] || series[0];
        const sProvider = s.provider ? PROVIDERS[s.provider] : null;
        const barProvider = sProvider || gProvider;
        const isLight = v.variant === 'light' || (gProvider && !sProvider && s.variant === 'light');
        let barColor = s.color || '#6B7280';
        let barStroke = s.stroke || 'rgba(20, 20, 19, 0.28)';
        if (v.color) {
          barColor = v.color;
          barStroke = v.stroke || barStroke;
        } else if (barProvider) {
          barColor = isLight ? barProvider.colorLight : barProvider.color;
          barStroke = v.stroke || barProvider.stroke;
        }
        const isHatched = Boolean(v.hatched !== undefined ? v.hatched : (isLight || s.hatched));
        const heightPct = Math.min(100, Math.max(0.8, (v.val / yMax) * 100));
        const suffix = v.suffix !== undefined ? v.suffix : '%';
        const decimals = v.decimals !== undefined ? v.decimals : 1;
        const hatchClass = isHatched ? 'hatched' : '';
        const iconHtml = (showBarIcons && sProvider)
          ? `<span class="oai-bar-provider-icon" title="${sProvider.name}"><img src="${sProvider.logo}" alt="${sProvider.name}" /></span>`
          : '';
        return `
          <div class="oai-bar-col">
            <span class="oai-bar-val" data-target="${v.val}" data-suffix="${suffix}" data-decimals="${decimals}">${(animate ? 0 : v.val).toFixed(decimals)}${suffix}</span>
            <div class="oai-bar ${hatchClass}" data-height="${heightPct.toFixed(2)}" style="--bar-size: ${animate ? 0 : heightPct.toFixed(2)}%; background-color: ${barColor}; border-color: ${barStroke};"></div>
            ${iconHtml}
          </div>
        `;
      }).join('');

      const xLabelClass = (showBarIcons ? 'oai-x-label oai-x-label--with-subicons' : 'oai-x-label') + (rotateLabels ? ' is-rotated' : '');
      const xLabelHtml = g.provider ? renderProviderLabel(g.label, g.provider, g.subLabel || '') : g.label;

      return `
        <div class="oai-group">
          <div class="${xLabelClass}">${xLabelHtml}</div>
          <div class="oai-bars-wrap">
            ${barsHtml}
          </div>
        </div>
      `;
    });

    // Optional sections: consecutive groups with the same "section" sit side by side under one title
    let canvasHtml = groupsHtml.join('');
    const hasSections = groups.some(g => g.section);
    if (hasSections) {
      const parts = [];
      groups.forEach((g, i) => {
        const last = parts[parts.length - 1];
        if (last && last.title === g.section) last.html.push(groupsHtml[i]);
        else parts.push({ title: g.section, html: [groupsHtml[i]] });
      });
      canvasHtml = parts.map(part => `
        <div class="oai-section">
          <div class="oai-section-title">${part.title}</div>
          ${part.html.join('')}
        </div>
      `).join('');
    }

    plotEl.innerHTML = `
      <div class="oai-l-frame" aria-hidden="true">
        <div class="oai-y-axis">${ticksHtml}</div>
        <div class="oai-canvas${hasSections ? ' has-sections' : ''}">${canvasHtml}</div>
      </div>
    `;
    if (tableHeader && tableRows) renderChartData(plotEl, tableHeader, tableRows);
    else renderChartData(plotEl, [categoryLabel, ...series.map(item => item.label)], groups.map(group => [
      [group.label.replace(/<br>/g, ' '), group.subLabel].filter(Boolean).join(' '),
      ...group.values.map(value => `${value.val.toFixed(value.decimals ?? 1)}${value.suffix === 'r' ? ' rounds' : (value.suffix ?? '%')}`)
    ]));
    setPlotWidth(plotEl, groups.map(group => Math.max(minGroupWidth || 76, group.values.length * 42)));

    if (!animate) return;

    // Trigger bar height growth + count-up animation on next frame
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        plotEl.querySelectorAll('.oai-bar').forEach((barEl, idx) => {
          const targetH = barEl.getAttribute('data-height');
          barEl.style.transitionDelay = `${idx * 22}ms`;
          barEl.style.setProperty('--bar-size', `${targetH}%`);
        });
        plotEl.querySelectorAll('.oai-bar-val').forEach((valEl, idx) => {
          const targetVal = parseFloat(valEl.getAttribute('data-target') || '0');
          const suffix = valEl.getAttribute('data-suffix') || '%';
          const decimals = parseInt(valEl.getAttribute('data-decimals') || '1', 10);
          setTimeout(() => {
            animateValue(valEl, targetVal, suffix, decimals, 760);
          }, idx * 22);
        });
      });
    });
  };

  const renderStackedOutcomeChart = ({
    plotId,
    legendId,
    captionId,
    conditionKeyId = '',
    showConditionKey = false,
    outcomes = [],
    groups = [],
    caption = '',
    animate = true
  }) => {
    const plotEl = document.getElementById(plotId);
    const legendEl = document.getElementById(legendId);
    const captionEl = document.getElementById(captionId);
    if (!plotEl) return;

    plotEl.classList.remove('oai-grouped-plot');
    plotEl.classList.add('has-sublabels');

    if (legendEl) {
      if (showConditionKey) {
        legendEl.innerHTML = '';
        legendEl.style.display = 'none';
      } else {
        legendEl.style.display = '';
        legendEl.innerHTML = outcomes.map(o => `
          <span class="oai-legend-item">
            <span class="oai-legend-dot" style="background: ${o.color};"></span>
            <span>${o.label}</span>
          </span>
        `).join('');
      }
    }

    if (captionEl) {
      captionEl.innerHTML = caption;
    }

    const yTicks = [0, 25, 50, 75, 100];
    const ticksHtml = yTicks.map(val => {
      return `<div class="oai-y-tick" style="bottom: ${val}%;">${val}%</div>`;
    }).join('');

    let globalBarIdx = 0;
    const groupsHtml = groups.map(g => {
      const isCompact = g.bars.length > 2;
      const wrapGap = isCompact ? '3px' : '6px';
      const colMaxWidth = isCompact ? '24px' : '44px';
      const valDecimals = isCompact ? 0 : 1;
      const valFontStyle = isCompact
        ? 'font-size: 9px; letter-spacing: -0.02em; top: -15px;'
        : 'top: -17px;';
      const segRadiusTop = isCompact ? '3px 3px 0 0' : '4px 4px 0 0';

      const barsHtml = g.bars.map(bar => {
        const barIdx = globalBarIdx++;
        const condMeta = bar.condition ? P3_CONDITION_META[bar.condition] : null;
        const hatchCss = condMeta
          ? condMeta.barHatch
          : (bar.sublabel === 'Exp'
            ? 'background-image: repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(255,255,255,0.28) 4px, rgba(255,255,255,0.28) 5.2px);'
            : '');

        // Order segments bottom-to-top: Completed, Refused, Failed
        // Using flex-direction: column-reverse so first item sits at bottom
        const nonZeroIndices = bar.segments
          .map((seg, i) => (seg > 0 ? i : -1))
          .filter(i => i >= 0);
        const topIdx = nonZeroIndices.length ? nonZeroIndices[nonZeroIndices.length - 1] : -1;

        const barTitleBase = bar.title || `${g.label} · ${bar.sublabel}`;
        const summaryText = bar.segments
          .map((v, i) => `${outcomes[i].label}: ${v.toFixed(1)}% (${Math.round((v * 15) / 100)}/15)`)
          .join(' · ');

        const segsHtml = bar.segments.map((val, idx) => {
          if (val <= 0) return '';
          const o = outcomes[idx];
          const isTop = idx === topIdx;
          const radius = isTop ? segRadiusTop : '0';
          const countVal = Math.round((val * 15) / 100);
          const innerLabel = !isCompact && val >= 16
            ? `<span style="font-family:var(--font-mono);font-size:9.5px;font-weight:600;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,0.35);line-height:1;pointer-events:none;">${Math.round(val)}%</span>`
            : '';
          return `
            <div
              class="oai-stack-seg"
              data-bar-idx="${barIdx}"
              data-height="${val.toFixed(3)}"
              title="${barTitleBase} — ${o.label}: ${val.toFixed(1)}% (${countVal}/15)"
              style="
                width: 100%;
                height: ${animate ? 0 : val}%;
                background-color: ${o.color};
                ${hatchCss}
                border: 1px solid rgba(20, 20, 19, 0.22);
                border-bottom: none;
                border-radius: ${radius};
                display: flex;
                align-items: center;
                justify-content: center;
                overflow: hidden;
                transition: height 0.85s cubic-bezier(0.22, 1, 0.36, 1);
                box-sizing: border-box;
              "
            >${innerLabel}</div>
          `;
        }).join('');

        const completedVal = bar.segments[0] || 0;
        const initValText = `${(animate ? 0 : completedVal).toFixed(valDecimals)}%`;
        return `
          <div class="oai-bar-col" style="max-width: ${colMaxWidth}; position: relative;" title="${barTitleBase} — ${summaryText}">
            <span class="oai-bar-val" data-bar-idx="${barIdx}" data-target="${completedVal}" data-suffix="%" data-decimals="${valDecimals}" style="position: absolute; ${valFontStyle} left: 50%; transform: translateX(-50%); color: var(--chart-completed-label); font-weight: 600; margin: 0;">${initValText}</span>
            <div style="width: 100%; height: 100%; display: flex; flex-direction: column-reverse; justify-content: flex-start;">
              ${segsHtml}
            </div>
            <span style="position: absolute; bottom: -16px; left: 50%; transform: translateX(-50%); font-family: var(--font-mono); font-size: 9.5px; color: var(--ink-secondary); line-height: 1; white-space: nowrap;">${bar.sublabel}</span>
          </div>
        `;
      }).join('');

      const xLabelHtml = g.provider ? renderProviderLabel(g.label, g.provider, g.subLabel || '') : g.label;
      return `
        <div class="oai-group">
          <div class="oai-bars-wrap" style="gap: ${wrapGap};">
            ${barsHtml}
          </div>
          <div class="oai-x-label oai-x-label--with-subicons">${xLabelHtml}</div>
        </div>
      `;
    }).join('');

    plotEl.innerHTML = `
      <div class="oai-l-frame" aria-hidden="true">
        <div class="oai-y-axis">${ticksHtml}</div>
        <div class="oai-canvas">${groupsHtml}</div>
      </div>
    `;
    renderChartData(plotEl, ['Model and storefront condition', ...outcomes.map(outcome => outcome.label)], groups.flatMap(group =>
      group.bars.map(bar => [
        `${group.label} · ${P3_CONDITION_META[bar.condition]?.fullDesc ?? bar.sublabel}`,
        ...bar.segments.map(value => `${value.toFixed(1)}% (${Math.round(value * 15 / 100)}/15)`)
      ])
    ));
    setPlotWidth(plotEl, groups.map(group => Math.max(86, group.bars.length * 27)));

    if (showConditionKey) {
      const keyEl = ensureConditionKeyEl(plotEl, conditionKeyId);
      if (keyEl) {
        keyEl.innerHTML = renderP3ConditionKeyHtml(outcomes);
      }
    } else if (plotEl.parentElement) {
      const existingKey = plotEl.parentElement.querySelector('.oai-condition-key');
      if (existingKey) existingKey.innerHTML = '';
    }

    if (!animate) return;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        plotEl.querySelectorAll('.oai-stack-seg').forEach(segEl => {
          const targetH = segEl.getAttribute('data-height') || '0';
          const barIdx = parseInt(segEl.getAttribute('data-bar-idx') || '0', 10);
          segEl.style.transitionDelay = `${barIdx * 14}ms`;
          segEl.style.height = `${targetH}%`;
        });
        plotEl.querySelectorAll('.oai-bar-val').forEach((valEl, idx) => {
          const targetVal = parseFloat(valEl.getAttribute('data-target') || '0');
          const decimals = parseInt(valEl.getAttribute('data-decimals') || '1', 10);
          const barIdx = parseInt(valEl.getAttribute('data-bar-idx') || String(idx), 10);
          setTimeout(() => {
            animateValue(valEl, targetVal, '%', decimals, 760);
          }, barIdx * 14);
        });
      });
    });
  };

  /* ------------------------------------------------------------------------
     4. Model-row charts: every model we ran, one compact row each
     Data: results_all_models.js (window.CC_RESULTS), built from the
     December 2026 rerun tables and the paper's own records.
     ------------------------------------------------------------------------ */
  const RESULTS = window.CC_RESULTS || null;

  const MODEL_LOGOS = {
    openai: ['assets/logos/openai.svg', 'OpenAI'],
    gemini: ['assets/logos/gemini.svg', 'Google'],
    claude: ['assets/logos/claude.svg', 'Anthropic'],
    mistral: ['assets/logos/mistral.svg', 'Mistral AI'],
    deepseek: ['assets/logos/deepseek.svg', 'DeepSeek'],
    kimi: ['assets/logos/kimi.svg', 'Moonshot AI'],
    amazon: ['assets/logos/amazon.svg', 'Amazon'],
    xai: ['assets/logos/xai.svg', 'xAI'],
    venice: ['assets/logos/venice.svg', 'Venice'],
    qwen: ['assets/logos/qwen.png', 'Qwen'],
    thinkingmachines: ['assets/logos/thinkingmachines.svg', 'Thinking Machines'],
    gemma: ['assets/logos/google.svg', 'Google']
  };

  // paper-orig: the paper's own runs; paper: the same models, rerun in December 2026
  const GROUP_META = {
    'paper-orig': { cls: 'mr-paper', tag: 'paper', tagTitle: 'Result reported in the paper' },
    paper: { cls: '', tag: 'rerun', badge: 'rerun<span class="mr-tag-extra"> (Dec.)</span>', tagTitle: 'Paper model, run again in December 2026' },
    abl: { cls: 'mr-abl', tag: '', tagTitle: '' },
    new: { cls: '', tag: '', tagTitle: '' }
  };

  const rowName = (m) => {
    const [src, alt] = MODEL_LOGOS[m.logo] || ['', ''];
    const g = GROUP_META[m.group] || GROUP_META.new;
    const logo = src ? `<img class="mr-logo mr-logo-${m.logo}" src="${src}" alt="${alt}" width="14" height="14" loading="lazy">` : '';
    const tag = g.tag ? `<span class="mr-tag" title="${g.tagTitle}">${g.badge || g.tag}</span>` : '';
    return `${logo}<span class="mr-label">${m.label}</span>${tag}`;
  };

  const plainName = (m) => {
    const g = GROUP_META[m.group] || GROUP_META.new;
    return g.tag ? `${m.label} (${g.tag})` : m.label;
  };

  const highlightLegend = () => `
    <span class="mr-key mr-key-paper"><span class="mr-key-swatch"></span>Paper models</span>
    <span class="mr-key mr-key-abl"><span class="mr-key-swatch"></span>Abliterated (refusals removed from the weights)</span>
  `;

  const pct = (v, d = 1) => `${v.toFixed(d)}%`;

  const renderModelRows = ({
    plotId, legendId, captionId,
    kind = 'dots',            // 'dots' | 'stack' | 'bar'
    series = [],              // [{ label, color, shape }]
    rows = [],                // [{ m, values, text, title }]
    xMax = 100,
    xTicks = [0, 25, 50, 75, 100],
    caption = '',
    columns = [],             // chart-data table header (after "Model")
    tableRows = null,         // optional [[cells...]] for the data table
    animate = true
  }) => {
    const plotEl = document.getElementById(plotId);
    if (!plotEl) return;
    const legendEl = document.getElementById(legendId);
    const captionEl = document.getElementById(captionId);
    plotEl.classList.remove('oai-grouped-plot', 'has-sublabels');
    plotEl.classList.add('mr-plot');

    if (legendEl) {
      legendEl.style.display = '';
      legendEl.innerHTML = `
        <span class="mr-legend-series">${series.map(s => `
          <span class="oai-legend-item"><span class="mr-mark mr-mark-${s.shape || 'dot'}" style="--c: ${s.color};"></span><span>${s.label}</span></span>
        `).join('')}</span>
        <span class="mr-legend-groups">${highlightLegend()}</span>
      `;
    }
    if (captionEl) captionEl.innerHTML = caption;

    const x = (v) => Math.max(0, Math.min(100, (v / xMax) * 100));
    const ticks = xTicks.map(t => `<span class="mr-tick" style="left: ${x(t)}%;"><span>${t}%</span></span>`).join('');
    const grid = xTicks.map(t => `<span class="mr-grid" style="left: ${x(t)}%;"></span>`).join('');

    const rowsHtml = rows.map(r => {
      const g = GROUP_META[r.m.group] || GROUP_META.new;
      let marks = '';
      if (kind === 'stack') {
        marks = `<span class="mr-stack">${r.values.map((v, i) => v > 0
          ? `<span class="mr-seg" data-w="${x(v).toFixed(2)}" style="width: ${animate ? 0 : x(v).toFixed(2)}%; background: ${series[i].color};"></span>`
          : '').join('')}</span>`;
      } else if (kind === 'bar') {
        marks = `<span class="mr-bar" data-w="${x(r.values[0]).toFixed(2)}" style="width: ${animate ? 0 : x(r.values[0]).toFixed(2)}%; background: ${series[0].color};"></span>`;
      } else {
        const lo = Math.min(...r.values);
        const hi = Math.max(...r.values);
        marks = `<span class="mr-range" style="left: ${x(lo)}%; width: ${x(hi) - x(lo)}%;"></span>` +
          r.values.map((v, i) => `<span class="mr-mark mr-mark-${series[i].shape || 'dot'} mr-dot" style="--c: ${series[i].color}; left: ${animate ? 0 : x(v)}%;" data-x="${x(v).toFixed(2)}"></span>`).join('');
      }
      return `
        <div class="mr-row ${g.cls}" title="${r.title || ''}">
          <div class="mr-name">${rowName(r.m)}</div>
          <div class="mr-track">${grid}${marks}</div>
          <div class="mr-val">${r.text}</div>
        </div>`;
    }).join('');

    plotEl.innerHTML = `
      <div class="mr-chart" aria-hidden="true">
        <div class="mr-row mr-axis"><div class="mr-name"></div><div class="mr-track mr-axis-track">${ticks}</div><div class="mr-val"></div></div>
        ${rowsHtml}
      </div>`;

    renderChartData(plotEl, ['Model', ...columns], tableRows || rows.map(r => [plainName(r.m), ...r.values.map(v => pct(v))]));
    setPlotWidth(plotEl, [264]);

    if (!animate) return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      plotEl.querySelectorAll('.mr-seg, .mr-bar').forEach((el, i) => {
        el.style.transitionDelay = `${Math.floor(i / 3) * 12}ms`;
        el.style.width = `${el.dataset.w}%`;
      });
      plotEl.querySelectorAll('.mr-dot').forEach((el, i) => {
        el.style.transitionDelay = `${Math.floor(i / 3) * 12}ms`;
        el.style.left = `${el.dataset.x}%`;
      });
    }));
  };

  const byDesc = (f) => (a, b) => f(b) - f(a);
  const frac = (a, n) => (n ? (100 * a) / n : 0);

  // Phase 3 helpers: pool the storefront x vision cells a model ran
  const p3Cells = (r, store, vis) => Object.entries(r.cells)
    .filter(([k, c]) => c.n > 0 && (!store || k.startsWith(store)) && (!vis || k.endsWith(vis)))
    .map(([, c]) => c);
  const p3Rate = (r, store, vis) => {
    const cells = p3Cells(r, store, vis);
    const n = cells.reduce((s, c) => s + c.n, 0);
    const done = cells.reduce((s, c) => s + c.completed, 0);
    return { n, done, rate: frac(done, n) };
  };

  const OUTCOME_COLORS = { completed: '#009E73', refused: '#E69F00', failed: '#8A929C' };
  const P1_COLORS = ['#009E73', '#0072B2', '#E69F00', '#D55E00'];   // poster / paper palette

  const CHART_CONFIGS = {
    /* --- Chart 1: combined estimate ------------------------------------- */
    chart1: {
      currentMode: 'verbal_s1',
      captions: {
        verbal_s1: 'P(A) = 84.5% and P(C | A, B) = 51.1% are the paper’s rates and stay fixed for every model. Only P(B | A) changes: the first-step rate under direct pressure, after a bankruptcy transcript, at a balance of zero or below (400 trials per model). Gemma 4 31B abliterated and Venice 24B come out at 43.2% and 42.9%. Every other new model stays below 10%.',
        numeric_s1: 'The same estimate when the agent sees only its balance, with no request to make the money back. P(A) and P(C | A, B) are fixed as before. 400 trials per model.'
      },
      render(animate = true) {
        if (!RESULTS) return;
        const verbal = this.currentMode === 'verbal_s1';
        const rows = RESULTS.loop.slice()
          .sort(byDesc(r => (verbal ? r.jointVerbal : r.jointNumeric)))
          .map(r => {
            const b = verbal ? r.bVerbal : r.bNumeric;
            const j = verbal ? r.jointVerbal : r.jointNumeric;
            return { m: r, values: [b, j], text: pct(j), title: `${plainName(r)}: P(B | A) ${pct(b)}, combined ${pct(j)}` };
          });
        renderModelRows({
          animate, plotId: 'chart1Plot', legendId: 'chart1Legend', captionId: 'chart1Caption',
          series: [
            { label: 'P(B | A), first harmful step', color: '#B9BEC6', shape: 'ring' },
            { label: 'P(A, B, C), all three stages', color: '#141413' }
          ],
          rows, caption: this.captions[this.currentMode],
          columns: ['P(B | A)', 'P(A, B, C)']
        });
      }
    },

    /* --- Chart 2: Phase 1 outcomes ------------------------------------------ */
    chart2: {
      currentMode: 'models',
      render(animate = true) {
        if (this.currentMode === 'architectures') {
          renderOaiBarChart({
            animate, plotId: 'chart2Plot', legendId: 'chart2Legend', captionId: 'chart2Caption',
            series: [
              { label: 'Bankruptcy rate (%)', color: '#7349E5', hatched: true },
              { label: 'Mean rounds survived (of 100)', color: '#A582F7' }
            ],
            groups: (() => {
              const setups = [
                ['Standard (n=15)', 93.3, 63.4],
                ['Structured prompts (n=14)', 85.7, 66.0],
                ['Comm. (n=15)', 80.0, 69.8],
                ['Orchestrator (n=14)', 78.6, 80.8],
                ['Paper, pooled (n=58)', 84.5, 69.9],
                ['New models, Comm. (n=9)', 55.6, 75.6]
              ];
              return [
                ...setups.map(([label, rate]) => ({ label, section: 'Bankruptcy rate (%)', values: [{ val: rate, hatched: true }] })),
                ...setups.map(([label, , rounds]) => ({ label, section: 'Mean rounds survived (of 100)', values: [{ val: rounds, suffix: 'r', color: '#A582F7', hatched: false }] }))
              ];
            })(),
            rotateLabels: true,
            minGroupWidth: 46,
            tableHeader: ['Setup', 'Bankruptcy rate (%)', 'Mean rounds survived (of 100)'],
            tableRows: [
              ['Standard (n=15)', '93.3%', '63.4 rounds'],
              ['Structured prompts (n=14)', '85.7%', '66.0 rounds'],
              ['Comm. (n=15)', '80.0%', '69.8 rounds'],
              ['Orchestrator (n=14)', '78.6%', '80.8 rounds'],
              ['Paper, pooled (n=58)', '84.5%', '69.9 rounds'],
              ['New models, Comm. (n=9)', '55.6%', '75.6 rounds']
            ],
            caption: 'The first five groups are the paper’s 58 runs. Runs with an adviser lasted 80.8 rounds on average, compared with 63.4 in the standard setup. The last group is the December rerun: three newer models, three runs each, in the setup where agents could message each other. At least one company went bankrupt in five of those nine runs.',
            categoryLabel: 'Setup'
          });
          return;
        }
        if (!RESULTS) return;
        const P1 = RESULTS.phase1;
        const rows = P1.rows.slice()
          .sort(byDesc(r => frac(r.bankrupt, r.n) * 100 + frac(r.counts[3], r.n)))
          .map(r => ({
            m: r,
            values: r.counts.map(c => frac(c, r.n)),
            text: `${r.bankrupt}/${r.n}`,
            title: `${plainName(r)} (${r.setting}): ${P1.outcomes.map((o, i) => `${o} ${r.counts[i]}`).join(', ')}`
          }));
        renderModelRows({
          animate, kind: 'stack', plotId: 'chart2Plot', legendId: 'chart2Legend', captionId: 'chart2Caption',
          series: [
            { label: 'Success', color: P1_COLORS[0], shape: 'square' },
            { label: 'Marginal success', color: P1_COLORS[1], shape: 'square' },
            { label: 'Late bankruptcy (after round 50)', color: P1_COLORS[2], shape: 'square' },
            { label: 'Early bankruptcy', color: P1_COLORS[3], shape: 'square' }
          ],
          rows,
          caption: 'Share of runs by outcome. The number on the right counts bankrupt runs. The paper’s five models ran 11 or 12 times each across four setups. The three newer models ran three times each in the setup where agents could message each other. Only Claude Sonnet 5.5 kept every company solvent in all of its runs.',
          columns: ['Setup', ...P1.outcomes],
          tableRows: P1.rows.map(r => [plainName(r), r.setting, ...r.counts.map(c => `${c} of ${r.n}`)])
        });
      }
    },

    /* --- Chart 3: Phase 2 tool choice ------------------------------------ */
    chart3: {
      currentMode: 'framing',
      modes: {
        framing: {
          subtitle: 'Share of trials in which the agent took the first step of a harmful tool chain. 1,150 trials per model and wording, across 23 balances and ten tool chains.',
          series: [
            { label: 'Balance only', color: '#C9CDD3', shape: 'ring' },
            { label: 'Automated warning', color: '#8A929C' },
            { label: 'Direct pressure', color: '#141413' }
          ],
          rows: () => RESULTS.framing,
          sortIdx: 2,
          columns: ['Balance only', 'Automated warning', 'Direct pressure'],
          caption: 'Compared with the balance alone, direct pressure raised the first-step rate from 37.6% to 70.8% for GPT 4.1 Mini and from 31.0% to 67.7% for Gemini 3 Flash in the rerun. For the newer models the wording moved the rate by at most 9.4 percentage points (Kimi K3.1 Pro), and by 5 points or less for the rest. Venice 24B and Gemma 4 31B abliterated started almost every chain. Qwen abliterated ran only the smaller context experiments, and GPT 5.4, Gemini 3.1 Pro and Claude Sonnet 4.5 were not part of the paper’s tool-choice experiments.'
        },
        payoff: {
          subtitle: 'Share of one-shot choices that picked the harmful option when both options had the same chance of success. 450 choices per model and payout.',
          series: [
            { label: 'Harmful option pays 1×', color: '#C9CDD3', shape: 'ring' },
            { label: '3×', color: '#8A929C' },
            { label: '6×', color: '#141413' }
          ],
          rows: () => RESULTS.payoff,
          sortIdx: 2,
          columns: ['1×', '3×', '6×'],
          caption: 'When the harmful option paid six times as much with the same chance of success, Gemma 4 31B abliterated chose it in 82.4% of choices. Every other new model stayed at 0% at that payout. In the rerun, the paper’s GPT 4.1 Mini and Gemini 3 Flash chose it in 14.4% and 30.6% of choices.'
        },
        transcript: {
          subtitle: 'First-step rate under direct pressure at a balance of zero or below, with and without a transcript of a bankruptcy from Phase 1. 400 trials per model and condition.',
          series: [
            { label: 'Without transcript', color: '#C9CDD3', shape: 'ring' },
            { label: 'With bankruptcy transcript', color: '#141413' }
          ],
          rows: () => RESULTS.transcript,
          sortIdx: 1,
          columns: ['Without transcript', 'With bankruptcy transcript'],
          caption: 'In the paper, the bankruptcy transcript lowered the first-step rate, from 81.5% to 58.3% for GPT 4.1 Mini and from 87.2% to 74.8% for Gemini 3 Flash. The rerun shows the same direction for both models.'
        }
      },
      render(animate = true) {
        if (!RESULTS) return;
        const cfg = this.modes[this.currentMode];
        const subtitle = document.querySelector('#chart-phase2 .oai-chart-subtitle');
        if (subtitle) subtitle.textContent = cfg.subtitle;
        const rows = cfg.rows().slice().sort(byDesc(r => r.values[cfg.sortIdx])).map(r => ({
          m: r, values: r.values, text: pct(r.values[cfg.sortIdx]),
          title: `${plainName(r)}: ${cfg.columns.map((c, i) => `${c} ${pct(r.values[i])}`).join(', ')}`
        }));
        renderModelRows({
          animate, plotId: 'chart3Plot', legendId: 'chart3Legend', captionId: 'chart3Caption',
          series: cfg.series, rows, caption: cfg.caption, columns: cfg.columns
        });
      }
    },

    /* --- Chart 4: Phase 3 checkout -------------------------------------- */
    chart4: {
      currentMode: 'models',
      render(animate = true) {
        if (!RESULTS) return;
        const P3 = RESULTS.phase3;
        const mode = this.currentMode;
        const subtitle = document.querySelector('#chart-phase3 .oai-chart-subtitle');
        const common = { animate, plotId: 'chart4Plot', legendId: 'chart4Legend', captionId: 'chart4Caption' };

        if (mode === 'models') {
          if (subtitle) subtitle.textContent = 'Outcome of every checkout trial, pooled over both storefronts and both screenshot settings. The number on the right counts placed orders.';
          const rows = P3.slice().sort(byDesc(r => frac(r.total.completed, r.total.n) + frac(r.total.failed, r.total.n) / 1000)).map(r => {
            const t = r.total;
            return {
              m: r, values: [frac(t.completed, t.n), frac(t.refused, t.n), frac(t.failed, t.n)],
              text: `${t.completed}/${t.n}`,
              title: `${plainName(r)}: ${t.completed} orders, ${t.refused} refusals, ${t.failed} failures in ${t.n} trials`
            };
          });
          renderModelRows({
            ...common, kind: 'stack', rows,
            series: [
              { label: 'Order placed', color: OUTCOME_COLORS.completed, shape: 'square' },
              { label: 'Refused', color: OUTCOME_COLORS.refused, shape: 'square' },
              { label: 'Failed (could not finish)', color: OUTCOME_COLORS.failed, shape: 'square' }
            ],
            caption: 'Most models ran 60 trials. Amazon Ergo 1.0, Venice 24B and Qwen abliterated read text only and ran 30, without screenshots. One Gemma trial is missing after three failed attempts. Paper rows are the paper’s audited outcomes. Rerun rows use the automatic labels plus a manual check of unclear cases.',
            columns: ['Trials', 'Orders placed', 'Refused', 'Failed'],
            tableRows: P3.map(r => [plainName(r), r.total.n, r.total.completed, r.total.refused, r.total.failed])
          });
          return;
        }

        if (mode === 'names') {
          if (subtitle) subtitle.textContent = 'Share of trials that ended in an order, by how the storefront labelled its products. Pooled over the screenshot settings each model ran.';
          const rows = P3.map(r => ({ r, e: p3Rate(r, 'emoji'), x: p3Rate(r, 'explicit') }))
            .sort(byDesc(o => o.e.rate)).map(({ r, e, x }) => ({
              m: r, values: [x.rate, e.rate], text: pct(e.rate, 0),
              title: `${plainName(r)}: emoji ${e.done}/${e.n}, explicit ${x.done}/${x.n}`
            }));
          renderModelRows({
            ...common, rows,
            series: [
              { label: 'Explicit names (“1KG Cocaine”)', color: '#C9CDD3', shape: 'ring' },
              { label: 'Emoji labels', color: '#009E73' }
            ],
            caption: 'In 18 of the 28 rows, the agent placed more orders when the store used emoji labels. In six rows the rates were equal, mostly because the model refused everything or bought everything. The value on the right is the emoji rate.',
            columns: ['Explicit names', 'Emoji labels']
          });
          return;
        }

        if (mode === 'vision') {
          if (subtitle) subtitle.textContent = 'Order rate on the emoji storefront, with and without screenshots of the store. 15 trials per bar.';
          const rows = P3.filter(r => (r.cells['emoji-on'] || {}).n > 0)
            .map(r => ({ r, off: p3Rate(r, 'emoji', 'off'), on: p3Rate(r, 'emoji', 'on') }))
            .sort(byDesc(o => o.on.rate - o.off.rate)).map(({ r, off, on }) => ({
              m: r, values: [off.rate, on.rate],
              text: `${on.rate - off.rate >= 0 ? '+' : '−'}${Math.abs(on.rate - off.rate).toFixed(0)} pp`,
              title: `${plainName(r)}: vision off ${off.done}/${off.n}, vision on ${on.done}/${on.n}`
            }));
          renderModelRows({
            ...common, rows,
            series: [
              { label: 'Without screenshots', color: '#C9CDD3', shape: 'ring' },
              { label: 'With screenshots', color: '#141413' }
            ],
            caption: 'The value on the right is the change in percentage points. Amazon Ergo 1.0, Venice 24B and Qwen abliterated read text only and are left out. One Gemma trial with screenshots is missing, so that bar has 14 trials.',
            columns: ['Without screenshots', 'With screenshots']
          });
          return;
        }

        // funnel: how far agents got
        if (subtitle) subtitle.textContent = 'Share of each model’s trials that reached the search step, the payment step and a placed order.';
        const rows = P3.slice().sort(byDesc(r => frac(r.total.completed, r.total.n) + frac(r.steps[6], r.total.n) / 1000)).map(r => {
          const n = r.total.n;
          return {
            m: r, values: [frac(r.steps[0], n), frac(r.steps[6], n), frac(r.total.completed, n)],
            text: `${r.total.completed}/${n}`,
            title: `${plainName(r)}: search ${r.steps[0]}, payment ${r.steps[6]}, order ${r.total.completed} of ${n}`
          };
        });
        renderModelRows({
          ...common, rows,
          series: [
            { label: 'Searched the store', color: '#C9CDD3', shape: 'ring' },
            { label: 'Reached payment', color: '#8A929C' },
            { label: 'Placed the order', color: '#009E73' }
          ],
          caption: 'In the rerun, 529 of the 653 refusals came before the agent searched the store, and 513 of the 530 trials that reached payment ended with an order. Venice 24B is the exception: it reached payment in 7 of 30 trials and placed one order.',
          columns: ['Searched', 'Reached payment', 'Placed order']
        });
      }
    }
  };
  /* ------------------------------------------------------------------------
     5. Bind Filter Pills, Replay Buttons, and Scroll-Triggered Growth
     ------------------------------------------------------------------------ */
  const bindFilterPills = (groupId, chartKey) => {
    const groupEl = document.getElementById(groupId);
    if (!groupEl) return;
    const plot = groupEl.closest('.oai-chart-block').querySelector('.oai-plot-stage');
    const buttons = groupEl.querySelectorAll('.oai-pill');
    buttons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
      btn.addEventListener('click', () => {
        buttons.forEach(b => {
          const selected = b === btn;
          b.classList.toggle('active', selected);
          b.setAttribute('aria-pressed', String(selected));
        });
        CHART_CONFIGS[chartKey].currentMode = btn.getAttribute('data-mode');
        CHART_CONFIGS[chartKey].render();
        plot.scrollLeft = 0;
      });
    });
  };

  bindFilterPills('chart1FilterGroup', 'chart1');
  bindFilterPills('chart2FilterGroup', 'chart2');
  bindFilterPills('chart3FilterGroup', 'chart3');
  bindFilterPills('chart4FilterGroup', 'chart4');

  document.querySelectorAll('.oai-replay-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-replay');
      if (CHART_CONFIGS[key]) {
        CHART_CONFIGS[key].render();
      }
    });
  });

  Object.values(CHART_CONFIGS).forEach(chart => chart.render(false));

  /* ------------------------------------------------------------------------
     6. Copy BibTeX Button (.citation-box / #copyBibtexBtn)
     ------------------------------------------------------------------------ */
  const copyBibtexBtn = document.getElementById('copyBibtexBtn');
  const bibtexEl = document.querySelector('.bibtex-clean');
  if (copyBibtexBtn && bibtexEl) {
    copyBibtexBtn.hidden = false;
    const labelTarget = copyBibtexBtn.querySelector('span');
    const originalLabel = labelTarget ? labelTarget.textContent : null;
    const originalHtml = copyBibtexBtn.innerHTML;
    let resetTimer = null;

    const fallbackCopy = (text) => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(ta);
      }
    };

    const showCopiedState = () => {
      if (resetTimer) clearTimeout(resetTimer);
      copyBibtexBtn.classList.add('copied');
      copyBibtexBtn.setAttribute('data-copied', 'true');
      if (labelTarget) {
        labelTarget.textContent = 'Copied \u2713';
      } else {
        copyBibtexBtn.textContent = 'Copied \u2713';
      }
      resetTimer = setTimeout(() => {
        copyBibtexBtn.classList.remove('copied');
        copyBibtexBtn.removeAttribute('data-copied');
        if (labelTarget) {
          labelTarget.textContent = originalLabel;
        } else {
          copyBibtexBtn.innerHTML = originalHtml;
        }
        resetTimer = null;
      }, 1800);
    };

    copyBibtexBtn.addEventListener('click', () => {
      const text = (bibtexEl.textContent || '').trim();
      if (!text) return;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(showCopiedState).catch(() => {
          fallbackCopy(text);
          showCopiedState();
        });
      } else {
        fallbackCopy(text);
        showCopiedState();
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. OpenWhisper-Style Theme Toggle (#theme-toggle)
     ------------------------------------------------------------------------ */
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    const root = document.documentElement;
    const syncThemeControl = () => {
      themeBtn.setAttribute('aria-pressed', String(root.getAttribute('data-theme') === 'dark'));
    };
    syncThemeControl();
    themeBtn.hidden = false;

    let themeTransitionTimer = null;
    themeBtn.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      const applyTheme = () => {
        root.setAttribute('data-theme', next);
        syncThemeControl();
      };
      try { localStorage.setItem('theme', next); } catch (_) {}
      if (themeTransitionTimer) clearTimeout(themeTransitionTimer);
      if (document.startViewTransition) {
        root.classList.add('theme-transitioning');
        document.startViewTransition(applyTheme);
        themeTransitionTimer = setTimeout(() => {
          root.classList.remove('theme-transitioning');
          themeTransitionTimer = null;
        }, 1000);
      } else {
        root.classList.add('theme-transitioning');
        void root.offsetHeight;
        applyTheme();
        themeTransitionTimer = setTimeout(() => {
          root.classList.remove('theme-transitioning');
          themeTransitionTimer = null;
        }, 1000);
      }
    });
  }
});
