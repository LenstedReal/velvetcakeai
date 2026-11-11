(function () {
  var root = document.documentElement;
  function setLang(l) {
    root.setAttribute('data-lang', l); root.setAttribute('lang', l);
    try { localStorage.setItem('lang', l); } catch (e) {}
    var b = document.querySelectorAll('[data-setlang]');
    for (var i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', String(b[i].getAttribute('data-setlang') === l));
  }
  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  setLang(saved === 'tr' || saved === 'en' ? saved : ((navigator.language || '').toLowerCase().indexOf('tr') === 0 ? 'tr' : 'en'));
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target.closest('[data-setlang]') : null;
    if (t) setLang(t.getAttribute('data-setlang'));
  });

  // The APK is published by the build. Find the newest file and point the button at it.
  var btn = document.getElementById('apk'), meta = document.getElementById('apk-meta');
  if (!btn || !window.fetch) return;
  var SOURCES = [
    'https://api.github.com/repos/LenstedReal/velvetcakeai-apk/releases/latest',
    'https://api.github.com/repos/LenstedReal/velvetcakeai/releases/tags/apk-latest'
  ];
  function apkOf(rel) {
    var a = (rel && rel.assets) || [];
    for (var i = 0; i < a.length; i++) if (/\.apk$/i.test(a[i].name)) return a[i];
    return null;
  }
  function show(asset) {
    btn.href = asset.browser_download_url;
    var mb = Math.round(asset.size / 1048576), d = new Date(asset.updated_at);
    function line(lang, word) { return 'APK · ' + mb + ' MB · ' + word + ' ' + d.toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric' }); }
    if (meta) meta.innerHTML = '<span lang="en">' + line('en-GB', 'updated') + '</span><span lang="tr">' + line('tr-TR', 'güncelleme') + '</span>';
  }
  function soon() {
    btn.removeAttribute('href'); btn.setAttribute('aria-disabled', 'true');
    btn.innerHTML = '<span lang="en">The APK is being prepared</span><span lang="tr">APK hazırlanıyor</span>';
    if (meta) meta.innerHTML = '<span lang="en">Please check back in a little while.</span><span lang="tr">Lütfen biraz sonra tekrar bak.</span>';
  }
  function next(i, missing) {
    if (i >= SOURCES.length) { if (missing === SOURCES.length) soon(); return; }
    fetch(SOURCES[i], { headers: { Accept: 'application/vnd.github+json' } }).then(function (r) {
      if (r.status === 404) return next(i + 1, missing + 1);
      if (!r.ok) return next(i + 1, missing);
      return r.json().then(function (rel) { var a = apkOf(rel); if (a) show(a); else next(i + 1, missing + 1); });
    }).catch(function () { next(i + 1, missing); });
  }
  next(0, 0);
})();
