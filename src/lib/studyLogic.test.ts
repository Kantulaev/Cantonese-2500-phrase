import test from 'node:test';
import assert from 'node:assert/strict';
import type { Phrase } from '../types.ts';
import {
  buildListeningQuizQuestion,
  filterPhrases,
  formatTimeSeconds,
  paginateItems,
} from './studyLogic.ts';

const samplePhrases: Phrase[] = [
  {
    id: 'c1-1',
    chapterId: 'c1',
    chapterTitle: '生活与社交',
    index: 1,
    text: '早晨',
    jyutping: 'zou2 san4',
    ru: 'Доброе утро.',
    en: 'Good morning.',
    unitCode: 'A001',
    unitLabel: 'A001 日常问候',
    audioFile: 'A001-01早晨.m4a',
    audioUrl: '/audio/A001-01.m4a',
    hasAudio: true,
  },
  {
    id: 'c1-2',
    chapterId: 'c1',
    chapterTitle: '生活与社交',
    index: 2,
    text: '今日天气点呀',
    jyutping: 'gam1 jat6 tin1 hei3 dim2 aa3',
    ru: 'Как сегодня погода?',
    en: 'How is the weather today?',
    unitCode: 'A005',
    unitLabel: 'A005 天气寒暄',
    audioFile: 'A005-02.m4a',
    audioUrl: '/audio/A005-02.m4a',
    hasAudio: true,
  },
  {
    id: 'c1-3',
    chapterId: 'c1',
    chapterTitle: '生活与社交',
    index: 3,
    text: '唔使客气',
    jyutping: 'm4 sai2 haak3 hei3',
    ru: 'Не за что.',
    en: 'You are welcome.',
    unitCode: 'A001',
    unitLabel: 'A001 日常问候',
    audioFile: null,
    audioUrl: null,
    hasAudio: false,
  },
  {
    id: 'c1-4',
    chapterId: 'c1',
    chapterTitle: '生活与社交',
    index: 4,
    text: '好耐冇见',
    jyutping: 'hou2 noi6 mou5 gin3',
    ru: 'Давно не виделись.',
    en: 'Long time no see.',
    unitCode: 'A003',
    unitLabel: 'A003 久别重逢',
    audioFile: 'A003-01.m4a',
    audioUrl: '/audio/A003-01.m4a',
    hasAudio: true,
  },
  {
    id: 'c1-5',
    chapterId: 'c1',
    chapterTitle: '生活与社交',
    index: 5,
    text: '祝你一路顺风',
    jyutping: 'zuk1 nei5 jat1 lou6 seon6 fung1',
    ru: 'Желаю вам счастливого пути.',
    en: 'Have a safe trip.',
    unitCode: 'A017',
    unitLabel: 'A017 道别祝福',
    audioFile: 'A017-09.m4a',
    audioUrl: '/audio/A017-09.m4a',
    hasAudio: true,
  },
];

test('filterPhrases filters by Cantonese, Jyutping, RU, EN query, audio availability, unit, mastered, and bookmarked', () => {
  const mastered = new Set(['c1-1']);
  const bookmarked = new Set(['c1-2']);

  assert.equal(
    filterPhrases({
      phrases: samplePhrases,
      query: '天气',
      filter: 'all',
      unitCode: null,
      masteredIds: mastered,
      bookmarkedIds: bookmarked,
    }).length,
    1,
  );

  assert.equal(
    filterPhrases({
      phrases: samplePhrases,
      query: 'zou2 san4',
      filter: 'all',
      unitCode: null,
      masteredIds: mastered,
      bookmarkedIds: bookmarked,
    })[0].id,
    'c1-1',
  );

  assert.equal(
    filterPhrases({
      phrases: samplePhrases,
      query: 'погода',
      filter: 'all',
      unitCode: null,
      masteredIds: mastered,
      bookmarkedIds: bookmarked,
    })[0].id,
    'c1-2',
  );

  assert.equal(
    filterPhrases({
      phrases: samplePhrases,
      query: 'safe trip',
      filter: 'all',
      unitCode: null,
      masteredIds: mastered,
      bookmarkedIds: bookmarked,
    })[0].id,
    'c1-5',
  );

  assert.equal(
    filterPhrases({
      phrases: samplePhrases,
      query: '',
      filter: 'audio',
      unitCode: null,
      masteredIds: mastered,
      bookmarkedIds: bookmarked,
    }).length,
    4,
  );

  assert.equal(
    filterPhrases({
      phrases: samplePhrases,
      query: '',
      filter: 'bookmarked',
      unitCode: null,
      masteredIds: mastered,
      bookmarkedIds: bookmarked,
    })[0].id,
    'c1-2',
  );

  assert.equal(
    filterPhrases({
      phrases: samplePhrases,
      query: '',
      filter: 'unmastered',
      unitCode: 'A001',
      masteredIds: mastered,
      bookmarkedIds: bookmarked,
    })[0].id,
    'c1-3',
  );
});

test('paginateItems clamps page bounds and slices cleanly', () => {
  const res = paginateItems([1, 2, 3, 4, 5], 99, 2);
  assert.equal(res.currentPage, 3);
  assert.equal(res.totalPages, 3);
  assert.deepEqual(res.items, [5]);
});

test('formatTimeSeconds formats valid and invalid durations', () => {
  assert.equal(formatTimeSeconds(0), '0:00');
  assert.equal(formatTimeSeconds(65.9), '1:05');
  assert.equal(formatTimeSeconds(Number.NaN), '0:00');
});

test('buildListeningQuizQuestion selects 4 unique audio-backed options including target', () => {
  const q = buildListeningQuizQuestion(samplePhrases, 'c1-1', () => 0.25);
  assert.ok(q);
  assert.equal(q.options.length, 4);
  assert.notEqual(q.target.id, 'c1-1');
  assert.ok(q.options.every((opt) => opt.hasAudio));
  assert.ok(q.options.some((opt) => opt.id === q.target.id));
});
