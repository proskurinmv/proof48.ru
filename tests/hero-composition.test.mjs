import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const indexUrl = new URL('../main/index.html', import.meta.url);
const headerCssUrl = new URL('../header/header.css', import.meta.url);
const headerJsUrl = new URL('../header/header.js', import.meta.url);

test('header, hero and statistics form one visual composition', async () => {
    const html = await readFile(indexUrl, 'utf8');
    const heroStart = html.indexOf('<section class="hero"');
    const heroEnd = html.indexOf('</section>', html.indexOf('</section>', heroStart) + 10);
    const heroMarkup = html.slice(heroStart, heroEnd + 10);

    assert.match(html, /<use href="#logo-proof"><\/use>/);
    assert.match(html, /Эксперт в гидроизоляции<br>промышленных объектов/);
    assert.match(heroMarkup, /<h1[^>]+id="hero-title"[^>]*>Гидроизоляция и ремонт\s+<span>сложных промышленных<\/span>\s+кровель<\/h1>/);
    assert.match(heroMarkup, /Работаем с кровлями площадью от 500 м² и технически сложными объектами/);
    assert.match(heroMarkup, /<section class="stats" aria-label="Ключевые показатели">/);
    assert.match(heroMarkup, /data-target="20000"\s+data-suffix="\+"/);
    assert.match(heroMarkup, /data-target="95"\s+data-suffix="\+"/);
    assert.match(heroMarkup, /data-target="1000"\s+data-suffix="\+"/);
    assert.match(heroMarkup, /data-target="15"\s+data-suffix="\+"/);
});

test('header stays visible and gains a readable state after scrolling', async () => {
    const [css, script] = await Promise.all([
        readFile(headerCssUrl, 'utf8'),
        readFile(headerJsUrl, 'utf8'),
    ]);

    assert.match(css, /\.header\s*\{[^}]*position:\s*fixed;/s);
    assert.match(css, /\.header--scrolled/);
    assert.match(script, /header--scrolled/);
    assert.match(script, /addEventListener\?\.\(['"]scroll['"]/);
});
