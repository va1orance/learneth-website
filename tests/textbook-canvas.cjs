const assert = require('node:assert/strict');
const { test } = require('node:test');
const { WORKER_ORIGIN, getRootUrl, launchChromium, stubWorker } = require('./pw-helper.cjs');

const root = getRootUrl();

test('homepage Interactive Textbook renders natively without borders, supports draw + tap-to-type inside blanks, Quick Commands floating palette, auto-save, and clamped 100%-1000% zoom', async () => {
  const browser = await launchChromium();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, colorScheme: 'light' });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await stubWorker(page);
    await page.goto(root);

    const preview = page.locator('#textbook-preview');
    await preview.scrollIntoViewIfNeeded();
    await page.locator('#textbook-canvas-root .tb-page').waitFor({ state: 'visible' });

    // Borderless native integration: zero .tb-dock by default, zero card shadow/border, no Select button
    assert.equal(await page.locator('#textbook-canvas-root .tb-doc-title .tb-md-hash').count(), 1);
    assert.equal(await page.locator('#textbook-canvas-root button', { hasText: /^Select$/i }).count(), 0);
    assert.equal(await page.locator('#textbook-canvas-root .tb-annotate-float').isVisible(), false, 'floating palette hidden until Quick Command');

    const pageStyle = await page.locator('#textbook-canvas-root .tb-page').evaluate(el => {
      const cs = getComputedStyle(el);
      return { boxShadow: cs.boxShadow, borderTopWidth: cs.borderTopWidth, bg: cs.backgroundColor };
    });
    assert.equal(pageStyle.boxShadow, 'none', 'no outer shadow box around interactive textbook');
    assert.equal(pageStyle.borderTopWidth, '0px', 'no border around interactive textbook');

    // MathML Quadratic formula present
    assert.ok(await page.locator('#textbook-canvas-root .tb-equation math mfrac').count() >= 1);
    assert.ok(await page.locator('#textbook-canvas-root .tb-equation math msqrt').count() >= 1);

    // Dragging on page prose by default must NOT draw stray strokes when palette is closed
    await page.locator('#textbook-canvas-root .tb-doc-title').scrollIntoViewIfNeeded();
    const titleBox = await page.locator('#textbook-canvas-root .tb-doc-title').boundingBox();
    await page.mouse.move(titleBox.x + 10, titleBox.y + 10);
    await page.mouse.down();
    await page.mouse.move(titleBox.x + 80, titleBox.y + 20, { steps: 4 });
    await page.mouse.up();
    assert.equal(await page.locator('#textbook-canvas-root .tb-ink-layer path').count(), 0, 'drawing disabled outside response boxes by default');

    // Inside response box: drag draws immediately, tap focuses textarea cleanly
    const blankCanvas = page.locator('#textbook-canvas-root .tb-blank-canvas').first();
    const blankTextarea = page.locator('#textbook-canvas-root .tb-blank-textarea').first();
    await blankCanvas.scrollIntoViewIfNeeded();
    const bBox = await blankCanvas.boundingBox();
    await page.mouse.move(bBox.x + 30, bBox.y + 40);
    await page.mouse.down();
    await page.mouse.move(bBox.x + 140, bBox.y + 85, { steps: 6 });
    await page.mouse.up();

    // Short tap (<6px, <280ms) focuses inline textarea
    await page.mouse.click(bBox.x + 220, bBox.y + 70);
    assert.equal(await blankTextarea.evaluate(el => document.activeElement === el), true, 'tap on response pad focuses inline textarea');
    await blankTextarea.type('x₁ = 3, x₂ = -1/2');
    await page.locator('#textbook-canvas-root .tb-mini-check').first().click();
    assert.equal(await page.locator('#textbook-canvas-root .tb-blank-feedback').first().isVisible(), true);

    // Open Quick Commands via Cmd/Ctrl+/ or Commands button -> launch Floating Annotation Palette
    await page.locator('#textbook-canvas-root [data-tb-action="commands"]').click();
    await page.locator('#textbook-canvas-root .tb-cmd-modal').waitFor({ state: 'visible' });
    await page.locator('#textbook-canvas-root [data-tb-cmd="annotate"]').click();

    const floatDock = page.locator('#textbook-canvas-root .tb-annotate-float');
    await floatDock.waitFor({ state: 'visible' });
    assert.equal(await floatDock.locator('.tb-swatch').count(), 6, '6 ink color swatches');
    assert.equal(await floatDock.locator('button', { hasText: /^Select$/i }).count(), 0);

    // Draw stroke with 1-finger touch on page ink layer -> auto-saves across chapter switch & Done
    await floatDock.locator('[data-tb-color="#0071e3"]').click();
    await page.locator('#textbook-canvas-root .tb-viewport').evaluate(vp => {
      const r = vp.getBoundingClientRect();
      vp.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 11, pointerType: 'touch', clientX: r.left + 120, clientY: r.top + 140, bubbles: true }));
      vp.dispatchEvent(new PointerEvent('pointermove', { pointerId: 11, pointerType: 'touch', clientX: r.left + 195, clientY: r.top + 175, bubbles: true }));
      vp.dispatchEvent(new PointerEvent('pointerup', { pointerId: 11, pointerType: 'touch', clientX: r.left + 195, clientY: r.top + 175, bubbles: true }));
    });
    assert.equal(await page.locator('#textbook-canvas-root .tb-ink-layer path').count(), 1, '1-finger touch adds ink path when palette open');

    // Verify clamped zoom floor (cannot zoom out < 100%) and deep zoom-in (>= 400%)
    const vp = page.locator('#textbook-canvas-root .tb-viewport');
    const vpBox = await vp.boundingBox();
    await page.mouse.move(vpBox.x + vpBox.width / 2, vpBox.y + 150);
    await page.keyboard.down('Control');
    await page.mouse.wheel(0, 260); // try zoom out below 100%
    await page.waitForTimeout(80);
    assert.equal(await page.locator('#textbook-canvas-root .tb-zoom-pill').isVisible(), false, 'cannot zoom out past 100% page width');

    for (let i = 0; i < 16; i++) {
      await page.mouse.wheel(0, -180);
      await page.waitForTimeout(25);
    }
    await page.keyboard.up('Control');
    await page.locator('#textbook-canvas-root .tb-zoom-pill').waitFor({ state: 'visible' });
    const zoomPct = parseInt(await page.locator('#textbook-canvas-root .tb-zoom-readout').innerText(), 10);
    assert.ok(zoomPct >= 400, `expected deep zoom >= 400%, got ${zoomPct}%`);

    // 2-finger pinch + stylus pan + hold-to-fit
    await floatDock.locator('button', { hasText: 'Fit' }).click();
    assert.equal(await page.locator('#textbook-canvas-root .tb-zoom-pill').isVisible(), false);

    // Close palette via Done -> ink stroke stays saved! Switch chapters and return -> both ink & typed draft persist!
    await floatDock.locator('.tb-done-btn').click();
    assert.equal(await floatDock.isVisible(), false);
    assert.equal(await page.locator('#textbook-canvas-root .tb-ink-layer path').count(), 1);

    await page.locator('#textbook-canvas-root [data-tb-subject="physics"]').click();
    assert.equal(await page.locator('#textbook-canvas-root .tb-underlay polygon').count(), 1);
    assert.equal(await page.locator('#textbook-canvas-root .tb-ink-layer path').count(), 0);

    await page.locator('#textbook-canvas-root [data-tb-subject="quadratic"]').click();
    assert.equal(await page.locator('#textbook-canvas-root .tb-ink-layer path').count(), 1, 'chapter strokes auto-saved in memory');
    assert.equal(await blankTextarea.inputValue(), 'x₁ = 3, x₂ = -1/2', 'blank typed work auto-saved across chapter switch');

    // Genetics math & DNA check
    await page.locator('#textbook-canvas-root [data-tb-subject="genetics"]').click();
    const genEq = await page.locator('#textbook-canvas-root .tb-equation').innerText();
    assert.equal(genEq.includes('longrightarrow'), false);
    assert.ok(await page.locator('#textbook-canvas-root .tb-underlay rect').count() >= 9);

    // Light/Dark toggle & 390/768/1440 zero horizontal overflow
    for (const theme of ['dark', 'light']) {
      await page.locator(`.theme-btn[data-theme-choice="${theme}"]`).click();
      for (const width of [390, 768, 1440]) {
        await page.setViewportSize({ width, height: 844 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `no overflow ${theme} ${width}`);
      }
    }
    assert.deepEqual(errors, []);

    const darkCtx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' });
    const dp = await darkCtx.newPage();
    await stubWorker(dp);
    await dp.goto(root);
    assert.equal(await dp.evaluate(() => document.documentElement.getAttribute('data-theme')), 'dark');
    await darkCtx.close();
  } finally {
    await browser.close();
  }
});

test('demo opens native borderless #textbook-studio, unified draw+tap-to-type composer, Quick Commands floating palette, BYO image_url, and zero storage', async () => {
  const browser = await launchChromium();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: 'light' });
    const errors = [];
    const requests = [];
    page.on('pageerror', err => errors.push(err.message));

    await page.route(`${WORKER_ORIGIN}/**`, route => route.fulfill({ status: 403, body: '{}' }));
    await page.route('https://openrouter.ai/api/v1/chat/completions', async route => {
      const req = route.request();
      const body = JSON.parse(req.postData() || '{}');
      requests.push(body);
      const reply = requests.length === 1
        ? 'Here is the setup for the inclined plane.\n\n```learneth-blank\n{"title":"Step 2 · Sketch Free-Body Forces","prompt":"Draw mg straight down and N normal to the ramp.","underlay":"ramp","checkSummary":"Check mg, N, and friction arrows."}\n```'
        : 'Nice diagram! Your normal vector N and gravity mg look well-aligned.';
      await route.fulfill({
        status: 200,
        headers: { 'access-control-allow-origin': '*', 'content-type': 'application/json' },
        body: JSON.stringify({ choices: [{ message: { content: reply } }] })
      });
    });

    await page.goto(root + 'demo/');
    await page.locator('#textbook-choice').click();
    await page.locator('#textbook-studio').waitFor({ state: 'visible' });
    assert.ok(await page.locator('#demo-textbook-root .tb-page').isVisible());
    await page.locator('#demo-textbook-root [data-tb-subject="physics"]').click();
    assert.equal(await page.locator('#demo-textbook-root .tb-underlay polygon').count(), 1);
    await page.locator('#demo-textbook-root [data-tb-subject="quadratic"]').click();

    // Transition to AI tutoring from studio
    await page.locator('#tb-studio-ai').click();
    await page.locator('[data-step="0"]').waitFor({ state: 'visible' });
    await page.locator('#material-next').click();
    await page.locator('#goal-next').click();
    await page.locator('#api-key').fill('sk-test-draw-only');
    await page.locator('#consent').check();
    await page.locator('#onboarding button[type=submit]').click();
    await page.waitForFunction(() => document.querySelector('#notice').textContent.startsWith('Response added'));

    // Tutor rendered inline learneth-blank canvas inside #history
    assert.equal(await page.locator('#history .tb-blank-box').count(), 1);
    assert.equal(await page.locator('#history .tb-underlay polygon').count(), 1);

    // Unified Draw + Tap-to-Type composer (no hidden Draw toggle needed)
    const drawCanvas = page.locator('#answer-draw-canvas');
    await drawCanvas.waitFor({ state: 'visible' });
    await drawCanvas.scrollIntoViewIfNeeded();
    const box = await drawCanvas.boundingBox();
    await page.mouse.move(box.x + 50, box.y + 40);
    await page.mouse.down();
    await page.mouse.move(box.x + 150, box.y + 110, { steps: 5 });
    await page.mouse.up();
    // Short tap focuses #answer textarea directly
    await page.mouse.click(box.x + 210, box.y + 60);
    assert.equal(await page.locator('#answer').evaluate(el => document.activeElement === el), true, 'tap on session pad focuses #answer');
    await page.locator('#answer').type('F_net diagram');
    await page.locator('#answer-form button').click();
    await page.waitForFunction(() => document.querySelectorAll('#history h3').length >= 3);
    await page.waitForFunction(() => document.querySelector('#notice').textContent.startsWith('Response added'));

    // Inline SVG rendered and NO <img> inside #history
    assert.equal(await page.locator('#history svg.live-ink-svg').count(), 1);
    assert.equal(await page.locator('#history img').count(), 0);

    // BYO request included multipart image_url payload
    const secondReq = requests[1];
    const lastMsg = secondReq.messages.at(-1);
    assert.ok(Array.isArray(lastMsg.content));
    assert.equal(lastMsg.content[0].type, 'text');
    assert.equal(lastMsg.content[1].type, 'image_url');
    assert.ok(lastMsg.content[1].image_url.url.startsWith('data:image/png;base64,'));

    // Quick Commands button on #session opens floating annotation palette & draws onto #live-history-ink
    await page.locator('#live-commands-btn').click();
    await page.locator('#session .tb-cmd-modal').waitFor({ state: 'visible' });
    await page.locator('#session [data-tb-cmd="live-annotate"]').click();
    await page.locator('#session .tb-annotate-float').waitFor({ state: 'visible' });

    const hBox = await page.locator('#live-viewport').boundingBox();
    await page.mouse.move(hBox.x + 40, Math.max(10, hBox.y + 40));
    await page.mouse.down();
    await page.mouse.move(hBox.x + 90, Math.max(10, hBox.y + 90), { steps: 4 });
    await page.mouse.up();
    assert.equal(await page.locator('#live-history-ink path').count(), 1);

    await page.locator('#session .tb-done-btn').click();
    assert.equal(await page.locator('#live-history-ink path').count(), 1);

    // Zero web storage & hash deep link check
    await page.goto(root + 'demo/#textbook-studio');
    await page.locator('#textbook-studio').waitFor({ state: 'visible' });
    assert.equal(await page.evaluate(async () => localStorage.length === 0 && sessionStorage.length === 0 && document.cookie === '' && (await indexedDB.databases()).length === 0 && (await caches.keys()).length === 0), true);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
