#!/usr/bin/env python3
"""Short 17 — Venus day vs year. Reusable constants shared with remotion/src/lib/venus.tsx."""

DAY_VENUS_DAYS = 243          # sidereal rotation period, Earth days
YEAR_VENUS_DAYS = 224.7       # orbital period, Earth days (≈225)
RATIO = DAY_VENUS_DAYS / YEAR_VENUS_DAYS   # ≈1.082
EARTH_MONTHS_PER_VENUS_DAY = DAY_VENUS_DAYS / 30.44  # ≈7.98 ≈ 22 months
