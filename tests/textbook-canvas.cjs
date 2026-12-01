const assert = require('node:assert/strict');
const { test } = require('node:test');
const { WORKER_ORIGIN, getRootUrl, launchChromium, stubWorker } = require('./pw-helper.cjs');

const root = getRootUrl();

test('homepage Interactive Textbook Studio renders MathML, switches subjects, draws margin ink, pans left/right, zooms, and adapts to Dark/mobile', async () => {
  const browser = await launchChromium();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await stubWorker(page);
    await page.goto(root);

    const preview = page.locator('#textbook-preview');
    await preview.scrollIntoViewIfNeeded();
    await page.locator('#textbook-canvas-root .tb-page').waitFor({ state: 'visible' });

    // MathML Quadratic formula present
    assert.ok(await page.locator('#textbook-canvas-root .tb-equation math mfrac').count() >= 1, 'Quadratic formula mfrac');
    assert.ok(await page.locator('#textbook-canvas-root .tb-equation math msqrt').count() >= 1, 'Quadratic formula msqrt');

    // Draw margin ink anywhere on the page
    const vpBox = await page.locator('#textbook-canvas-root .tb-viewport').boundingBox();
    assert.ok(vpBox, 'viewport has bounding box');
    await page.mouse.move(vpBox.x + 28, vpBox.y + 120);
    await page.mouse.down();
    await page.mouse.move(vpBox.x + 48, vpBox.y + 145, { steps: 5 });
    await page.mouse.up();
    assert.equal(await page.locator('#textbook-canvas-root .tb-ink-layer path').count(), 1, 'margin ink path added');

    // Zoom in + Pan left/right
    const zoom0 = await page.locator('#textbook-canvas-root .tb-zoom-readout').innerText();
    await page.locator('#textbook-canvas-root [data-tb-action="zoom-in"]').click();
    const zoom1 = await page.locator('#textbook-canvas-root .tb-zoom-readout').innerText();
    assert.notEqual(zoom0, zoom1);

    const stageBefore = await page.locator('#textbook-canvas-root .tb-stage').evaluate(el => el.style.transform || '');
    await page.locator('#textbook-canvas-root [data-tb-tool="pan"]').click();
    const panVpBox = await page.locator('#textbook-canvas-root .tb-viewport').boundingBox();
    await page.mouse.move(panVpBox.x + panVpBox.width / 2, panVpBox.y + 150);
    await page.mouse.down();
    await page.mouse.move(panVpBox.x + panVpBox.width / 2 - 80, panVpBox.y + 150, { steps: 5 });
    await page.mouse.up();
    const stageAfter = await page.locator('#textbook-canvas-root .tb-stage').evaluate(el => el.style.transform || '');
    assert.notEqual(stageBefore, stageAfter, 'pan transforms stage horizontally');
    await page.locator('#textbook-canvas-root [data-tb-action="fit"]').click();
    await page.locator('#textbook-canvas-root [data-tb-tool="pen"]').click();

    // Draw on inline blank step + check feedback
    const blankCanvas = page.locator('#textbook-canvas-root .tb-blank-canvas').first();
    await blankCanvas.scrollIntoViewIfNeeded();
    const blankBox = await blankCanvas.boundingBox();
    await page.mouse.move(blankBox.x + 40, blankBox.y + 50);
    await page.mouse.down();
    await page.mouse.move(blankBox.x + 120, blankBox.y + 65, { steps: 5 });
    await page.mouse.up();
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
  } finally {
    await browser.close();
  }
});

test('demo opens #textbook-studio, renders learneth-blank fences, supports Draw mode SVG + BYO image_url, and preserves storage/CSP invariants', async () => {
  const browser = await launchChromium();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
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

    // Open textbook studio via #textbook-choice
    await page.goto(root + 'demo/');
    await page.locator('#textbook-choice').click();
    await page.locator('#textbook-studio').waitFor({ state: 'visible' });
    assert.ok(await page.locator('#demo-textbook-root .tb-page').isVisible());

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

    // Verify session margin Pen & Zoom
    await page.locator('#live-annotate-bar').scrollIntoViewIfNeeded();
    await page.locator('#live-tool-pen').click();
    const hBox = await page.locator('#live-viewport').boundingBox();
    assert.ok(hBox, 'live-viewport has bounding box');
    await page.mouse.move(hBox.x + 20, Math.max(10, hBox.y + 40));
    await page.mouse.down();
    await page.mouse.move(hBox.x + 50, Math.max(10, hBox.y + 80), { steps: 4 });
    await page.mouse.up();
    assert.equal(await page.locator('#live-history-ink path').count(), 1);

    await page.locator('#live-zoom-in').click();
    assert.equal(await page.locator('#live-zoom-val').innerText(), '120%');

    // Direct #textbook hash navigation
    await page.goto(root + 'demo/#textbook');
    await page.locator('#textbook-studio').waitFor({ state: 'visible' });
    assert.equal(await page.evaluate(async () => localStorage.length === 0 && sessionStorage.length === 0 && document.cookie === '' && (await indexedDB.databases()).length === 0 && (await caches.keys()).length === 0), true);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
