import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { extractUnitMeta, loadCatalogFromDir, parseLessonMarkdown } from './lessonParser.ts';

test('parseLessonMarkdown parses numbered items with and without audio', () => {
  const md = [
    '# 测试章节_示例',
    '',
    '1. 早晨 — [🔊](<audio/A001-01早晨.m4a>)',
    '2. 唔使客气 — [🔊](<audio/missing.m4a>)',
    '3. 常用短句085 — (нет аудио)',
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
  assert.equal(chapter.phrases[1].hasAudio, false);
  assert.equal(chapter.phrases[1].audioUrl, null);
  assert.equal(chapter.phrases[2].hasAudio, false);
  assert.equal(chapter.phrases[2].text, '常用短句085');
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

test('loadCatalogFromDir loads all 8 workspace markdown files and 992 audio files', () => {
  const catalog = loadCatalogFromDir(path.resolve(process.cwd()));
  assert.equal(catalog.chapters.length, 8);
  assert.equal(catalog.totalPhrases, 2551);
  assert.equal(catalog.totalAudio, 992);
  assert.equal(catalog.defaultChapterId, '05_A系列_生活与社交_一');
});
