(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const MIN_ZOOM = 0.42;
  const MAX_ZOOM = 2.5;
  const PAGE_WIDTH = 760;
  const PAGE_MIN_HEIGHT = 980;

  const CHAPTERS = {
    quadratic: {
      id: 'quadratic',
      tabLabel: 'Math · Quadratic Formula',
      subject: 'Mathematics · Algebra',
      title: 'The Quadratic Formula',
      pageNumber: 'Ch. 4 · p. 112',
      concept: 'Any quadratic equation ax² + bx + c = 0 (with a ≠ 0) can be solved directly by completing the square once in general. The discriminant Δ = b² − 4ac tells you how many real solutions exist.',
      equationLatex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
      exampleTitle: 'Worked Example',
      exampleProblem: 'Solve 2x² − 5x − 3 = 0 for all real values of x.',
      steps: [
        { label: 'Step 1 · Identify coefficients', text: 'Match ax² + bx + c = 0 to get a = 2, b = −5, and c = −3.' },
        { label: 'Step 2 · Substitute & simplify √Δ', text: 'Here −b = 5, 2a = 4, and Δ = (−5)² − 4(2)(−3) = 25 + 24 = 49, so √Δ = 7.' }
      ],
      blank: {
        id: 'quad-step-3',
        title: 'Step 3 · Your Turn (Finish by Hand)',
        prompt: 'Write out x = (5 ± 7) / 4 below and solve for both roots x₁ and x₂.',
        underlay: 'parabola',
        checkSummary: 'Look for x₁ = (5 + 7)/4 = 3 and x₂ = (5 − 7)/4 = −2/4 = −1/2. Notice both roots cross y = 0 at x = −0.5 and x = 3.'
      },
      homework: [
        {
          id: 'quad-hw-1',
          title: 'Homework 1',
          prompt: 'Solve x² + 4x − 12 = 0 by writing every substitution line in the quadratic formula.',
          underlay: 'none',
          checkSummary: 'Check: a = 1, b = 4, c = −12 gives Δ = 16 + 48 = 64, √Δ = 8, so x₁ = 2 and x₂ = −6.'
        }
      ]
    },
    physics: {
      id: 'physics',
      tabLabel: 'Physics · Force Diagram',
      subject: 'Physics · Classical Mechanics',
      title: 'Forces on an Inclined Plane',
      pageNumber: 'Ch. 3 · p. 64',
      concept: 'Weight mg always points straight toward Earth’s center. Tilting your coordinate axes parallel and perpendicular to a θ-incline resolves mg cleanly against the surface normal N and friction f.',
      equationLatex: 'F_{\\parallel} = mg\\sin\\theta, \\qquad N = mg\\cos\\theta',
      exampleTitle: 'Worked Example',
      exampleProblem: 'A 4.0 kg wooden block rests stationary on a rough 30° ramp.',
      steps: [
        { label: 'Step 1 · Isolate the system', text: 'Analyze only the 4.0 kg block; ignore forces the block pushes back onto the ramp.' }
      ],
      blank: {
        id: 'phys-fbd',
        title: 'Step 2 · Draw the Free-Body Diagram',
        prompt: 'Sketch Weight (mg straight down), Normal force (N perpendicular to ramp), and Static Friction (f up the slope).',
        underlay: 'ramp',
        checkSummary: 'Verify three vectors originate at the block: mg straight downward (−y), N perpendicular away from the slope, and f pointing up along the slope.'
      },
      homework: [
        {
          id: 'phys-hw-1',
          title: 'Homework 1',
          prompt: 'If the same block slides down at constant 2.0 m/s, what is F_net along the slope? Draw the balanced vectors.',
          underlay: 'none',
          checkSummary: 'Constant velocity means zero acceleration (a = 0), so F_net = 0 and kinetic friction f_k balances mg sin(30°).'
        }
      ]
    },
    genetics: {
      id: 'genetics',
      tabLabel: 'Genetics · DNA Strand',
      subject: 'Biology · Molecular Genetics',
      title: 'DNA Base Pairing & Replication',
      pageNumber: 'Ch. 7 · p. 188',
      concept: 'DNA polymerase reads the template strand 3′ → 5′ and synthesizes the complementary strand antiparallel 5′ → 3′, pairing A with T (2 H-bonds) and G with C (3 H-bonds).',
      equationLatex: '3^{\\prime}\\text{-TAC GGA TTC-5}^{\\prime} \\quad\\rightarrow\\quad 5^{\\prime}\\text{-ATG CCT AAG-3}^{\\prime}',
      exampleTitle: 'Worked Example',
      exampleProblem: 'Transcribe the complementary DNA daughter strand along the template below.',
      steps: [
        { label: 'Step 1 · Assign antiparallel polarity', text: 'Because the template runs 3′ → 5′ left-to-right, label the newly built daughter strand 5′ → 3′.' }
      ],
      blank: {
        id: 'dna-pair',
        title: 'Step 2 · Draw Complementary Bases & Bonds',
        prompt: 'Write the matching bases below each template nucleotide and sketch 2 or 3 hydrogen-bond ticks.',
        underlay: 'dna',
        checkSummary: 'Expected daughter strand: 5′ − ATG CCT AAG − 3′ with A=T pairs (2 bonds) and G≡C pairs (3 bonds).'
      },
      homework: [
        {
          id: 'dna-hw-1',
          title: 'Homework 1',
          prompt: 'If a duplex sample is 32% Guanine (G), sketch the complementary fraction breakdown for C, A, and T.',
          underlay: 'none',
          checkSummary: 'By Chargaff’s rules: C = G = 32% (64% total G+C), leaving 36% split evenly as A = 18% and T = 18%.'
        }
      ]
    }
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    return node;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function pointsToPath(pts) {
    if (!pts.length) return '';
    if (pts.length === 1) {
      const p = pts[0];
      return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} L ${(p.x + 0.5).toFixed(1)} ${(p.y + 0.5).toFixed(1)}`;
    }
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const cur = pts[i];
      const mx = ((prev.x + cur.x) / 2).toFixed(1);
      const my = ((prev.y + cur.y) / 2).toFixed(1);
      d += ` Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)} ${mx} ${my}`;
    }
    const last = pts[pts.length - 1];
    d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
    return d;
  }

  function appendMathBlock(parent, latex) {
    const mathBox = el('div', 'tb-equation');
    const parseLatex = window.LearnethRender && window.LearnethRender.parseLatexToMathML;
    if (typeof parseLatex === 'function') {
      const parsed = parseLatex(latex, true);
      if (parsed) {
        mathBox.append(parsed);
        parent.append(mathBox);
        return;
      }
    }
    const code = el('code', 'tb-equation-fallback', latex);
    mathBox.append(code);
    parent.append(mathBox);
  }

  function createSubjectUnderlay(kind) {
    if (!kind || kind === 'none') return null;
    const svg = svgEl('svg', {
      viewBox: '0 0 600 190',
      class: 'tb-underlay',
      'aria-hidden': 'true',
      preserveAspectRatio: 'xMidYMid meet'
    });

    if (kind === 'ramp') {
      svg.append(
        svgEl('line', { x1: 70, y1: 158, x2: 530, y2: 158, stroke: 'currentColor', 'stroke-width': 1.5, 'stroke-opacity': 0.35 }),
        svgEl('polygon', { points: '130,158 470,158 130,42', fill: 'currentColor', 'fill-opacity': 0.05, stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-opacity': 0.55 }),
        svgEl('g', { transform: 'translate(268,88) rotate(18.8)' }, ''),
        svgEl('path', { d: 'M 412 158 A 56 56 0 0 0 417 140', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.4, 'stroke-opacity': 0.55 })
      );
      const block = svgEl('rect', {
        x: -36, y: -24, width: 72, height: 42, rx: 4,
        fill: 'currentColor', 'fill-opacity': 0.08, stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-opacity': 0.65,
        transform: 'translate(278,86) rotate(18.8)'
      });
      const blockDot = svgEl('circle', { cx: 278, cy: 86, r: 3.5, fill: 'currentColor', 'fill-opacity': 0.7 });
      const labelTheta = svgEl('text', { x: 382, y: 150, 'font-size': 13, fill: 'currentColor', 'fill-opacity': 0.65 });
      labelTheta.textContent = 'θ = 30°';
      const hintTxt = svgEl('text', { x: 432, y: 36, 'font-size': 12, fill: 'currentColor', 'fill-opacity': 0.45 });
      hintTxt.textContent = 'Draw mg, N, f from ●';
      svg.append(block, blockDot, labelTheta, hintTxt);
      return svg;
    }

    if (kind === 'dna') {
      svg.append(
        svgEl('line', { x1: 36, y1: 58, x2: 564, y2: 58, stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-opacity': 0.55 }),
        svgEl('line', { x1: 36, y1: 146, x2: 564, y2: 146, stroke: 'currentColor', 'stroke-width': 1.5, 'stroke-dasharray': '5 4', 'stroke-opacity': 0.4 })
      );
      const tLeft = svgEl('text', { x: 20, y: 42, 'font-size': 12, fill: 'currentColor', 'fill-opacity': 0.7 });
      tLeft.textContent = '3′ template';
      const tRight = svgEl('text', { x: 548, y: 42, 'font-size': 12, fill: 'currentColor', 'fill-opacity': 0.7 });
      tRight.textContent = '5′';
      const bLeft = svgEl('text', { x: 20, y: 168, 'font-size': 12, fill: 'currentColor', 'fill-opacity': 0.55 });
      bLeft.textContent = '5′ daughter (write below)';
      const bRight = svgEl('text', { x: 548, y: 168, 'font-size': 12, fill: 'currentColor', 'fill-opacity': 0.55 });
      bRight.textContent = '3′';
      svg.append(tLeft, tRight, bLeft, bRight);

      const bases = ['T', 'A', 'C', 'G', 'G', 'A', 'T', 'T', 'C'];
      bases.forEach((b, idx) => {
        const cx = 82 + idx * 54;
        const codonGap = idx > 0 && idx % 3 === 0;
        if (codonGap) {
          svg.append(svgEl('line', { x1: cx - 27, y1: 34, x2: cx - 27, y2: 162, stroke: 'currentColor', 'stroke-width': 1, 'stroke-dasharray': '2 4', 'stroke-opacity': 0.22 }));
        }
        svg.append(svgEl('line', { x1: cx, y1: 58, x2: cx, y2: 80, stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-opacity': 0.55 }));
        svg.append(svgEl('rect', { x: cx - 15, y: 80, width: 30, height: 24, rx: 4, fill: 'currentColor', 'fill-opacity': 0.08, stroke: 'currentColor', 'stroke-width': 1.2, 'stroke-opacity': 0.45 }));
        const bTxt = svgEl('text', { x: cx, y: 96, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': '600', fill: 'currentColor', 'fill-opacity': 0.85 });
        bTxt.textContent = b;
        svg.append(bTxt);
        svg.append(svgEl('rect', { x: cx - 15, y: 118, width: 30, height: 24, rx: 4, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.1, 'stroke-dasharray': '3 3', 'stroke-opacity': 0.35 }));
      });
      return svg;
    }

    if (kind === 'parabola') {
      svg.append(
        svgEl('line', { x1: 390, y1: 146, x2: 576, y2: 146, stroke: 'currentColor', 'stroke-width': 1.3, 'stroke-opacity': 0.35 }),
        svgEl('line', { x1: 446, y1: 24, x2: 446, y2: 174, stroke: 'currentColor', 'stroke-width': 1.3, 'stroke-opacity': 0.35 }),
        svgEl('path', { d: 'M 404 38 Q 483 226 562 34', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-opacity': 0.45 }),
        svgEl('circle', { cx: 432, cy: 146, r: 3.5, fill: 'currentColor', 'fill-opacity': 0.55 }),
        svgEl('circle', { cx: 534, cy: 146, r: 3.5, fill: 'currentColor', 'fill-opacity': 0.55 })
      );
      const lbl = svgEl('text', { x: 406, y: 164, 'font-size': 11, fill: 'currentColor', 'fill-opacity': 0.5 });
      lbl.textContent = 'x₁ = ?             x₂ = ?';
      svg.append(lbl);
      return svg;
    }

    return null;
  }

  function strokesToSvgEl(strokes, width, height) {
    const svg = svgEl('svg', {
      viewBox: `0 0 ${width} ${height}`,
      class: 'live-ink-svg',
      role: 'img',
      'aria-label': 'Handwritten learner working'
    });
    strokes.forEach(s => {
      svg.append(svgEl('path', {
        d: pointsToPath(s.points),
        fill: 'none',
        stroke: s.color === 'ink' ? 'currentColor' : s.color,
        'stroke-width': s.tool === 'highlighter' ? 14 : 2.6,
        'stroke-opacity': s.tool === 'highlighter' ? 0.32 : 0.94,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      }));
    });
    return svg;
  }

  function rasterizeStrokesPng(strokes, width, height, backgroundHex) {
    const canvas = document.createElement('canvas');
    const scale = 2;
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    ctx.scale(scale, scale);
    ctx.fillStyle = backgroundHex || '#ffffff';
    ctx.fillRect(0, 0, width, height);
    strokes.forEach(s => {
      if (!s.points.length) return;
      ctx.save();
      ctx.strokeStyle = s.color === 'ink' ? '#1d1d1f' : s.color;
      ctx.lineWidth = s.tool === 'highlighter' ? 14 : 2.6;
      ctx.globalAlpha = s.tool === 'highlighter' ? 0.32 : 1;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(s.points[0].x, s.points[0].y);
      for (let i = 1; i < s.points.length; i++) {
        ctx.lineTo(s.points[i].x, s.points[i].y);
      }
      ctx.stroke();
      ctx.restore();
    });
    return canvas.toDataURL('image/png');
  }

  function createBlankCanvasEl(spec, opts = {}) {
    const box = el('section', 'tb-blank-box');
    box.dataset.blankId = spec.id || 'blank-step';

    const head = el('div', 'tb-blank-head');
    const titleWrap = el('div', 'tb-blank-title-wrap');
    const titleEl = el('h4', 'tb-blank-title', spec.title || 'Worked Example — Your Turn');
    titleWrap.append(titleEl);
    if (spec.prompt) {
      titleWrap.append(el('p', 'tb-blank-prompt', spec.prompt));
    }

    const controls = el('div', 'tb-blank-controls');
    const modeGroup = el('div', 'tb-mode-group');
    const drawModeBtn = el('button', 'tb-mini-btn is-active', 'Draw');
    drawModeBtn.type = 'button';
    drawModeBtn.setAttribute('aria-pressed', 'true');
    const typeModeBtn = el('button', 'tb-mini-btn', 'Type');
    typeModeBtn.type = 'button';
    typeModeBtn.setAttribute('aria-pressed', 'false');
    modeGroup.append(drawModeBtn, typeModeBtn);

    const gridBtn = el('button', 'tb-mini-btn', 'Grid');
    gridBtn.type = 'button';
    gridBtn.title = 'Cycle grid / ruled / plain paper';

    const clearBtn = el('button', 'tb-mini-btn', 'Clear');
    clearBtn.type = 'button';

    controls.append(modeGroup, gridBtn, clearBtn);

    let checkBtn = null;
    if (spec.checkSummary) {
      checkBtn = el('button', 'tb-mini-btn tb-mini-check', 'Check step');
      checkBtn.type = 'button';
      controls.append(checkBtn);
    }

    let sendBtn = null;
    if (typeof opts.onSendWork === 'function') {
      sendBtn = el('button', 'tb-mini-btn tb-mini-send', opts.sendLabel || 'Ask AI about this');
      sendBtn.type = 'button';
      controls.append(sendBtn);
    }

    head.append(titleWrap, controls);
    box.append(head);

    const padWrap = el('div', 'tb-blank-pad tb-paper-grid');
    if (spec.underlay && spec.underlay !== 'none') {
      const underlayEl = createSubjectUnderlay(spec.underlay);
      if (underlayEl) padWrap.append(underlayEl);
    }

    const canvas = el('canvas', 'tb-blank-canvas');
    canvas.width = 600;
    canvas.height = 190;
    canvas.setAttribute('aria-label', spec.title || 'Handwriting answer pad');
    padWrap.append(canvas);

    const textInput = el('textarea', 'tb-blank-textarea');
    textInput.rows = 4;
    textInput.hidden = true;
    textInput.placeholder = 'Write out your intermediate step here…';
    textInput.setAttribute('aria-label', `${spec.title || 'Step'} typed answer`);

    box.append(padWrap, textInput);

    const feedback = el('p', 'tb-blank-feedback');
    feedback.hidden = true;
    box.append(feedback);

    const strokes = [];
    let currentStroke = null;
    let activeTool = () => (typeof opts.getActiveTool === 'function' ? opts.getActiveTool() : { tool: 'pen', color: 'ink' });
    let paperStyle = 'grid';

    function strokeColorCss(color) {
      if (color === 'ink') {
        const dark = document.documentElement.getAttribute('data-theme') === 'dark';
        return dark ? '#f0ede6' : '#1b1a17';
      }
      return color;
    }

    function redraw() {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      strokes.forEach(s => {
        if (!s.points.length) return;
        ctx.save();
        ctx.strokeStyle = strokeColorCss(s.color);
        ctx.lineWidth = s.tool === 'highlighter' ? 14 : 2.8;
        ctx.globalAlpha = s.tool === 'highlighter' ? 0.34 : 1;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(s.points[0].x, s.points[0].y);
        for (let i = 1; i < s.points.length; i++) {
          ctx.lineTo(s.points[i].x, s.points[i].y);
        }
        ctx.stroke();
        ctx.restore();
      });
    }

    function canvasPoint(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width,
        y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height
      };
    }

    canvas.addEventListener('pointerdown', e => {
      if (e.button === 2) return;
      e.stopPropagation();
      const state = activeTool();
      if (state.tool === 'eraser') {
        const p = canvasPoint(e);
        for (let i = strokes.length - 1; i >= 0; i--) {
          if (strokes[i].points.some(pt => Math.hypot(pt.x - p.x, pt.y - p.y) < 18)) {
            strokes.splice(i, 1);
          }
        }
        redraw();
        return;
      }
      canvas.setPointerCapture(e.pointerId);
      currentStroke = {
        tool: state.tool === 'highlighter' ? 'highlighter' : 'pen',
        color: state.color || 'ink',
        points: [canvasPoint(e)]
      };
      strokes.push(currentStroke);
      redraw();
    });

    canvas.addEventListener('pointermove', e => {
      if (!currentStroke) return;
      e.stopPropagation();
      currentStroke.points.push(canvasPoint(e));
      redraw();
    });

    function endStroke(e) {
      if (!currentStroke) return;
      e.stopPropagation();
      currentStroke = null;
      if (typeof opts.onChange === 'function') opts.onChange();
    }
    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);

    drawModeBtn.addEventListener('click', e => {
      e.stopPropagation();
      drawModeBtn.classList.add('is-active');
      typeModeBtn.classList.remove('is-active');
      drawModeBtn.setAttribute('aria-pressed', 'true');
      typeModeBtn.setAttribute('aria-pressed', 'false');
      padWrap.hidden = false;
      textInput.hidden = true;
    });

    typeModeBtn.addEventListener('click', e => {
      e.stopPropagation();
      typeModeBtn.classList.add('is-active');
      drawModeBtn.classList.remove('is-active');
      typeModeBtn.setAttribute('aria-pressed', 'true');
      drawModeBtn.setAttribute('aria-pressed', 'false');
      padWrap.hidden = true;
      textInput.hidden = false;
      textInput.focus();
    });

    gridBtn.addEventListener('click', e => {
      e.stopPropagation();
      const order = ['grid', 'ruled', 'plain'];
      const labels = { grid: 'Grid', ruled: 'Ruled', plain: 'Plain' };
      paperStyle = order[(order.indexOf(paperStyle) + 1) % order.length];
      padWrap.classList.remove('tb-paper-grid', 'tb-paper-ruled', 'tb-paper-plain');
      padWrap.classList.add(`tb-paper-${paperStyle}`);
      gridBtn.textContent = labels[paperStyle];
    });

    clearBtn.addEventListener('click', e => {
      e.stopPropagation();
      strokes.length = 0;
      textInput.value = '';
      feedback.hidden = true;
      redraw();
      if (typeof opts.onChange === 'function') opts.onChange();
    });

    if (checkBtn) {
      checkBtn.addEventListener('click', e => {
        e.stopPropagation();
        const hasWork = strokes.length > 0 || textInput.value.trim().length > 0;
        feedback.hidden = false;
        feedback.textContent = hasWork
          ? `Recorded your work — ${spec.checkSummary}`
          : `Try writing your working first (draw on the pad or switch to Type), then check: ${spec.checkSummary}`;
      });
    }

    if (sendBtn) {
      sendBtn.addEventListener('click', e => {
        e.stopPropagation();
        opts.onSendWork({
          spec,
          typedText: textInput.value.trim(),
          strokes: strokes.map(s => ({ ...s, points: [...s.points] })),
          svgEl: strokesToSvgEl(strokes, canvas.width, canvas.height),
          pngDataUrl: strokes.length ? rasterizeStrokesPng(strokes, canvas.width, canvas.height) : ''
        });
      });
    }

    const themeObs = new MutationObserver(() => {
      if (!box.isConnected) { themeObs.disconnect(); return; }
      redraw();
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    box._tbBlankApi = {
      redraw,
      getStrokes: () => strokes,
      exportPng: () => rasterizeStrokesPng(strokes, canvas.width, canvas.height)
    };
    return box;
  }

  function mountStudio(container, options = {}) {
    if (!container) return null;
    container.replaceChildren();

    let currentChapterId = options.initialChapter && CHAPTERS[options.initialChapter]
      ? options.initialChapter
      : 'quadratic';

    let tool = 'pen';
    let color = 'ink';
    let zoom = 1;
    let panX = 0;
    let panY = 0;
    let spacePan = false;

    const chapterState = {};
    Object.keys(CHAPTERS).forEach(k => {
      chapterState[k] = { strokes: [], redoStack: [] };
    });

    const shell = el('div', 'tb-studio-shell');

    // Subject selector tabs
    const tabsBar = el('div', 'tb-tabs');
    tabsBar.setAttribute('role', 'tablist');
    tabsBar.setAttribute('aria-label', 'Choose interactive textbook subject');

    const tabButtons = {};
    Object.values(CHAPTERS).forEach(ch => {
      const btn = el('button', 'tb-tab', ch.tabLabel);
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.dataset.tbSubject = ch.id;
      btn.setAttribute('aria-selected', String(ch.id === currentChapterId));
      if (ch.id === currentChapterId) btn.classList.add('is-active');
      tabsBar.append(btn);
      tabButtons[ch.id] = btn;
    });

    // Toolbar
    const toolbar = el('div', 'tb-toolbar');
    toolbar.setAttribute('role', 'toolbar');
    toolbar.setAttribute('aria-label', 'Textbook annotation and canvas navigation');

    const groupTools = el('div', 'tb-tool-group');
    const panBtn = el('button', 'tb-tool-btn', 'Pan');
    panBtn.type = 'button';
    panBtn.dataset.tbTool = 'pan';
    panBtn.setAttribute('aria-pressed', 'false');
    panBtn.title = 'Move page left, right, up, or down (or hold Space)';

    const penBtn = el('button', 'tb-tool-btn is-active', 'Pen');
    penBtn.type = 'button';
    penBtn.dataset.tbTool = 'pen';
    penBtn.setAttribute('aria-pressed', 'true');
    penBtn.title = 'Draw anywhere on page or margins';

    const hiBtn = el('button', 'tb-tool-btn', 'Highlight');
    hiBtn.type = 'button';
    hiBtn.dataset.tbTool = 'highlighter';
    hiBtn.setAttribute('aria-pressed', 'false');

    const erBtn = el('button', 'tb-tool-btn', 'Eraser');
    erBtn.type = 'button';
    erBtn.dataset.tbTool = 'eraser';
    erBtn.setAttribute('aria-pressed', 'false');

    const sep1 = el('span', 'tb-sep');
    sep1.setAttribute('aria-hidden', 'true');

    const swatches = [
      { id: 'ink', label: 'Adaptive Ink', cls: 'tb-swatch-ink' },
      { id: '#0071e3', label: 'Blue Ink', cls: 'tb-swatch-blue' },
      { id: '#c9342c', label: 'Crimson Ink', cls: 'tb-swatch-red' },
      { id: '#1b7a37', label: 'Green Ink', cls: 'tb-swatch-green' }
    ];
    const swatchBtns = swatches.map(sw => {
      const b = el('button', `tb-swatch ${sw.cls}`);
      b.type = 'button';
      b.title = sw.label;
      b.setAttribute('aria-label', sw.label);
      b.dataset.tbColor = sw.id;
      b.setAttribute('aria-pressed', sw.id === 'ink' ? 'true' : 'false');
      if (sw.id === 'ink') b.classList.add('is-active');
      return b;
    });

    groupTools.append(panBtn, penBtn, hiBtn, erBtn, sep1, ...swatchBtns);

    const groupNav = el('div', 'tb-tool-group');
    const zoomOutBtn = el('button', 'tb-tool-btn', '−');
    zoomOutBtn.type = 'button';
    zoomOutBtn.dataset.tbAction = 'zoom-out';
    zoomOutBtn.setAttribute('aria-label', 'Zoom out');

    const zoomVal = el('span', 'tb-zoom-readout', '100%');
    zoomVal.setAttribute('aria-live', 'polite');

    const zoomInBtn = el('button', 'tb-tool-btn', '+');
    zoomInBtn.type = 'button';
    zoomInBtn.dataset.tbAction = 'zoom-in';
    zoomInBtn.setAttribute('aria-label', 'Zoom in');

    const fitBtn = el('button', 'tb-tool-btn', 'Fit');
    fitBtn.type = 'button';
    fitBtn.dataset.tbAction = 'fit';

    const sep2 = el('span', 'tb-sep');
    sep2.setAttribute('aria-hidden', 'true');

    const undoBtn = el('button', 'tb-tool-btn', 'Undo');
    undoBtn.type = 'button';
    undoBtn.dataset.tbAction = 'undo';

    const clearInkBtn = el('button', 'tb-tool-btn', 'Clear ink');
    clearInkBtn.type = 'button';
    clearInkBtn.dataset.tbAction = 'clear';

    groupNav.append(zoomOutBtn, zoomVal, zoomInBtn, fitBtn, sep2, undoBtn, clearInkBtn);
    toolbar.append(groupTools, groupNav);

    // 2D Viewport + Stage + Page + SVG Ink Overlay
    const viewport = el('div', 'tb-viewport');
    viewport.tabIndex = 0;
    viewport.dataset.tbMode = 'pen';
    viewport.setAttribute('aria-label', 'Zoomable and pannable interactive textbook canvas');

    const stage = el('div', 'tb-stage');
    const pageEl = el('article', 'tb-page');
    const inkSvg = svgEl('svg', {
      viewBox: `0 0 ${PAGE_WIDTH} ${PAGE_MIN_HEIGHT}`,
      class: 'tb-ink-layer',
      'aria-hidden': 'true'
    });
    const contentEl = el('div', 'tb-content');

    pageEl.append(contentEl, inkSvg);
    stage.append(pageEl);
    viewport.append(stage);

    const footer = el('div', 'tb-foot');
    const footHint = el(
      'span',
      'tb-foot-hint',
      'Annotate anywhere — left/right margins or inside any step · Switch to Pan (or hold Space) to slide left/right & zoom'
    );
    const footStat = el('span', 'tb-foot-stat', '0 page strokes');
    footer.append(footHint, footStat);

    shell.append(tabsBar, toolbar, viewport, footer);
    container.append(shell);

    const blankApis = [];

    function syncTransform() {
      zoomVal.textContent = `${Math.round(zoom * 100)}%`;
      stage.style.transform = `translate(${panX.toFixed(1)}px, ${panY.toFixed(1)}px) scale(${zoom.toFixed(3)})`;
    }

    function syncToolUi() {
      const effectiveMode = spacePan ? 'pan' : tool;
      viewport.dataset.tbMode = effectiveMode;
      [panBtn, penBtn, hiBtn, erBtn].forEach(b => {
        const active = b.dataset.tbTool === effectiveMode;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
    }

    function renderInkLayer() {
      const strokes = chapterState[currentChapterId].strokes;
      inkSvg.replaceChildren();
      const h = Math.max(PAGE_MIN_HEIGHT, pageEl.scrollHeight || PAGE_MIN_HEIGHT);
      inkSvg.setAttribute('viewBox', `0 0 ${PAGE_WIDTH} ${h}`);
      strokes.forEach(s => {
        inkSvg.append(svgEl('path', {
          d: pointsToPath(s.points),
          fill: 'none',
          stroke: s.color === 'ink' ? 'currentColor' : s.color,
          'stroke-width': s.tool === 'highlighter' ? 16 : 2.8,
          'stroke-opacity': s.tool === 'highlighter' ? 0.30 : 0.94,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round'
        }));
      });
      footStat.textContent = `${strokes.length} page ${strokes.length === 1 ? 'stroke' : 'strokes'}`;
    }

    function renderChapter(chapterId) {
      currentChapterId = chapterId;
      const ch = CHAPTERS[chapterId];
      blankApis.length = 0;

      Object.entries(tabButtons).forEach(([id, btn]) => {
        const active = id === chapterId;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      contentEl.replaceChildren();

      const header = el('header', 'tb-doc-header');
      header.append(el('span', 'tb-subject-tag', ch.subject));
      header.append(el('span', 'tb-page-num', ch.pageNumber));
      contentEl.append(header);
      contentEl.append(el('h3', 'tb-doc-title', ch.title));

      // Concept block
      const conceptBox = el('div', 'tb-concept-box');
      conceptBox.append(el('div', 'tb-section-label', 'KEY CONCEPT'));
      conceptBox.append(el('p', 'tb-concept-text', ch.concept));
      if (ch.equationLatex) appendMathBlock(conceptBox, ch.equationLatex);
      contentEl.append(conceptBox);

      // Worked example + steps + blank step
      const exSection = el('section', 'tb-example-section');
      exSection.append(el('div', 'tb-section-label', ch.exampleTitle.toUpperCase()));
      exSection.append(el('p', 'tb-problem-statement', ch.exampleProblem));

      const stepList = el('div', 'tb-step-list');
      ch.steps.forEach(st => {
        const row = el('div', 'tb-step-row');
        row.append(el('strong', 'tb-step-label', st.label));
        row.append(el('p', 'tb-step-text', st.text));
        stepList.append(row);
      });
      exSection.append(stepList);

      const blankEl = createBlankCanvasEl(ch.blank, {
        getActiveTool: () => ({ tool, color }),
        onSendWork: typeof options.onAskTutor === 'function'
          ? payload => options.onAskTutor(ch, payload)
          : null
      });
      if (blankEl._tbBlankApi) blankApis.push(blankEl._tbBlankApi);
      exSection.append(blankEl);
      contentEl.append(exSection);

      // Homework section
      const hwSection = el('section', 'tb-hw-section');
      hwSection.append(el('div', 'tb-section-label', 'HOMEWORK PRACTICE'));
      ch.homework.forEach(hw => {
        const hwBlank = createBlankCanvasEl(hw, {
          getActiveTool: () => ({ tool, color }),
          onSendWork: typeof options.onAskTutor === 'function'
            ? payload => options.onAskTutor(ch, payload)
            : null
        });
        if (hwBlank._tbBlankApi) blankApis.push(hwBlank._tbBlankApi);
        hwSection.append(hwBlank);
      });
      contentEl.append(hwSection);

      renderInkLayer();
    }

    // Tabs click
    Object.entries(tabButtons).forEach(([id, btn]) => {
      btn.addEventListener('click', () => {
        renderChapter(id);
      });
    });

    // Tool buttons
    [panBtn, penBtn, hiBtn, erBtn].forEach(btn => {
      btn.addEventListener('click', () => {
        tool = btn.dataset.tbTool;
        syncToolUi();
      });
    });

    swatchBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        color = btn.dataset.tbColor;
        swatchBtns.forEach(b => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
      });
    });

    function setZoom(next) {
      zoom = clamp(next, MIN_ZOOM, MAX_ZOOM);
      syncTransform();
    }

    function computeFitZoom() {
      const w = viewport.clientWidth || container.clientWidth || 760;
      if (w < 790) return clamp((w - 20) / PAGE_WIDTH, MIN_ZOOM, 1);
      return 1;
    }

    zoomInBtn.addEventListener('click', () => setZoom(zoom + 0.2));
    zoomOutBtn.addEventListener('click', () => setZoom(zoom - 0.2));
    fitBtn.addEventListener('click', () => {
      zoom = computeFitZoom();
      panX = 0;
      panY = 0;
      syncTransform();
    });

    undoBtn.addEventListener('click', () => {
      const st = chapterState[currentChapterId];
      if (st.strokes.length) {
        st.redoStack.push(st.strokes.pop());
        renderInkLayer();
      }
    });

    clearInkBtn.addEventListener('click', () => {
      const st = chapterState[currentChapterId];
      st.strokes.length = 0;
      st.redoStack.length = 0;
      renderInkLayer();
    });

    // Spacebar temporary pan
    viewport.addEventListener('keydown', e => {
      if (e.code === 'Space' && !spacePan) {
        e.preventDefault();
        spacePan = true;
        syncToolUi();
      }
    });
    viewport.addEventListener('keyup', e => {
      if (e.code === 'Space' && spacePan) {
        spacePan = false;
        syncToolUi();
      }
    });

    // Ctrl/Cmd + Wheel zoom, otherwise allow vertical/horizontal pan
    viewport.addEventListener('wheel', e => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.12 : -0.12;
        setZoom(zoom + delta);
      }
    }, { passive: false });

    // Page-level margin / anywhere pointer handling
    let draggingPan = false;
    let panStartX = 0;
    let panStartY = 0;
    let panOriginX = 0;
    let panOriginY = 0;
    let activePageStroke = null;

    function pagePoint(e) {
      const rect = pageEl.getBoundingClientRect();
      const h = Math.max(PAGE_MIN_HEIGHT, pageEl.scrollHeight || PAGE_MIN_HEIGHT);
      return {
        x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * PAGE_WIDTH,
        y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * h
      };
    }

    viewport.addEventListener('pointerdown', e => {
      if (e.target.closest('button, textarea, input')) return;
      const effectiveMode = spacePan || e.button === 1 ? 'pan' : tool;

      if (effectiveMode === 'pan') {
        draggingPan = true;
        panStartX = e.clientX;
        panStartY = e.clientY;
        panOriginX = panX;
        panOriginY = panY;
        viewport.classList.add('is-grabbing');
        viewport.setPointerCapture(e.pointerId);
        return;
      }

      if (e.target.closest('.tb-blank-canvas')) return;

      if (effectiveMode === 'eraser') {
        const pt = pagePoint(e);
        const st = chapterState[currentChapterId].strokes;
        for (let i = st.length - 1; i >= 0; i--) {
          if (st[i].points.some(p => Math.hypot(p.x - pt.x, p.y - pt.y) < 18)) {
            st.splice(i, 1);
          }
        }
        renderInkLayer();
        return;
      }

      viewport.setPointerCapture(e.pointerId);
      const st = chapterState[currentChapterId];
      st.redoStack.length = 0;
      activePageStroke = {
        tool: effectiveMode === 'highlighter' ? 'highlighter' : 'pen',
        color,
        points: [pagePoint(e)]
      };
      st.strokes.push(activePageStroke);
      renderInkLayer();
    });

    viewport.addEventListener('pointermove', e => {
      if (draggingPan) {
        const maxPanX = 480 * zoom;
        const maxPanY = 700 * zoom;
        panX = clamp(panOriginX + (e.clientX - panStartX), -maxPanX, maxPanX);
        panY = clamp(panOriginY + (e.clientY - panStartY), -maxPanY, 240 * zoom);
        syncTransform();
        return;
      }
      if (activePageStroke) {
        activePageStroke.points.push(pagePoint(e));
        renderInkLayer();
      }
    });

    function finishViewportPointer() {
      draggingPan = false;
      activePageStroke = null;
      viewport.classList.remove('is-grabbing');
    }
    viewport.addEventListener('pointerup', finishViewportPointer);
    viewport.addEventListener('pointercancel', finishViewportPointer);

    renderChapter(currentChapterId);
    zoom = computeFitZoom();
    syncTransform();
    syncToolUi();

    return {
      selectChapter: id => { if (CHAPTERS[id]) renderChapter(id); },
      redrawAll: () => {
        renderInkLayer();
        blankApis.forEach(api => api.redraw());
      },
      getZoom: () => zoom,
      getPan: () => ({ x: panX, y: panY }),
      getStrokeCount: () => chapterState[currentChapterId].strokes.length
    };
  }

  window.LearnethTextbook = {
    CHAPTERS,
    mountStudio,
    createBlankCanvasEl,
    createSubjectUnderlay,
    strokesToSvgEl,
    rasterizeStrokesPng
  };

  // Auto-mount on index.html #textbook-canvas-root if present
  const homeRoot = document.getElementById('textbook-canvas-root');
  if (homeRoot) {
    mountStudio(homeRoot, { initialChapter: 'quadratic' });
  }
})();
