import { describe, expect, it } from 'vitest'
import { frames } from '../frames'

describe('judge-compare frames', () => {
  it('정답 출력이면 AC 로 끝난다', () => {
    const F = frames('Hello World!\n', 'Hello World!\n')
    expect(F.at(-1)?.verdict).toBe('AC')
    expect(F).toHaveLength(1 + 12 + 1)
  })

  it('대소문자가 다르면 그 칸에서 WA', () => {
    const F = frames('Hello world!', 'Hello World!')
    const Last = F.at(-1)!
    expect(Last.verdict).toBe('WA')
    expect(Last.i).toBe(6)
    expect(Last.Out[6]).toBe('bad')
  })

  it('출력이 짧으면 끝난 다음 칸에서 WA', () => {
    const F = frames('Hello World', 'Hello World!')
    expect(F.at(-1)?.i).toBe(11)
    expect(F.at(-1)?.Ans[11]).toBe('bad')
  })

  it('모든 단계에 설명 필드가 있다', () => {
    for (const f of frames('ab', 'ac')) {
      expect(f.name && f.title && f.body).toBeTruthy()
      expect(f.hud.length).toBeGreaterThan(0)
    }
  })
})
