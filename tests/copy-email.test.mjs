import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const pages = {
    'main/index.html': 1,
    'company/index.html': 2,
    'contacts/index.html': 2,
    'news/index.html': 1,
    'news-page/index.html': 1,
    'service/service-hero.html': 1,
};

for (const [file, count] of Object.entries(pages)) {
    test(`${file}: all email controls reuse the shared copy component`, async () => {
        const html = await readFile(new URL('../' + file, import.meta.url), 'utf8');
        assert.equal((html.match(/href="\.\.\/component\/copy\/style\.css"/g) || []).length, 1);
        assert.equal((html.match(/src="\.\.\/component\/copy\/copy\.js"/g) || []).length, 1);
        const buttons = [...html.matchAll(/<button\b[^>]*\bdata-email="info@proof48\.ru"[^>]*>[\s\S]*?<\/button>/g)];
        assert.equal(buttons.length, count);
        for (const [button] of buttons) {
            assert.match(button, /class="[^"]*\btooltip-wrap\b/);
            assert.match(button, /type="button"/);
            assert.match(button, /onclick="copyToClipboard\(this\)"/);
            assert.match(button, /aria-label="Скопировать адрес info@proof48\.ru"/);
            assert.match(button, /info@proof48\.ru\s*<svg[^>]*>\s*<use href="#icon_copy"><\/use>/);
            assert.match(button, /class="tooltip" role="status" aria-live="polite" aria-atomic="true">Скопировано!/);
        }
        assert.doesNotMatch(html, /data-email="(?!info@proof48\.ru")/);
        assert.doesNotMatch(html, /href="mailto:info@proof48\.ru"/);
    });
}
