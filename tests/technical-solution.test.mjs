import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';

const pageUrl = new URL('../main/index.html', import.meta.url);
const imagePath = new URL('../main/images/technical-solution/roof-inspection-tablet.png', import.meta.url);

async function getPageHtml() {
    return readFile(pageUrl, 'utf8');
}

test('technical solution CTA uses the supplied inspection image and sprite benefits', async () => {
    const html = await getPageHtml();
    const benefits = html.match(/class="technical-solution__benefit"/g) ?? [];

    assert.match(html, /<link[^>]+href="\.\/technical-solution\.css(?:\?v=[^\"]+)?"/);
    assert.match(html, /<script[^>]+src="\.\.\/header\/header\.js(?:\?v=[^\"]+)?"/);
    assert.match(html, /<section[^>]+class="technical-solution"[^>]+id="technical-solution"/);
    assert.match(html, /class="technical-solution__background"[^>]+src="\.\/images\/technical-solution\/roof-inspection-tablet\.png"/);
    assert.equal(benefits.length, 3);
    assert.match(html, /<use href="#ui-search"><\/use>/);
    assert.match(html, /<use href="#ui-layers"><\/use>/);
    assert.match(html, /<use href="#technical-calendar-check"><\/use>/);
    assert.match(html, /class="technical-solution__cta[^>]+href="#consultation"/);
    await access(imagePath);
});
