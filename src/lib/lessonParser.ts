import fs from 'node:fs';
import path from 'node:path';
import type { CatalogData, Chapter, Phrase, UnitGroup } from '../types.ts';

const PHRASE_WITH_AUDIO_RE = /^(\d+)\.\s+(.+?)\s+—\s+\[🔊\]\(<([^>]+)>\)$/;
const PHRASE_WITHOUT_AUDIO_RE = /^(\d+)\.\s+(.+?)\s+—\s+\(([^)]+)\)$/;
const JYUTPING_RE = /^-\s+\*\*Jyutping:\*\*\s+(.+)$/i;
const RU_RE = /^-\s+\*\*RU:\*\*\s+(.+)$/i;
const EN_RE = /^-\s+\*\*EN:\*\*\s+(.+)$/i;

const UNIT_TOPIC_NAMES: Record<string, string> = {
  A001: '日常问候',
  A002: '问路交通',
  A003: '久别重逢',
  A004: '初次见面',
  A005: '天气寒暄',
  A006: '看病就医',
  A007: '外貌描写',
  A008: '兴趣爱好',
  A009: '校园学习',
  A010: '居家起居',
  A011: '四季气候',
  A012: '家庭背景',
  A013: '烟酒社交',
  A014: '健康状态',
  A015: '恋爱婚姻',
  A016: '谈论他人',
  A017: '道别祝福',
  A018: '租房买房',
  A019: '家务日常',
  A020: '买菜做饭',
  A021: '家居布置',
  A022: '作息睡眠',
  A023: '家庭对话',
  C024: '商场购物',
  C025: '洗衣缝补',
  C026: '医院问诊',
  C027: '银行办理',
  C028: '邮局寄件',
  C029: '健身运动',
  C030: '理发美容',
  C031: '书店购书',
  C032: '家电维修',
  C033: '药店买药',
  C034: '紧急报警',
  DAY4: 'DAY4 交通出行',
  DAY5: 'DAY5 租房住宿',
  DAY6: 'DAY6 工作应聘',
  DAY7: 'DAY7 休闲生活',
  DAY10: 'DAY10 性格人品',
  DAY11: 'DAY11 餐饮购物',
};

export function extractUnitMeta(audioFile: string | null): {
  code: string | null;
  label: string | null;
} {
  if (!audioFile) {
    return { code: null, label: null };
  }

  const base = audioFile.replace(/\.m4a$/i, '');

  const seriesMatch = base.match(/(?:^|│)([ACF]\d{2,3})(?:-\d+)?/);
  if (seriesMatch) {
    const code = seriesMatch[1];
    const topic = UNIT_TOPIC_NAMES[code];
    return { code, label: topic ? `${code} ${topic}` : code };
  }

  const dayMatch = base.match(/DAY(\d+)/i);
  if (dayMatch) {
    const code = `DAY${dayMatch[1]}`;
    const topic = UNIT_TOPIC_NAMES[code];
    return { code, label: topic ?? code };
  }

  const speedMatch = base.match(/^20天速成(\d+[\u4e00-\u9fff]+)/);
  if (speedMatch) {
    const code = speedMatch[1];
    return { code, label: `速成${code}` };
  }

  return { code: null, label: null };
}

export function formatChapterTitle(rawTitle: string): string {
  return rawTitle.replace(/^#\s*/, '').replace(/_/g, ' · ').trim();
}

export function parseLessonMarkdown(
  content: string,
  fileName: string,
  availableAudioFiles: Set<string>,
): Chapter {
  const lines = content.split(/\r?\n/);
  const orderMatch = fileName.match(/^(\d+)_/);
  const order = orderMatch ? Number.parseInt(orderMatch[1], 10) : 99;
  const chapterId = fileName.replace(/\.md$/i, '');

  let rawTitle = chapterId.replace(/^\d+_/, '');
  const phrases: Phrase[] = [];
  const unitMap = new Map<string, UnitGroup>();
  let currentPhrase: Phrase | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith('# ')) {
      rawTitle = line.slice(2).trim();
      currentPhrase = null;
      continue;
    }

    const withAudio = line.match(PHRASE_WITH_AUDIO_RE);
    if (withAudio) {
      const index = Number.parseInt(withAudio[1], 10);
      const text = withAudio[2].trim();
      const relPath = withAudio[3].trim();
      const audioFile = relPath.replace(/^audio\//, '');
      const hasAudio = availableAudioFiles.has(audioFile);
      const audioUrl = hasAudio ? `/audio/${encodeURIComponent(audioFile)}` : null;
      const unit = extractUnitMeta(audioFile);

      if (unit.code && unit.label) {
        const existing = unitMap.get(unit.code);
        if (existing) {
          existing.count += 1;
          if (hasAudio) existing.audioCount += 1;
        } else {
          unitMap.set(unit.code, {
            code: unit.code,
            label: unit.label,
            count: 1,
            audioCount: hasAudio ? 1 : 0,
          });
        }
      }

      const phrase: Phrase = {
        id: `${chapterId}-${index}`,
        chapterId,
        chapterTitle: formatChapterTitle(rawTitle),
        index,
        text,
        jyutping: null,
        ru: null,
        en: null,
        unitCode: unit.code,
        unitLabel: unit.label,
        audioFile,
        audioUrl,
        hasAudio,
      };
      phrases.push(phrase);
      currentPhrase = phrase;
      continue;
    }

    const withoutAudio = line.match(PHRASE_WITHOUT_AUDIO_RE);
    if (withoutAudio) {
      const index = Number.parseInt(withoutAudio[1], 10);
      const text = withoutAudio[2].trim();
      const phrase: Phrase = {
        id: `${chapterId}-${index}`,
        chapterId,
        chapterTitle: formatChapterTitle(rawTitle),
        index,
        text,
        jyutping: null,
        ru: null,
        en: null,
        unitCode: null,
        unitLabel: null,
        audioFile: null,
        audioUrl: null,
        hasAudio: false,
      };
      phrases.push(phrase);
      currentPhrase = phrase;
      continue;
    }

    if (currentPhrase) {
      const jyutpingMatch = line.match(JYUTPING_RE);
      if (jyutpingMatch) {
        currentPhrase.jyutping = jyutpingMatch[1].trim();
        continue;
      }
      const ruMatch = line.match(RU_RE);
      if (ruMatch) {
        currentPhrase.ru = ruMatch[1].trim();
        continue;
      }
      const enMatch = line.match(EN_RE);
      if (enMatch) {
        currentPhrase.en = enMatch[1].trim();
      }
    }
  }

  const formattedTitle = formatChapterTitle(rawTitle);
  for (const phrase of phrases) {
    phrase.chapterTitle = formattedTitle;
  }

  const audioCount = phrases.reduce((sum, p) => sum + (p.hasAudio ? 1 : 0), 0);

  return {
    id: chapterId,
    fileName,
    order,
    title: formattedTitle,
    phraseCount: phrases.length,
    audioCount,
    units: Array.from(unitMap.values()),
    phrases,
  };
}

export function loadCatalogFromDir(rootDir: string): CatalogData {
  const audioDir = path.join(rootDir, 'audio');
  const availableAudioFiles = new Set<string>(
    fs.existsSync(audioDir) ? fs.readdirSync(audioDir) : [],
  );

  const mdFiles = fs
    .readdirSync(rootDir)
    .filter((f) => /^\d+_.*\.md$/i.test(f))
    .sort((a, b) => a.localeCompare(b, 'zh-CN'));

  const chapters = mdFiles.map((fileName) => {
    const content = fs.readFileSync(path.join(rootDir, fileName), 'utf8');
    return parseLessonMarkdown(content, fileName, availableAudioFiles);
  });

  const totalPhrases = chapters.reduce((sum, c) => sum + c.phraseCount, 0);
  const totalAudio = chapters.reduce((sum, c) => sum + c.audioCount, 0);

  // Default to the chapter with the most complete native audio coverage so users can play immediately.
  const bestAudioChapter = [...chapters].sort((a, b) => b.audioCount - a.audioCount)[0];
  const defaultChapterId = bestAudioChapter?.id ?? chapters[0]?.id ?? '';

  return {
    chapters,
    totalPhrases,
    totalAudio,
    defaultChapterId,
  };
}
