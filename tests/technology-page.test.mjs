import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const root = new URL('../key_technologies/', import.meta.url);
const data = JSON.parse(await readFile(new URL('technologies.json', root), 'utf8'));
const getPage = d => readFile(new URL(d.slug + '/index.html', root), 'utf8');

test('three technologies share one stylesheet, script and eight ordered sections', async () => {
    assert.equal(data.length, 3);
    const lists = [];
    for (const d of data) {
        const html = await getPage(d);
        assert.equal((html.match(/href="\.\.\/technology-page\.css"/g) || []).length, 1);
        assert.equal((html.match(/src="\.\.\/technology-page\.js"/g) || []).length, 1);
        const sections = [...html.matchAll(/<section class="([^"]+)"/g)].map(m=>m[1]);
        assert.equal(sections.length, 8);
        lists.push(sections);
        assert.equal((html.match(/class="projects-gallery__card"/g) || []).length, 3);
        assert.equal((html.match(/<h1\b/g) || []).length, 1);
        assert.ok(html.includes(d.title));
        assert.equal((html.match(/<use href="#logo-proof">/g) || []).length, 2);
        assert.doesNotMatch(html, /<use href="(?!#)/);
        assert.equal((html.match(/aria-disabled="true" title="Страница объекта ещё не опубликована"/g) || []).length, d.projects.filter(p=>!p.url).length);
    }
    assert.deepEqual(lists[0], lists[1]); assert.deepEqual(lists[1], lists[2]);
});

test('each technology link from the local homepage leads to a rendered page', async () => {
    const home = await readFile(new URL('../main/index.html', root), 'utf8');
    for (const d of data) {
        assert.ok(home.includes('href="../key_technologies/' + d.slug + '/"'));
        assert.ok((await getPage(d)).includes('class="technology-page"'));
    }
});
