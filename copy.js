// Tap an email address to copy it (Becket, Nov 18), with a short "Copied" note.
(function () {
  // Dec 15: a glass note with a gold check, "Copied" and the address under it (styles in style.css).
  // Screen readers hear it too (role="status").
  var toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.innerHTML = '<span class="toast-ic" aria-hidden="true"><svg viewBox="0 0 14 14"><path d="M2.5 7.4l3 3 6-6.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
    '<span class="toast-tx"><b></b><span></span></span>';
  document.body.appendChild(toast);
  var timer;
  function show(title, sub) {
    toast.querySelector('b').textContent = title;
    toast.querySelector('.toast-tx span').textContent = sub || '';
    toast.classList.toggle('plain', !sub); // copying failed: just the address, no check
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    var t = document.createElement('textarea');
    t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); } finally { document.body.removeChild(t); }
    return Promise.resolve();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.email');
    if (!b) return;
    var addr = b.getAttribute('data-email');
    copy(addr).then(function () { show('Copied', addr); }, function () { show(addr); });
  });
})();
