#!/usr/bin/env python3
"""Free local English narration via macOS `say` + faster-whisper word alignment.

No network TTS is used. Output layout matches tools/gen_voice_longform.py so the
existing Remotion and subtitle pipeline can consume it unchanged.
"""
import argparse
import json
import os
import subprocess
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from tools.gen_voice_longform import (align_display, group_cues, make_silence,
                                      probe_duration, run, sha, srt_ts, vtt_ts, write_subtitles)

DEFAULT_VOICE = 'Daniel'


def say_clip(text, voice, rate, out_aiff):
    run(['say', '-v', voice, '-r', str(rate), '-o', out_aiff, text])
    if not os.path.exists(out_aiff) or os.path.getsize(out_aiff) < 1000:
        raise RuntimeError('say produced no audio')


_whisper = None


def whisper_words(path, language='en', model='small'):
    global _whisper
    if _whisper is None:
        from faster_whisper import WhisperModel
        _whisper = WhisperModel(model, device='cpu', compute_type='int8')
    segments, _ = _whisper.transcribe(path, word_timestamps=True, language=language, vad_filter=False)
    return [{'w': w.word.strip(), 'start': float(w.start), 'end': float(w.end)}
            for seg in segments for w in (seg.words or []) if w.word.strip()]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--beats', required=True)
    ap.add_argument('--out-dir', required=True)
    ap.add_argument('--voice', default=DEFAULT_VOICE)
    ap.add_argument('--rate', type=int, default=175)
    ap.add_argument('--gap', type=float, default=0.35)
    ap.add_argument('--lead-in', type=float, default=1.2)
    ap.add_argument('--tail', type=float, default=2.6)
    ap.add_argument('--force', action='store_true')
    args = ap.parse_args()

    doc = json.load(open(args.beats, encoding='utf-8'))
    beats = doc['beats']
    os.makedirs(args.out_dir, exist_ok=True)
    cache = os.path.join(args.out_dir, 'cache')
    tmp = os.path.join(args.out_dir, 'tmp')
    os.makedirs(cache, exist_ok=True)
    os.makedirs(tmp, exist_ok=True)
    subs = os.path.join(os.path.dirname(os.path.abspath(args.out_dir)), 'subtitles')
    os.makedirs(subs, exist_ok=True)

    entries = []
    for i, b in enumerate(beats):
        text = ' '.join(str(b.get('narration', '')).split())
        if not text:
            sys.exit(f'beat {b.get("id")} empty')
        key = sha(args.voice, args.rate, text)
        wav = os.path.join(cache, f'{b["id"]}-{key}.wav')
        jp = wav + '.words.json'
        if os.path.exists(wav) and os.path.exists(jp) and not args.force:
            words = json.load(open(jp, encoding='utf-8'))
        else:
            aiff = os.path.join(tmp, f'{b["id"]}-{key}.aiff')
            say_clip(text, args.voice, args.rate, aiff)
            run(['ffmpeg', '-y', '-v', 'error', '-i', aiff, '-ar', '48000', '-ac', '2',
                 '-c:a', 'pcm_s16le', wav])
            words = whisper_words(wav)
            if not words:
                words = [{'w': t, 'start': 0.0, 'end': 0.4} for t in text.split()]
            words = align_display(text, words)
            prev = 0.0
            dur = probe_duration(wav)
            for w in words:
                w['start'] = max(prev, min(float(w['start']), dur))
                w['end'] = max(w['start'] + 0.02, min(float(w['end']), dur + 0.05))
                prev = w['start']
            json.dump(words, open(jp, 'w'), ensure_ascii=False)
            print(f'[say] {b["id"]} {len(words)} words {dur:.2f}s', flush=True)
        entries.append({'id': b['id'], 'text': text, 'wav': wav, 'words': words,
                        'duration': probe_duration(wav), 'hash': key})

    lead = os.path.join(tmp, 'silence-lead.wav')
    gapf = os.path.join(tmp, 'silence-gap.wav')
    tail = os.path.join(tmp, 'silence-tail.wav')
    make_silence(lead, args.lead_in)
    make_silence(gapf, args.gap)
    make_silence(tail, args.tail)
    concat = os.path.join(tmp, 'concat.txt')
    with open(concat, 'w', encoding='utf-8') as f:
        f.write(f"file '{os.path.abspath(lead)}'\n")
        for i, e in enumerate(entries):
            f.write(f"file '{os.path.abspath(e['wav'])}'\n")
            f.write(f"file '{os.path.abspath(gapf if i < len(entries) - 1 else tail)}'\n")
    voice_wav = os.path.join(args.out_dir, 'voice.wav')
    run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', concat,
         '-c', 'copy', voice_wav])

    t = args.lead_in
    lines = []
    all_words = []
    for e in entries:
        line_start = t
        ws = [{'w': w['w'], 'start': round(line_start + w['start'], 3),
               'end': round(line_start + w['end'], 3)} for w in e['words']]
        all_words.extend(ws)
        line_end = round(line_start + e['duration'], 3)
        lines.append({'beatId': e['id'], 'text': e['text'], 'start': round(line_start, 3),
                      'end': line_end, 'words': ws, 'hash': e['hash']})
        t = line_end + args.gap
    voice_doc = {'episodeId': doc['id'], 'voice': f'say:{args.voice}', 'rate': args.rate,
                 'duration': round(probe_duration(voice_wav), 3), 'leadIn': args.lead_in,
                 'gap': args.gap, 'tail': args.tail, 'lines': lines,
                 'voiceFile': os.path.relpath(voice_wav, ROOT), 'wordCount': sum(len(x['words']) for x in lines)}
    json.dump(voice_doc, open(os.path.join(args.out_dir, 'voice.json'), 'w'), ensure_ascii=False, indent=2)
    json.dump(lines, open(os.path.join(args.out_dir, 'lines.json'), 'w'), ensure_ascii=False, indent=2)
    cues = write_subtitles(all_words, os.path.join(subs, 'en.srt'), os.path.join(subs, 'en.vtt'))
    doc['vo'] = [{'beat': l['beatId'], 'beatId': l['beatId'], 'text': l['text'],
                  'start': l['start'], 'end': l['end'], 'words': l['words']} for l in lines]
    doc['voiceStatus'] = f'say:{args.voice}@r{args.rate}+whisper-en'
    doc['voice'] = {k: voice_doc[k] for k in ('voice', 'rate', 'duration', 'leadIn', 'gap', 'tail', 'wordCount')}
    json.dump(doc, open(args.beats, 'w'), ensure_ascii=False, indent=2)
    print(f'[say] {len(lines)} lines, {voice_doc["wordCount"]} words, {voice_doc["duration"]:.2f}s, {len(cues)} cues')


if __name__ == '__main__':
    main()
