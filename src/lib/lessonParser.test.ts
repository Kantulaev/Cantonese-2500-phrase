import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { extractUnitMeta, loadCatalogFromDir, parseLessonMarkdown } from './lessonParser.ts';

test('parseLessonMarkdown parses numbered items with Jyutping, RU, EN, and audio metadata', () => {
  const md = [
    '# 测试章节_示例',
    '',
    '1. 早晨 — [🔊](<audio/A001-01早晨.m4a>)',
    '   - **Jyutping:** zou2 san4',
    '   - **RU:** Доброе утро.',
    '   - **EN:** Good morning.',
    '2. 唔使客气 — [🔊](<audio/missing.m4a>)',
    '   - **Jyutping:** m4 sai2 haak3 hei3',
    '   - **RU:** Не за что.',
    '   - **EN:** You are welcome.',
    '3. 常用短句085 — (нет аудио)',
    '   - **Jyutping:** soeng4 jung6 dyun2 geoi3 085',
    '   - **RU:** Частая фраза 085 (аудио отсутствует).',
    '   - **EN:** Common phrase 085 (no audio).',
  ].join('\n');

  const available = new Set(['A001-01早晨.m4a']);
  const chapter = parseLessonMarkdown(md, '05_测试章节_示例.md', available);

  assert.equal(chapter.order, 5);
  assert.equal(chapter.title, '测试章节 · 示例');
  assert.equal(chapter.phraseCount, 3);
  assert.equal(chapter.audioCount, 1);
  assert.equal(chapter.phrases[0].hasAudio, true);
  assert.equal(chapter.phrases[0].audioUrl, `/audio/${encodeURIComponent('A001-01早晨.m4a')}`);
  assert.equal(chapter.phrases[0].unitCode, 'A001');
  assert.equal(chapter.phrases[0].jyutping, 'zou2 san4');
  assert.equal(chapter.phrases[0].ru, 'Доброе утро.');
  assert.equal(chapter.phrases[0].en, 'Good morning.');
  assert.equal(chapter.phrases[1].hasAudio, false);
  assert.equal(chapter.phrases[1].audioUrl, null);
  assert.equal(chapter.phrases[1].jyutping, 'm4 sai2 haak3 hei3');
  assert.equal(chapter.phrases[2].hasAudio, false);
  assert.equal(chapter.phrases[2].text, '常用短句085');
  assert.equal(chapter.phrases[2].en, 'Common phrase 085 (no audio).');
});

test('extractUnitMeta recognizes A/C/F series and DAY prefixes', () => {
  assert.deepEqual(extractUnitMeta('A005-02今日天气点呀.m4a'), {
    code: 'A005',
    label: 'A005 天气寒暄',
  });
  assert.deepEqual(extractUnitMeta('20天粤语速成DAY4-交通出行01.m4a'), {
    code: 'DAY4',
    label: 'DAY4 交通出行',
  });
  assert.deepEqual(extractUnitMeta('学粤语│F050-01新年快乐.m4a'), {
    code: 'F050',
    label: 'F050',
  });
});

test('loadCatalogFromDir loads all 8 workspace markdown files with full Jyutping, RU, and EN coverage', () => {
  const catalog = loadCatalogFromDir(path.resolve(process.cwd()));
  assert.equal(catalog.chapters.length, 8);
  assert.equal(catalog.totalPhrases, 2551);
  assert.equal(catalog.totalAudio, 992);
  assert.equal(catalog.defaultChapterId, '05_A系列_生活与社交_一');

  const allPhrases = catalog.chapters.flatMap((c) => c.phrases);
  assert.equal(allPhrases.length, 2551);

  for (const phrase of allPhrases) {
    assert.ok(phrase.jyutping && phrase.jyutping.length > 0, `Missing jyutping on ${phrase.id}`);
    assert.ok(
      !/[\u4e00-\u9fff]/.test(phrase.jyutping),
      `Unconverted Hanzi in jyutping on ${phrase.id}: ${phrase.jyutping}`,
    );
    assert.ok(
      !phrase.jyutping.includes('[…]'),
      `Unresolved placeholder in jyutping on ${phrase.id}: ${phrase.jyutping}`,
    );
    assert.ok(phrase.ru && phrase.ru.length > 0, `Missing RU on ${phrase.id}`);
    assert.ok(phrase.en && phrase.en.length > 0, `Missing EN on ${phrase.id}`);
  }
});
