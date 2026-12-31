// Walkthrough videos open in a pop-up
(function () {
  document.querySelectorAll('[data-open]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      var d = document.getElementById(el.getAttribute('data-open'));
      d.showModal();
      d.scrollTop = 0;
      var start = d.querySelector('.video-start');
      if (start && !start.hidden) start.click(); else d.querySelector('video').play();
    });
  });
  document.querySelectorAll('.vmodal').forEach(function (d) {
    d.querySelector('[data-close]').addEventListener('click', function () { d.close(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('close', function () { d.querySelector('video').pause(); });
  });
})();
