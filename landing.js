
var submitted = false;
function submitApplyUI(form) {
    var btn = form.querySelector('.cta-btn');
    if (btn) { btn.textContent = 'Submitting...'; btn.style.pointerEvents = 'none'; btn.style.opacity = '0.8'; }
}
function toggleFAQ(el) { el.classList.toggle('open'); var a = el.nextElementSibling; if (a) a.classList.toggle('open'); }
function openWAPopup() { document.getElementById('waPopup').classList.add('active'); }
function closeWAPopup() { document.getElementById('waPopup').classList.remove('active'); }
function pad(n) { return n < 10 ? '0' + n : '' + n; }
function initCountdown() {
    var target = new Date(); target.setDate(target.getDate() + 2); target.setHours(target.getHours() + 22);
    function tick() {
        var now = new Date(), diff = Math.max(0, target - now);
        var d = Math.floor(diff/86400000), h = Math.floor((diff%86400000)/3600000), m = Math.floor((diff%3600000)/60000), s = Math.floor((diff%60000)/1000);
        ['cd-days','cd-hours','cd-mins','cd-secs'].forEach(function(id,i){ var el=document.getElementById(id); if(el) el.textContent=pad([d,h,m,s][i]); });
    }
    tick(); setInterval(tick, 1000);
}
function initCalc() {
    var expR=document.getElementById('exp-r'), salR=document.getElementById('sal-r'), trkR=document.getElementById('trk-r');
    if (!expR) return;
    function recalc() {
        var exp=parseFloat(expR.value), sal=parseFloat(salR.value), trk=trkR.value;
        var mult = trk==='oci-exa' ? 1.85 : 1.55, base=Math.max(sal*mult,8);
        var low=base+exp*0.4, high=base+exp*0.9+1.5, avg=(low+high)/2;
        document.getElementById('exp-v').textContent=exp;
        document.getElementById('sal-v').textContent=sal.toFixed(1);
        document.getElementById('proj-low').textContent=low.toFixed(1);
        document.getElementById('proj-high').textContent=high.toFixed(1);
        document.getElementById('bar-now-v').textContent='₹ '+sal.toFixed(1)+'L';
        document.getElementById('bar-future-v').textContent='₹ '+avg.toFixed(1)+'L';
        document.getElementById('bar-now').style.width=Math.min(sal/25*100,100)+'%';
        document.getElementById('bar-future').style.width=Math.min(avg/25*100,100)+'%';
    }
    expR.addEventListener('input', recalc); salR.addEventListener('input', recalc); trkR.addEventListener('change', recalc); recalc();
}
function initOutcomes() {
    var grid=document.getElementById('out-grid'), prev=document.getElementById('out-prev'), next=document.getElementById('out-next');
    if (!grid||!prev) return;
    var idx=0, cards=grid.querySelectorAll('.out-card');
    function update(){ cards.forEach(function(c,i){ if(window.innerWidth<=880) c.classList.toggle('active', i===idx); }); }
    prev.onclick=function(){ idx=(idx-1+cards.length)%cards.length; update(); };
    next.onclick=function(){ idx=(idx+1)%cards.length; update(); };
    window.addEventListener('resize', update); update();
}
document.addEventListener('DOMContentLoaded', function(){ initCountdown(); initCalc(); initOutcomes(); });
