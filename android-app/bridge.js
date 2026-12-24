/* Side Hustle Android bridge. Only runs inside the Android app, never on the website.
   It doesn't touch the app's code; it watches from the outside:
   - File saves (backup save, calendar file) open Android's share sheet, so the file can
     go to Drive, Files, email, or straight into a calendar app.
   - Real phone notifications for job days, upkeep routines and errands, at the reminder times set in the
     app, read from the progress the app keeps on the phone. */
(function(){
  var C=window.Capacitor;
  if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
  var FS=C.Plugins.Filesystem, SH=C.Plugins.Share, LN=C.Plugins.LocalNotifications;

  /* ---- file saves: the web app clicks a hidden <a download> link ---- */
  document.addEventListener('click',function(ev){
    var a=ev.target&&ev.target.closest&&ev.target.closest('a[download]');
    if(!a||!/^(blob|data):/.test(a.href))return;
    ev.preventDefault();ev.stopPropagation();
    var name=(a.getAttribute('download')||'side-hustle-file').replace(/[^\w.\-]+/g,'-');
    fetch(a.href).then(function(r){return r.text()})
      .then(function(text){return FS.writeFile({path:name,data:text,directory:'CACHE',encoding:'utf8'})})
      .then(function(r){return SH.share({title:name,files:[r.uri],dialogTitle:'Save '+name})})
      .catch(function(e){console.log('share',e)});
  },true);

  /* ---- phone notifications ---- */
  if(!LN)return;
  var JOBS=["Coach Rico: Job day. Bar's on the door, in and out in 25.",
            "Coach Rico: The couch is calling. Don't pick up. Job day.",
            "Coach Rico: Job day. Your Hot Streak is watching."];
  function pad(n){return(n<10?'0':'')+n}
  function todayStr(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
  function hm(s,d){var m=/^(\d{1,2}):(\d{2})$/.exec(s||'')||/^(\d{1,2}):(\d{2})$/.exec(d);return{hour:+m[1],minute:+m[2]}}
  function plan(){
    var s;try{s=JSON.parse(localStorage.getItem('sidehustle.v1'))}catch(e){}
    var p=s&&s.profile;if(!p)return null;
    var r=p.remind||{},jt=hm(r.time,'18:00'),et=hm(r.err,'09:00'),list=[],id=1000,now=Date.now(),t=todayStr();
    (p.days||[]).forEach(function(d,i){
      list.push({id:100+d,title:'Side Hustle: job day',body:JOBS[i%JOBS.length],
        schedule:{on:{weekday:d+1,hour:jt.hour,minute:jt.minute},allowWhileIdle:true}});
    });
    /* Upkeep: single pings for the next 14 days, so a routine that's already done stays quiet */
    if(r.up!==false)[['m','morn','08:00','Morning prep',0],['n','bed','23:00','Lights out',-30]].forEach(function(x,j){
      var tm=hm(r[x[1]],x[2]),items=((p.rout||{})[x[0]]||[]).map(function(i){return i.n});
      if(!items.length)return;
      for(var i=-1;i<14;i++){
        var day=new Date();day.setHours(0,0,0,0);day.setDate(day.getDate()+i);
        var key=day.getFullYear()+'-'+pad(day.getMonth()+1)+'-'+pad(day.getDate()),u=(p.up||{})[key]||{};
        if(u[x[0]+'Done']||u.lowOn)continue;
        /* a bedtime after midnight belongs to the night before */
        var at=new Date(day);at.setHours(tm.hour+(x[0]==='n'&&tm.hour<5?24:0),tm.minute+x[4],0,0);
        if(at.getTime()<=now)continue;
        list.push({id:300+j*20+i+1,title:'Side Hustle: '+x[3],body:'Doc Patch: '+items.join(', ')+'.',
          schedule:{at:at,allowWhileIdle:true}});
      }
    });
    var errs=Object.keys(s.errands||{}).map(function(k){return s.errands[k]})
      .filter(function(e){return e&&!e.done&&e.due&&e.due>=t})
      .sort(function(a,b){return a.due<b.due?-1:1}).slice(0,40);
    errs.forEach(function(e){
      var at=new Date(e.due+'T00:00:00');at.setHours(et.hour,et.minute,0,0);
      if(at.getTime()<=now)return;
      list.push({id:id++,title:'Side Hustle: '+e.title,body:"Auntie Dee: Don't make me come over there.",
        schedule:{at:at,allowWhileIdle:true}});
    });
    return list;
  }
  var lastKey='';
  function sync(){
    var list=plan();if(!list)return;
    var key=JSON.stringify(list);if(key===lastKey)return;lastKey=key;
    LN.getPending().then(function(res){
      var old=((res&&res.notifications)||[]).map(function(n){return{id:n.id}});
      return old.length?LN.cancel({notifications:old}):null;
    }).then(function(){return list.length?LN.schedule({notifications:list}):null})
      .catch(function(e){console.log('notify',e);lastKey=''});
  }
  window.addEventListener('load',function(){
    LN.requestPermissions().then(sync,sync);
  });
  document.addEventListener('visibilitychange',function(){if(document.hidden)sync()});
  setInterval(sync,30000);
})();
