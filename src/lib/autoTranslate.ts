import type { Dict } from "./i18n";

/**
 * `uz`/`ru`/`en` — qo'lda yozilgan. Qolgan 96 til uchun matnlar bir marta
 * avtomatik tarjima qilinadi (Google Translate'ning ochiq, kalitsiz endpoint'i)
 * va brauzerda `localStorage`da saqlanadi — qayta tarjima qilinmaydi.
 */

const ENDPOINT = "https://translate.googleapis.com/translate_a/single";
const CACHE_PREFIX = "harvest:mt:v1:";
const CHUNK_CHARS = 1600;

type Leaf = { path: (string | number)[]; text: string };

const collectLeaves = (
  value: unknown,
  path: (string | number)[],
  out: Leaf[],
): void => {
  if (typeof value === "string") {
    if (value.trim().length > 0) out.push({ path, text: value });
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectLeaves(item, [...path, index], out));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      collectLeaves(item, [...path, key], out);
    }
  }
};

const setByPath = (
  root: unknown,
  path: (string | number)[],
  value: string,
): void => {
  let node = root as Record<string | number, unknown>;
  for (let index = 0; index < path.length - 1; index += 1) {
    node = node[path[index]] as Record<string | number, unknown>;
  }
  node[path[path.length - 1]] = value;
};

const parsePayload = (data: unknown): string[] => {
  const segments = Array.isArray(data) ? data[0] : null;
  if (!Array.isArray(segments)) return [];
  return segments.map((segment) =>
    Array.isArray(segment) ? String(segment[0] ?? "") : "",
  );
};

const translateLine = async (text: string, target: string): Promise<string> => {
  const url = `${ENDPOINT}?client=gtx&dt=t&sl=uz&tl=${encodeURIComponent(
    target,
  )}&q=${encodeURIComponent(text)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`translate: ${response.status}`);
  const translated = parsePayload(await response.json()).join("");
  return translated || text;
};

const translateChunk = async (
  lines: string[],
  target: string,
): Promise<string[]> => {
  try {
    const url = `${ENDPOINT}?client=gtx&dt=t&sl=uz&tl=${encodeURIComponent(
      target,
    )}&q=${encodeURIComponent(lines.join("\n"))}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`translate: ${response.status}`);
    const parts = parsePayload(await response.json()).join("").split("\n");
    if (parts.length === lines.length) return parts;
  } catch {
    /* qator soni mos kelmasa yoki so'rov yiqilsa — bittalab tarjima qilamiz */
  }

  const out: string[] = [];
  for (const line of lines) out.push(await translateLine(line, target));
  return out;
};

const chunkLines = (lines: string[]): string[][] => {
  const chunks: string[][] = [];
  let current: string[] = [];
  let size = 0;

  for (const line of lines) {
    if (current.length > 0 && size + line.length > CHUNK_CHARS) {
      chunks.push(current);
      current = [];
      size = 0;
    }
    current.push(line);
    size += line.length + 1;
  }

  if (current.length > 0) chunks.push(current);
  return chunks;
};

const readCache = (lang: string): Dict | null => {
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${lang}`);
    return raw ? (JSON.parse(raw) as Dict) : null;
  } catch {
    return null;
  }
};

const writeCache = (lang: string, dict: Dict): void => {
  try {
    window.localStorage.setItem(`${CACHE_PREFIX}${lang}`, JSON.stringify(dict));
  } catch {
    /* joy yetmasa — tarjima shu sessiya ichida ishlatiladi */
  }
};

const pending = new Map<string, Promise<Dict>>();

const translateOnce = async (source: Dict, lang: string): Promise<Dict> => {
  const leaves: Leaf[] = [];
  collectLeaves(source, [], leaves);

  const unique = new Set<string>();
  for (const leaf of leaves) unique.add(leaf.text);
  const texts = [...unique];

  const translated = new Map<string, string>();
  for (const chunk of chunkLines(texts)) {
    const lines = await translateChunk(chunk, lang);
    chunk.forEach((text, index) => translated.set(text, lines[index] ?? text));
  }

  const next = structuredClone(source);
  for (const leaf of leaves) {
    setByPath(next, leaf.path, translated.get(leaf.text) ?? leaf.text);
  }

  writeCache(lang, next);
  return next;
};

export const translateDict = (lang: string, source: Dict): Promise<Dict> => {
  const cached = readCache(lang);
  if (cached) return Promise.resolve(cached);

  const running = pending.get(lang);
  if (running) return running;

  const task = translateOnce(source, lang).finally(() => pending.delete(lang));
  pending.set(lang, task);
  return task;
};
