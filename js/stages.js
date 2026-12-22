/* Highlights the current stage in the tracker under the menu. */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('.stages a'));
  var now = document.querySelector('.stages .st-now');
  if (!links.length) return;
  var secs = links.map(function (a) { return document.getElementById(a.hash.slice(1)); });
  function update() {
    var cur = -1;
    secs.forEach(function (s, i) { if (s.getBoundingClientRect().top < window.innerHeight * 0.4) cur = i; });
    links.forEach(function (a, i) {
      if (i === cur) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
    });
    if (now) now.textContent = cur < 0 ? '6 stages' : (cur + 1) + ' of 6 · ' + links[cur].textContent;
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
