// 사이트에서 쓰는 언어 목록 (id 는 PS Trail 의 psTrail.defaultLanguage 와 같게 맞춤)
export interface LangInfo {
  id: string;
  name: string;
  shiki: string;
  ext: string;
}

// 1차 언어 4개. 2차 · 3차 언어는 레슨이 준비되면 여기에 추가
export const Langs: LangInfo[] = [
  { id: 'cpp', name: 'C++', shiki: 'cpp', ext: 'cpp' },
  { id: 'py', name: 'Python', shiki: 'python', ext: 'py' },
  { id: 'java', name: 'Java', shiki: 'java', ext: 'java' },
  { id: 'c', name: 'C', shiki: 'c', ext: 'c' },
];

export const DefaultLang = 'cpp';

export function langByExt(ext: string): LangInfo | undefined {
  return Langs.find((l) => l.ext === ext);
}
