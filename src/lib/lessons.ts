import { parse } from 'yaml';
import { langByExt } from './langs';

// 레슨 폴더 구조 : src/content/lessons/<번호>/{lesson.mdx, code/main.<ext>, routes/*.yaml}
const CodeFiles = import.meta.glob('/src/content/lessons/*/code/*', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const RouteFiles = import.meta.glob('/src/content/lessons/*/routes/*.yaml', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export interface Route {
  id: string;
  problem: number;
  lang: string[];
  verdict: string;
  title: string;
  wrong: string;
  fix: string;
  why: string;
  hints?: string[];
  source: 'pstrail' | 'curated';
  // output 이면 코드 대신 출력 결과를 비교해 보여 준다
  kind?: 'code' | 'output';
  seen?: number;
}

function problemOf(path: string): string {
  return path.split('/')[4];
}

export function solutionsFor(problem: string | number): Map<string, string> {
  const Result = new Map<string, string>();
  for (const [path, src] of Object.entries(CodeFiles)) {
    if (problemOf(path) !== String(problem)) continue;
    const ext = path.split('.').pop() ?? '';
    const lang = langByExt(ext);
    if (lang) Result.set(lang.id, src.replace(/\s+$/, ''));
  }
  return Result;
}

export function routesFor(problem: string | number): Route[] {
  const Result: Route[] = [];
  for (const [path, src] of Object.entries(RouteFiles)) {
    if (problemOf(path) !== String(problem)) continue;
    const r = parse(src) as Route;
    r.lang = Array.isArray(r.lang) ? r.lang : [String(r.lang ?? 'all')];
    Result.push(r);
  }
  // 많이 나온 Route 부터
  return Result.sort((a, b) => (b.seen ?? 0) - (a.seen ?? 0));
}
