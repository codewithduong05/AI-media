#!/usr/bin/env python3
"""Create job-specific shot directories that reuse the existing TSX composition code.

Only two files change relative to the original shot: the compositionConfig.id (new
MinddoMation id) and vo.gen.ts (retimed to the Kokoro narration). All visual code,
kit imports, fonts, and brand styling are preserved byte-for-byte. Nothing existing
is overwritten.
"""
import os
import re
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SHOTS = {
    "electrical-plug-holes": ("short-33", "Short33PlugHoles", "MinddoPlugHoles"),
    "charging-cable-bead": ("short-35", "Short35CableBead", "MinddoCableBead"),
    "soda-bottle-base": ("short-36", "Short36SodaBase", "MinddoSodaBase"),
    "car-mirrors": ("short-32", "Short32CarMirror", "MinddoCarMirrors"),
    "toothpaste-square": ("short-34", "Short34ToothpasteSquare", "MinddoToothpasteSquare"),
}


def main():
    import sys
    jobs = sys.argv[1:] or list(SHOTS)
    for job in jobs:
        old_dir, old_id, new_id = SHOTS[job]
        src = os.path.join(ROOT, "remotion", "src", "shots", old_dir)
        dst = os.path.join(ROOT, "remotion", "src", "shots", f"minddo-{job}")
        if os.path.exists(dst):
            shutil.rmtree(dst)
        os.makedirs(dst)
        # copy the TSX only; regenerate vo.gen.ts from the retimed narration in the job
        tsx = [f for f in os.listdir(src) if f.endswith(".tsx")]
        for f in tsx:
            shutil.copy2(os.path.join(src, f), os.path.join(dst, f))
        tsx_path = os.path.join(dst, tsx[0])
        code = open(tsx_path, encoding="utf-8").read()
        code = code.replace(f"id: '{old_id}'", f"id: '{new_id}'")

        # Audio-driven duration: extend the composition to cover the last spoken
        # caption plus a short tail, never shorter than the original beat plan.
        vo_src = os.path.join(ROOT, "jobs", job, "03-tts", "vo-retimed.ts")
        if os.path.exists(vo_src):
            ends = [float(x) for x in re.findall(r"end: ([\d.]+)", open(vo_src, encoding="utf-8").read())]
            if ends:
                seconds = max(44, int(max(ends) + 1))
                code = re.sub(r"durationInSeconds: \d+", f"durationInSeconds: {seconds}", code)
                print(f"    duration -> {seconds}s (last caption {max(ends):.2f}s)")
        open(tsx_path, "w", encoding="utf-8").write(code)

        vo_src = os.path.join(ROOT, "jobs", job, "03-tts", "vo-retimed.ts")
        if os.path.exists(vo_src):
            content = open(vo_src, encoding="utf-8").read()
            content = content.replace("'../../lib/shorts'", "'../../lib/shorts'")
            open(os.path.join(dst, "vo.gen.ts"), "w", encoding="utf-8").write(content)
        else:
            shutil.copy2(os.path.join(src, "vo.gen.ts"), os.path.join(dst, "vo.gen.ts"))
        print(f"{job}: {old_id} -> {new_id} at {os.path.relpath(dst, ROOT)} "
              f"(vo={'retimed' if os.path.exists(vo_src) else 'original'})")


if __name__ == "__main__":
    main()
