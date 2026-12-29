import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const load = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('PROOF extends the existing generic typography scale without duplicate role tokens', async () => {
    const css = await load('custom/ui.css');
    assert.match(css, /--fz-5xl:\s*2\.625rem;/);
    assert.match(css, /--fz-6xl:\s*3\.125rem;/);
    assert.match(css, /--fz-7xl:\s*3\.5rem;/);
    assert.match(css, /--fz-lg:\s*1\.125rem;/);
    assert.match(css, /--lh-extra-tight:\s*1\.054;/);
    assert.match(css, /--lh-snug:\s*1\.18;/);
    assert.match(css, /--lh-compact:\s*1\.333333;/);
    assert.doesNotMatch(css, /--(?:fz|lh)-(?:page-title|section-title|page-intro)/);
});

test('approved site headings use the generic size and line-height scale', async () => {
    for (const file of ['main/industries.css','main/services.css','main/roofing-systems.css','main/projects-gallery.css','main/project-geography.css','main/about.css','main/consultation.css','main/knowledge.css','main/technical-solution.css','object-page/style.css','contacts/style.css','key_technologies/technology-page.css']) {
        const css = await load(file);
        assert.match(css, /font-size:\s*var\(--fz-6xl\);/, file);
        assert.match(css, /line-height:\s*var\(--lh-snug\);/, file);
    }
    for (const file of ['main/hero.css','custom/ui.css','contacts/style.css','news/news.css','news-page/style.css','projects/gallery.css','object-page/style.css','key_technologies/technology-page.css']) {
        const css = await load(file);
        assert.match(css, /font-size:\s*var\(--fz-7xl\);/, file);
        assert.match(css, /line-height:\s*var\(--lh-extra-tight\);/, file);
    }
    const news = await load('news-page/style.css');
    assert.match(news, /@media \(max-width: 576px\)\s*\{\s*\.news-page__title\s*\{\s*font-size:\s*var\(--fz-3xl\);/);
    const gallery = await load('main/projects-gallery.css');
    assert.match(gallery, /\.projects-gallery__card-text\s*\{[^}]*-webkit-line-clamp:\s*2;/);
});
