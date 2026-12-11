// Chapter buttons under a video: jump to a time and play
(function () {
  Array.prototype.forEach.call(document.querySelectorAll('[data-chapters]'), function (nav) {
    var box = document.getElementById(nav.getAttribute('data-chapters'));
    if (!box) return;
    var v = box.querySelector('video');
    Array.prototype.forEach.call(nav.querySelectorAll('button[data-t]'), function (b) {
      b.addEventListener('click', function () {
        var t = +b.getAttribute('data-t');
        function go() {
          v.currentTime = t;
          var start = box.querySelector('.video-start');
          if (start && !start.hidden) start.click(); else v.play();
        }
        if (v.readyState < 1) { v.preload = 'metadata'; v.addEventListener('loadedmetadata', go, { once: true }); v.load(); } else go();
      });
    });
  });
})();
