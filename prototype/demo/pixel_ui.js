// Palette-only PNG nine-slices; every rounded corner is a staircase of pixels.
// Shared by pet surfaces, settings audio and the update toast.
const pixelUiStyle=document.createElement('style');
const pixelUiVars=theme=>Object.entries(D.pixelUi[theme]).map(([key,src])=>`--pixel-${key}:url("${src}");`).join('');
pixelUiStyle.textContent=`:root{${pixelUiVars('light')}}`;
document.head.append(pixelUiStyle);

// Use an independent scale so ring positioning, sheet entrances and drag coordinates stay intact.
(()=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let held=null;
  function release(){
    if(!held)return;
    const {button,anim}=held;
    held=null;
    const from=getComputedStyle(button).scale;
    anim.cancel();
    if(!button.isConnected||motion.matches)return;
    button.animate([{scale:from},{scale:'1'}],{duration:285,easing:'cubic-bezier(.18,1.72,.32,1)'});
  }
  function press(e){
    const button=e.target.closest?.('button,[role=button],[role=tab]');
    if(!button||motion.matches||button.matches(':disabled,[aria-disabled=true],.kin button,.court-menu button')||
       e.button>0||e.repeat||!button.animate)return;
    release();
    const anim=button.animate([{scale:'1'},{scale:'.955'}],{duration:95,easing:'ease-out',fill:'forwards'});
    held={button,anim};
  }
  document.addEventListener('pointerdown',press,true);
  document.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')press(e);},true);
  for(const event of ['pointerup','pointercancel','keyup'])window.addEventListener(event,release,true);
  window.addEventListener('blur',release);
  motion.addEventListener('change',release);
})();
