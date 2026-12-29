;(() => {
  const bar = document.querySelector('.site-header')
  const toggle = bar.querySelector('#theme')
  const sun = 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2'
  const moon = 'M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14'
  function apply(dark) {
    document.body.classList.toggle('dark', dark)
    toggle.querySelector('path').setAttribute('d', dark ? sun : moon)
    toggle.setAttribute('aria-label', dark ? 'ライトモードに切り替える' : 'ダークモードに切り替える')
  }
  function sync() {
    try { apply(localStorage.getItem('mode') === 'dark') }
    catch { apply(document.body.classList.contains('dark')) }
  }
  toggle.onclick = () => {
    const dark = !document.body.classList.contains('dark')
    apply(dark)
    try { localStorage.setItem('mode', dark ? 'dark' : '') } catch {}
  }
  sync()
  window.addEventListener('pageshow', sync)
  window.addEventListener('storage', e => { if (e.key === 'mode' || !e.key) sync() })
})()
