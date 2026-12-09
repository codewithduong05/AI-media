import json
import math
import os
import random
import struct
import wave

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'media', 'projects', 'animation-proof', 'sfx')
RATE = 22050

RECIPES = {
    'footstep': (0.11, 'thump'),
    'footstep-stop': (0.16, 'thump'),
    'box-pop': (0.28, 'pop'),
    'cloth-rustle': (0.18, 'rustle'),
    'paper-tap': (0.09, 'tap'),
    'door-open': (0.65, 'creak'),
    'latch-click': (0.06, 'click'),
    'gas-hiss-soft': (0.42, 'hiss'),
}


def sample(kind, t, duration, rng):
    p = t / duration
    env = min(1.0, p * 28) * max(0.0, (1 - p) ** 2.2)
    if kind in ('thump', 'tap', 'click'):
        f = 95 if kind == 'thump' else (620 if kind == 'tap' else 1300)
        body = math.sin(2 * math.pi * f * t * (1 - p * 0.4)) * math.exp(-p * 9)
        noise = (rng.random() * 2 - 1) * (0.24 if kind == 'thump' else 0.12)
        return max(-1, min(1, (body * 0.75 + noise) * env))
    if kind == 'pop':
        body = math.sin(2 * math.pi * (180 + p * 420) * t) * math.exp(-p * 7)
        crack = (rng.random() * 2 - 1) * math.exp(-p * 40)
        return max(-1, min(1, (body * 0.7 + crack * 0.45) * env))
    if kind == 'rustle':
        return max(-1, min(1, (rng.random() * 2 - 1) * env * 0.42))
    if kind == 'creak':
        f = 160 + p * 240 + math.sin(p * 26) * 45
        body = math.sin(2 * math.pi * f * t) * 0.3
        noise = (rng.random() * 2 - 1) * 0.09
        return max(-1, min(1, (body + noise) * env))
    if kind == 'hiss':
        return max(-1, min(1, (rng.random() * 2 - 1) * env * 0.3))
    return 0.0


def main():
    os.makedirs(OUT, exist_ok=True)
    catalog = []
    for name, (duration, kind) in RECIPES.items():
        rng = random.Random(name)
        path = os.path.join(OUT, name + '.wav')
        with wave.open(path, 'wb') as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(RATE)
            frames = bytearray()
            for i in range(int(RATE * duration)):
                v = sample(kind, i / RATE, duration, rng)
                frames.extend(struct.pack('<h', int(v * 24000)))
            w.writeframes(frames)
        catalog.append({
            'id': name,
            'file': 'sfx/' + name + '.wav',
            'durationSec': duration,
            'source': 'deterministic local synthesis (animated-studio/tools/gen_local_foley.py)',
            'license': 'generated locally, no third-party assets, no API',
        })
    with open(os.path.join(OUT, 'catalog.json'), 'w', encoding='utf-8') as f:
        json.dump({'note': 'Proof-only local foley. No paid API, no downloaded clips.', 'clips': catalog}, f, indent=2, ensure_ascii=False)
    print('local foley ->', os.path.relpath(OUT, ROOT))


if __name__ == '__main__':
    main()
