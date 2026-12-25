import { test, expect } from '@playwright/test';

const EXPECTED_ASSETS = [
  'hero-student',
  'crossroads',
  'panel-1-assess',
  'panel-2-discover',
  'panel-3-understand',
  'panel-4-plan',
  'stream-pcm',
  'stream-pcb',
  'stream-commerce',
  'stream-arts',
  'compass-emblem',
];

async function scrollNaturally(page) {
  const totalHeight = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= totalHeight; y += 360) {
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(70);
  }
  const imgs = await page.locator('img').all();
  for (const img of imgs) {
    await img.scrollIntoViewIfNeeded();
  }
  await page.evaluate(async () => {
    const all = Array.from(document.querySelectorAll('img'));
    await Promise.all(
      all.map((img) => {
        if (img.complete && img.naturalWidth > 0) return img.decode().catch(() => {});
        return new Promise((resolve) => {
          const t = setTimeout(resolve, 4000);
          img.addEventListener('load', () => { clearTimeout(t); resolve(); }, { once: true });
          img.addEventListener('error', () => { clearTimeout(t); resolve(); }, { once: true });
        });
      })
    );
    window.scrollTo(0, 0);
  });
}

test('all 11 manga illustrations, skeletons, fonts, and layout pass normal user scroll', async ({ page }) => {
  const failedAssets = [];
  page.on('requestfailed', (req) => {
    const url = req.url();
    if (!url.includes('/health')) {
      failedAssets.push({ url, reason: req.failure()?.errorText || 'failed' });
    }
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => document.fonts.ready);

  // Hero artwork must load eagerly and never be overlapped by Guide launcher at scrollY=0
  const heroImg = page.locator('[data-tour="hero-intro"] img').first();
  await expect(heroImg).toBeVisible();
  await expect.poll(() => heroImg.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true);
  await expect(page.getByLabel('Open CareerPilot Guide')).toHaveCount(0);

  // Natural scroll through every section
  await scrollNaturally(page);

  // Verify every expected illustration decoded and is visible with no persistent skeleton
  const audit = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img')).map((img) => {
      const cs = getComputedStyle(img);
      const skel = img.parentElement?.querySelector('.skeleton-shimmer');
      return {
        src: img.currentSrc || img.getAttribute('src') || '',
        complete: img.complete,
        naturalWidth: img.naturalWidth,
        opacity: cs.opacity,
        visibility: cs.visibility,
        display: cs.display,
        hasSkeleton: Boolean(skel),
      };
    });
    const fonts = {
      bodoni600: document.fonts.check('600 48px "Bodoni Moda Variable"'),
      bodoniItalic: document.fonts.check('italic 500 32px "Bodoni Moda Variable"'),
      geist: document.fonts.check('400 16px "Geist"'),
      mono: document.fonts.check('400 12px "IBM Plex Mono"'),
    };
    const h1 = document.querySelector('h1');
    const h1Style = h1 ? getComputedStyle(h1) : null;
    return {
      imgs,
      fonts,
      h1Font: h1Style?.fontFamily || '',
      overflow: document.documentElement.scrollWidth > window.innerWidth,
    };
  });

  expect(failedAssets).toEqual([]);
  expect(audit.overflow).toBe(false);
  expect(audit.fonts.bodoni600).toBe(true);
  expect(audit.fonts.bodoniItalic).toBe(true);
  expect(audit.fonts.geist).toBe(true);
  expect(audit.fonts.mono).toBe(true);
  expect(audit.h1Font).toContain('Bodoni Moda');

  for (const token of EXPECTED_ASSETS) {
    const match = audit.imgs.find((i) => i.src.includes(token));
    expect(match, `Missing image for ${token}`).toBeTruthy();
    expect(match.complete, `Incomplete image ${token}`).toBe(true);
    expect(match.naturalWidth, `Zero naturalWidth for ${token}`).toBeGreaterThan(0);
    expect(match.opacity, `Hidden opacity for ${token}`).toBe('1');
    expect(match.visibility, `Hidden visibility for ${token}`).toBe('visible');
    expect(match.hasSkeleton, `Persistent skeleton for ${token}`).toBe(false);
  }
});

test('cached images render on reload and image failure shows retry fallback', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await scrollNaturally(page);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await scrollNaturally(page);

  const cachedOk = await page.evaluate(() =>
    Array.from(document.querySelectorAll('img')).every((img) => img.complete && img.naturalWidth > 0)
  );
  expect(cachedOk).toBe(true);

  // Abort crossroads artwork to verify graceful error fallback
  await page.route('**/*crossroads*.webp*', (route) => route.abort());
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('#crossroads').scrollIntoViewIfNeeded();
  await expect(page.locator('#crossroads').getByText('Illustration unavailable')).toBeVisible();
  await expect(page.locator('#crossroads').getByRole('button', { name: 'Retry' })).toBeVisible();
});

test('dark mode preserves readable links, focus and small-screen layout', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('careerpilot_theme', 'dark');
    localStorage.setItem('careerpilot_privacy_consent', 'essential');
  });
  for (const path of ['/', '/explore', '/auth', '/demo']) {
    await page.goto(path);
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(page.locator('h1').first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path).toBe(true);
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus-visible').first()).toHaveCSS('outline-style', 'solid');
  }
});
