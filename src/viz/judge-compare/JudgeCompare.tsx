// 채점기 비교 시각화 : 출력과 정답을 한 글자씩 맞대어 보는 과정을 단계로 재생
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Role } from '../shared/palette'
import { EaseInOut, EaseOut, ManualMs, tween } from '../shared/motion'
import { useSteps } from '../shared/steps'
import { StepControls } from '../shared/StepControls'
import { useReducedMotion } from '../shared/useReducedMotion'
import { frames, show, trimEnd, type CellKind } from './frames'

interface Case {
  label: string
  output: string
}

interface Props {
  answer: string
  cases: Case[]
}

const Pitch = 38
const Cell = 32
const Bad = '#FF8A8A'

function look(kind: CellKind): { bg: string; border: string; fg: string } {
  switch (kind) {
    case 'current':
      return { bg: 'rgba(255, 217, 77, 0.16)', border: Role.point, fg: Role.fg }
    case 'done':
      return { bg: Role.primaryDeep, border: Role.primary, fg: Role.fg }
    case 'bad':
      return { bg: 'rgba(255, 138, 138, 0.18)', border: Bad, fg: Bad }
    default:
      return { bg: '#222', border: Role.line, fg: Role.dim }
  }
}

function Row({ label, text, Kinds, reduced }: { label: string; text: string; Kinds: CellKind[]; reduced: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <span style={{ width: 40, flex: 'none', color: Role.dim, fontSize: 13, fontFamily: 'var(--font-point)' }}>{label}</span>
      <div style={{ display: 'flex', gap: Pitch - Cell }}>
        {[...text].map((ch, i) => {
          const L = look(Kinds[i] ?? 'idle')
          return (
            <div
              key={i}
              style={{
                width: Cell,
                height: Cell + 6,
                display: 'grid',
                placeItems: 'center',
                borderRadius: 7,
                border: `1.2px solid ${L.border}`,
                background: L.bg,
                color: L.fg,
                fontFamily: 'var(--font-code)',
                fontWeight: 700,
                fontSize: 17,
                transition: tween(reduced, ManualMs, ['background-color', 'border-color', 'color']),
              }}
            >
              {show(ch)}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function JudgeCompare({ answer, cases }: Props) {
  const [C, setC] = useState(0)
  const reduced = useReducedMotion()
  const Frames = useMemo(() => frames(cases[C].output, answer), [C, cases, answer])
  const { k, last, playing, dispatch } = useSteps(Frames.length, { stepMs: 700, holdMs: 2200, speed: 1, loop: false, reduced })
  const F = Frames[Math.min(k, Frames.length - 1)]
  const Out = trimEnd(cases[C].output)
  const Ans = trimEnd(answer)

  // 케이스를 바꾸면 처음부터 다시 재생 (처음 그릴 때는 useSteps 의 시작 규칙을 따름)
  const First = useRef(true)
  useEffect(() => {
    if (First.current) {
      First.current = false
      return
    }
    dispatch(reduced ? { type: 'goto', k: Frames.length - 1 } : { type: 'replay' })
  }, [C])

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') dispatch({ type: 'next' })
    else if (e.key === 'ArrowLeft') dispatch({ type: 'prev' })
    else if (e.key === ' ') dispatch({ type: 'toggle' })
    else return
    e.preventDefault()
  }

  const VerdictColor = F.verdict === 'AC' ? '#8FD19E' : F.verdict === 'WA' ? Bad : Role.dim

  return (
    <figure
      tabIndex={0}
      onKeyDown={onKey}
      aria-label="채점기 비교 시각화. 왼쪽 오른쪽 화살표로 단계를 넘긴다"
      style={{ margin: '1.75rem 0', padding: 16, border: `1px solid ${Role.line}`, borderRadius: 14, background: 'rgba(32, 32, 32, 0.9)', outline: 'none' }}
    >
      {/* 케이스 고르기 */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
        {cases.map((c, i) => (
          <button
            key={c.label}
            type="button"
            onClick={() => setC(i)}
            style={{
              font: 'inherit',
              fontSize: 13,
              fontFamily: 'var(--font-point)',
              padding: '6px 12px',
              minHeight: 34,
              borderRadius: 999,
              cursor: 'pointer',
              color: i === C ? '#fff' : Role.dim,
              background: i === C ? Role.primaryDeep : 'transparent',
              border: `1px solid ${i === C ? Role.primary : Role.line}`,
              transition: tween(reduced, 200, ['background-color', 'color', 'border-color']),
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* HUD */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
        {F.hud.map(([label, v]) => (
          <div key={label} style={{ padding: '6px 10px', border: `1px solid ${Role.line}`, borderRadius: 9, background: '#1d1d1d', boxShadow: '2.5px 2.5px 0 rgba(0,0,0,0.45)' }}>
            <div style={{ fontSize: 11.5, color: Role.dim }}>{label}</div>
            <div style={{ fontFamily: 'var(--font-num)', fontWeight: 700, fontSize: 20, color: label === '판정' ? VerdictColor : Role.fg }}>{v}</div>
          </div>
        ))}
      </div>

      {/* 무대 */}
      <div style={{ overflowX: 'auto', paddingBottom: 6 }}>
        <div style={{ position: 'relative', display: 'inline-block', paddingTop: 40, paddingLeft: 52, paddingRight: 8 }}>
          {/* 포인터 칩 i */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 0,
              left: 52,
              width: Cell,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              opacity: F.i < 0 ? 0 : 1,
              transform: `translateX(${Math.max(F.i, 0) * Pitch}px)`,
              transition: reduced ? 'none' : `transform ${ManualMs}ms ${EaseInOut}, opacity ${ManualMs}ms ${EaseOut}`,
            }}
          >
            <span style={{ height: 24, padding: '0 10px', display: 'grid', placeItems: 'center', borderRadius: 999, background: Role.point, color: Role.onPoint, fontFamily: 'var(--font-code)', fontWeight: 700, fontSize: 12.5, boxShadow: '2.5px 2.5px 0 rgba(0,0,0,0.45)' }}>i</span>
            <span style={{ width: 1.2, height: 12, background: Role.point }} />
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            <Row label="출력" text={Out} Kinds={F.Out} reduced={reduced} />
            <Row label="정답" text={Ans} Kinds={F.Ans} reduced={reduced} />
          </div>
        </div>
      </div>

      {/* 설명 패널 */}
      <div style={{ marginTop: 14, padding: '10px 14px', borderLeft: `3px solid ${F.verdict === 'WA' ? Bad : F.verdict === 'AC' ? '#8FD19E' : Role.primary}`, background: '#1d1d1d', borderRadius: '0 9px 9px 0', minHeight: 104 }}>
        <div style={{ fontSize: 12, color: Role.dim, fontFamily: 'var(--font-num)' }}>
          {k + 1} / {last + 1}
        </div>
        <div style={{ fontFamily: 'var(--font-point)', fontSize: 16, margin: '2px 0 4px' }}>{F.title}</div>
        <div style={{ fontSize: 14.5, color: '#cfcfcf' }}>{F.body}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
          {F.changes.map((c) => (
            <code key={c} style={{ fontSize: 12, padding: '1px 8px', borderRadius: 6, border: `1px solid ${Role.line}`, color: Role.navyText, background: '#232323' }}>
              {c}
            </code>
          ))}
        </div>
      </div>

      {/* 타임라인 */}
      <div style={{ display: 'flex', gap: 4, marginTop: 12, overflowX: 'auto' }}>
        {Frames.map((f, i) => (
          <button
            key={i}
            type="button"
            title={f.name}
            aria-label={`${i + 1}단계 : ${f.name}`}
            onClick={() => dispatch({ type: 'goto', k: i })}
            style={{ flex: '1 0 10px', height: 8, minWidth: 10, padding: 0, border: 0, borderRadius: 4, cursor: 'pointer', background: i === k ? Role.point : i < k ? Role.primary : Role.line, transition: tween(reduced, 200, ['background-color']) }}
          />
        ))}
      </div>

      <StepControls k={k} last={last} playing={playing} dispatch={dispatch} accent={Role.primary} />
    </figure>
  )
}
