window.__ModuleLoader__.load({
  id: '@sishi/dsh-skin',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useRef, useState, useCallback } = React;
    const CSS = /*__SISHI_CSS__*/"";

    const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
    const SEASON_CN = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
    const ORDINALS = ['壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌'];
    const STORE_KEY = 'sishi-desk-docs';

    /* ---------- 宿主服务读取（防御式：失败只降级，不抛给宿主） ---------- */
    function snapshotOf(face) {
      try {
        if (!face) return null;
        if (typeof face.getSnapshot === 'function') return face.getSnapshot();
        if (typeof face.get === 'function') return face.get();
        if (typeof face.value !== 'undefined') return face.value;
        return face;
      } catch (err) {
        return null;
      }
    }

    function useSessionRows(ctx) {
      const [state, setState] = useState(null);
      const [failed, setFailed] = useState('');
      useEffect(() => {
        const svc = ctx && ctx.sessions;
        if (!svc || !svc.list) {
          setFailed('sessions 服务不可用');
          return undefined;
        }
        const read = () => {
          const value = snapshotOf(svc.list);
          if (value && Array.isArray(value.ids)) setState(value);
        };
        read();
        let off = null;
        try {
          if (typeof svc.list.subscribe === 'function') off = svc.list.subscribe(read);
        } catch (err) { /* 快照不可订阅时退回轮询 */ }
        const timer = setInterval(read, 1500);
        return () => {
          if (off) { try { off(); } catch (err) { /* noop */ } }
          clearInterval(timer);
        };
      }, [ctx]);
      return { state, failed };
    }

    function loadDocs() {
      try {
        const raw = localStorage.getItem(STORE_KEY);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list : [];
      } catch (err) {
        return [];
      }
    }

    function saveDocs(list) {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (err) { /* 存储关闭时仅当次可用 */ }
    }

    /* ---------- 文袋表单 ---------- */
    function DocForm({ onAdd }) {
      const [title, setTitle] = useState('');
      const [body, setBody] = useState('');
      const submit = (event) => {
        event.preventDefault();
        const name = title.trim();
        const text = body.trim();
        if (!name || !text) return;
        onAdd({ id: 'd' + Date.now().toString(36), title: name, body: text });
        setTitle('');
        setBody('');
      };
      return h('form', { className: 'sd-form', onSubmit: submit },
        h('input', {
          value: title,
          onChange: (e) => setTitle(e.target.value),
          placeholder: '文档名，例如 会议纪要',
          'aria-label': '文档名',
        }),
        h('textarea', {
          value: body,
          onChange: (e) => setBody(e.target.value),
          placeholder: '正文，投递时整段发到目标会话',
          'aria-label': '文档正文',
        }),
        h('button', { type: 'submit', className: 'sd-btn' }, '收入文袋'),
      );
    }

    /* ---------- 单个窗格 ---------- */
    function Pane({ row, index }) {
      const season = SEASONS[index % 4];
      const title = row.displayTitle || row.id;
      const tail = row.cwd ? String(row.cwd).split(/[\\/]/).pop() : '未绑定目录';
      const when = new Date(row.updatedAt || Date.now()).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      const body = row.running ? '正在应答，可继续投递，排队进入。' : '静候。把左侧文袋里的文档签拖到这里，即向此会话投递一条消息。';
      return h('article', {
        className: 'sd-pane',
        'data-season': season,
        'data-session': row.id,
        'data-title': title,
      },
      h('div', { className: 'sd-pane-head' },
        h('span', { className: 'sd-pane-index' }, ORDINALS[index] || String(index + 1)),
        h('span', { className: 'sd-pane-title', title }, title),
        h('span', {
          className: 'sd-pane-dot',
          'data-running': row.running ? 'true' : 'false',
          'aria-label': row.running ? '运行中' : '空闲',
        }),
      ),
      h('div', { className: 'sd-pane-sub' }, `${SEASON_CN[season]}案 · ${tail}`),
      h('div', { className: 'sd-pane-body' }, body),
      h('div', { className: 'sd-pane-foot' }, h('span', { className: 'sd-note' }, `更新于 ${when}`)),
      );
    }

    /* ---------- 书案主体 ---------- */
    function createDesk(ctx) {
      return function SishiDesk() {
        const { state: listState, failed } = useSessionRows(ctx);
        const [open, setOpen] = useState(false);
        const [cols, setCols] = useState(3);
        const [tone, setTone] = useState(() => {
          try { return localStorage.getItem('sishi.desk.tone') || 'paper'; } catch { return 'paper'; }
        });
        const [docs, setDocs] = useState(loadDocs);
        const [drag, setDrag] = useState(null);
        const [toast, setToast] = useState('');
        const canvasRef = useRef(null);
        const trailRef = useRef([]);
        const dragRef = useRef(null);
        const toastTimer = useRef(null);
        const busyRef = useRef(false);

        const rows = [];
        if (listState && Array.isArray(listState.ids) && listState.byId) {
          for (const id of listState.ids) {
            const row = listState.byId[id];
            if (!row || row.origin === 'subagent') continue;
            rows.push(row);
          }
        }

        const showToast = useCallback((text) => {
          setToast(text);
          if (toastTimer.current) clearTimeout(toastTimer.current);
          toastTimer.current = setTimeout(() => setToast(''), 2400);
        }, []);

        useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);
        useEffect(() => { saveDocs(docs); }, [docs]);
        useEffect(() => {
          try { localStorage.setItem('sishi.desk.tone', tone); } catch {}
        }, [tone]);

        useEffect(() => {
          const onKey = (event) => {
            if (event.key === 'Escape' && open) setOpen(false);
            if (event.altKey && event.ctrlKey && (event.key === 'k' || event.key === 'K')) {
              event.preventDefault();
              setOpen((prev) => !prev);
            }
          };
          window.addEventListener('keydown', onKey);
          return () => window.removeEventListener('keydown', onKey);
        }, [open]);

        const deliver = async (sessionId, doc, title) => {
          const svc = ctx && ctx.sessions;
          if (!svc || typeof svc.using !== 'function') {
            showToast('投递失败：sessions 服务不可用');
            return;
          }
          if (busyRef.current) return;
          busyRef.current = true;
          try {
            const text = `【书案投递】《${doc.title}》\n\n${doc.body}`;
            await svc.using(sessionId, { source: 'sishi-desk' }, async (reference) => {
              const binding = await reference.ready;
              return binding.session.prompt([{ type: 'text', text }], 'queue');
            });
            showToast(`已投递到「${title || sessionId}」`);
          } catch (err) {
            showToast('投递失败：' + ((err && err.message) || String(err)));
          } finally {
            busyRef.current = false;
          }
        };
        const deliverRef = useRef(deliver);
        deliverRef.current = deliver;

        /* —— 墨迹拖尾：拖拽期间 Canvas 逐帧淡出 —— */
        useEffect(() => {
          if (!drag) {
            trailRef.current = [];
            return undefined;
          }
          const canvas = canvasRef.current;
          if (!canvas) return undefined;
          const g2d = canvas.getContext('2d');
          const fit = () => {
            canvas.width = Math.floor(window.innerWidth);
            canvas.height = Math.floor(window.innerHeight);
          };
          fit();
          window.addEventListener('resize', fit);
          let raf = 0;
          const tick = () => {
            g2d.globalCompositeOperation = 'destination-out';
            g2d.fillStyle = 'rgba(0,0,0,0.10)';
            g2d.fillRect(0, 0, canvas.width, canvas.height);
            const pts = trailRef.current;
            const now = performance.now();
            g2d.globalCompositeOperation = 'source-over';
            for (let i = 1; i < pts.length; i += 1) {
              const a = pts[i - 1];
              const b = pts[i];
              const age = (now - b.t) / 620;
              if (age >= 1) continue;
              g2d.strokeStyle = `rgba(166,61,47,${(1 - age) * 0.5})`;
              g2d.lineWidth = Math.max(1.2, 4.6 * (1 - age));
              g2d.lineCap = 'round';
              g2d.beginPath();
              g2d.moveTo(a.x, a.y);
              g2d.lineTo(b.x, b.y);
              g2d.stroke();
            }
            trailRef.current = pts.filter((p) => now - p.t < 700);
            if (dragRef.current) raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
          return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', fit);
            g2d.clearRect(0, 0, canvas.width, canvas.height);
          };
        }, [Boolean(drag)]);

        /* —— 指针拖拽：接近窗格边界时吸附（粘滞感） —— */
        useEffect(() => {
          if (!drag) return undefined;
          const move = (event) => {
            const x = event.clientX;
            const y = event.clientY;
            trailRef.current.push({ x, y, t: performance.now() });
            const panes = Array.from(document.querySelectorAll('.sd-pane'));
            let target = null;
            let near = false;
            for (const pane of panes) {
              const rect = pane.getBoundingClientRect();
              const inside = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
              const pad = 26;
              const inPad = x >= rect.left - pad && x <= rect.right + pad && y >= rect.top - pad && y <= rect.bottom + pad;
              if (inside) {
                target = pane;
                const edge = Math.min(x - rect.left, rect.right - x, y - rect.top, rect.bottom - y);
                if (edge < 22) near = true;
              } else if (inPad) {
                near = true;
              }
            }
            for (const pane of panes) {
              pane.classList.toggle('is-target', pane === target);
              pane.classList.toggle('is-near', near && pane !== target);
            }
            const next = { doc: drag.doc, x, y, sticky: near, target: target ? target.dataset.session : null };
            dragRef.current = next;
            setDrag(next);
          };
          const up = (event) => {
            const hit = document.elementFromPoint(event.clientX, event.clientY);
            const host = hit && hit.closest ? hit.closest('.sd-pane') : null;
            for (const node of document.querySelectorAll('.sd-pane')) {
              node.classList.remove('is-target', 'is-near');
            }
            const doc = dragRef.current && dragRef.current.doc;
            dragRef.current = null;
            setDrag(null);
            if (host && host.dataset.session && doc) {
              deliverRef.current(host.dataset.session, doc, host.dataset.title);
            }
          };
          window.addEventListener('pointermove', move, { passive: true });
          window.addEventListener('pointerup', up, { passive: true });
          window.addEventListener('pointercancel', up, { passive: true });
          return () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', up);
            window.removeEventListener('pointercancel', up);
          };
        }, [Boolean(drag)]);

        const startDrag = (event, doc) => {
          if (event.button !== 0) return;
          event.preventDefault();
          const next = { doc, x: event.clientX, y: event.clientY, sticky: false, target: null };
          dragRef.current = next;
          setDrag(next);
        };

        const addDoc = (doc) => setDocs((prev) => [doc, ...prev].slice(0, 24));
        const removeDoc = (id) => setDocs((prev) => prev.filter((d) => d.id !== id));

        const trigger = h('button', {
          id: 'sishi-desk-trigger',
          type: 'button',
          className: open ? 'is-open' : '',
          title: open ? '收案（Esc）' : '书案（Ctrl+Alt+K）',
          'aria-label': open ? '收起书案工作台' : '打开书案工作台',
          'aria-expanded': open ? 'true' : 'false',
          onClick: () => setOpen((prev) => !prev),
        }, open ? '收' : '案');

        const bar = h('div', { className: 'sd-bar' },
          h('span', { className: 'sd-name' }, '书 案'),
          h('span', { className: 'sd-hint' }, '把文档签从此案拖到彼案，即投入那场对话'),
          h('span', { className: 'sd-spacer' }),
          h('button', {
            type: 'button',
            className: 'sd-btn',
            'aria-pressed': cols === 2 ? 'true' : 'false',
            onClick: () => setCols(2),
          }, '双案'),
          h('button', {
            type: 'button',
            className: 'sd-btn',
            'aria-pressed': cols === 3 ? 'true' : 'false',
            onClick: () => setCols(3),
          }, '三案'),
          h('button', {
            type: 'button',
            className: 'sd-btn',
            'aria-pressed': cols === 4 ? 'true' : 'false',
            onClick: () => setCols(4),
          }, '四案'),
          h('button', {
            type: 'button',
            className: 'sd-btn',
            'aria-pressed': tone === 'ink' ? 'true' : 'false',
            title: '切换案面：纸 / 墨',
            onClick: () => setTone((prev) => (prev === 'ink' ? 'paper' : 'ink')),
          }, tone === 'ink' ? '纸案' : '墨案'),
          h('button', {
            type: 'button',
            className: 'sd-btn sd-btn-close',
            title: '收起书案（Esc）',
            onClick: () => setOpen(false),
          }, '收案'),
        );

        const chipNodes = docs.map((doc) => h('div', {
          key: doc.id,
          className: 'sd-chip',
          title: '按住拖到右侧任一窗格（双击移除）',
          onPointerDown: (event) => startDrag(event, doc),
          onDoubleClick: () => removeDoc(doc.id),
        },
        h('span', null, doc.title),
        h('span', { className: 'sd-chip-meta' }, `${doc.body.length} 字`),
        ));

        const bag = h('aside', { className: 'sd-bag' },
          h('h3', null, '文 袋'),
          h(DocForm, { onAdd: addDoc }),
          h('div', { className: 'sd-docs' },
            docs.length === 0
              ? h('div', { className: 'sd-empty' }, '尚无文书。写入一段，或从别处复制正文收入此处。')
              : chipNodes,
          ),
        );

        const paneNodes = rows.slice(0, 8).map((row, index) => h(Pane, { key: row.id, row, index }));
        const panesChildren = [];
        if (failed) panesChildren.push(h('div', { key: 'fail', className: 'sd-empty' }, failed + '：请确认插件已注入 sessions。'));
        if (rows.length === 0 && !failed) panesChildren.push(h('div', { key: 'wait', className: 'sd-empty' }, '会话列表尚未就绪…'));
        for (const node of paneNodes) panesChildren.push(node);

        const panes = h('div', { className: 'sd-panes', 'data-cols': String(cols) }, panesChildren);

        const ghost = drag
          ? h('div', {
            className: 'sd-ghost' + (drag.sticky ? ' is-sticky' : ''),
            style: { transform: `translate(${drag.x + 14}px, ${drag.y + 12}px)` },
          }, drag.doc.title)
          : null;

        const panel = h('div', {
          id: 'sishi-desk',
          className: open ? 'is-open' : '',
          'data-tone': tone,
          'aria-hidden': open ? 'false' : 'true',
          role: 'dialog',
          'aria-label': '书案工作台',
        },
        bar,
        h('div', { className: 'sd-body' }, bag, panes),
        h('canvas', { id: 'sishi-desk-canvas', ref: canvasRef, 'aria-hidden': 'true' }),
        ghost,
        h('div', { className: 'sd-toast' + (toast ? ' is-show' : ''), role: 'status' }, toast),
        );

        return h(React.Fragment, null, trigger, panel);
      };
    }

    function SishiSkin() {
      return h(
        React.Fragment,
        null,
        h('style', { id: 'sishi-skin-style', dangerouslySetInnerHTML: { __html: CSS } }),
        h('div', { id: 'sishi-paper', 'aria-hidden': 'true' }),
        h('div', { id: 'sishi-grain', 'aria-hidden': 'true' }),
        h('div', { id: 'sishi-seal', 'aria-hidden': 'true' }, '四時'),
      );
    }

    /* ---------- 四季竖条会话簿 ---------- */
    function createStrips(ctx) {
      return function SishiStrips() {
        const { state: listState } = useSessionRows(ctx);
        const [open, setOpen] = useState(() => {
          try { return localStorage.getItem('sishi.strips') !== '0'; } catch { return true; }
        });
        useEffect(() => {
          try { localStorage.setItem('sishi.strips', open ? '1' : '0'); } catch {}
        }, [open]);

        const rows = [];
        if (listState && Array.isArray(listState.ids) && listState.byId) {
          for (const id of listState.ids) {
            const row = listState.byId[id];
            if (!row || row.origin === 'subagent') continue;
            rows.push(row);
            if (rows.length >= 4) break;
          }
        }

        const jump = (id) => {
          try {
            const ws = (ctx && ctx.uiWorkspace) || (ctx && ctx.get && ctx.get('uiWorkspace'));
            if (ws && typeof ws.openSession === 'function') ws.openSession(id);
          } catch (err) {
            console.warn('[sishi] 切会话失败：', err);
          }
        };

        return h('div', { className: 'ss-band' + (open ? '' : ' is-collapsed'), 'data-strips': rows.length },
          h('button', {
            className: 'ss-toggle',
            type: 'button',
            title: open ? '收竖条' : '展竖条',
            'aria-expanded': open,
            onClick: () => setOpen((v) => !v),
          }, open ? '收' : '案'),
          open && rows.map((row, i) => h('button', {
            key: row.id,
            type: 'button',
            className: 'ss-strip',
            'data-season': SEASONS[i % SEASONS.length],
            title: row.title || row.id,
            onClick: () => jump(row.id),
          },
            h('span', { className: 'ss-season' }, SEASON_CN[SEASONS[i % SEASONS.length]]),
            h('span', { className: 'ss-title' }, row.title || row.id),
          )),
        );
      };
    }

    return {
      inject: ['slots', 'sessions'],
      apply(ctx) {
        ctx.slots.inject('shell.overlay', () =>
          ctx.slots.register({ name: 'shell.overlay', id: 'sishi-skin', order: 5 }, SishiSkin),
        );
        try {
          const Strips = createStrips(ctx);
          ctx.slots.inject('shell.overlay', () =>
            ctx.slots.register({ name: 'shell.overlay', id: 'sishi-strips', order: 4 }, Strips),
          );
        } catch (err) {
          console.warn('[sishi] 竖条未能挂载：', err);
        }
        try {
          const Desk = createDesk(ctx);
          ctx.slots.inject('shell.overlay', () =>
            ctx.slots.register({ name: 'shell.overlay', id: 'sishi-desk', order: 6 }, Desk),
          );
        } catch (err) {
          console.warn('[sishi] 书案未能挂载：', err);
        }
      },
    };
  },
});
