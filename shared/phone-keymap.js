// TwinDesk — GPL-3.0, see LICENSE. One physical key = one touch.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TwinDeskPhoneKeymap = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const validCode = (code) => typeof code === 'string' && /^(Key[A-Z]|Digit[0-9]|Arrow(Up|Down|Left|Right)|Space|Enter|Tab|Backspace|Numpad[0-9]|Shift(Left|Right))$/.test(code);
  const validPoint = (p) => p && Number.isFinite(p.x) && Number.isFinite(p.y) && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1;
  function normalize(input) {
    const result = Object.create(null);
    if (input && typeof input === 'object') {
      for (const [code, point] of Object.entries(input)) {
        if (validCode(code) && validPoint(point)) result[code] = { x: point.x, y: point.y };
      }
    }
    return result;
  }
  function create(send) {
    let bindings = normalize(null);
    let enabled = false;
    const active = new Map();
    const release = (code) => {
      const point = active.get(code);
      if (!point) return false;
      active.delete(code);
      send({ t: 'touch', action: 1, ...point });
      return true;
    };
    const releaseAll = () => { for (const code of [...active.keys()]) release(code); };
    return {
      get enabled() { return enabled; },
      get bindings() { return normalize(bindings); },
      get pointers() { return [...active.values()].map((p) => p.pointer); },
      setBindings(next) { releaseAll(); bindings = normalize(next); },
      setEnabled(next) { if (!next) releaseAll(); enabled = !!next; },
      releaseAll,
      key(code, down, size, occupied = []) {
        // An UP must release its original pointer even if size or focus changed.
        if (!down && release(code)) return true;
        if (!enabled || !Object.hasOwn(bindings, code)) return false;
        if (!down || active.has(code)) return true; // consume repeats, never create repeated DOWN
        if (!size || !Number.isInteger(size.width) || !Number.isInteger(size.height) || size.width < 1 || size.height < 1) return true;
        const used = new Set([...occupied, ...active.values()].map((p) => typeof p === 'number' ? p : p.pointer));
        // Keep 0 and 1 available for TwinDesk's existing pinch gesture.
        let pointer = 9;
        while (pointer >= 2 && used.has(pointer)) pointer--;
        if (pointer < 2) return true;
        const b = bindings[code];
        const point = { pointer, x: Math.min(size.width - 1, Math.round(b.x * size.width)), y: Math.min(size.height - 1, Math.round(b.y * size.height)) };
        active.set(code, point);
        send({ t: 'touch', action: 0, ...point });
        return true;
      },
    };
  }
  return { create, normalize, validCode };
});
