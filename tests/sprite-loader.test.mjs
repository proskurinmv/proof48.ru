import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('page scripts do not request the missing singular sprite filename', async () => {
    const files = [
        new URL('../custom/svg-loader.js', import.meta.url),
        new URL('../header/header.js', import.meta.url),
    ];
    const [loader, header] = await Promise.all(files.map((file) => readFile(file, 'utf8')));

    assert.match(loader, /svg_icons\.html/);
    [loader, header].forEach((source) => assert.doesNotMatch(source, /svg_icon\.html/));
});

test('main page does not load redundant legacy sprite loaders', async () => {
    const source = await readFile(new URL('../main/index.html', import.meta.url), 'utf8');

    assert.doesNotMatch(source, /<script src="\.\.\/custom\/custom\.js"><\/script>/);
    assert.doesNotMatch(source, /<script src="custom\.js"><\/script>/);
});
