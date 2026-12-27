import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const pageUrl = new URL('../main/index.html', import.meta.url);

async function getPageHtml() {
    return readFile(pageUrl, 'utf8');
}

test('services section exposes six service links and its heading', async () => {
    const html = await getPageHtml();
    const cards = html.match(/class="services__card"/g) ?? [];

    assert.match(html, /<section[^>]+class="services"[^>]+id="services"[^>]+aria-labelledby="services-title"/);
    assert.match(html, /id="services-title"/);
    assert.equal(cards.length, 6);
    assert.match(html, /Ремонт промышленных кровель без демонтажа/);
    assert.match(html, /Устройство промышленных кровель/);
    assert.match(html, /Устранение протечек, обследование и дефектовка/);
    assert.match(html, /Ремонт сложных кровельных узлов/);
    assert.match(html, /Ремонт сложнодоступных узлов в стеснённых условиях/);
    assert.match(html, /Гидроизоляция резервуаров и сооружений/);
});

test('services section uses sprite icons and a real background asset', async () => {
    const html = await getPageHtml();

    const section = html.match(/<section class="services"[\s\S]*?<\/section>/)?.[0] ?? '';
    assert.equal((section.match(/<use href="#icon_check_mark"><\/use>/g) ?? []).length, 6);
    assert.equal((section.match(/<use href="#icon_arrow_right_3"><\/use>/g) ?? []).length, 6);
    assert.match(section, /<h2 class="services__title"[^>]*>\s*Решаем задачи промышленной кровли\s*<span>под ключ<\/span>/);
    assert.match(html, /class="services__background"[^>]+services-roof-sunset\.png/);

});
