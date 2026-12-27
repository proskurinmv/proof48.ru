import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';

const pageUrl = new URL('../main/index.html', import.meta.url);
const imagePath = new URL('../main/images/knowledge/proof-roofing-expert.png', import.meta.url);

async function getPageHtml() {
    return readFile(pageUrl, 'utf8');
}

test('knowledge section presents three expert materials with the supplied portrait', async () => {
    const html = await getPageHtml();
    const items = html.match(/class="knowledge__item"/g) ?? [];
    const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

    assert.match(html, /<link[^>]+href="\.\/knowledge\.css(?:\?v=[^\"]+)?"/);
    assert.match(html, /<section[^>]+class="knowledge(?:\s+[^\"]+)?"[^>]+id="knowledge"[^>]+aria-labelledby="knowledge-title"/);
    assert.match(html, /class="knowledge__image"[^>]+src="\.\/images\/knowledge\/proof-roofing-expert\.png"/);
    assert.equal(items.length, 3);
    assert.match(text, /Почему протекает промышленная кровля и как устранить причину/);
    assert.match(text, /Когда промышленную кровлю можно восстановить без полного демонтажа/);
    assert.match(text, /Гидроизоляция подземных сооружений: причины протечек и методы защиты/);
    const titles = [...html.matchAll(/<h3 class="knowledge__item-title">([^<]+)<\/h3>/g)].map(([, title]) => title);
    assert.equal(new Set(titles).size, 3);
    const cards = [...html.matchAll(/<a\b[^>]*href="([^\"]+)"[^>]*class="knowledge__item"[^>]*>[\s\S]*?<img[^>]+src="([^\"]+)"/g)];
    assert.equal(cards.length, 3);
    assert.equal(new Set(cards.map(([, href]) => href)).size, 3);
    assert.equal(new Set(cards.map(([, , src]) => src)).size, 3);
    for (const [, , src] of cards) await access(new URL(src, new URL('../main/index.html', import.meta.url)));
    assert.match(html, /<use href="#icon_arrow_right_3"><\/use>/);
    await access(imagePath);
});
