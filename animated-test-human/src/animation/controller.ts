import { useCallback, useEffect, useRef, useState } from 'react';
import { FPS } from '../character/anatomy';

export interface AnimationController {
  frame: number;
  playing: boolean;
  speed: number;
  loop: boolean;
  play: () => void;
  pause: () => void;
  reset: () => void;
  restart: () => void;
  setSpeed: (n: number) => void;
  setLoop: (b: boolean) => void;
}

export const useAnimationController = (): AnimationController => {
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState(true);
  const acc = useRef(0);
  const last = useRef(0);

  useEffect(() => {
    if (!playing) return;
    last.current = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last.current) / 1000);
      last.current = now;
      acc.current += dt * speed * FPS;
      const steps = Math.floor(acc.current);
      if (steps > 0) {
        acc.current -= steps;
        setFrame((f) => f + steps);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed]);

  const play = useCallback(() => setPlaying(true), []);
  const pause = useCallback(() => setPlaying(false), []);
  const reset = useCallback(() => {
    setPlaying(false);
    setFrame(0);
    acc.current = 0;
  }, []);
  const restart = useCallback(() => {
    setFrame(0);
    acc.current = 0;
    setPlaying(true);
  }, []);

  return { frame, playing, speed, loop, play, pause, reset, restart, setSpeed, setLoop };
};
