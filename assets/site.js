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

// Email links: many visitors have no desktop mail app, so a bare mailto: link
// does nothing for them. Offer Gmail, Outlook, copy-to-clipboard and the mail app.
(function(){
  if(typeof HTMLDialogElement==="undefined") return; // very old browsers keep plain mailto
  var d=document.createElement("dialog");
  d.className="mail-dialog";
  d.setAttribute("aria-labelledby","mail-dialog-title");
  d.innerHTML=
    '<button type="button" class="md-close" aria-label="Close">&times;</button>'+
    '<span class="eyebrow">Get in touch</span>'+
    '<h3 id="mail-dialog-title">Email us</h3>'+
    '<p class="md-addr"></p>'+
    '<div class="md-actions">'+
      '<a class="btn btn-solid md-gmail" target="_blank" rel="noopener">Open in Gmail</a>'+
      '<a class="btn btn-ghost md-outlook" target="_blank" rel="noopener">Open in Outlook</a>'+
      '<button type="button" class="btn btn-ghost md-copy">Copy email address</button>'+
    '</div>'+
    '<a class="md-app">Use my computer’s email app</a>';
  document.body.appendChild(d);
  var copyBtn=d.querySelector(".md-copy");
  d.querySelector(".md-close").addEventListener("click",function(){d.close()});
  d.addEventListener("click",function(e){if(e.target===d)d.close()}); // click outside
  document.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest('a[href^="mailto:"]');
    if(!a||d.contains(a)) return;
    e.preventDefault();
    var m=a.getAttribute("href").match(/^mailto:([^?]+)(?:\?subject=(.*))?$/);
    var to=decodeURIComponent(m[1]), su=m[2]?decodeURIComponent(m[2]):"";
    var q=encodeURIComponent;
    d.querySelector(".md-addr").textContent=to;
    d.querySelector(".md-gmail").href="https://mail.google.com/mail/?view=cm&fs=1&to="+q(to)+(su?"&su="+q(su):"");
    d.querySelector(".md-outlook").href="https://outlook.office.com/mail/deeplink/compose?to="+q(to)+(su?"&subject="+q(su):"");
    d.querySelector(".md-app").href=a.getAttribute("href");
    copyBtn.textContent="Copy email address";
    copyBtn.onclick=function(){
      var done=function(){copyBtn.textContent="Copied ✓"};
      if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(to).then(done,function(){})}
      else{var r=document.createRange();r.selectNodeContents(d.querySelector(".md-addr"));var s=getSelection();s.removeAllRanges();s.addRange(r);try{document.execCommand("copy");done()}catch(_){}}
    };
    d.showModal();
  });
})();
