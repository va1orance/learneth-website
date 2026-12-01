const assert = require('node:assert/strict');
const { test } = require('node:test');
const { WORKER_ORIGIN, getRootUrl, launchChromium, stubWorker } = require('./pw-helper.cjs');

const root = getRootUrl();

test('homepage Interactive Textbook Studio renders unboxed, supports 1-finger draw, 2-finger pinch zoom, stylus->pan auto switch, hold-fit, Markdown heading zoom, and OS Dark Mode', async () => {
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

    // Unboxed full-width studio shell without Select button, with Markdown # heading inside zoomable stage
    assert.equal(await page.locator('#textbook-canvas-root .tb-doc-title .tb-md-hash').count(), 1);
    assert.equal(await page.locator('#textbook-canvas-root button', { hasText: /^Select$/i }).count(), 0);
    const shellStyle = await page.locator('#textbook-canvas-root .tb-studio-shell').evaluate(el => {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return { borderTopWidth: cs.borderTopWidth, borderRadius: cs.borderRadius, width: Math.round(r.width) };
    });
    assert.equal(shellStyle.borderTopWidth, '0px');
    assert.equal(shellStyle.borderRadius, '0px');
    assert.ok(shellStyle.width >= 1400, `unboxed studio fills width (${shellStyle.width})`);

    // MathML Quadratic formula present
    assert.ok(await page.locator('#textbook-canvas-root .tb-equation math mfrac').count() >= 1, 'Quadratic formula mfrac');
    assert.ok(await page.locator('#textbook-canvas-root .tb-equation math msqrt').count() >= 1, 'Quadratic formula msqrt');

    // 1-finger touch draws margin ink before stylus detection
    await page.locator('#textbook-canvas-root .tb-viewport').evaluate(vp => {
      const r = vp.getBoundingClientRect();
      vp.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 11, pointerType: 'touch', clientX: r.left + 40, clientY: r.top + 140, bubbles: true }));
      vp.dispatchEvent(new PointerEvent('pointermove', { pointerId: 11, pointerType: 'touch', clientX: r.left + 75, clientY: r.top + 175, bubbles: true }));
      vp.dispatchEvent(new PointerEvent('pointerup', { pointerId: 11, pointerType: 'touch', clientX: r.left + 75, clientY: r.top + 175, bubbles: true }));
    });
    assert.equal(await page.locator('#textbook-canvas-root .tb-ink-layer path').count(), 1, '1-finger touch adds ink path');

    // 2-finger pinch-to-zoom zooms in & adds NO stray ink dot!
    const zoom0 = await page.locator('#textbook-canvas-root .tb-zoom-readout').innerText();
    await page.locator('#textbook-canvas-root .tb-viewport').evaluate(vp => {
      const r = vp.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      vp.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 21, pointerType: 'touch', clientX: cx - 40, clientY: cy, bubbles: true }));
      vp.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 22, pointerType: 'touch', clientX: cx + 40, clientY: cy, bubbles: true }));
      vp.dispatchEvent(new PointerEvent('pointermove', { pointerId: 21, pointerType: 'touch', clientX: cx - 100, clientY: cy, bubbles: true }));
      vp.dispatchEvent(new PointerEvent('pointermove', { pointerId: 22, pointerType: 'touch', clientX: cx + 100, clientY: cy, bubbles: true }));
      vp.dispatchEvent(new PointerEvent('pointerup', { pointerId: 21, pointerType: 'touch', clientX: cx - 100, clientY: cy, bubbles: true }));
      vp.dispatchEvent(new PointerEvent('pointerup', { pointerId: 22, pointerType: 'touch', clientX: cx + 100, clientY: cy, bubbles: true }));
    });
    const zoomAfterPinch = await page.locator('#textbook-canvas-root .tb-zoom-readout').innerText();
    assert.notEqual(zoomAfterPinch, zoom0, '2-finger pinch changes zoom readout');
    assert.equal(await page.locator('#textbook-canvas-root .tb-ink-layer path').count(), 1, 'pinch leaves zero stray ink');

    // Press & hold (650ms still touch) triggers Fit page to screen cleanly without adding ink
    await page.locator('#textbook-canvas-root .tb-viewport').evaluate(vp => {
      const r = vp.getBoundingClientRect();
      vp.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 31, pointerType: 'touch', clientX: r.left + 44, clientY: r.top + 220, bubbles: true }));
    });
    await page.waitForTimeout(700);
    await page.locator('#textbook-canvas-root .tb-viewport').evaluate(vp => {
      const r = vp.getBoundingClientRect();
      vp.dispatchEvent(new PointerEvent('pointerup', { pointerId: 31, pointerType: 'touch', clientX: r.left + 44, clientY: r.top + 220, bubbles: true }));
    });
    assert.equal(await page.locator('#textbook-canvas-root .tb-zoom-readout').innerText(), zoom0, 'hold-to-fit restores zoom');
    assert.equal(await page.locator('#textbook-canvas-root .tb-ink-layer path').count(), 1, 'hold-to-fit leaves no stray dot');

    // Stylus draws ink AND auto-switches 1-finger touch to 2D pan
    await page.locator('#textbook-canvas-root .tb-viewport').evaluate(vp => {
      const r = vp.getBoundingClientRect();
      vp.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 41, pointerType: 'pen', clientX: r.left + 50, clientY: r.top + 160, bubbles: true }));
      vp.dispatchEvent(new PointerEvent('pointermove', { pointerId: 41, pointerType: 'pen', clientX: r.left + 90, clientY: r.top + 190, bubbles: true }));
      vp.dispatchEvent(new PointerEvent('pointerup', { pointerId: 41, pointerType: 'pen', clientX: r.left + 90, clientY: r.top + 190, bubbles: true }));
    });
    assert.equal(await page.locator('#textbook-canvas-root .tb-ink-layer path').count(), 2, 'stylus draws path');

    const stageBefore = await page.locator('#textbook-canvas-root .tb-stage').evaluate(el => el.style.transform || '');
    await page.locator('#textbook-canvas-root .tb-viewport').evaluate(vp => {
      const r = vp.getBoundingClientRect();
      vp.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 42, pointerType: 'touch', clientX: r.left + r.width / 2, clientY: r.top + 180, bubbles: true }));
      vp.dispatchEvent(new PointerEvent('pointermove', { pointerId: 42, pointerType: 'touch', clientX: r.left + r.width / 2 - 90, clientY: r.top + 180, bubbles: true }));
      vp.dispatchEvent(new PointerEvent('pointerup', { pointerId: 42, pointerType: 'touch', clientX: r.left + r.width / 2 - 90, clientY: r.top + 180, bubbles: true }));
    });
    const stageAfter = await page.locator('#textbook-canvas-root .tb-stage').evaluate(el => el.style.transform || '');
    assert.notEqual(stageBefore, stageAfter, '1-finger touch pans page after stylus detection');
    assert.equal(await page.locator('#textbook-canvas-root .tb-ink-layer path').count(), 2, 'touch pan does not draw ink');

    await page.locator('#textbook-canvas-root [data-tb-action="fit"]').click();

    // Draw with stylus on inline blank step + check feedback
    const blankCanvas = page.locator('#textbook-canvas-root .tb-blank-canvas').first();
    await blankCanvas.scrollIntoViewIfNeeded();
    await blankCanvas.evaluate(cv => {
      const r = cv.getBoundingClientRect();
      cv.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 51, pointerType: 'pen', clientX: r.left + 40, clientY: r.top + 50, bubbles: true }));
      cv.dispatchEvent(new PointerEvent('pointermove', { pointerId: 51, pointerType: 'pen', clientX: r.left + 120, clientY: r.top + 65, bubbles: true }));
      cv.dispatchEvent(new PointerEvent('pointerup', { pointerId: 51, pointerType: 'pen', clientX: r.left + 120, clientY: r.top + 65, bubbles: true }));
    });
    await page.locator('#textbook-canvas-root .tb-mini-check').first().click();
    assert.equal(await page.locator('#textbook-canvas-root .tb-blank-feedback').first().isVisible(), true);

    // Switch to Physics & Genetics chapters
    await page.locator('#textbook-canvas-root [data-tb-subject="physics"]').click();
    assert.equal(await page.locator('#textbook-canvas-root .tb-underlay polygon').count(), 1, 'Physics ramp underlay rendered');

    await page.locator('#textbook-canvas-root [data-tb-subject="genetics"]').click();
    const genEq = await page.locator('#textbook-canvas-root .tb-equation').innerText();
    assert.equal(genEq.includes('longrightarrow'), false);
    assert.ok(await page.locator('#textbook-canvas-root .tb-underlay rect').count() >= 9, 'Genetics DNA underlay bases rendered');

    // Light/Dark toggle & mobile 390/768/1440 overflow checks
    for (const theme of ['dark', 'light']) {
      await page.locator(`.theme-btn[data-theme-choice="${theme}"]`).click();
      for (const width of [390, 768, 1440]) {
        await page.setViewportSize({ width, height: 844 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `no overflow ${theme} ${width}`);
      }
    }
    assert.deepEqual(errors, []);

    // Verify OS Dark Mode opens directly in dark theme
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

test('demo opens unboxed full-viewport #textbook-studio, removes Select, supports Draw mode SVG + BYO image_url + pinch + Dark Mode', async () => {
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

    // Open textbook studio via #textbook-choice -> must occupy entire viewport minus top bar
    await page.goto(root + 'demo/');
    await page.locator('#textbook-choice').click();
    await page.locator('#textbook-studio').waitFor({ state: 'visible' });
    assert.ok(await page.locator('#demo-textbook-root .tb-page').isVisible());
    const studioRect = await page.locator('#demo-textbook-root .tb-studio-shell').boundingBox();
    assert.ok(studioRect && studioRect.width >= 1260 && studioRect.height >= 700, `full viewport textbook (${JSON.stringify(studioRect)})`);
    await page.locator('#demo-textbook-root [data-tb-subject="physics"]').click();
    assert.equal(await page.locator('#demo-textbook-root .tb-underlay polygon').count(), 1, 'demo studio subject tab clickable');
    await page.locator('#demo-textbook-root [data-tb-subject="quadratic"]').click();
    assert.equal(await page.locator('#live-annotate-bar button', { hasText: /^Select$/i }).count(), 0);
    assert.equal(await page.locator('#demo-textbook-root button', { hasText: /^Select$/i }).count(), 0);

    // Transition to AI tutoring from studio
    await page.locator('#tb-studio-ai').click();
    await page.locator('[data-step="0"]').waitFor({ state: 'visible' });
    assert.match(await page.locator('#material').inputValue(), /Quadratic Formula/);
    await page.locator('#material-next').click();
    await page.locator('#goal-next').click();
    await page.locator('#api-key').fill('sk-test-draw-only');
    await page.locator('#consent').check();
    await page.locator('#onboarding button[type=submit]').click();
    await page.waitForFunction(() => document.querySelector('#notice').textContent.startsWith('Response added'));

    // Tutor rendered inline learneth-blank canvas inside #history
    assert.equal(await page.locator('#history .tb-blank-box').count(), 1);
    assert.equal(await page.locator('#history .tb-underlay polygon').count(), 1);

    // Switch answer composer to Draw mode & submit sketch + note
    await page.locator('#answer-mode-draw').click();
    const drawCanvas = page.locator('#answer-draw-canvas');
    await drawCanvas.waitFor({ state: 'visible' });
    await drawCanvas.scrollIntoViewIfNeeded();
    const box = await drawCanvas.boundingBox();
    await page.mouse.move(box.x + 50, box.y + 40);
    await page.mouse.down();
    await page.mouse.move(box.x + 150, box.y + 110, { steps: 5 });
    await page.mouse.up();
    await page.locator('#answer').fill('F_net diagram');
    await page.locator('#answer-form button').click();
    await page.waitForFunction(() => document.querySelectorAll('#history h3').length >= 3);
    await page.waitForFunction(() => document.querySelector('#notice').textContent.startsWith('Response added'));

    // Verify inline SVG rendered and NO <img> inside #history
    assert.equal(await page.locator('#history svg.live-ink-svg').count(), 1);
    assert.equal(await page.locator('#history img').count(), 0);

    // Verify BYO request included multipart image_url payload
    const secondReq = requests[1];
    const lastMsg = secondReq.messages.at(-1);
    assert.ok(Array.isArray(lastMsg.content), 'BYO drawing turn sends multipart content array');
    assert.equal(lastMsg.content[0].type, 'text');
    assert.equal(lastMsg.content[1].type, 'image_url');
    assert.ok(lastMsg.content[1].image_url.url.startsWith('data:image/png;base64,'));

    // Verify session margin Pen (active by default without Select) & 2-finger pinch Zoom
    await page.locator('#live-annotate-bar').scrollIntoViewIfNeeded();
    const hBox = await page.locator('#live-viewport').boundingBox();
    assert.ok(hBox, 'live-viewport has bounding box');
    await page.mouse.move(hBox.x + 20, Math.max(10, hBox.y + 40));
    await page.mouse.down();
    await page.mouse.move(hBox.x + 50, Math.max(10, hBox.y + 80), { steps: 4 });
    await page.mouse.up();
    assert.equal(await page.locator('#live-history-ink path').count(), 1);

    await page.locator('#live-zoom-in').click();
    assert.notEqual(await page.locator('#live-zoom-val').innerText(), '100%');
    await page.locator('#live-zoom-fit').click();
    assert.equal(await page.locator('#live-zoom-val').innerText(), '100%');

    // Direct #textbook hash navigation & OS Dark Mode check
    await page.goto(root + 'demo/#textbook-studio');
    await page.locator('#textbook-studio').waitFor({ state: 'visible' });
    assert.equal(await page.evaluate(async () => localStorage.length === 0 && sessionStorage.length === 0 && document.cookie === '' && (await indexedDB.databases()).length === 0 && (await caches.keys()).length === 0), true);
    assert.deepEqual(errors, []);

    const darkCtx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' });
    const dp = await darkCtx.newPage();
    await dp.goto(root + 'demo/');
    assert.equal(await dp.evaluate(() => document.documentElement.getAttribute('data-theme')), 'dark');
    await darkCtx.close();
  } finally {
    await browser.close();
  }
});
