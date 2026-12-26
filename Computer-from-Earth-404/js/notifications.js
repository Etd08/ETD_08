const $ = (sel, root = document) => root.querySelector(sel);
function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'html') node.innerHTML = v; /* trusted game data only */
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  [].concat(children).forEach(c => c && node.append(c));
  return node;
}
const norm = s => String(s).toLowerCase().replace(/[\s_-]+/g, '');

const Notify = (() => {
  function badge() {
    const n = Save.state.unread, b = $('#badge');
    b.hidden = !n; b.textContent = n;
  }
  function toast(title, msg) {
    const t = el('div', { class: 'toast' }, [el('b', { text: title }), el('span', { text: msg })]);
    t.addEventListener('click', () => t.remove());
    const box = $('#toasts');
    box.append(t);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => t.remove(), 6000);
  }
  function push(title, msg) {
    const s = Save.state;
    s.alerts.unshift({ title, msg });
    s.alerts = s.alerts.slice(0, 40);
    s.unread++;
    Save.write();
    badge(); toast(title, msg); Sound.play('notify');
  }
  function render() {
    const p = $('#panel');
    p.innerHTML = '';
    p.append(el('h3', { text: 'Notifications' }));
    if (!Save.state.alerts.length) p.append(el('p', { class: 'muted', text: 'Nothing yet.' }));
    Save.state.alerts.forEach(a => p.append(el('div', { class: 'alert' }, [el('b', { text: a.title }), el('span', { text: a.msg })])));
    if (Save.state.alerts.length) p.append(el('button', { text: 'Clear all', onclick: () => { Save.state.alerts = []; Save.write(); render(); } }));
  }
  function toggle() {
    const p = $('#panel');
    p.hidden = !p.hidden;
    if (!p.hidden) { Save.state.unread = 0; Save.write(); badge(); render(); }
  }
  /* In-game dialog. buttons: [[label, callback, className]] */
  function modal(title, message, buttons = [['OK']]) {
    const m = $('#modal');
    m.innerHTML = '';
    const row = el('div', { class: 'row' }, buttons.map(([label, fn, cls]) =>
      el('button', { text: label, class: cls || '', onclick: () => { m.hidden = true; if (fn) fn(); } })));
    m.append(el('div', { class: 'dialog', role: 'alertdialog' }, [el('h3', { text: title }), el('p', { text: message }), row]));
    m.hidden = false;
    row.lastChild.focus();
  }
  return { push, toast, toggle, modal, badge };
})();
