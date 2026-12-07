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
    if(!a||d.contains(a)||a.classList.contains("btn")||a.classList.contains("js-enquire")) return; // these open the enquiry form instead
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

// Enquiry form: every contact button (a.btn with a mailto: link) opens a short
// form that posts to Formspree, which emails the enquiry to hello@oratora.co.uk.
(function(){
  if(typeof HTMLDialogElement==="undefined"||!window.fetch||!window.FormData) return; // fall back to plain mailto
  var ENDPOINT="https://formspree.io/f/meakqbrl";
  var EMAIL="hello@oratora.co.uk";
  var d=document.createElement("dialog");
  d.className="mail-dialog enquiry-dialog";
  d.setAttribute("aria-labelledby","enq-title");
  d.innerHTML=
    '<button type="button" class="md-close" aria-label="Close">&times;</button>'+
    '<div class="enq-body">'+
      '<span class="eyebrow">Get in touch</span>'+
      '<h3 id="enq-title"></h3>'+
      '<p class="enq-lede"></p>'+
      '<form class="enq-form" novalidate>'+
        '<label>Name<input name="name" type="text" maxlength="100" autocomplete="name"></label>'+
        '<label><span>Email <span class="req">(required)</span></span><input name="email" type="email" required autocomplete="email"></label>'+
        '<label>Message<textarea name="message" rows="4" maxlength="3000"></textarea></label>'+
        '<input type="hidden" name="enquiry">'+
        '<input type="hidden" name="_subject">'+
        '<input type="text" name="_gotcha" class="enq-hp" tabindex="-1" autocomplete="off" aria-hidden="true">'+
        '<p class="enq-error" role="alert" hidden></p>'+
        '<button type="submit" class="btn btn-solid">Send</button>'+
      '</form>'+
      '<p class="enq-alt">Prefer email? <a class="enq-mail"></a> <button type="button" class="enq-copy">Copy</button></p>'+
    '</div>'+
    '<div class="enq-done" hidden>'+
      '<span class="eyebrow">Thank you</span>'+
      '<h3>Message sent.</h3>'+
      '<p class="enq-lede">We will come back to you, usually within one working day.</p>'+
      '<button type="button" class="btn btn-ghost enq-close2">Close</button>'+
    '</div>';
  document.body.appendChild(d);
  var f=d.querySelector("form"), err=d.querySelector(".enq-error"), send=f.querySelector('[type="submit"]');
  var body=d.querySelector(".enq-body"), done=d.querySelector(".enq-done");
  var mail=d.querySelector(".enq-mail"); mail.textContent=EMAIL; mail.href="mailto:"+EMAIL;
  function close(){d.close()}
  d.querySelector(".md-close").addEventListener("click",close);
  d.querySelector(".enq-close2").addEventListener("click",close);
  d.addEventListener("click",function(e){if(e.target===d)close()});
  d.querySelector(".enq-copy").addEventListener("click",function(){
    var b=this;
    if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(EMAIL).then(function(){b.textContent="Copied ✓"});
  });
  function showError(msg){err.textContent=msg;err.hidden=false}
  document.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest('a.btn[href^="mailto:"], a.js-enquire');
    if(!a||d.contains(a)) return;
    e.preventDefault();
    var m=a.getAttribute("href").match(/subject=([^&]*)/);
    var subject=m?decodeURIComponent(m[1]):"Website enquiry";
    var speaker=/speaker/i.test(subject), who=a.getAttribute("data-speaker");
    d.querySelector("#enq-title").textContent=who?"Enquire about "+who:(speaker?"Book a speaker":"Work with Ana");
    d.querySelector(".enq-lede").textContent=speaker
      ?"Tell us about your event: the audience, the date and what you want people to leave with."
      :"Tell us a little about you and what you are preparing for.";
    f.message.placeholder=speaker?"Event, date, audience size, topics you have in mind":"For example: a keynote in March, media interviews, a team workshop";
    f.enquiry.value=who?"Speaker: "+who:(speaker?"Speaker":"Coaching");
    f._subject.value=subject+" from oratora.co.uk";
    err.hidden=true; body.hidden=false; done.hidden=true;
    send.disabled=false; send.textContent="Send";
    d.querySelector(".enq-copy").textContent="Copy";
    d.showModal();
  });
  f.addEventListener("submit",function(e){
    e.preventDefault(); err.hidden=true;
    var em=f.email.value.trim();
    if(!em||!f.email.checkValidity()){showError("Please enter a valid email address so we can reply.");f.email.focus();return}
    send.disabled=true; send.textContent="Sending…";
    fetch(ENDPOINT,{method:"POST",body:new FormData(f),headers:{Accept:"application/json"}})
      .then(function(r){return r.json().catch(function(){return {}}).then(function(j){return {ok:r.ok,j:j}})})
      .then(function(res){
        if(res.ok){f.reset();body.hidden=true;done.hidden=false;done.querySelector("button").focus();return}
        var msg=(res.j.errors||[]).map(function(x){var t=String(x.message||"");return (x.field?x.field.charAt(0).toUpperCase()+x.field.slice(1)+" ":"")+t.replace(/\.?$/,".")}).join(" ");
        throw new Error(msg||"Something went wrong.");
      })
      .catch(function(x){
        showError((x&&x.message&&x.message!=="Failed to fetch"?x.message+" ":"Your message could not be sent. ")+"Please email us at "+EMAIL+" instead.");
        send.disabled=false; send.textContent="Send";
      });
  });
})();
