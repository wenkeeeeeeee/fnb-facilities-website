/* Enquiry: what the visitor sticks on the glass, kept in localStorage, handed to a filled-in email.
   Buttons: <button class="add" data-add="Label">. Lists: [data-picked], pane stickers, [data-enq-count]. */
(function () {
  'use strict';
  var KEY = 'fnb-facilities-v3-enquiry';
  var EMAIL = 'info@fnb-facilities.com';
  var OUTLETS = ['Cafe', 'Quick serve restaurant', 'Food court', 'Hotel', 'Airport concession kiosk', 'Institutional or central kitchen', 'Catering truck'];
  var NEEDS = ['New kitchen: design and build', 'Foodservice equipment', 'Cold room or refrigeration', 'Stainless steel fabrication', 'Repair and maintenance', 'Used or refurbished equipment', 'Consultancy and training', 'Something else'];

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }
  var items = load();

  function has(label) { return items.indexOf(label) >= 0; }
  function toggle(label) {
    if (has(label)) items = items.filter(function (x) { return x !== label; }); else items.push(label);
    save(items); render();
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function render() {
    document.querySelectorAll('[data-add]').forEach(function (b) {
      var on = has(b.getAttribute('data-add'));
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var t = b.querySelector('.add-t'); if (t) t.textContent = on ? 'On the glass' : 'Add to enquiry';
    });
    document.querySelectorAll('[data-enq-count]').forEach(function (c) { c.textContent = items.length; c.hidden = items.length === 0; });
    var st = document.querySelector('.pane-stickers');
    if (st) {
      var shown = items.slice(-5);
      st.innerHTML = shown.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + (items.length > 5 ? '<li class="more">+' + (items.length - 5) + ' more</li>' : '');
    }
    var pk = document.querySelector('[data-picked]');
    if (pk) {
      pk.innerHTML = items.length ? items.map(function (x) {
        return '<span class="tag">' + esc(x) + '<button type="button" data-remove="' + esc(x) + '" aria-label="Remove ' + esc(x) + '">&times;</button></span>';
      }).join('') : '<p class="picked-empty">Nothing on the glass yet. Pick equipment or services above, or just write below.</p>';
    }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-add]');
    if (a) { e.preventDefault(); toggle(a.getAttribute('data-add')); return; }
    var r = e.target.closest('[data-remove]');
    if (r) { e.preventDefault(); toggle(r.getAttribute('data-remove')); }
  });

  // chips: single choice for outlet, several for needs
  function chips(name, list, multi) {
    var box = document.querySelector('[data-chips="' + name + '"]');
    if (!box) return function () { return []; };
    box.innerHTML = list.map(function (t) { return '<button type="button" class="chip" aria-pressed="false">' + esc(t) + '</button>'; }).join('');
    box.addEventListener('click', function (e) {
      var c = e.target.closest('.chip'); if (!c) return;
      var on = c.getAttribute('aria-pressed') === 'true';
      if (!multi) box.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      c.setAttribute('aria-pressed', on ? 'false' : 'true');
    });
    return function () { return Array.prototype.filter.call(box.querySelectorAll('.chip'), function (x) { return x.getAttribute('aria-pressed') === 'true'; }).map(function (x) { return x.textContent; }); };
  }
  var outlet = chips('outlet', OUTLETS, false);
  var needs = chips('need', NEEDS, true);

  var form = document.querySelector('[data-enq]');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, err = form.querySelector('[data-err]');
    var ok = f.name.value.trim() && (f.phone.value.trim() || f.email.value.trim());
    err.hidden = !!ok;
    if (!ok) { (f.name.value.trim() ? f.phone : f.name).focus(); return; }
    var lines = ['Hello F&B Facilities,', '', 'I would like to talk about a kitchen.', ''];
    if (outlet().length) lines.push('Outlet: ' + outlet().join(', '));
    if (needs().length) lines.push('What I need: ' + needs().join(', '));
    if (items.length) { lines.push('', 'From your showroom and services:'); items.forEach(function (x) { lines.push('- ' + x); }); }
    if (f.message.value.trim()) lines.push('', f.message.value.trim());
    lines.push('', f.name.value.trim() + (f.company.value.trim() ? ', ' + f.company.value.trim() : ''));
    if (f.phone.value.trim()) lines.push('Phone: ' + f.phone.value.trim());
    if (f.email.value.trim()) lines.push('Email: ' + f.email.value.trim());
    var subject = 'Enquiry' + (outlet().length ? ': ' + outlet()[0] : '') + ' from ' + f.name.value.trim();
    location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
  });

  window.__enq = { render: render, has: has };
  render();
})();
