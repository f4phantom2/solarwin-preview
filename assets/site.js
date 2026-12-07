(function(){
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};

  // 히어로: 실화상·열화상 보기 전환, 경계 끌기, 감지 과정 재생
  var win=$('#win');
  if(win){
    var vp=$('#vp'), split=$('#split'), temp=$('#temp'), stL=$('#st-l'), stR=$('#st-r'), last=split.value;
    var T0=31.2, T1=68.4, LIMIT=60, seq={timers:[],raf:0,on:false};
    var setPos=function(v){vp.style.setProperty('--pos',v+'%')};
    var select=function(m){$$('#mode button').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.m===m)});
      vp.dataset.mode=m;setPos(m==='real'?100:m==='thermal'?0:last)};
    var state=function(alert){win.dataset.state=alert?'alert':'ok';
      stL.textContent=alert?'충전기 3번 이상온도':'충전기 3번 정상';
      stR.textContent=alert?'경광등과 모바일 앱으로 알림을 보냈습니다':'온도 측정 중'};
    var heat=function(e){vp.style.setProperty('--heat',e);temp.textContent=(T0+(T1-T0)*e).toFixed(1)+'°C'};
    var stop=function(){seq.timers.forEach(clearTimeout);seq.timers=[];cancelAnimationFrame(seq.raf);vp.classList.remove('auto');
      if(seq.on){seq.on=false;heat(1);state(true)}};
    var play=function(){stop();seq.on=true;state(false);heat(0);
      vp.classList.add('drag');select('real');void vp.offsetWidth;vp.classList.remove('drag');
      seq.timers.push(setTimeout(function(){vp.classList.add('auto');select('compare')},900));
      seq.timers.push(setTimeout(function(){var t0=performance.now(),D=1800;
        (function tick(now){var p=Math.min(1,(now-t0)/D),e=1-Math.pow(1-p,3);heat(e);
          if(T0+(T1-T0)*e>=LIMIT&&win.dataset.state!=='alert')state(true);
          if(p<1)seq.raf=requestAnimationFrame(tick);else{seq.on=false;vp.classList.remove('auto')}})(t0)},2000))};
    split.addEventListener('pointerdown',function(){stop();vp.classList.add('drag')});
    ['pointerup','pointercancel','blur'].forEach(function(e){split.addEventListener(e,function(){vp.classList.remove('drag')})});
    split.addEventListener('input',function(){stop();last=split.value;setPos(last)});
    $$('#mode button').forEach(function(b){b.addEventListener('click',function(){stop();select(b.dataset.m)})});
    $('#replay').addEventListener('click',play);
    // ?still 은 캡처·검수용: 연출 없이 완료 상태로 보여 준다
    var still=/[?&]still\b/.test(location.search);
    if(still)document.documentElement.classList.add('still');
    if(!still&&!matchMedia('(prefers-reduced-motion:reduce)').matches)play();
  }

  // 시공사례 필터
  $$('#filter button').forEach(function(b){b.addEventListener('click',function(){
    $$('#filter button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    $$('[data-s]').forEach(function(c){c.hidden=!(b.dataset.f==='all'||c.dataset.s===b.dataset.f)})})});

  // 모바일 메뉴
  var mb=$('.menu'), nav=$('#nav');
  mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
  nav.addEventListener('click',function(){nav.classList.remove('open');mb.setAttribute('aria-expanded',false)});

  // 문의 양식 (시안에서는 보내지 않음)
  var f=$('#form'), s=$('#sent');
  if(f)f.addEventListener('submit',function(e){e.preventDefault();s.hidden=false;
    s.textContent=(f.name.value.trim()&&f.tel.value.trim())?'시안 화면이라 실제로 보내지지는 않습니다. 운영 사이트에서는 접수와 동시에 담당자에게 알림이 갑니다.':'이름과 연락처를 입력해 주세요.'});
})();
