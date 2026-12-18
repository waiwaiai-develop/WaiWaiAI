import { useEffect, useRef, useState } from 'react';
import s from './voyage.module.css';

// Each scene shares at least one note with the next one.
const chords = [
  [50, 57, 64, 66, 69, 76],
  [43, 55, 62, 66, 71, 74],
  [47, 54, 61, 62, 66, 73],
  [45, 52, 59, 61, 66, 76],
  [50, 57, 61, 66, 69, 74],
  [47, 54, 62, 66, 69, 74],
];

type Drum = React.RefObject<((hit: number) => void) | null>;

function score(current: { current: number }, drum: Drum) {
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = 0.28;
  master.connect(context.destination);
  const delay = context.createDelay(2);
  const echo = context.createGain();
  delay.delayTime.value = 0.82;
  echo.gain.value = 0.32;
  master.connect(delay).connect(echo).connect(context.destination);
  echo.connect(delay);

  // Two independent breakers roll in at slightly different speeds.
  const surf = context.createGain();
  surf.gain.value = 0;
  surf.connect(master);
  for (const side of [-1, 1]) {
    const noise = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const source = context.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1050;
    const wave = context.createGain();
    wave.gain.value = 0.105;
    const modulation = context.createOscillator();
    modulation.frequency.value = 0.134 + side * 0.014;
    const level = context.createGain();
    level.gain.value = 0.08;
    modulation.connect(level).connect(wave.gain);
    const color = context.createGain();
    color.gain.value = 710;
    modulation.connect(color).connect(filter.frequency);
    const stereo = context.createStereoPanner();
    stereo.pan.value = side * 0.55;
    source.connect(filter).connect(wave).connect(stereo).connect(surf);
    modulation.start();
    source.start();
  }

  function note(midi: number, offset: number, length: number, volume: number, pluck = false) {
    const start = context.currentTime + offset;
    const gain = context.createGain();
    const osc = context.createOscillator();
    osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + (pluck ? 0.009 : length * 0.13));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + length);
  }

  // Drive the percussion from the same clock as the footwork. The
  // short pitch drop models the initial attack of a stretched drum skin.
  const accents = [1, 0, 0.38, 0.28, 0.76, 0, 0.46, 0, 1, 0.3, 0, 0.38, 0.8, 0.24, 0.5, 0.4];
  drum.current = (hit) => {
    const strength = accents[hit % accents.length];
    if (current.current !== 5 || !strength || document.hidden) return;
    const start = context.currentTime;
    const base = strength > 0.6 ? 92 : 169;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.frequency.setValueAtTime(base * 2.1, start);
    osc.frequency.exponentialRampToValueAtTime(base, start + 0.065);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(strength * 0.5, start + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.37);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + 0.38);
  };

  let beat = 0;
  const play = () => {
    if (document.hidden) return;
    surf.gain.setTargetAtTime(
      [0.7, 1, 0.12, 0.05, 1, 0.42][current.current],
      context.currentTime,
      0.74,
    );
    const chord = chords[current.current];
    if (beat % 4 === 0) {
      chord.slice(0, 4).forEach((n, i) => note(n, i * 0.12, 9, 0.13 - i * 0.02));
    }
    if (beat % 8 !== 6) {
      const pitch = chord[[3, 4, 5, 2, 4, 3, 5, 1][beat % 8]];
      note(pitch, 0, 1.65, 0.078, true);
      note(pitch + 12, 0, 0.95, 0.024, true);
      if (beat % 4 === 1) note(chord[2], 0.685, 1.3, 0.04, true);
    }
    beat++;
  };
  play();
  const timer = window.setInterval(play, 1370);
  const visibility = () => {
    if (document.hidden) void context.suspend();
    else void context.resume();
  };
  document.addEventListener('visibilitychange', visibility);
  void context.resume();
  return () => {
    drum.current = null;
    clearInterval(timer);
    document.removeEventListener('visibilitychange', visibility);
    master.gain.setTargetAtTime(0, context.currentTime, 0.055);
    echo.gain.setTargetAtTime(0, context.currentTime, 0.055);
    window.setTimeout(() => context.close(), 300);
  };
}

export default function Sound({ chapter, drum }: { chapter: number; drum: Drum }) {
  const current = useRef(chapter);
  const stop = useRef<(() => void) | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    current.current = chapter;
  }, [chapter]);
  useEffect(() => () => stop.current?.(), []);

  function toggle() {
    if (stop.current) {
      stop.current();
      stop.current = null;
    } else {
      stop.current = score(current, drum);
    }
    setOn(!!stop.current);
  }

  return (
    <button className={s.sound} aria-pressed={on} onClick={toggle} aria-label="環境音楽">
      <span aria-hidden="true">
        {[6, 13, 21, 10, 17, 8, 4].map((h, i) => (
          <i key={h} style={{ height: h, animationDelay: -i * 0.37 + 's' }} />
        ))}
      </span>
      Sound {on ? 'On' : 'Off'}
    </button>
  );
}
