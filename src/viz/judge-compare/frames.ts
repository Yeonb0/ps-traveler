// 채점기 비교 시각화의 단계 데이터 (순수 함수)
// 출력과 정답을 한 글자씩 맞대어 보고, 처음 다른 글자에서 WA 로 끝난다

export type CellKind = 'idle' | 'current' | 'done' | 'bad'

export interface Frame {
  name: string
  title: string
  body: string
  changes: string[]
  hud: [label: string, value: string | number][]
  // 지금 보는 칸 (-1 이면 아직 시작 전)
  i: number
  Out: CellKind[]
  Ans: CellKind[]
  verdict: '' | 'AC' | 'WA'
}

// 공백 · 줄바꿈은 눈에 보이는 기호로 바꿔 그린다
export const show = (ch: string | undefined): string => (ch === undefined ? '' : ch === ' ' ? '␣' : ch === '\n' ? '↵' : ch)

// BOJ 는 출력 끝의 공백 · 줄바꿈을 무시하므로 비교 전에 잘라 둔다
export const trimEnd = (s: string): string => s.replace(/\s+$/, '')

export function frames(rawOut: string, rawAns: string): Frame[] {
  const Out = trimEnd(rawOut)
  const Ans = trimEnd(rawAns)
  const N = Math.max(Out.length, Ans.length)
  const Result: Frame[] = []
  const OutK: CellKind[] = Array.from({ length: Out.length }, () => 'idle')
  const AnsK: CellKind[] = Array.from({ length: Ans.length }, () => 'idle')

  Result.push({
    name: '시작',
    title: '출력과 정답을 나란히 놓는다',
    body: '채점기는 내 프로그램이 찍은 글자를 정답 파일과 맨 앞부터 한 글자씩 맞대어 본다.',
    changes: [`출력 ${Out.length}글자`, `정답 ${Ans.length}글자`],
    hud: [['비교', 0], ['일치', 0], ['판정', '-']],
    i: -1,
    Out: [...OutK],
    Ans: [...AnsK],
    verdict: '',
  })

  let Same = 0
  for (let i = 0; i < N; i++) {
    const a = Out[i]
    const b = Ans[i]
    const Ok = a === b
    if (Ok) {
      // 앞 칸은 확정, 이번 칸이 주인공
      if (i > 0) {
        OutK[i - 1] = 'done'
        AnsK[i - 1] = 'done'
      }
      OutK[i] = 'current'
      AnsK[i] = 'current'
      Same++
      Result.push({
        name: `${i}번 칸`,
        title: `${i}번 칸 : '${show(a)}' = '${show(b)}'`,
        body: '두 글자가 같으므로 다음 칸으로 넘어간다.',
        changes: [`i : ${i}`, `일치 : ${Same}`],
        hud: [['비교', i + 1], ['일치', Same], ['판정', '-']],
        i,
        Out: [...OutK],
        Ans: [...AnsK],
        verdict: '',
      })
      continue
    }
    if (i > 0) {
      OutK[i - 1] = 'done'
      AnsK[i - 1] = 'done'
    }
    if (i < Out.length) OutK[i] = 'bad'
    if (i < Ans.length) AnsK[i] = 'bad'
    const Why =
      a === undefined
        ? '내 출력이 여기서 끝났는데 정답에는 글자가 더 남아 있다.'
        : b === undefined
          ? '정답은 여기서 끝났는데 내 출력에는 글자가 더 있다.'
          : a.toLowerCase() === b.toLowerCase()
            ? '대소문자가 다르다. 채점기에게 w 와 W 는 다른 글자다.'
            : '두 글자가 다르다. 한 글자라도 다르면 틀린 답이다.'
    Result.push({
      name: `${i}번 칸`,
      title: `${i}번 칸 : '${show(a) || '없음'}' ≠ '${show(b) || '없음'}'`,
      body: Why,
      changes: [`i : ${i}`, '불일치 발견'],
      hud: [['비교', i + 1], ['일치', Same], ['판정', '-']],
      i,
      Out: [...OutK],
      Ans: [...AnsK],
      verdict: '',
    })
    Result.push({
      name: '판정',
      title: '틀렸습니다 (WA)',
      body: '채점기는 처음 다른 글자를 찾는 순간 비교를 멈추고 오답으로 판정한다.',
      changes: ['판정 : WA'],
      hud: [['비교', i + 1], ['일치', Same], ['판정', 'WA']],
      i,
      Out: [...OutK],
      Ans: [...AnsK],
      verdict: 'WA',
    })
    return Result
  }

  if (N > 0) {
    OutK[N - 1] = 'done'
    AnsK[N - 1] = 'done'
  }
  Result.push({
    name: '판정',
    title: '맞았습니다!! (AC)',
    body: '모든 글자가 같다. 끝에 붙은 공백 · 줄바꿈은 BOJ 가 무시하므로 판정에 영향이 없다.',
    changes: ['판정 : AC'],
    hud: [['비교', N], ['일치', Same], ['판정', 'AC']],
    i: N - 1,
    Out: [...OutK],
    Ans: [...AnsK],
    verdict: 'AC',
  })
  return Result
}
