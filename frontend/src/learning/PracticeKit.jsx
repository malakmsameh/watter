import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

const shapes = {
  Open: [0, 0, 0, 0, 0, 0],
  D: [null, null, 0, 2, 3, 2],
  A: [null, 0, 2, 2, 2, 0],
}
const dropDShapes = { ...shapes, D: [0, null, 0, 2, 3, 2] }
const tuning = [40, 45, 50, 55, 59, 64]
const pitches = 'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')
const drums = ['Kick', 'Snare L', 'Snare R', 'Hi-hat', 'Tom']
const techniques = ['Pick', 'Hammer-on', 'Bend', 'Vibrato']

function tone(ctx, freq, mode, delay = 0) {
  const start = ctx.currentTime + delay
  const drum = drums.includes(mode)
  const length = drum ? (mode === 'Hi-hat' ? 0.09 : 0.32) : 1.6
  const amp = ctx.createGain()
  amp.connect(ctx.destination)
  amp.gain.setValueAtTime(drum ? 0.42 : 0.115, start)
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length)
  if (mode === 'Hi-hat' || mode.startsWith('Snare')) {
    const noise = ctx.createBufferSource()
    noise.buffer = ctx.createBuffer(
      1,
      Math.ceil(ctx.sampleRate * length),
      ctx.sampleRate,
    )
    const samples = noise.buffer.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    const filter = ctx.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.value = mode === 'Hi-hat' ? 6500 : 1200
    noise.connect(filter).connect(amp)
    noise.start(start)
    if (mode === 'Hi-hat') return
  }
  const osc = ctx.createOscillator()
  osc.type = drum ? 'sine' : 'triangle'
  osc.frequency.setValueAtTime(freq, start)
  if (drum) osc.frequency.exponentialRampToValueAtTime(freq * 0.35, start + 0.1)
  if (mode === 'Hammer-on') osc.detune.setValueAtTime(200, start + 0.18)
  if (mode === 'Bend') {
    osc.detune.setValueAtTime(0, start + 0.08)
    osc.detune.linearRampToValueAtTime(200, start + 0.42)
  }
  if (mode === 'Vibrato') {
    const lfo = ctx.createOscillator()
    const depth = ctx.createGain()
    depth.gain.value = 27
    lfo.frequency.value = 5
    lfo.connect(depth).connect(osc.detune)
    lfo.start(start)
    lfo.stop(start + length)
  }
  osc.connect(amp)
  osc.start(start)
  osc.stop(start + length)
}

export default function PracticeKit({ instrument }) {
  const { t } = useTranslation()
  const guitar = instrument === 'guitar'
  const [shape, setShape] = useState('Open')
  const [tuningName, setTuningName] = useState('standard')
  const [mode, setMode] = useState('Pick')
  const [error, setError] = useState('')
  const [lastPlayed, setLastPlayed] = useState('')
  const context = useRef(null)
  const keys = guitar ? '123456' : 'asdfg'
  const fretShapes = tuningName === 'dropD' ? dropDShapes : shapes
  const tuningNotes = tuningName === 'dropD' ? [38, ...tuning.slice(1)] : tuning
  const notes = fretShapes[shape].map((f, i) => (f === null ? null : tuningNotes[i] + f))
  function play(i) {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext
      if (!Audio) throw new Error('Audio is unavailable')
      const ctx = (context.current ??= new Audio())
      if (ctx.state === 'suspended')
        ctx.resume().catch(() => setError(t('practice.allowAudio')))
      if (!guitar) {
        tone(ctx, [145, 255, 255, 0, 205][i], drums[i])
        return
      }
      notes.forEach((note, j) => {
        if (note !== null && (i === j || i === -1))
          tone(
            ctx,
            440 * 2 ** ((note - 69) / 12),
            mode,
            i === -1 ? j * 0.035 : 0,
          )
      })
    } catch {
      setError(t('practice.audioUnavailable'))
    }
  }
  function playFret(stringIndex, fret) {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext
      if (!Audio) throw new Error('Audio is unavailable')
      const ctx = (context.current ??= new Audio())
      if (ctx.state === 'suspended') ctx.resume().catch(() => setError(t('practice.allowAudio')))
      const midi = tuningNotes[stringIndex] + fret
      tone(ctx, 440 * 2 ** ((midi - 69) / 12), mode)
      setLastPlayed(`${t(`practice.string_${stringIndex}`)} · ${t(`practice.fret_${fret}`)} · ${pitches[midi % 12]}`)
    } catch {
      setError(t('practice.audioUnavailable'))
    }
  }
  useEffect(
    () => () => {
      context.current?.close()
    },
    [],
  )
  return (
    <div className={`instrument ${guitar ? 'instrument-guitar' : 'instrument-drums'}`}>
      {guitar && (
        <div className="tools">
          <label>
            {t('practice.tuning')}
            <select value={tuningName} onChange={(e) => setTuningName(e.target.value)}>
              <option value="standard">{t('practice.tuning_standard')}</option>
              <option value="dropD">{t('practice.tuning_drop_d')}</option>
            </select>
          </label>
          <label>
            {t('practice.chord')}
            <select value={shape} onChange={(e) => setShape(e.target.value)}>
              {Object.keys(shapes).map((name) => (
                <option key={name} value={name}>{t(`practice.chord_${name.toLowerCase()}`)}</option>
              ))}
            </select>
          </label>
          <label>
            {t('practice.technique')}
            <select value={mode} onChange={(e) => setMode(e.target.value)}>
              {techniques.map((name) => (
                <option key={name} value={name}>{t(`practice.technique_${name.toLowerCase().replace('-', '')}`)}</option>
              ))}
            </select>
          </label>
          <button onClick={() => play(-1)}>{t('practice.strum')} ↓</button>
        </div>
      )}
      {guitar ? (
        <div className="guitar-board-scroll" role="region" aria-label={t('practice.fretboard')} tabIndex={0}>
          <div className="guitar-fretboard">
            {[5, 4, 3, 2, 1, 0].map((stringIndex) => (
              <div className="guitar-string-row" key={stringIndex} data-string={stringIndex}>
                <strong>{t(`practice.string_${stringIndex}`)}</strong>
                {Array.from({ length: 13 }, (_, fret) => {
                  const midi = tuningNotes[stringIndex] + fret
                  const isChordTone = notes[stringIndex] === midi
                  return <button
                    key={fret}
                    type="button"
                    className={isChordTone ? 'guitar-fret is-chord-tone' : 'guitar-fret'}
                    data-sound={isChordTone ? keys[5 - stringIndex] : undefined}
                    data-fret={fret}
                    data-inlay={[3, 5, 7, 9, 12].includes(fret) ? 'true' : undefined}
                    aria-label={`${t(`practice.string_${stringIndex}`)}, ${t(`practice.fret_${fret}`)}, ${pitches[midi % 12]}`}
                    aria-pressed={isChordTone}
                    onPointerDown={(event) => { if (event.button === 0) playFret(stringIndex, fret) }}
                    onClick={(event) => { if (event.detail === 0) playFret(stringIndex, fret) }}
                  >
                    <span className="guitar-fret-label">{fret === 0 ? pitches[midi % 12] : fret}</span>
                  </button>
                })}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="pads">
          {[...keys].map((key, i) => <button key={key} className={`drum-pad drum-pad-${i}`} data-drum={['kick', 'snare-left', 'snare-right', 'hi-hat', 'tom'][i]} data-sound={key} aria-label={`${t(`practice.drum_${i}`)}، ${key.toUpperCase()}`} onPointerDown={(e) => { if (e.button === 0) play(i) }} onClick={(e) => { if (e.detail === 0) play(i) }}>
            <b>{key.toUpperCase()}</b><span>{t(`practice.drum_${i}`)}</span>
          </button>)}
        </div>
      )}
      {guitar && lastPlayed && <p className="guitar-last-note" role="status">{t('practice.lastNote')}: <strong>{lastPlayed}</strong></p>}
      <small>
        {guitar ? t('practice.guitarKeys') : t('practice.drumKeys')}
      </small>
      <Shortcuts keys={keys} />
      {error && <p role="alert">{error}</p>}
    </div>
  )
}

function Shortcuts({ keys }) {
  const anchor = useRef(null)
  useEffect(() => {
    function hit(event) {
      if (
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.target.closest?.('input,textarea,select')
      )
        return
      const key = event.key.toLowerCase()
      if (key.length === 1 && keys.includes(key)) {
        const pad = anchor.current.parentElement.querySelector(
          '[data-sound="' + key + '"]',
        )
        pad.click()
        pad.animate([{ background: '#dffb65', color: '#18211c' }, {}], 180)
      }
    }
    window.addEventListener('keydown', hit)
    return () => window.removeEventListener('keydown', hit)
  }, [keys])
  return <span hidden ref={anchor} />
}
