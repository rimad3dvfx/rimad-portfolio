(function(){
  // --- Matrix code rain — infinite, top to bottom, site colours ---
  // Binary 0/1 like your example image, but cyan (site theme) with a few
  // lime and magenta drops. Subtle and slow enough to read over.
  // Skipped entirely for reduced-motion users; rAF pauses when the tab is hidden.
  (function matrixRain(){
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cv = document.getElementById('matrixRain');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), fontSize = 15, colW = 18, cols = 0, drops = [], speeds = [], frame = 0;
    function resize(){
      cv.width = window.innerWidth; cv.height = window.innerHeight;
      cols = Math.ceil(cv.width / colW);
      drops = []; speeds = [];
      for (var i = 0; i < cols; i++){ drops[i] = Math.floor(Math.random() * -60); speeds[i] = 0.6 + Math.random() * 0.9; }
      ctx.fillStyle = '#05050d'; ctx.fillRect(0, 0, cv.width, cv.height);
    }
    resize();
    window.addEventListener('resize', resize);
    function draw(){
      // Fade the previous frame — this is what makes the trails.
      ctx.fillStyle = 'rgba(5,5,13,0.09)'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.font = fontSize + 'px "Share Tech Mono", monospace';
      for (var i = 0; i < cols; i++){
        var ch = Math.random() > 0.5 ? '1' : '0';
        var x = i * colW, y = drops[i] * fontSize;
        // Head of the drop is bright white-cyan; the trail is cyan.
        // A few drops are lime or magenta, to match the site palette.
        var r = Math.random();
        if (r < 0.05) ctx.fillStyle = 'rgba(255,42,133,.85)';
        else if (r < 0.10) ctx.fillStyle = 'rgba(182,255,0,.85)';
        else if (r < 0.18) ctx.fillStyle = 'rgba(220,255,255,.95)';
        else ctx.fillStyle = 'rgba(0,240,255,.75)';
        ctx.fillText(ch, x, y);
        drops[i] += speeds[i] * 0.35;
        if (y > cv.height && Math.random() > 0.975) drops[i] = Math.floor(Math.random() * -30);
      }
      frame++;
      // ~33fps is plenty for rain and saves battery — it still looks smooth.
      setTimeout(function(){ requestAnimationFrame(draw); }, 30);
    }
    requestAnimationFrame(draw);
  })();

  // duplicate ticker content for seamless loop
  var t=document.getElementById('ticker'); t.innerHTML += t.innerHTML;

  // --- Reel slideshow ---
  var box=document.getElementById('reelBox'),
      slides=box.querySelectorAll('.slide'),
      btn=document.getElementById('playBtn'),
      prog=document.getElementById('reelProg'),
      label=document.getElementById('reelLabel'),
      names=['01 / LOGO REVEAL','02 / 3D PRODUCT','03 / VFX WORLD','04 / CHARACTER 3D'],
      idx=0, playing=false, timer=null, startedAt=0, DUR=4200, raf=null;

  function show(i){
    slides[idx].classList.remove('on'); idx=i; slides[idx].classList.add('on'); label.textContent=names[idx];
  }
  function tick(ts){
    if(!playing) return;
    var p=(ts-startedAt)/DUR;
    if(p>=1){ show((idx+1)%slides.length); startedAt=ts; p=0; }
    prog.style.width=((idx+p)/slides.length*100)+'%';
    raf=requestAnimationFrame(tick);
  }
  // --- Showreel MP4 (easy swap): if showreel.mp4 loads, the play button
  // plays that video instead of the picture slideshow. No code edit needed.
  var vid=document.getElementById('reelVideo');
  function useVideo(){
    box.classList.add('has-video'); label.textContent='SHOWREEL VIDEO'; prog.style.width='0%';
  }
  if (vid){
    vid.addEventListener('loadeddata', useVideo);
    vid.addEventListener('error', function(){ box.classList.remove('has-video'); });
    vid.addEventListener('timeupdate', function(){ if(vid.duration){ prog.style.width=(vid.currentTime/vid.duration*100)+'%'; } });
    if (vid.readyState >= 2) useVideo();
    vid.load();
  }
  function play(){
    if (vid && box.classList.contains('has-video')){
      playing=true; box.classList.add('playing'); btn.textContent='Ⅱ'; btn.setAttribute('aria-label','Pause showreel');
      vid.play(); return;
    }
    playing=true; box.classList.add('playing'); btn.textContent='Ⅱ'; btn.setAttribute('aria-label','Pause showreel');
    startedAt=performance.now(); raf=requestAnimationFrame(tick);
  }
  function pause(){
    if (vid && box.classList.contains('has-video')){
      playing=false; box.classList.remove('playing'); btn.textContent='▶'; btn.setAttribute('aria-label','Play showreel');
      vid.pause(); return;
    }
    playing=false; box.classList.remove('playing'); btn.textContent='▶'; btn.setAttribute('aria-label','Play showreel');
    if(raf) cancelAnimationFrame(raf);
  }
  btn.addEventListener('click',function(){ playing?pause():play(); });
  box.querySelector('.reel-stage').addEventListener('click',function(e){ if(e.target!==btn){ playing?pause():play(); } });

  // --- Service filter ---
  var chips=document.querySelectorAll('.chip'), svcs=document.querySelectorAll('.svc');
  chips.forEach(function(ch){
    ch.addEventListener('click',function(){
      chips.forEach(function(c){ c.setAttribute('aria-pressed','false'); });
      ch.setAttribute('aria-pressed','true');
      var f=ch.getAttribute('data-filter');
      svcs.forEach(function(s){ s.classList.toggle('hidden', f!=='all' && s.getAttribute('data-cat')!==f); });
    });
  });


  // --- Sci-fi cursor + glow + click spark ---
  // Only on devices with a real mouse; touch users keep their normal cursor.
  if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var glow = document.getElementById('cursorGlow'),
        cur = document.getElementById('sciCursor'),
        gx = -999, gy = -999, cx = -999, cy = -999, tx = gx, ty = gy;
    document.addEventListener('mousemove', function(e){
      tx = e.clientX; ty = e.clientY;
      glow.classList.add('on'); cur.classList.add('on');
    });
    document.addEventListener('mouseleave', function(){ glow.classList.remove('on'); cur.classList.remove('on'); });
    document.addEventListener('mouseenter', function(){ glow.classList.add('on'); cur.classList.add('on'); });
    (function follow(){
      // Glow lags behind softly; the arrow itself follows fast, tip at the mouse point.
      gx += (tx - gx) * 0.16; gy += (ty - gy) * 0.16;
      cx += (tx - cx) * 0.45; cy += (ty - cy) * 0.45;
      glow.style.transform = 'translate(' + gx + 'px,' + gy + 'px)';
      cur.style.transform = 'translate(' + (cx - 18) + 'px,' + (cy - 2) + 'px)';
      requestAnimationFrame(follow);
    })();
    // Flare up over anything clickable (arrow turns magenta + ring appears)
    document.addEventListener('mouseover', function(e){
      var hot = e.target.closest('a, button, summary, .chip, .card, .svc, .contact-card, input, textarea, select, label');
      cur.classList.toggle('hot', !!hot);
      glow.classList.toggle('hot', !!hot);
    });
    document.addEventListener('mousedown', function(){ cur.classList.add('down'); });
    document.addEventListener('mouseup', function(){ cur.classList.remove('down'); });
    // Tiny neon ring where you click a button / card / chip
    document.addEventListener('click', function(e){
      var t = e.target.closest('a, button, summary, .chip, .card, .svc, .contact-card');
      if (!t) return;
      var sp = document.createElement('span');
      sp.className = 'click-spark';
      sp.style.left = e.clientX + 'px'; sp.style.top = e.clientY + 'px';
      document.body.appendChild(sp);
      setTimeout(function(){ sp.remove(); }, 600);
    });
  }

  // --- Glowing circuit ripple on ANY click (background, text, empty space) ---
  // A round, feathered circuit matrix appears at the click point, expands
  // and fades out. Works on touch taps too, not only on buttons.
  var CIRCUIT_SVG = '<svg viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">'
    + '<rect width="160" height="160" fill="#05050d" fill-opacity=".55"/>'
    + '<g stroke="#5b8cff" stroke-width="1.1" opacity=".85"><path d="M15 55 L55 15"/><path d="M35 145 L145 35"/><path d="M5 95 L95 5"/><path d="M65 155 L155 65"/><path d="M105 155 L155 105"/><path d="M5 125 L55 75"/></g>'
    + '<g stroke="#ff5c9e" stroke-width="1" opacity=".8"><path d="M25 125 L125 25"/><path d="M85 155 L155 85"/><path d="M5 55 L55 5"/><path d="M115 155 L155 115"/></g>'
    + '<g stroke="#00f0ff" stroke-width="1.2" stroke-linecap="round"><path d="M80 80 L80 18 L95 18"/><path d="M80 80 L142 80 L142 65"/><path d="M80 80 L80 142 L65 142"/><path d="M80 80 L18 80 L18 95"/><path d="M80 80 L120 120 L145 120"/><path d="M80 80 L40 40 L15 40"/><path d="M80 80 L120 40"/><path d="M80 80 L40 120"/></g>'
    + '<g stroke="#7df7ff" stroke-width="1" opacity=".7"><path d="M80 80 L100 100 L130 100"/><path d="M80 80 L60 100 L30 100"/></g>'
    + '<g fill="none" stroke="#00f0ff" stroke-width="1.2"><circle cx="95" cy="18" r="3"/><circle cx="65" cy="142" r="2.5"/><circle cx="145" cy="120" r="2.5"/><circle cx="120" cy="40" r="2.5"/><circle cx="40" cy="120" r="3"/></g>'
    + '<g fill="none" stroke="#ff5c9e" stroke-width="1.2"><circle cx="142" cy="65" r="3"/><circle cx="18" cy="95" r="3"/><circle cx="15" cy="40" r="2.5"/></g>'
    + '<g fill="none" stroke="#6ea8ff" stroke-width="1"><rect x="52" y="12" width="6" height="6"/><rect x="142" y="32" width="6" height="6"/><rect x="12" y="92" width="5" height="5"/><rect x="118" y="138" width="6" height="6"/></g>'
    + '<g fill="#00f0ff" opacity=".8"><circle cx="55" cy="15" r="1.5"/><circle cx="145" cy="35" r="1.5"/><circle cx="95" cy="5" r="1.2"/><circle cx="155" cy="65" r="1.5"/><circle cx="25" cy="125" r="1.2"/></g>'
    + '<circle cx="80" cy="80" r="10" fill="#05050d" stroke="rgba(0,240,255,.45)" stroke-width="1"/>'
    + '<circle cx="80" cy="80" r="3" fill="#00f0ff"/>'
    + '</svg>';
  // --- Optional MP4 ripple: if ripple.mp4 is in the same folder, use it;
  // otherwise keep the small SVG ripple. No code change needed to switch.
  var RIPPLE_VIDEO_OK = false;
  var rippleProbe = document.createElement('video');
  rippleProbe.src = 'ripple.mp4'; rippleProbe.muted = true; rippleProbe.preload = 'auto';
  rippleProbe.addEventListener('canplay', function(){ RIPPLE_VIDEO_OK = true; });
  rippleProbe.addEventListener('error', function(){ RIPPLE_VIDEO_OK = false; });
  document.addEventListener('click', function(e){
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var r = document.createElement('div');
    r.className = 'circuit-ripple';
    r.style.left = e.clientX + 'px';
    r.style.top = e.clientY + 'px';
    document.body.appendChild(r);
    if (RIPPLE_VIDEO_OK) {
      r.classList.add('is-video');
      r.innerHTML = '<video src="ripple.mp4" autoplay muted playsinline></video>';
      var v = r.querySelector('video');
      v.onended = function(){ r.remove(); };
      setTimeout(function(){ r.remove(); }, 3000);
    } else {
      r.innerHTML = CIRCUIT_SVG + '<span class="ring"></span>';
      setTimeout(function(){ r.remove(); }, 900);
    }
  });

})();
