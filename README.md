# PS Traveler

solved.ac Class 를 한 문제씩 따라가며 입출력부터 STL 까지 배우는 다국어 PS 튜토리얼.
레슨마다 공통 글 + 언어별 블록으로 쓰고, PS Trail 로 모은 오답 Route 를 함께 보여 준다.

## 실행

```sh
npm install
npm run dev      # http://localhost:4321
npm test         # 시각화 단계 데이터 테스트
npm run build
```

## 레슨 추가하기

```
src/content/lessons/<문제 번호>/
  lesson.mdx           # 글 (frontmatter : problem, title, class, tier, learn)
  code/main.<ext>      # 언어별 완성 코드 (cpp, py, java, c)
  routes/*.yaml        # 오답 Route
```

- 공통 글은 그냥 쓰고, 언어마다 달라지는 부분만 `<Lang id="cpp">…</Lang>` 로 감싼다 (`id="cpp c"` 처럼 여러 개 가능)
- `<Solution problem={번호} />` : 완성 코드 탭, `<Routes problem={번호} />` : 오답 Route
- `<Todo>` 는 아직 글이 없는 자리 표시. 글을 채우면 지운다
- "코드만" 모드에서는 `keep-code` 클래스가 붙은 블록 (완성 코드, Route) 만 남는다

### Route yaml

```yaml
id: 2557-case
problem: 2557
lang: [all]          # 또는 [cpp], [java] ...
kind: output         # 코드 대신 출력을 비교할 때만
verdict: WA          # WA | CE | RE | TLE ...
title: 대소문자 · 느낌표 하나 차이
wrong: |
  Hello world
fix: |
  Hello World!
why: 한두 문장 설명
hints: [방향, 의심 줄]   # PS Trail 힌트 단계 (① 방향 ② 의심 줄 ③ 반례)
source: curated          # curated | pstrail
seen: 3                  # pstrail 기록에서 나온 횟수 (선택)
```

## 디자인

색 · 글꼴 · 모션은 yeonbora-site 와 같은 토큰을 쓴다. `src/viz/shared/` 는 yeonbora-site `apps/site/src/viz/` 에서 가져온 파일이다.
