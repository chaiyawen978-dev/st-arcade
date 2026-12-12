#!/usr/bin/env python3
# 把 src/ 下的 js / css 按文件名顺序拼成 index.js / style.css
import glob, os
d = os.path.dirname(os.path.abspath(__file__))
js = sorted(glob.glob(os.path.join(d, 'src', '*.js')))
css = sorted(glob.glob(os.path.join(d, 'src', '*.css')))
with open(os.path.join(d, 'index.js'), 'w', encoding='utf-8') as f:
    f.write('// 游戏厅 · SillyTavern 扩展（由 build.py 生成，改 src/ 里的文件）\n')
    for p in js:
        f.write('\n/* ===== ' + os.path.basename(p) + ' ===== */\n')
        f.write(open(p, encoding='utf-8').read())
with open(os.path.join(d, 'style.css'), 'w', encoding='utf-8') as f:
    for p in css:
        f.write('\n/* ===== ' + os.path.basename(p) + ' ===== */\n')
        f.write(open(p, encoding='utf-8').read())
print('built', len(js), 'js,', len(css), 'css')
