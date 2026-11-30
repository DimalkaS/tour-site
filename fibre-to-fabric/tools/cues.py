"""Caption cues from voice/vo.json (start times) + out/voice/dur.json (TTS lengths).
Writes voice/cues.js (for the page) and subtitles_en.srt. Refuses a caption shorter than max(1.8 s, line + 0.6 s)."""
import json, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
vo = json.load(open(f'{HERE}/voice/vo.json'))
dur = json.load(open(f'{HERE}/out/voice/dur.json'))
cues = []
for i, v in enumerate(vo):
    d = dur[v['id']]
    t1 = max(v['t'] + 1.8, v['t'] + d + 0.6)
    if i + 1 < len(vo): t1 = min(t1 + 0.4, vo[i + 1]['t'] - 0.15)
    assert t1 - v['t'] >= max(1.8, d + 0.6) - 1e-6, (v['id'], 'caption too short')
    cues.append(dict(id=v['id'], t0=v['t'], t1=round(t1, 3), vo_end=round(v['t'] + d, 3), en=v['en']))
open(f'{HERE}/voice/cues.js', 'w').write('window.CUES = ' + json.dumps(cues, ensure_ascii=False, indent=1) + ';\n')
def ts(x):
    ms = int(round(x * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02}:{m:02}:{s:02},{ms:03}'
lines = []
for n, c in enumerate(cues, 1): lines += [str(n), f"{ts(c['t0'])} --> {ts(c['t1'])}", c['en'], '']
open(f'{HERE}/subtitles_en.srt', 'w').write('\n'.join(lines))
print('cues', len(cues), '→ voice/cues.js, subtitles_en.srt')
