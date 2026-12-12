// TwinDesk — GPL-3.0, see LICENSE. Opt-in game controls for an Android app window.
(function () {
  'use strict';
  window.TwinDeskKeymapUI = function ({ canvas, send, getSize, occupied, profile, I }) {
    const engine = window.TwinDeskPhoneKeymap.create(send);
    const { validCode } = window.TwinDeskPhoneKeymap;
    const storageKey = 'twindesk.gamekeys.v1:' + profile;
    let editing = false, pending = null, note = '', labels = true;
    const translate = (en, vi) => document.documentElement.lang === 'vi' ? vi : en;
    const panel = document.createElement('div');
    panel.className = 'keymap-panel';
    const overlay = document.createElement('div');
    overlay.className = 'keymap-overlay';
    const stage = document.getElementById('stage');
    const tools = document.querySelector('#bar .tools');
    const play = document.createElement('button');
    const edit = document.createElement('button');
    const clear = document.createElement('button');
    const hint = document.createElement('span');
    play.type = edit.type = clear.type = 'button';
    play.id = 'b-gamekeys'; edit.id = 'b-keymap';
    play.textContent = 'Game'; edit.textContent = 'Keymap';
    panel.append(hint, clear); stage.append(overlay, panel);
    tools.prepend(play, edit);
    try { engine.setBindings(JSON.parse(localStorage.getItem(storageKey) || '{}')); } catch { /* invalid or unavailable storage: start empty */ }
    function save(bindings) {
      engine.setBindings(bindings);
      try { localStorage.setItem(storageKey, JSON.stringify(engine.bindings)); }
      catch { note = translate('Could not save this profile.', 'Không lưu được cấu hình.'); }
    }
    function refresh() {
      const r = canvas.getBoundingClientRect(), s = stage.getBoundingClientRect();
      Object.assign(overlay.style, { left: (r.left - s.left) + 'px', top: (r.top - s.top) + 'px', width: r.width + 'px', height: r.height + 'px' });
      play.textContent = translate('Game', 'Chơi game');
      edit.textContent = translate('Keymap', 'Gán phím');
      play.title = translate('Game keys (F8); hide/show labels (F10)', 'Bật/tắt phím chơi game (F8); ẩn/hiện nhãn (F10)');
      edit.title = translate('Edit key mapping (F9)', 'Sửa ánh xạ phím (F9)');
      play.setAttribute('aria-label', play.title); edit.setAttribute('aria-label', edit.title);
      play.setAttribute('aria-pressed', String(engine.enabled)); edit.setAttribute('aria-pressed', String(editing));
      play.classList.toggle('active', engine.enabled); edit.classList.toggle('active', editing);
      panel.hidden = !editing;
      overlay.hidden = !editing && (!engine.enabled || !labels);
      overlay.classList.toggle('editing', editing);
      clear.textContent = translate('Clear all', 'Xóa tất cả');
      hint.textContent = note || (pending ? translate('Press the desired key (Esc to cancel)', 'Nhấn phím cần gán (Esc để hủy)') : translate('Click a game button, then press a key. Click an existing label to remove it.', 'Bấm nút trong game rồi nhấn phím. Bấm nhãn đã gán để xóa.'));
      overlay.replaceChildren();
      for (const [code, p] of Object.entries(engine.bindings)) {
        const marker = document.createElement('button');
        marker.type = 'button'; marker.className = 'keymap-marker';
        marker.textContent = code.replace(/^Key|^Digit/, '').replace('Arrow', '');
        marker.style.left = p.x * 100 + '%'; marker.style.top = p.y * 100 + '%';
        marker.tabIndex = editing ? 0 : -1;
        marker.title = editing ? translate('Remove ', 'Xóa ') + code : code;
        marker.onclick = (e) => {
          e.stopPropagation();
          if (!editing) return;
          const next = engine.bindings;
          delete next[code]; note = ''; pending = null; save(next); refresh();
        };
        overlay.append(marker);
      }
      if (pending) {
        const mark = document.createElement('span');
        mark.className = 'keymap-marker keymap-pending';
        mark.textContent = '?'; mark.style.left = pending.x * 100 + '%'; mark.style.top = pending.y * 100 + '%';
        overlay.append(mark);
      }
    }
    function togglePlay() {
      editing = false; pending = null; note = '';
      engine.setEnabled(!engine.enabled);
      refresh(); canvas.focus();
    }
    function toggleEdit() {
      engine.setEnabled(false); editing = !editing; pending = null; note = '';
      refresh(); canvas.focus();
    }
    play.onclick = togglePlay; edit.onclick = toggleEdit;
    clear.onclick = () => {
      if (!editing) return;
      pending = null; note = ''; save({}); refresh(); canvas.focus();
    };
    // Capture edit clicks before TwinDesk's actual Android pointer handler.
    canvas.addEventListener('pointerdown', (e) => {
      if (!editing) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.button !== 0 || !getSize()) return;
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      pending = { x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) };
      note = ''; refresh(); canvas.focus();
    }, true);
    for (const event of ['pointermove', 'pointerup', 'pointercancel', 'wheel']) {
      canvas.addEventListener(event, (e) => {
        if (editing) { e.preventDefault(); e.stopImmediatePropagation(); }
      }, { capture: true, passive: false });
    }
    const observer = new ResizeObserver(refresh);
    observer.observe(stage); observer.observe(canvas);
    I.onChange(refresh);
    refresh();
    return {
      get pointers() { return engine.pointers; },
      refresh,
      release() { engine.releaseAll(); },
      stop() { engine.setEnabled(false); editing = false; pending = null; note = ''; refresh(); },
      key(e) {
        const down = e.type === 'keydown';
        if (!e.metaKey && !e.ctrlKey && !e.altKey && e.code === 'F10' && engine.enabled) {
          if (down && !e.repeat) { labels = !labels; refresh(); }
          return true;
        }
        if (!e.metaKey && !e.ctrlKey && !e.altKey && (e.code === 'F8' || e.code === 'F9')) {
          if (down && !e.repeat) (e.code === 'F8' ? togglePlay : toggleEdit)();
          return true;
        }
        if (editing) {
          if (down && !e.repeat) {
            if (e.code === 'Escape') { pending = null; editing = false; note = ''; refresh(); }
            else if (pending && validCode(e.code) && !e.metaKey && !e.ctrlKey && !e.altKey) {
              const next = engine.bindings; next[e.code] = pending; pending = null; note = ''; save(next); refresh();
            }
          }
          return true;
        }
        if (down && (e.metaKey || e.ctrlKey || e.altKey)) return false;
        return engine.key(e.code, down, getSize(), occupied());
      },
    };
  };
})();
