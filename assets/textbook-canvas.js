(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const MIN_ZOOM = 1.0;
  const MAX_ZOOM = 10.0;
  const PAGE_WIDTH = 780;

  const PALETTE_COLORS = [
    { id: 'ink', label: 'Adaptive Ink', cls: 'tb-swatch-ink' },
    { id: '#0071e3', label: 'Blue Ink', cls: 'tb-swatch-blue' },
    { id: '#c9342c', label: 'Crimson Ink', cls: 'tb-swatch-red' },
    { id: '#1b7a37', label: 'Green Ink', cls: 'tb-swatch-green' },
    { id: '#d97706', label: 'Amber Ink', cls: 'tb-swatch-amber' },
    { id: '#7c3aed', label: 'Violet Ink', cls: 'tb-swatch-violet' }
  ];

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
        prompt: 'Write out x = (5 ± 7) / 4 below — or tap inside the pad to also type.',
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
      concept: 'DNA polymerase reads the template strand 3′ → 5′ and synthesizes the complementary strand antiparallel 5′ → 3′, pairing A with T (2 hydrogen bonds) and G with C (3 hydrogen bonds).',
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
      const hintTxt = svgEl('text', { x: 432, y: 36, 'font-size': 12, fill: 'currentColor', 'fill-opacity': 0.48 });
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
        if (idx > 0 && idx % 3 === 0) {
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
      if (s.tool === 'eraser') return;
      svg.append(svgEl('path', {
        d: pointsToPath(s.points),
        fill: 'none',
        stroke: s.color === 'ink' || s.color === '#1d1d1f' ? 'currentColor' : s.color,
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
      if (!s.points.length || s.tool === 'eraser') return;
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

  /**
   * Shared tactile multi-touch + stylus + clamped zoom controller (MIN 1.0 .. MAX 10.0).
   * - Drawing outside response boxes is active only when `isDrawAllowed()` returns true.
   * - Never zooms out past 1.0 (`MIN_ZOOM = 1.0`); zooms deep up to 10.0 (`MAX_ZOOM = 10.0`).
   * - 2 fingers always pinch-to-zoom around midpoint + pan 2D cleanly.
   * - Stylus (`pointerType === 'pen'`) auto-switches 1-finger touch to Pan when zoomed or annotating.
   * - Press & hold (600ms still touch when zoomed or annotating) snaps back to 100% Fit.
   */
  function attachCanvasGestures(cfg) {
    const {
      viewport,
      ignoreTarget,
      getZoom,
      getPan,
      getMinZoom = () => MIN_ZOOM,
      getMaxZoom = () => MAX_ZOOM,
      setTransform,
      onFit,
      onStylusDetected,
      onRollbackNascent,
      isDrawAllowed = () => false,
      isPanToolActive,
      onPanMove,
      onDrawDown,
      onDrawMove,
      onDrawEnd
    } = cfg;

    const activeTouches = new Map();
    let stylusDetected = false;
    let pinch = null;
    let panDrag = null;
    let holdTimer = null;
    let holdOrigin = null;

    function clearHold() {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      holdOrigin = null;
    }

    function beginPinch() {
      const pts = [...activeTouches.values()];
      if (pts.length < 2) return;
      clearHold();
      panDrag = null;
      if (onRollbackNascent) onRollbackNascent();
      const [p1, p2] = pts;
      const rect = viewport.getBoundingClientRect();
      const z0 = getZoom();
      const { x: tx0, y: ty0 } = getPan();
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      const dist = Math.max(12, Math.hypot(p2.x - p1.x, p2.y - p1.y));
      pinch = {
        dist0: dist,
        zoom0: z0,
        sx: ((mx - rect.left) - tx0) / z0,
        sy: ((my - rect.top) - ty0) / z0
      };
    }

    function zoomAtPoint(clientX, clientY, rawNextZoom) {
      const rect = viewport.getBoundingClientRect();
      const z0 = getZoom();
      const { x: tx0, y: ty0 } = getPan();
      const rx = clientX - rect.left;
      const ry = clientY - rect.top;
      const sx = (rx - tx0) / z0;
      const sy = (ry - ty0) / z0;
      const nextZ = clamp(rawNextZoom, getMinZoom(), getMaxZoom());
      setTransform(nextZ, rx - sx * nextZ, ry - sy * nextZ);
    }

    viewport.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
    viewport.addEventListener('gesturechange', e => e.preventDefault(), { passive: false });

    viewport.addEventListener('pointerdown', e => {
      if (ignoreTarget && ignoreTarget(e.target)) return;

      if (e.pointerType === 'pen') {
        if (!stylusDetected) {
          stylusDetected = true;
          if (onStylusDetected) onStylusDetected();
        }
        return;
      }

      if (e.pointerType === 'touch') {
        activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (activeTouches.size >= 2) {
          e.stopPropagation();
          e.preventDefault();
          beginPinch();
          return;
        }

        clearHold();
        if (getZoom() > 1.01 || isDrawAllowed()) {
          holdOrigin = { x: e.clientX, y: e.clientY };
          holdTimer = setTimeout(() => {
            if (activeTouches.size === 1 && !pinch) {
              if (onRollbackNascent) onRollbackNascent();
              panDrag = null;
              if (onFit) onFit(true);
            }
            holdTimer = null;
          }, 600);
        }

        const shouldTouchPan =
          (stylusDetected && (getZoom() > 1.01 || isDrawAllowed())) ||
          (isPanToolActive && isPanToolActive() && getZoom() > 1.01);

        if (shouldTouchPan) {
          e.stopPropagation();
          e.preventDefault();
          const { x: tx0, y: ty0 } = getPan();
          panDrag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, tx0, ty0 };
          viewport.classList.add('is-grabbing');
          try { viewport.setPointerCapture(e.pointerId); } catch {}
        }
      }
    }, true);

    viewport.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' && activeTouches.has(e.pointerId)) {
        activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (holdOrigin && Math.hypot(e.clientX - holdOrigin.x, e.clientY - holdOrigin.y) > 8) {
          clearHold();
        }
        if (pinch && activeTouches.size >= 2) {
          e.stopPropagation();
          e.preventDefault();
          const pts = [...activeTouches.values()];
          const [p1, p2] = pts;
          const rect = viewport.getBoundingClientRect();
          const mx = (p1.x + p2.x) / 2;
          const my = (p1.y + p2.y) / 2;
          const dist = Math.max(12, Math.hypot(p2.x - p1.x, p2.y - p1.y));
          const nextZ = clamp(pinch.zoom0 * (dist / pinch.dist0), getMinZoom(), getMaxZoom());
          setTransform(nextZ, (mx - rect.left) - pinch.sx * nextZ, (my - rect.top) - pinch.sy * nextZ);
          return;
        }
      }
    }, true);

    const endCapture = e => {
      if (e.pointerType === 'touch') {
        activeTouches.delete(e.pointerId);
        clearHold();
        if (activeTouches.size < 2) pinch = null;
      }
    };
    viewport.addEventListener('pointerup', endCapture, true);
    viewport.addEventListener('pointercancel', endCapture, true);

    viewport.addEventListener('pointerdown', e => {
      if (ignoreTarget && ignoreTarget(e.target)) return;
      if (pinch || activeTouches.size >= 2) return;
      if (e.button === 2) return;

      const wantsPan =
        (e.pointerType === 'touch' && stylusDetected) ||
        (e.pointerType !== 'pen' && ((isPanToolActive && isPanToolActive()) || e.button === 1));

      if (wantsPan) {
        if (getZoom() > 1.01) {
          const { x: tx0, y: ty0 } = getPan();
          panDrag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, tx0, ty0 };
          viewport.classList.add('is-grabbing');
          try { viewport.setPointerCapture(e.pointerId); } catch {}
        }
        return;
      }

      if (!isDrawAllowed()) return;
      if (onDrawDown) onDrawDown(e);
    });

    viewport.addEventListener('pointermove', e => {
      if (pinch) return;
      if (panDrag && e.pointerId === panDrag.id) {
        const nextTx = panDrag.tx0 + (e.clientX - panDrag.sx);
        const nextTy = panDrag.ty0 + (e.clientY - panDrag.sy);
        if (onPanMove) onPanMove(nextTx, nextTy);
        else setTransform(getZoom(), nextTx, nextTy);
        return;
      }
      if (!isDrawAllowed()) return;
      if (onDrawMove) onDrawMove(e);
    });

    const endBubble = e => {
      if (panDrag && e.pointerId === panDrag.id) {
        panDrag = null;
        viewport.classList.remove('is-grabbing');
      }
      if (onDrawEnd) onDrawEnd(e);
    };
    viewport.addEventListener('pointerup', endBubble);
    viewport.addEventListener('pointercancel', endBubble);

    viewport.addEventListener('wheel', e => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        zoomAtPoint(e.clientX, e.clientY, getZoom() * (e.deltaY < 0 ? 1.12 : 0.89));
      } else if (getZoom() > 1.01 && cfg.wheelPans !== false) {
        e.preventDefault();
        const { x: tx0, y: ty0 } = getPan();
        setTransform(getZoom(), tx0 - e.deltaX, ty0 - e.deltaY);
      }
    }, { passive: false });

    return {
      isStylusDetected: () => stylusDetected,
      hasActivePinch: () => Boolean(pinch || activeTouches.size >= 2),
      zoomAtPoint
    };
  }

  /**
   * Shared Apple-glass Quick Commands popover (`Cmd/Ctrl + /`) + Floating Draggable Annotation Palette.
   * Zero web storage used anywhere; state persists cleanly in caller memory.
   */
  function createQuickCommandsAndAnnotationController(cfg) {
    const {
      mountRoot = document.body,
      getCommands,
      getStrokes,
      setStrokes,
      renderInk,
      onFit,
      onModeChange,
      onAutoSave,
      isShortcutContextActive = () => true
    } = cfg;

    let annotateOpen = false;
    let commandsOpen = false;
    let tool = 'pen'; // pen | highlight | eraser | pan
    let color = 'ink';
    let selectedIdx = 0;
    let filteredCmds = [];
    let destroyed = false;

    // 1. Floating Draggable Palette
    const palette = el('div', 'tb-annotate-float');
    palette.setAttribute('role', 'toolbar');
    palette.setAttribute('aria-label', 'Floating page annotation tools');
    palette.hidden = true;

    const handle = el('button', 'tb-dock-handle', '⋮⋮');
    handle.type = 'button';
    handle.title = 'Drag annotation toolbar';
    handle.setAttribute('aria-label', 'Drag annotation toolbar');

    const groupTools = el('div', 'tb-tool-group');
    const penBtn = el('button', 'tb-tool-btn is-active', 'Pen');
    penBtn.type = 'button';
    penBtn.dataset.tbTool = 'pen';
    penBtn.setAttribute('aria-pressed', 'true');

    const hiBtn = el('button', 'tb-tool-btn', 'Highlight');
    hiBtn.type = 'button';
    hiBtn.dataset.tbTool = 'highlight';
    hiBtn.setAttribute('aria-pressed', 'false');

    const erBtn = el('button', 'tb-tool-btn', 'Eraser');
    erBtn.type = 'button';
    erBtn.dataset.tbTool = 'eraser';
    erBtn.setAttribute('aria-pressed', 'false');

    const panBtn = el('button', 'tb-tool-btn', 'Pan');
    panBtn.type = 'button';
    panBtn.dataset.tbTool = 'pan';
    panBtn.setAttribute('aria-pressed', 'false');

    groupTools.append(penBtn, hiBtn, erBtn, panBtn);

    const sep1 = el('span', 'tb-sep');
    sep1.setAttribute('aria-hidden', 'true');

    const groupColors = el('div', 'tb-tool-group');
    const swatchBtns = PALETTE_COLORS.map(sw => {
      const b = el('button', `tb-swatch ${sw.cls}`);
      b.type = 'button';
      b.title = sw.label;
      b.setAttribute('aria-label', sw.label);
      b.dataset.tbColor = sw.id;
      b.setAttribute('aria-pressed', String(sw.id === color));
      if (sw.id === color) b.classList.add('is-active');
      b.addEventListener('click', () => {
        color = sw.id;
        if (tool === 'eraser' || tool === 'pan') setTool('pen');
        syncPaletteUi();
      });
      groupColors.append(b);
      return b;
    });

    const sep2 = el('span', 'tb-sep');
    sep2.setAttribute('aria-hidden', 'true');

    const groupAct = el('div', 'tb-tool-group');
    const undoBtn = el('button', 'tb-tool-btn', 'Undo');
    undoBtn.type = 'button';
    const clearBtn = el('button', 'tb-tool-btn', 'Clear');
    clearBtn.type = 'button';
    const fitBtn = el('button', 'tb-tool-btn', 'Fit');
    fitBtn.type = 'button';
    const saveBadge = el('span', 'tb-save-badge', 'Auto-saved');
    const doneBtn = el('button', 'tb-tool-btn tb-done-btn', 'Done');
    doneBtn.type = 'button';
    groupAct.append(undoBtn, clearBtn, fitBtn, saveBadge, doneBtn);

    palette.append(handle, groupTools, sep1, groupColors, sep2, groupAct);

    // Draggable toolbar pointer handling
    let dockDrag = null;
    handle.addEventListener('pointerdown', e => {
      e.preventDefault();
      const r = palette.getBoundingClientRect();
      palette.style.left = `${r.left}px`;
      palette.style.top = `${r.top}px`;
      palette.style.bottom = 'auto';
      palette.style.transform = 'none';
      dockDrag = { id: e.pointerId, ox: e.clientX - r.left, oy: e.clientY - r.top, w: r.width, h: r.height };
      try { handle.setPointerCapture(e.pointerId); } catch {}
    });
    handle.addEventListener('pointermove', e => {
      if (!dockDrag || e.pointerId !== dockDrag.id) return;
      const maxL = Math.max(8, window.innerWidth - dockDrag.w - 8);
      const maxT = Math.max(8, window.innerHeight - dockDrag.h - 8);
      palette.style.left = `${clamp(e.clientX - dockDrag.ox, 8, maxL)}px`;
      palette.style.top = `${clamp(e.clientY - dockDrag.oy, 8, maxT)}px`;
    });
    const endDockDrag = e => {
      if (dockDrag && e.pointerId === dockDrag.id) dockDrag = null;
    };
    handle.addEventListener('pointerup', endDockDrag);
    handle.addEventListener('pointercancel', endDockDrag);

    function syncPaletteUi() {
      [penBtn, hiBtn, erBtn, panBtn].forEach(b => {
        const active = b.dataset.tbTool === tool;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      swatchBtns.forEach(sw => {
        const active = sw.dataset.tbColor === color;
        sw.classList.toggle('is-active', active);
        sw.setAttribute('aria-pressed', String(active));
      });
    }

    function setTool(next) {
      tool = next;
      syncPaletteUi();
      if (onModeChange) onModeChange({ annotateOpen, tool, color });
    }

    [penBtn, hiBtn, erBtn, panBtn].forEach(btn => {
      btn.addEventListener('click', () => setTool(btn.dataset.tbTool));
    });

    undoBtn.addEventListener('click', () => {
      const list = getStrokes ? getStrokes() : [];
      if (list.length) {
        list.pop();
        if (renderInk) renderInk();
        notifySaved();
      }
    });

    clearBtn.addEventListener('click', () => {
      if (setStrokes) setStrokes([]);
      if (renderInk) renderInk();
      notifySaved();
    });

    fitBtn.addEventListener('click', () => {
      if (onFit) onFit(true);
    });

    doneBtn.addEventListener('click', () => closeAnnotate());

    // 2. Quick Commands Popover (`Cmd/Ctrl + /`)
    const cmdBackdrop = el('div', 'tb-cmd-backdrop');
    cmdBackdrop.hidden = true;
    const cmdModal = el('div', 'tb-cmd-modal');
    cmdModal.setAttribute('role', 'dialog');
    cmdModal.setAttribute('aria-modal', 'true');
    cmdModal.setAttribute('aria-label', 'Quick commands');

    const cmdInputWrap = el('div', 'tb-cmd-head');
    const cmdInput = el('input', 'tb-cmd-input');
    cmdInput.type = 'text';
    cmdInput.placeholder = 'Type a command (e.g. Annotate page, Fit, Dark mode)…';
    cmdInput.setAttribute('aria-label', 'Filter commands');
    const cmdEscBtn = el('button', 'tb-mini-btn', 'Esc');
    cmdEscBtn.type = 'button';
    cmdInputWrap.append(cmdInput, cmdEscBtn);

    const cmdList = el('div', 'tb-cmd-list');
    cmdList.setAttribute('role', 'listbox');
    cmdModal.append(cmdInputWrap, cmdList);
    cmdBackdrop.append(cmdModal);

    function renderCommandList() {
      const all = (typeof getCommands === 'function' ? getCommands() : []) || [];
      const q = cmdInput.value.trim().toLowerCase();
      filteredCmds = q
        ? all.filter(c => c.label.toLowerCase().includes(q) || (c.hint && c.hint.toLowerCase().includes(q)))
        : all;
      selectedIdx = clamp(selectedIdx, 0, Math.max(0, filteredCmds.length - 1));
      cmdList.replaceChildren();
      if (!filteredCmds.length) {
        cmdList.append(el('p', 'tb-cmd-empty', 'No matching commands.'));
        return;
      }
      filteredCmds.forEach((cmd, idx) => {
        const row = el('button', 'tb-cmd-item' + (idx === selectedIdx ? ' is-selected' : ''));
        row.type = 'button';
        row.setAttribute('role', 'option');
        row.setAttribute('aria-selected', String(idx === selectedIdx));
        row.dataset.tbCmd = cmd.id || String(idx);
        const titleSpan = el('span', 'tb-cmd-label', cmd.label);
        row.append(titleSpan);
        if (cmd.hint) row.append(el('span', 'tb-cmd-hint', cmd.hint));
        row.addEventListener('click', () => {
          closeCommands();
          if (typeof cmd.run === 'function') cmd.run();
        });
        cmdList.append(row);
      });
    }

    function openCommands() {
      commandsOpen = true;
      cmdInput.value = '';
      selectedIdx = 0;
      renderCommandList();
      cmdBackdrop.hidden = false;
      requestAnimationFrame(() => cmdInput.focus());
    }

    function closeCommands() {
      commandsOpen = false;
      cmdBackdrop.hidden = true;
    }

    function openAnnotate() {
      annotateOpen = true;
      palette.hidden = false;
      syncPaletteUi();
      if (onModeChange) onModeChange({ annotateOpen, tool, color });
    }

    function closeAnnotate() {
      annotateOpen = false;
      palette.hidden = true;
      if (onModeChange) onModeChange({ annotateOpen, tool, color });
      notifySaved();
    }

    let saveTickTimer = null;
    function notifySaved() {
      saveBadge.textContent = 'Saving…';
      if (saveTickTimer) clearTimeout(saveTickTimer);
      saveTickTimer = setTimeout(() => {
        saveBadge.textContent = 'Auto-saved';
        if (onAutoSave) onAutoSave();
      }, 120);
    }

    cmdInput.addEventListener('input', () => {
      selectedIdx = 0;
      renderCommandList();
    });
    cmdInput.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % Math.max(1, filteredCmds.length);
        renderCommandList();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + Math.max(1, filteredCmds.length)) % Math.max(1, filteredCmds.length);
        renderCommandList();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const item = filteredCmds[selectedIdx];
        closeCommands();
        if (item && typeof item.run === 'function') item.run();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeCommands();
      }
    });
    cmdEscBtn.addEventListener('click', closeCommands);
    cmdBackdrop.addEventListener('click', e => {
      if (e.target === cmdBackdrop) closeCommands();
    });

    const onDocKeyDown = e => {
      if (destroyed) return;
      if (!isShortcutContextActive()) return;
      if ((e.metaKey || e.ctrlKey) && e.key === '/') {
        e.preventDefault();
        if (commandsOpen) closeCommands();
        else openCommands();
      } else if (e.key === 'Escape') {
        if (commandsOpen) {
          e.preventDefault();
          closeCommands();
        } else if (annotateOpen) {
          e.preventDefault();
          closeAnnotate();
        }
      }
    };
    document.addEventListener('keydown', onDocKeyDown);

    mountRoot.append(palette, cmdBackdrop);

    return {
      paletteEl: palette,
      cmdBackdropEl: cmdBackdrop,
      openCommands,
      closeCommands,
      openAnnotate,
      closeAnnotate,
      isAnnotateOpen: () => annotateOpen,
      isCommandsOpen: () => commandsOpen,
      getTool: () => tool,
      getColor: () => color,
      setTool,
      notifySaved,
      destroy: () => {
        destroyed = true;
        document.removeEventListener('keydown', onDocKeyDown);
        palette.remove();
        cmdBackdrop.remove();
      }
    };
  }

  /**
   * Unified Draw + Tap-to-Type response box.
   * - Dragging draws smoothly; short non-stylus tap (<6px, <280ms) focuses embedded textarea.
   * - Accepts optional `opts.savedState` (`{ strokes: [], text: '' }`) to auto-save in memory.
   */
  function createBlankCanvasEl(spec, opts = {}) {
    const box = el('section', 'tb-blank-box');
    box.dataset.blankId = spec.id || 'blank-step';

    const stateStore = opts.savedState && typeof opts.savedState === 'object'
      ? opts.savedState
      : { strokes: [], text: '' };
    if (!Array.isArray(stateStore.strokes)) stateStore.strokes = [];
    if (typeof stateStore.text !== 'string') stateStore.text = '';

    const head = el('div', 'tb-blank-head');
    const titleWrap = el('div', 'tb-blank-title-wrap');
    const titleEl = el('h4', 'tb-blank-title', spec.title || 'Worked Example — Your Turn');
    titleWrap.append(titleEl);
    if (spec.prompt) {
      titleWrap.append(el('p', 'tb-blank-prompt', spec.prompt));
    }

    const controls = el('div', 'tb-blank-controls');
    const gridBtn = el('button', 'tb-mini-btn', 'Grid');
    gridBtn.type = 'button';
    gridBtn.title = 'Cycle grid / ruled / plain paper';

    const undoBtn = el('button', 'tb-mini-btn', 'Undo');
    undoBtn.type = 'button';

    const clearBtn = el('button', 'tb-mini-btn', 'Clear');
    clearBtn.type = 'button';

    controls.append(gridBtn, undoBtn, clearBtn);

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
    canvas.setAttribute('aria-label', spec.title || 'Handwriting and tap-to-type answer pad');
    padWrap.append(canvas);

    const hintEl = el('span', 'tb-blank-hint', 'Draw here — tap pad to also type');
    padWrap.append(hintEl);

    const textInput = el('textarea', 'tb-blank-textarea');
    textInput.rows = 2;
    textInput.value = stateStore.text;
    textInput.placeholder = 'Tap pad or click here to type notes or final answer…';
    textInput.setAttribute('aria-label', `${spec.title || 'Step'} typed answer`);

    box.append(padWrap, textInput);

    const feedback = el('p', 'tb-blank-feedback');
    feedback.hidden = true;
    box.append(feedback);

    const strokes = stateStore.strokes;
    let currentStroke = null;
    let downInfo = null;
    let strokeLen = 0;
    const activeTool = () => (typeof opts.getActiveTool === 'function' ? opts.getActiveTool() : { tool: 'pen', color: 'ink' });
    let paperStyle = 'grid';

    function strokeColorCss(c) {
      if (c === 'ink' || String(c).toLowerCase() === '#1d1d1f') {
        const dark = document.documentElement.getAttribute('data-theme') === 'dark';
        return dark ? '#f5f5f7' : '#1d1d1f';
      }
      return c || '#1d1d1f';
    }

    function syncHint() {
      hintEl.hidden = strokes.length > 0 || Boolean(currentStroke) || textInput.value.trim().length > 0;
    }

    function redraw() {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      strokes.forEach(s => {
        if (!s.points.length) return;
        ctx.save();
        ctx.strokeStyle = strokeColorCss(s.color);
        ctx.lineWidth = s.tool === 'highlighter' ? 14 : 2.6;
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
      syncHint();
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
      if (opts.shouldBlockTouchDraw && e.pointerType === 'touch' && opts.shouldBlockTouchDraw()) return;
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
        if (typeof opts.onChange === 'function') opts.onChange();
        return;
      }
      try { canvas.setPointerCapture(e.pointerId); } catch {}
      downInfo = {
        x: e.clientX,
        y: e.clientY,
        at: Date.now(),
        moved: false,
        pointerType: e.pointerType || 'mouse'
      };
      strokeLen = 0;
      const hlCol = state.color === 'ink' || state.color === '#1d1d1f' ? '#fbbf24' : state.color;
      currentStroke = {
        tool: state.tool === 'highlight' || state.tool === 'highlighter' ? 'highlighter' : 'pen',
        color: state.tool === 'highlight' || state.tool === 'highlighter' ? hlCol : (state.color || 'ink'),
        points: [canvasPoint(e)]
      };
      strokes.push(currentStroke);
      redraw();
    });

    canvas.addEventListener('pointermove', e => {
      if (!currentStroke) return;
      e.stopPropagation();
      if (downInfo && Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y) >= 6) {
        downInfo.moved = true;
      }
      const pt = canvasPoint(e);
      const prev = currentStroke.points[currentStroke.points.length - 1];
      strokeLen += Math.hypot(pt.x - prev.x, pt.y - prev.y);
      currentStroke.points.push(pt);
      redraw();
    });

    function endStroke(e) {
      if (!currentStroke) return;
      e.stopPropagation();
      const info = downInfo;
      downInfo = null;
      const isTapToType = info && info.pointerType !== 'pen' && !info.moved && Date.now() - info.at < 280;
      if (isTapToType) {
        if (strokes[strokes.length - 1] === currentStroke) strokes.pop();
        currentStroke = null;
        redraw();
        textInput.focus();
        return;
      }
      currentStroke = null;
      redraw();
      if (typeof opts.onChange === 'function') opts.onChange();
    }
    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);

    textInput.addEventListener('input', () => {
      stateStore.text = textInput.value;
      syncHint();
      if (typeof opts.onChange === 'function') opts.onChange();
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

    undoBtn.addEventListener('click', e => {
      e.stopPropagation();
      if (strokes.length) {
        strokes.pop();
        redraw();
        if (typeof opts.onChange === 'function') opts.onChange();
      }
    });

    clearBtn.addEventListener('click', e => {
      e.stopPropagation();
      strokes.length = 0;
      textInput.value = '';
      stateStore.text = '';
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
          : `Draw on the pad or tap to type your working first, then check: ${spec.checkSummary}`;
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

    redraw();

    box._tbBlankApi = {
      redraw,
      getStrokes: () => strokes,
      getText: () => textInput.value,
      rollbackIfNascent: () => {
        if (!currentStroke || !downInfo) return;
        const now = Date.now();
        if (now - downInfo.at < 450 || strokeLen < 20) {
          if (strokes[strokes.length - 1] === currentStroke) strokes.pop();
          currentStroke = null;
          downInfo = null;
          redraw();
        } else {
          currentStroke = null;
          downInfo = null;
        }
      },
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

    let zoom = 1.0;
    let panX = 0;
    let panY = 0;
    let spacePan = false;

    const chapterState = {};
    Object.keys(CHAPTERS).forEach(k => {
      chapterState[k] = { strokes: [], redoStack: [], blanks: {} };
    });

    const shell = el('div', 'tb-studio-shell');

    // Top bar: clean subject pills + quiet ⌘/ Commands trigger
    const topFloat = el('div', 'tb-floating-top');
    const tabsBar = el('div', 'tb-floating-tabs');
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
    topFloat.append(tabsBar);

    const actionsWrap = el('div', 'tb-floating-actions');
    const cmdBtn = el('button', 'tb-tab tb-cmd-trigger', '⌘/ Commands');
    cmdBtn.type = 'button';
    cmdBtn.dataset.tbAction = 'commands';
    cmdBtn.title = 'Open Quick Commands (Cmd/Ctrl + /)';
    actionsWrap.append(cmdBtn);

    if (Array.isArray(options.floatingActions) && options.floatingActions.length) {
      options.floatingActions.forEach(act => {
        if (act) actionsWrap.append(act);
      });
    }
    topFloat.append(actionsWrap);

    const viewport = el('div', 'tb-viewport');
    viewport.tabIndex = 0;
    viewport.dataset.tbMode = 'read';
    viewport.dataset.tbZoomed = 'false';
    viewport.setAttribute('aria-label', 'Native interactive textbook document');

    const stage = el('div', 'tb-stage');
    const pageEl = el('article', 'tb-page');
    const inkSvg = svgEl('svg', {
      viewBox: `0 0 ${PAGE_WIDTH} 900`,
      class: 'tb-ink-layer',
      'aria-hidden': 'true'
    });
    const contentEl = el('div', 'tb-content');

    pageEl.append(contentEl, inkSvg);
    stage.append(pageEl);
    viewport.append(stage);

    const toastEl = el('div', 'tb-toast');
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');

    // Floating Zoom Pill (shown only when zoom > 100%)
    const zoomPill = el('div', 'tb-zoom-pill');
    zoomPill.hidden = true;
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
    zoomPill.append(zoomOutBtn, zoomVal, zoomInBtn, fitBtn);

    shell.append(topFloat, viewport, toastEl, zoomPill);
    container.append(shell);

    const blankApis = [];
    let toastTimer = null;

    function showToast(msg) {
      if (!msg) return;
      toastEl.textContent = msg;
      toastEl.classList.add('is-visible');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 1700);
    }

    function clampPan(z, rawX, rawY) {
      if (z <= 1.001) return { x: 0, y: 0 };
      const vw = viewport.clientWidth || PAGE_WIDTH;
      const vh = viewport.clientHeight || 540;
      const contentW = Math.max(stage.offsetWidth || PAGE_WIDTH, vw);
      const contentH = Math.max(pageEl.scrollHeight || 600, vh);
      const minX = Math.min(0, vw - contentW * z);
      const minY = Math.min(0, vh - contentH * z);
      return { x: clamp(rawX, minX, 0), y: clamp(rawY, minY, 0) };
    }

    function syncTransform() {
      if (zoom <= 1.001) {
        zoom = 1.0;
        panX = 0;
        panY = 0;
        stage.style.transform = '';
        zoomVal.textContent = '100%';
        zoomPill.hidden = true;
        viewport.dataset.tbZoomed = 'false';
        return;
      }
      const cl = clampPan(zoom, panX, panY);
      panX = cl.x;
      panY = cl.y;
      zoomVal.textContent = `${Math.round(zoom * 100)}%`;
      zoomPill.hidden = false;
      viewport.dataset.tbZoomed = 'true';
      stage.style.transform = `translate(${panX.toFixed(1)}px, ${panY.toFixed(1)}px) scale(${zoom.toFixed(3)})`;
    }

    function fitViewport(notify) {
      zoom = 1.0;
      panX = 0;
      panY = 0;
      syncTransform();
      if (notify) showToast('Page fitted to screen (100%)');
    }

    function renderInkLayer() {
      const strokes = chapterState[currentChapterId].strokes;
      inkSvg.replaceChildren();
      const w = Math.max(320, pageEl.offsetWidth || PAGE_WIDTH);
      const h = Math.max(600, pageEl.scrollHeight || 600);
      inkSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      strokes.forEach(s => {
        if (!s.points || !s.points.length || s.tool === 'eraser') return;
        inkSvg.append(svgEl('path', {
          d: pointsToPath(s.points),
          fill: 'none',
          stroke: s.color === 'ink' || s.color === '#1d1d1f' ? 'currentColor' : s.color,
          'stroke-width': s.tool === 'highlight' || s.tool === 'highlighter' ? 16 : 2.6,
          'stroke-opacity': s.tool === 'highlight' || s.tool === 'highlighter' ? 0.30 : 0.94,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round'
        }));
      });
    }

    function toggleDarkMode() {
      const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = cur === 'dark' ? 'light' : 'dark';
      const btn = document.querySelector(`.theme-btn[data-theme-choice="${next}"]`);
      if (btn) btn.click();
      else document.documentElement.setAttribute('data-theme', next);
    }

    const annCtrl = createQuickCommandsAndAnnotationController({
      mountRoot: shell,
      isShortcutContextActive: () => {
        if (!shell.isConnected) return false;
        const sec = shell.closest('section');
        if (sec && sec.hidden) return false;
        if (document.body.classList.contains('textbook-fullscreen')) return Boolean(shell.closest('#textbook-studio'));
        const r = shell.getBoundingClientRect();
        return r.bottom > 0 && r.top < window.innerHeight;
      },
      getCommands: () => [
        {
          id: 'annotate',
          label: annCtrl.isAnnotateOpen()
            ? 'Stop annotating page (keep saved strokes)'
            : 'Annotate page — Pen, Highlighter, Eraser & Colors',
          hint: 'Floating palette',
          run: () => (annCtrl.isAnnotateOpen() ? annCtrl.closeAnnotate() : annCtrl.openAnnotate())
        },
        {
          id: 'fit',
          label: 'Fit page width (100%)',
          hint: 'Reset zoom',
          run: () => fitViewport(true)
        },
        {
          id: 'theme',
          label: document.documentElement.getAttribute('data-theme') === 'dark'
            ? 'Switch to Light mode'
            : 'Switch to Dark mode',
          hint: 'Appearance',
          run: toggleDarkMode
        },
        {
          id: 'ch-quad',
          label: 'Switch chapter: Quadratic Formula',
          hint: 'Mathematics',
          run: () => renderChapter('quadratic')
        },
        {
          id: 'ch-phys',
          label: 'Switch chapter: Forces on an Inclined Plane',
          hint: 'Physics',
          run: () => renderChapter('physics')
        },
        {
          id: 'ch-dna',
          label: 'Switch chapter: DNA Base Pairing & Replication',
          hint: 'Genetics',
          run: () => renderChapter('genetics')
        },
        {
          id: 'clear-ink',
          label: 'Clear all page annotations in this chapter',
          hint: 'Reset ink',
          run: () => {
            chapterState[currentChapterId].strokes.length = 0;
            renderInkLayer();
            annCtrl.notifySaved();
          }
        }
      ],
      getStrokes: () => chapterState[currentChapterId].strokes,
      setStrokes: next => {
        chapterState[currentChapterId].strokes = Array.isArray(next) ? next : [];
      },
      renderInk: renderInkLayer,
      onFit: fitViewport,
      onModeChange: () => syncModeAttr(),
      onAutoSave: () => {}
    });

    cmdBtn.addEventListener('click', () => annCtrl.openCommands());

    function syncModeAttr() {
      if (!annCtrl.isAnnotateOpen()) {
        viewport.dataset.tbMode = zoom > 1.01 ? 'pan' : 'read';
        return;
      }
      viewport.dataset.tbMode = spacePan ? 'pan' : annCtrl.getTool();
    }

    let activePageStroke = null;
    let activePageLen = 0;
    let activePageStartMs = 0;

    const gestureApi = attachCanvasGestures({
      viewport,
      ignoreTarget: target => Boolean(
        target.closest('.tb-annotate-float, .tb-cmd-backdrop, .tb-zoom-pill, .tb-floating-top, button, textarea, input, a')
      ),
      getZoom: () => zoom,
      getPan: () => ({ x: panX, y: panY }),
      getMinZoom: () => MIN_ZOOM,
      getMaxZoom: () => MAX_ZOOM,
      setTransform: (nextZ, nextX, nextY) => {
        zoom = clamp(nextZ, MIN_ZOOM, MAX_ZOOM);
        panX = nextX;
        panY = nextY;
        syncTransform();
        syncModeAttr();
      },
      onFit: notify => fitViewport(notify),
      onStylusDetected: () => showToast('Stylus detected — fingers move & pinch'),
      onRollbackNascent: () => {
        if (activePageStroke) {
          const st = chapterState[currentChapterId].strokes;
          if (Date.now() - activePageStartMs < 450 || activePageLen < 20) {
            if (st[st.length - 1] === activePageStroke) st.pop();
            renderInkLayer();
          }
          activePageStroke = null;
        }
        blankApis.forEach(api => api.rollbackIfNascent && api.rollbackIfNascent());
      },
      isDrawAllowed: () => annCtrl.isAnnotateOpen(),
      isPanToolActive: () => spacePan || (annCtrl.isAnnotateOpen() && annCtrl.getTool() === 'pan') || (!annCtrl.isAnnotateOpen() && zoom > 1.01),
      onDrawDown: e => {
        if (!annCtrl.isAnnotateOpen()) return;
        if (e.target.closest('.tb-blank-canvas, .tb-blank-textarea')) return;
        const curTool = annCtrl.getTool();
        const curCol = annCtrl.getColor();
        if (curTool === 'eraser' || (e.pointerType === 'pen' && e.button === 5)) {
          const pt = pagePoint(e);
          const st = chapterState[currentChapterId].strokes;
          for (let i = st.length - 1; i >= 0; i--) {
            if (st[i].points.some(p => Math.hypot(p.x - pt.x, p.y - pt.y) < 18)) {
              st.splice(i, 1);
            }
          }
          renderInkLayer();
          annCtrl.notifySaved();
          return;
        }
        try { viewport.setPointerCapture(e.pointerId); } catch {}
        const st = chapterState[currentChapterId];
        st.redoStack.length = 0;
        activePageStartMs = Date.now();
        activePageLen = 0;
        const hlCol = curCol === 'ink' || curCol === '#1d1d1f' ? '#fbbf24' : curCol;
        activePageStroke = {
          tool: curTool === 'highlight' ? 'highlight' : 'pen',
          color: curTool === 'highlight' ? hlCol : curCol,
          points: [pagePoint(e)]
        };
        st.strokes.push(activePageStroke);
        renderInkLayer();
      },
      onDrawMove: e => {
        if (!activePageStroke) return;
        const pt = pagePoint(e);
        const prev = activePageStroke.points[activePageStroke.points.length - 1];
        activePageLen += Math.hypot(pt.x - prev.x, pt.y - prev.y);
        activePageStroke.points.push(pt);
        renderInkLayer();
      },
      onDrawEnd: () => {
        if (activePageStroke) {
          activePageStroke = null;
          annCtrl.notifySaved();
        }
      }
    });

    function pagePoint(e) {
      const rect = pageEl.getBoundingClientRect();
      const w = Math.max(320, pageEl.offsetWidth || PAGE_WIDTH);
      const h = Math.max(600, pageEl.scrollHeight || 600);
      return {
        x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * w,
        y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * h
      };
    }

    function blankStateFor(blankId) {
      const map = chapterState[currentChapterId].blanks;
      if (!map[blankId]) map[blankId] = { strokes: [], text: '' };
      return map[blankId];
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

      const titleH2 = el('h2', 'tb-doc-title');
      const mdHash = el('span', 'tb-md-hash', '#');
      mdHash.setAttribute('aria-hidden', 'true');
      titleH2.append(mdHash, document.createTextNode(ch.title));
      contentEl.append(titleH2);

      const conceptBox = el('div', 'tb-concept-box');
      conceptBox.append(el('div', 'tb-section-label', 'KEY CONCEPT'));
      conceptBox.append(el('p', 'tb-concept-text', ch.concept));
      if (ch.equationLatex) appendMathBlock(conceptBox, ch.equationLatex);
      contentEl.append(conceptBox);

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
        savedState: blankStateFor(ch.blank.id),
        getActiveTool: () => annCtrl.isAnnotateOpen()
          ? { tool: annCtrl.getTool(), color: annCtrl.getColor() }
          : { tool: 'pen', color: 'ink' },
        shouldBlockTouchDraw: () => gestureApi.isStylusDetected() || gestureApi.hasActivePinch() || (annCtrl.isAnnotateOpen() && annCtrl.getTool() === 'pan'),
        onChange: () => annCtrl.notifySaved(),
        onSendWork: typeof options.onAskTutor === 'function'
          ? payload => options.onAskTutor(ch, payload)
          : null
      });
      if (blankEl._tbBlankApi) blankApis.push(blankEl._tbBlankApi);
      exSection.append(blankEl);
      contentEl.append(exSection);

      const hwSection = el('section', 'tb-hw-section');
      hwSection.append(el('div', 'tb-section-label', 'HOMEWORK PRACTICE'));
      ch.homework.forEach(hw => {
        const hwBlank = createBlankCanvasEl(hw, {
          savedState: blankStateFor(hw.id),
          getActiveTool: () => annCtrl.isAnnotateOpen()
            ? { tool: annCtrl.getTool(), color: annCtrl.getColor() }
            : { tool: 'pen', color: 'ink' },
          shouldBlockTouchDraw: () => gestureApi.isStylusDetected() || gestureApi.hasActivePinch() || (annCtrl.isAnnotateOpen() && annCtrl.getTool() === 'pan'),
          onChange: () => annCtrl.notifySaved(),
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

    Object.entries(tabButtons).forEach(([id, btn]) => {
      btn.addEventListener('click', () => renderChapter(id));
    });

    function zoomCenter(factor) {
      const rect = viewport.getBoundingClientRect();
      gestureApi.zoomAtPoint(rect.left + rect.width / 2, rect.top + rect.height / 2, zoom * factor);
    }
    zoomInBtn.addEventListener('click', () => zoomCenter(1.25));
    zoomOutBtn.addEventListener('click', () => zoomCenter(1 / 1.25));
    fitBtn.addEventListener('click', () => fitViewport(true));

    viewport.addEventListener('keydown', e => {
      if (annCtrl.isAnnotateOpen() && e.code === 'Space' && !spacePan && !e.target.closest('input,textarea')) {
        e.preventDefault();
        spacePan = true;
        syncModeAttr();
      }
    });
    viewport.addEventListener('keyup', e => {
      if (e.code === 'Space' && spacePan) {
        spacePan = false;
        syncModeAttr();
      }
    });

    renderChapter(currentChapterId);
    fitViewport(false);
    syncModeAttr();

    return {
      selectChapter: id => { if (CHAPTERS[id]) renderChapter(id); },
      redrawAll: () => {
        renderInkLayer();
        blankApis.forEach(api => api.redraw());
      },
      fit: () => fitViewport(false),
      getZoom: () => zoom,
      zoomByPoint: (cx, cy, nextZ) => gestureApi.zoomAtPoint(cx, cy, nextZ),
      getPan: () => ({ x: panX, y: panY }),
      getStrokeCount: () => chapterState[currentChapterId].strokes.length,
      isStylusDetected: () => gestureApi.isStylusDetected(),
      openCommands: () => annCtrl.openCommands(),
      openAnnotate: () => annCtrl.openAnnotate(),
      closeAnnotate: () => annCtrl.closeAnnotate(),
      isAnnotateOpen: () => annCtrl.isAnnotateOpen()
    };
  }

  window.LearnethTextbook = {
    CHAPTERS,
    PALETTE_COLORS,
    MIN_ZOOM,
    MAX_ZOOM,
    mountStudio,
    attachCanvasGestures,
    createQuickCommandsAndAnnotationController,
    createBlankCanvasEl,
    createSubjectUnderlay,
    strokesToSvgEl,
    rasterizeStrokesPng
  };

  const homeRoot = document.getElementById('textbook-canvas-root');
  if (homeRoot) {
    mountStudio(homeRoot, { initialChapter: 'quadratic' });
  }
})();
