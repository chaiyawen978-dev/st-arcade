// 游戏厅 · 角色扭蛋：扭出原创小角色卡（AI 生成，内置兜底），图鉴收藏，TA 评价一句。每天 5 次免费。
(function () {
'use strict';
if (!window.GA) return;

const RAR = [['SSR', 4], ['SR', 13], ['R', 33], ['N', 50]];
const RDESC = { N: '普通，日常里的小人物', R: '稀有，带一点奇妙设定', SR: '很稀有，有故事感和奇幻色彩', SSR: '传说级，浪漫宏大、令人难忘' };
const ORDER = { SSR: 0, SR: 1, R: 2, N: 3 };
const POOL = [
    ['N', '打盹的邮差', '总在送信途中睡着，但信从不会丢。', ['慵懒', '可靠', '迷糊']],
    ['N', '便利店小林', '夜班店员，记得每位熟客的口味。', ['细心', '安静', '温和']],
    ['N', '纸飞机少年', '把心事写在纸飞机上，扔向天台外。', ['内向', '浪漫', '倔强']],
    ['N', '雨伞收藏家', '拥有九十九把伞，却总在下雨天忘带。', ['健忘', '乐观', '有点傻']],
    ['N', '面包店学徒', '烤焦了第一百个可颂，决定再烤一百个。', ['努力', '笨拙', '热情']],
    ['N', '图书馆的猫', '只在午后出现，趴在诗集那一排。', ['高冷', '神秘', '爱晒太阳']],
    ['N', '路口的画家', '每天画同一条街，每天都不一样。', ['专注', '温柔', '固执']],
    ['N', '夜跑的阿杰', '十点准时出现在河边，从不缺席。', ['自律', '话少', '阳光']],
    ['N', '种多肉的奶奶', '阳台上有两百盆多肉，每盆都有名字。', ['慈祥', '耐心', '唠叨']],
    ['N', '迷路的快递员', '方向感为零，但总能遇到帮他的人。', ['路痴', '好运', '真诚']],
    ['N', '自动贩卖机', '会偷偷多掉一瓶饮料给心情不好的人。', ['沉默', '暖心', '偶尔故障']],
    ['N', '晾衣绳上的风', '把晒好的衣服吹出阳光的味道。', ['轻快', '顽皮', '自由']],
    ['N', '小卖部老板', '收银台旁永远有一罐免费的糖。', ['大方', '健谈', '爱八卦']],
    ['N', '末班车司机', '总会多等一下最后跑过来的人。', ['守时', '温和', '孤独']],
    ['N', '拼图少女', '五千片的星空拼图，还差最后一片。', ['执着', '安静', '完美主义']],
    ['N', '学猫叫的男孩', '为了哄楼下的流浪猫，练了三个月猫叫。', ['认真', '傻气', '善良']],
    ['R', '月台调音师', '能听出每列火车的音准。', ['敏锐', '优雅', '挑剔']],
    ['R', '失物招领员', '保管别人遗失的东西，包括回忆。', ['温柔', '念旧', '细致']],
    ['R', '天台天文社长', '唯一的社员，望远镜还是借来的。', ['浪漫', '孤勇', '话痨']],
    ['R', '深夜电台主播', '声音很好听，没人见过他的脸。', ['低沉', '神秘', '治愈']],
    ['R', '甜品魔术师', '每块蛋糕里都藏着一个小惊喜。', ['俏皮', '手巧', '爱捉弄人']],
    ['R', '退休的海盗', '现在开着一家卖椰子的小摊。', ['豪爽', '爱吹牛', '心软']],
    ['R', '气球商人', '卖的气球能飞到想念的人身边。', ['梦幻', '和善', '健忘']],
    ['R', '钟表修理匠', '修好了全城的钟，自己的表却总慢五分钟。', ['严谨', '温吞', '念旧']],
    ['R', '风筝少女', '风筝线的另一端，好像连着很远的地方。', ['开朗', '向往远方', '好奇']],
    ['R', '雪人管家', '只在冬天上班，夏天去南极度假。', ['礼貌', '怕热', '靠谱']],
    ['R', '植物翻译官', '能听懂向日葵的抱怨。', ['善良', '话多', '敏感']],
    ['R', '地铁诗人', '在车厢里写诗，下车前送给陌生人。', ['文艺', '腼腆', '真诚']],
    ['R', '糖果骑士', '铠甲是棒棒糖做的，打不过但很甜。', ['勇敢', '嘴甜', '怕蚂蚁']],
    ['R', '云朵牧羊人', '每天把天上的云赶回该去的地方。', ['悠闲', '温顺', '有责任心']],
    ['SR', '梦境邮局局长', '把人们没说出口的话投递进梦里。', ['温柔', '神秘', '守口如瓶']],
    ['SR', '星图绘制师', '用一生画完一张只有自己看得懂的地图。', ['孤高', '博学', '执着']],
    ['SR', '午夜狐狸先生', '十二点后才营业的杂货铺老板，收的不是钱。', ['狡黠', '绅士', '爱打赌']],
    ['SR', '灯塔守望者', '三百年来没让一艘船迷路。', ['坚定', '孤独', '温柔']],
    ['SR', '雨季的魔女', '一哭就下雨，所以总在努力笑。', ['坚强', '爱撒娇', '情绪化']],
    ['SR', '时间当铺掌柜', '典当一小时，换回一句当时没说的话。', ['冷静', '公正', '话少']],
    ['SR', '深海图书馆员', '在鲸落图书馆整理被遗忘的故事。', ['沉静', '博学', '怕光']],
    ['SR', '森林守夜人', '提着萤火虫灯，为迷路的小动物指路。', ['温和', '警觉', '慢热']],
    ['SR', '旧书里的幽灵', '住在一本绝版小说的第 214 页。', ['文雅', '怕寂寞', '毒舌']],
    ['SSR', '银河列车长', '驾驶开往群星的末班列车，车票是一个愿望。', ['从容', '浪漫', '守约']],
    ['SSR', '四季调色师', '春天的绿和秋天的金，都是她调出来的。', ['温柔', '挑剔', '天才']],
    ['SSR', '黎明点灯人', '每天第一个醒来，把太阳点亮。', ['勤恳', '明亮', '有点孤单']],
    ['SSR', '万物收容所长', '收留被丢弃的玩具、旧伞和坏掉的梦。', ['包容', '坚韧', '爱哭']],
    ['SSR', '昼夜之子', '一半时间在白天，一半时间住在梦里。', ['神秘', '双面', '温柔']],
];
const CMT = {
    N: ['挺可爱的嘛。', '普普通通，但我喜欢。', '这个有点像你。', '嗯，日常系，不错。'],
    R: ['还不错哦。', '这张有点意思。', '运气不坏嘛。', '我喜欢这个设定。'],
    SR: ['哇，SR！', '你今天运气很好啊。', '这张我也想要。', '故事感好强，收好它。'],
    SSR: ['SSR？！你是不是偷偷许愿了。', '金色的！快让我沾沾欧气。', '这张太好看了，借我看一天。'],
};
const FREE = 5;
const CAPS = ['#d9d4cb', '#c9d3dc', '#d8c9c4', '#cfd8cc', '#e2dccb', '#d2cde0', '#e5e5ea'];
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

function emblem(card) {
    const h = hash(card.name);
    const fill = { N: '#ededf0', R: '#dde4ec', SR: '#ece2d1', SSR: '#2a2a2d' }[card.r] || '#ededf0';
    const ink = card.r === 'SSR' ? '#d8c28e' : { N: '#8e8e93', R: '#5a6478', SR: '#9a7b45' }[card.r] || '#8e8e93';
    const shapes = [
        '<circle cx="24" cy="24" r="19"/>',
        '<rect x="6" y="6" width="36" height="36" rx="10"/>',
        '<path d="M24 4l17.3 10v20L24 44 6.7 34V14z"/>',
        '<path d="M24 4l20 20-20 20L4 24z"/>',
        '<path d="M24 5c10.5 0 19 8.5 19 19s-8.5 19-19 19S5 34.5 5 24 13.5 5 24 5z" stroke-dasharray="3 3"/>',
    ];
    const deco = [
        `<circle cx="24" cy="24" r="13" fill="none" stroke="${ink}" stroke-width=".8" opacity=".6"/>`,
        `<path d="M10 36l28-24" stroke="${ink}" stroke-width=".8" opacity=".5"/>`,
        `<circle cx="36" cy="12" r="2" fill="${ink}" stroke="none"/>`,
        `<path d="M12 12h6M30 36h6" stroke="${ink}" stroke-width="1"/>`,
    ];
    const sh = shapes[h % shapes.length];
    const ch = GA.util.esc(Array.from(card.name)[0] || '?');
    return `<svg viewBox="0 0 48 48" class="gc-emb"><g fill="${fill}" stroke="${ink}" stroke-width="1.2">${sh}</g>${deco[(h >> 3) % deco.length]}<text x="24" y="25" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="600" fill="${card.r === 'SSR' ? '#f3ead2' : '#2c2c2e'}" stroke="none">${ch}</text></svg>`;
}

GA.reg({
    id: 'gacha',
    name: '角色扭蛋',
    desc: '扭出原创小角色卡',
    icon: '<circle cx="12" cy="9" r="6"/><path d="M6 9h12"/><path d="M7 14.5V20a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-5.5"/><path d="M10.5 18h3"/>',
    order: 33,
    mount(el, api) {
        const { esc } = api;
        const C = api.char.name;
        let tab = 'spin', busy = false, last = null, detail = null, dead = false;

        const day = () => { const d = api.store.get('day', null); return d && d.d === today() ? d : { d: today(), used: 0 }; };
        const left = () => Math.max(0, FREE - day().used);
        const col = () => api.store.get('col', []);

        const cardHtml = (c, cls = '') => `<div class="gc-card r-${c.r} ${cls}">
  <div class="gc-ch"><span class="gc-r">${c.r}</span>${c.n > 1 ? `<span class="ga-sub">拥有 ×${c.n}</span>` : ''}</div>
  <div class="gc-body">${emblem(c)}<div class="gc-info"><b class="gc-nm">${esc(c.name)}</b><p>${esc(c.line)}</p></div></div>
  <div class="gc-tags">${(c.tags || []).map(t => `<span>${esc(t)}</span>`).join('')}</div>
  ${c.comment ? `<div class="gc-cm">${api.avatar('ta')}<span>${esc(c.comment)}</span></div>` : ''}
</div>`;

        function render() {
            el.innerHTML = `<div class="gc-wrap">
  <div class="gc-tabs"><button type="button" data-tab="spin" class="${tab === 'spin' ? 'on' : ''}">扭蛋</button><button type="button" data-tab="dex" class="${tab === 'dex' ? 'on' : ''}">图鉴 <em>${col().length}</em></button></div>
  <div data-pane></div>
</div>`;
            if (tab === 'spin') spinPane(); else dexPane();
        }
        function spinPane() {
            const p = el.querySelector('[data-pane]');
            const caps = Array.from({ length: 11 }, (_, i) => `<i style="left:${10 + (i * 37) % 62}%;top:${34 + (i * 23) % 44}%;background:${CAPS[i % CAPS.length]}"></i>`).join('');
            p.innerHTML = `<div class="gc-spin">
  <div class="gc-mach" data-mach>
    <div class="gc-dome"><div class="gc-caps">${caps}</div></div>
    <div class="gc-base">
      <div class="gc-knob" data-knob><i></i></div>
      <div class="gc-out"><i class="gc-ball" data-ball></i></div>
    </div>
  </div>
  <div class="gc-left ga-sub" data-left></div>
  <button type="button" class="ga-btn gc-go" data-act="spin">扭一次</button>
  <div data-res>${last ? cardHtml(last) : ''}</div>
</div>`;
            upd();
        }
        function upd() {
            const l = left();
            const a = el.querySelector('[data-left]'), b = el.querySelector('[data-act=spin]');
            if (a) a.textContent = l ? `今天还能免费扭 ${l} 次 · SSR 4% · SR 13% · R 33%` : '今天的 5 次用完了，明天再来';
            if (b) { b.disabled = busy || !l; b.textContent = busy ? '扭蛋中…' : l ? '扭一次' : '明天再来'; }
        }
        function dexPane() {
            const p = el.querySelector('[data-pane]');
            const all = col().slice().sort((a, b) => ORDER[a.r] - ORDER[b.r] || b.t - a.t);
            const cnt = r => all.filter(x => x.r === r).length;
            if (!all.length) { p.innerHTML = '<div class="ga-empty">图鉴还是空的，去扭一个吧</div>'; return; }
            const d = detail && all.find(x => x.id === detail);
            p.innerHTML = `<div class="gc-dex">
  <div class="gc-sum">${['SSR', 'SR', 'R', 'N'].map(r => `<span class="gc-r r-${r}">${r} ${cnt(r)}</span>`).join('')}</div>
  ${d ? `<div class="gc-det">${cardHtml(d)}<button type="button" class="ga-btn ghost" data-act="close">收起</button></div>` : ''}
  <div class="gc-grid">${all.map(c => `<button type="button" class="gc-mini r-${c.r}${d && d.id === c.id ? ' on' : ''}" data-id="${esc(c.id)}">${emblem(c)}<b>${esc(c.name)}</b><span class="gc-r r-${c.r}">${c.r}</span></button>`).join('')}</div>
</div>`;
        }

        function roll() {
            let r = Math.random() * 100;
            for (const [k, w] of RAR) { r -= w; if (r < 0) return k; }
            return 'N';
        }
        function fallback(r) {
            const have = new Set(col().map(x => x.name));
            const pool = POOL.filter(x => x[0] === r);
            const fresh = pool.filter(x => !have.has(x[1]));
            const x = api.rnd(fresh.length ? fresh : pool);
            return { r, name: x[1], line: x[2], tags: x[3].slice(), comment: api.rnd(CMT[r]) };
        }
        function clean(j, r) {
            if (!j || typeof j !== 'object' || Array.isArray(j)) return null;
            const name = String(j.name || '').replace(/[「」"']/g, '').trim();
            const line = String(j.line || j.setting || '').trim();
            if (!name || name.length > 10 || !line) return null;
            let tags = Array.isArray(j.tags) ? j.tags : String(j.tags || '').split(/[,，、\s]+/);
            tags = tags.map(t => String(t).replace(/^#/, '').trim()).filter(t => t && t.length <= 8).slice(0, 4);
            if (!tags.length) tags = ['神秘'];
            const comment = String(j.comment || '').trim().slice(0, 60);
            return { r, name, line: line.slice(0, 60), tags, comment };
        }

        async function spin() {
            if (busy || !left()) return;
            busy = true;
            const d0 = day(); d0.used++; api.store.set('day', d0);
            upd();
            const r = roll();
            const names = col().map(x => x.name).slice(-30).join('、') || '无';
            const task = `为扭蛋机原创一张小角色卡，稀有度 ${r}（${RDESC[r]}）。返回 JSON：{"name":"2 到 6 个字的名字","line":"一句设定，25 字以内","tags":["性格标签","性格标签","性格标签"],"comment":"你（${C}）看到${api.user.name}扭出这张卡时说的一句评价，20 字以内，用你自己的口吻"}。角色要原创、有画面感，不要用已有作品里的角色，不要和这些重名：${names}。`;
            const mach = el.querySelector('[data-mach]');
            mach?.classList.add('go');
            api.think();
            const [j] = await Promise.all([api.aiJSON(task, null, { maxTokens: 300 }), api.sleep(1500)]);
            let c = clean(j, r) || fallback(r);
            if (!c.comment) c.comment = api.rnd(CMT[r]);
            // 先存进图鉴（重名就加数量），中途退出也不丢
            const all = col();
            const same = all.find(x => x.name === c.name && x.r === c.r);
            if (same) { same.n = (same.n || 1) + 1; same.comment = c.comment; same.t = Date.now(); c = same; }
            else { c = { id: 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), n: 1, t: Date.now(), ...c }; all.push(c); }
            api.store.set('col', all.slice(-300));
            if (!api.alive() || dead) return;
            const m2 = el.querySelector('[data-mach]');
            m2?.classList.remove('go');
            m2?.classList.add('drop');
            await api.sleep(600);
            if (!api.alive() || dead) return;
            last = c;
            busy = false;
            if (tab !== 'spin') return;
            const res = el.querySelector('[data-res]');
            if (res) res.innerHTML = cardHtml(c, 'pop');
            el.querySelector('[data-mach]')?.classList.remove('drop');
            const tb = el.querySelector('[data-tab=dex] em'); if (tb) tb.textContent = col().length;
            upd();
            api.say(c.comment);
            setTimeout(() => { if (api.alive() && res && res.isConnected) res.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 60);
        }

        el.addEventListener('click', e => {
            const t = e.target.closest('[data-tab]');
            if (t) { if (busy) { api.toast('等这一颗扭完'); return; } tab = t.dataset.tab; detail = null; render(); return; }
            const m = e.target.closest('[data-id]');
            if (m) { detail = detail === m.dataset.id ? null : m.dataset.id; dexPane(); el.closest('.ga-body') && (el.closest('.ga-body').scrollTop = 0); return; }
            const a = e.target.closest('[data-act]')?.dataset.act;
            if (a === 'spin') spin();
            else if (a === 'close') { detail = null; dexPane(); }
        });

        render();
        api.say(left() ? api.rnd(['扭一个看看？我猜是 SSR。', '来，转那个把手。', '我也想知道会出什么。']) : '今天的次数用完啦，看看图鉴吧。');
        return () => { dead = true; };
    },
});
})();
