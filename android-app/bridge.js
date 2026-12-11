/* Side Hustle Android bridge. Only runs inside the Android app, never on the website.
   - Saving files (backup save, calendar file) opens Android's share sheet, so you can
     put the file in Drive, Files, email it, or open it in your calendar app.
   - Real phone notifications for job days and errands, at the reminder times set in the app. */
(function(){
  var C=window.Capacitor;
  if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
  var FS=C.Plugins.Filesystem, SH=C.Plugins.Share, LN=C.Plugins.LocalNotifications;

  window.download=function(name,text,type){
    FS.writeFile({path:name,data:text,directory:'CACHE',encoding:'utf8'})
      .then(function(r){return SH.share({title:name,files:[r.uri],dialogTitle:'Save '+name})})
      .catch(function(e){console.log('share',e)});
  };

  function prof(){try{return typeof P==='function'?P():null}catch(e){return null}}
  function hm(s,d){var m=/^(\d{1,2}):(\d{2})$/.exec(s||d);return{hour:+m[1],minute:+m[2]}}
  var JOBS=["Coach Rico: Job day. Bar's on the door, in and out in 25.","Coach Rico: Couch is calling. Don't pick up. Job day.","Coach Rico: Job day. Your Hot Streak is watching."];
  var lastKey='';
  function sync(){
    var p=prof();if(!p||!LN)return;
    var r=p.remind||{},jt=hm(r.time,'18:00'),et=hm(r.err,'09:00'),list=[],id=1000;
    (p.days||[]).forEach(function(d,i){
      list.push({id:100+d,title:'Side Hustle: job day',body:JOBS[i%JOBS.length],
        schedule:{on:{weekday:d+1,hour:jt.hour,minute:jt.minute},allowWhileIdle:true}});
    });
    var errs=[];try{errs=typeof openErr==='function'?openErr():[]}catch(e){}
    var now=Date.now();
    errs.slice(0,40).forEach(function(e){
      if(!e||!e.due)return;var day=e.due<today()?null:e.due;if(!day)return;
      var at=new Date(day+'T00:00:00');at.setHours(et.hour,et.minute,0,0);
      if(at.getTime()<=now)return;
      list.push({id:id++,title:'Side Hustle: '+e.title,body:"Auntie Dee: Don't make me come over there.",schedule:{at:at,allowWhileIdle:true}});
    });
    var key=JSON.stringify(list);if(key===lastKey)return;lastKey=key;
    LN.getPending().then(function(res){
      var old=(res&&res.notifications||[]).map(function(n){return{id:n.id}});
      return old.length?LN.cancel({notifications:old}):null;
    }).then(function(){return list.length?LN.schedule({notifications:list}):null})
      .catch(function(e){console.log('notify',e);lastKey=''});
  }
  if(LN){
    LN.requestPermissions().then(sync).catch(sync);
    document.addEventListener('visibilitychange',function(){if(document.hidden)sync()});
    setInterval(sync,30000);
  }
})();
