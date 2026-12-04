# Camera logic, measured (tools/reference/camera_logic.py: phase-correlation global motion per frame, cuts from colour histograms)

| video | shots found | reversals / shot | moving share | mean speed (% frame width / s) | speed peaks at |
|---|---|---|---|---|---|
| r21 (reference) | 9* | 5.8 | 0.52 | 12.0 | 0.39 |
| r26 (reference) | 4* | 10.0 | 0.70 | 20.0 | 0.68 |
| r13 (reference, flat) | 16 | 1.1 | 0.09 | 2.0 | 0.40 |
| Stick3D benchmark mp4 (kit) | 5 | 3.0 | 0.47 | 8.3 | 0.31 |
| our Pull v2 (what the user rejected) | 6 | 2.7 | **0.95** | **18.9** | **0.71** |
| our Pull v3 (new director) | 4* | 2.0 | 0.59 | 6.6 | 0.20-0.42 |
*the histogram cut detector misses cuts between similar-coloured shots, so "shots found" and "reversals" are inflated for r21 and r26 (a missed cut looks like a reversal); use moving share, speed and peak position, which are robust.
What the numbers say: the references and the kit keep the camera moving about half the time (0.47-0.70), at 6-12 percent of the frame width per second, with the speed peak near 40 percent of a move. Our rejected video moved 95 percent of the time at twice that speed with the peak at the END of each move: constant motion with no landing = "moves here and there". The new director holds, then makes ONE move that lands on the key word.
Rules adopted (skills/reel-director/SCENE-PLANNING.md section 11): one dominant move per shot; camera side fixed per framing class; across-street shots use a long lens; follow subjects live; reversals and orbit > 35 degrees fail the critic.
