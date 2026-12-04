
(() => {
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Reveal sections as they enter the viewport.
  if (!calm && "IntersectionObserver" in window) {
    const targets = document.querySelectorAll(".section-heading,.hero-copy,.hero-art,.about>div,.live-layout,.video-panel,.social-links a,footer");
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
    }), {threshold:.12});
    targets.forEach(el => { el.classList.add("reveal"); io.observe(el); });
  }
  if (!fine || calm) return;
  // Subtle cursor glow; no custom cursor that could obscure content.
  let frame = 0, x = 0, y = 0;
  document.addEventListener("pointermove", e => {
    x=e.clientX; y=e.clientY;
    if(frame) return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      document.documentElement.style.setProperty("--pointer-x",x+"px");
      document.documentElement.style.setProperty("--pointer-y",y+"px");
    });
  }, {passive:true});
  // Magnetic micro movement for primary actions.
  document.querySelectorAll(".button").forEach(el=>{
    el.addEventListener("pointermove",e=>{
      const r=el.getBoundingClientRect();
      const dx=(e.clientX-r.left-r.width/2)*.07;
      const dy=(e.clientY-r.top-r.height/2)*.07;
      el.style.translate=`${dx}px ${dy}px`;
    });
    el.addEventListener("pointerleave",()=>{el.style.translate="0 0"});
  });
  // Small click ripple.
  document.addEventListener("click",e=>{
    const el=e.target.closest(".button,.gc-btn,.menu-toggle");
    if(!el) return;
    const r=el.getBoundingClientRect(), dot=document.createElement("i");
    dot.className="mnz-ripple";
    dot.style.left=(e.clientX-r.left)+"px";
    dot.style.top=(e.clientY-r.top)+"px";
    el.appendChild(dot);
    setTimeout(()=>dot.remove(),650);
  });
})();
