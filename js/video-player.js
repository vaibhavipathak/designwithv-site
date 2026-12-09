// Shared video player: custom thumbnail, control bar, CC toggle (captions start off)
(function () {
    var ICON = {
      play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
      pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>',
      vol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
      mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
      full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
      exit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'
    };
    function fmt(t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
    function btn(cls, label, html) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute('aria-label', label); b.innerHTML = html; return b; }

    Array.prototype.forEach.call(document.querySelectorAll('.cover-video'), function (box) {
      if (!box) return;
      var v = box.querySelector('video'), start = box.querySelector('.video-start');
      var track = v.textTracks && v.textTracks[0];
      v.controls = false; start.hidden = false;
      if (track) track.mode = 'disabled';

      var bar = document.createElement('div'); bar.className = 'vbar';
      var playB = btn('vplay', 'Play', ICON.play);
      var time = document.createElement('span'); time.className = 'vtime'; time.textContent = '0:00 / 0:00';
      var seek = document.createElement('input'); seek.type = 'range'; seek.className = 'vseek'; seek.min = 0; seek.max = 1000; seek.value = 0; seek.step = 1; seek.setAttribute('aria-label', 'Seek');
      var muteB = btn('vmute', 'Mute', ICON.vol);
      var vol = document.createElement('input'); vol.type = 'range'; vol.className = 'vvol'; vol.min = 0; vol.max = 1; vol.step = 0.05; vol.value = 1; vol.setAttribute('aria-label', 'Volume');
      var ccB = btn('vcc', 'Captions', 'CC'); ccB.setAttribute('aria-pressed', 'false');
      var fullB = btn('vfull', 'Full screen', ICON.full);
      [playB, time, seek, muteB, vol, ccB, fullB].forEach(function (el) { bar.appendChild(el); });
      if (!track) ccB.hidden = true;
      box.appendChild(bar);

      function syncPlay() { var p = v.paused; playB.innerHTML = p ? ICON.play : ICON.pause; playB.setAttribute('aria-label', p ? 'Play' : 'Pause'); box.classList.toggle('is-paused', p); }
      function syncTime() { var d = v.duration || 0; time.textContent = fmt(v.currentTime) + ' / ' + fmt(d); if (!seeking && d) seek.value = Math.round(v.currentTime / d * 1000); }
      function syncVol() { var m = v.muted || v.volume === 0; muteB.innerHTML = m ? ICON.mute : ICON.vol; muteB.setAttribute('aria-label', m ? 'Unmute' : 'Mute'); vol.value = v.muted ? 0 : v.volume; }
      // Keep captions just above the control bar while it shows, and near the bottom when it hides
      function liftCues() {
        if (!track || !track.cues || !box.clientHeight) return;
        var barUp = box.classList.contains('is-started') && (box.classList.contains('is-active') || v.paused);
        var pct = Math.round(barUp ? Math.max(55, 100 - (bar.offsetHeight / box.clientHeight) * 100 - 2) : 94);
        if (pct === lastPct && track.cues.length === lastN) return;
        lastPct = pct; lastN = track.cues.length;
        for (var i = 0; i < track.cues.length; i++) { var c = track.cues[i]; try { c.snapToLines = false; c.lineAlign = 'end'; c.line = pct; } catch (e) {} }
        if (track.mode === 'showing') { track.mode = 'hidden'; track.mode = 'showing'; } // redraw the cue on screen now
      }
      var lastPct = null, lastN = 0;
      var seeking = false, hideT;
      function wake() { box.classList.add('is-active'); liftCues(); clearTimeout(hideT); hideT = setTimeout(function () { if (!v.paused) { box.classList.remove('is-active'); liftCues(); } }, 2500); }

      start.addEventListener('click', function () { start.hidden = true; box.classList.add('is-started'); v.play(); playB.focus(); wake(); });
      playB.addEventListener('click', function () { v.paused ? v.play() : v.pause(); });
      v.addEventListener('click', function () { v.paused ? v.play() : v.pause(); wake(); });
      v.addEventListener('play', syncPlay); v.addEventListener('pause', function () { syncPlay(); box.classList.add('is-active'); liftCues(); });
      v.addEventListener('ended', syncPlay);
      v.addEventListener('timeupdate', syncTime); v.addEventListener('loadedmetadata', syncTime); v.addEventListener('durationchange', syncTime);
      seek.addEventListener('input', function () { seeking = true; if (v.duration) { v.currentTime = seek.value / 1000 * v.duration; syncTime(); } });
      seek.addEventListener('change', function () { seeking = false; });
      muteB.addEventListener('click', function () { if (v.muted || v.volume === 0) { v.muted = false; if (v.volume === 0) v.volume = 1; } else { v.muted = true; } });
      vol.addEventListener('input', function () { v.volume = +vol.value; v.muted = +vol.value === 0; });
      v.addEventListener('volumechange', syncVol);
      ccB.addEventListener('click', function () {
        var on = track.mode !== 'showing';
        track.mode = on ? 'showing' : 'disabled';
        ccB.setAttribute('aria-pressed', on ? 'true' : 'false');
        ccB.setAttribute('aria-label', on ? 'Turn captions off' : 'Turn captions on');
        if (on) { liftCues(); setTimeout(liftCues, 400); }
      });
      var trackEl = box.querySelector('track'); if (trackEl) trackEl.addEventListener('load', liftCues);
      fullB.addEventListener('click', function () {
        if (document.fullscreenElement) { document.exitFullscreen(); }
        else if (box.requestFullscreen) { box.requestFullscreen(); }
        else if (v.webkitEnterFullscreen) { v.webkitEnterFullscreen(); }
      });
      document.addEventListener('fullscreenchange', function () { var f = document.fullscreenElement === box; fullB.innerHTML = f ? ICON.exit : ICON.full; fullB.setAttribute('aria-label', f ? 'Exit full screen' : 'Full screen'); setTimeout(liftCues, 100); });
      ['mousemove', 'touchstart', 'focusin', 'keydown'].forEach(function (e) { box.addEventListener(e, wake, { passive: true }); });
      box.addEventListener('mouseleave', function () { if (!v.paused) { box.classList.remove('is-active'); liftCues(); } });
      window.addEventListener('resize', liftCues);
      syncPlay(); syncVol();
    });
  })();
