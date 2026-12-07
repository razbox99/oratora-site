(function(){
// Hero spotlight beams: gentle upward-scanning cones (∧)
  (function(){
    var cv=document.getElementById("voice"); if(!cv) return;
    var ctx=cv.getContext("2d"); var W=0,H=0,dpr=1;
    function resize(){
      dpr=Math.min(window.devicePixelRatio||1,2);
      W=cv.clientWidth; H=cv.clientHeight;
      cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    window.addEventListener("resize",resize); resize();
    var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Spotlight beams: anchored along the TOP edge, fanning downward and tapering to a
    // point at the bottom (a V) so they read as lit from above. apex sways slowly =
    // scanning. spread is a fraction of width so the wide tops overlap into one wash.
    var beams=[
      {ox:0.16, len:1.22, spread:0.125, sway:54, speed:0.34, phase:0.0, alpha:0.16},
      {ox:0.33, len:1.40, spread:0.135, sway:74, speed:0.26, phase:1.4, alpha:0.14},
      {ox:0.50, len:1.52, spread:0.130, sway:40, speed:0.40, phase:2.6, alpha:0.17},
      {ox:0.67, len:1.38, spread:0.135, sway:70, speed:0.28, phase:3.4, alpha:0.14},
      {ox:0.84, len:1.20, spread:0.125, sway:58, speed:0.36, phase:4.6, alpha:0.16}
    ];

    function frame(ts){
      ctx.clearRect(0,0,W,H);

      // ── Scanning spotlight beams (lit from the top) ──
      ctx.globalCompositeOperation="lighter";   // additive glow where beams overlap
      for(var i=0;i<beams.length;i++){
        var b=beams[i];
        var xb=b.ox*W;
        var spread=b.spread*W;                    // wide top, overlaps neighbours
        var apexX=xb + Math.sin(ts*b.speed + b.phase)*b.sway;
        var apexY=b.len*H;                        // point sits below the bottom edge
        var g=ctx.createLinearGradient(0,0,0,apexY);
        g.addColorStop(0,   "rgba(214,168,80,"+b.alpha+")");
        g.addColorStop(0.5, "rgba(189,140,62,"+(b.alpha*0.45)+")");
        g.addColorStop(1,   "rgba(189,140,62,0)");
        ctx.fillStyle=g;
        ctx.beginPath();
        ctx.moveTo(xb-spread, 0);
        ctx.lineTo(xb+spread, 0);
        ctx.lineTo(apexX, apexY);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalCompositeOperation="source-over";

      // ── Source glow line along the very top ──
      var hg=ctx.createLinearGradient(0,0,W,0);
      hg.addColorStop(0,"rgba(189,140,62,0)");
      hg.addColorStop(0.2,"rgba(214,168,80,0.55)");
      hg.addColorStop(0.5,"rgba(214,168,80,0.9)");
      hg.addColorStop(0.8,"rgba(214,168,80,0.55)");
      hg.addColorStop(1,"rgba(189,140,62,0)");
      ctx.beginPath();
      ctx.moveTo(0,0); ctx.lineTo(W,0);
      ctx.strokeStyle=hg;
      ctx.lineWidth=3;
      ctx.shadowColor="rgba(214,168,80,0.8)";
      ctx.shadowBlur=14;
      ctx.stroke();
      ctx.shadowBlur=0;
    }

    if(reduce){ frame(1); return; }
    var t0=performance.now();
    (function loop(now){ frame((now-t0)/1000); requestAnimationFrame(loop); })(performance.now());
  })();

  // Mobile menu + year
  document.getElementById("toggle").addEventListener("click",function(){
    document.getElementById("nav").classList.toggle("open");
  });
  document.querySelectorAll("#nav a").forEach(function(a){
    a.addEventListener("click",function(){document.getElementById("nav").classList.remove("open")});
  });
  document.getElementById("yr").textContent=new Date().getFullYear();
})();
