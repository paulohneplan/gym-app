// Offline-Modus: erst das Netz (damit Änderungen sofort ankommen), sonst die Kopie auf dem Gerät.
var CACHE='gym-tracker-v1';
var FILES=['gym-tracker.html','manifest.webmanifest','icons/icon.svg','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',function(ev){
  ev.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(ev){
  ev.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k.indexOf('gym-tracker-')===0&&k!==CACHE}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(ev){
  var req=ev.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  ev.respondWith(caches.open(CACHE).then(function(c){
    var net=fetch(req,{cache:'no-cache'}).then(function(res){if(res.ok)c.put(req,res.clone());return res});
    // Bei sehr schlechtem Empfang nach 3 Sekunden die gespeicherte Kopie nehmen
    var slow=new Promise(function(ok){setTimeout(ok,3000)}).then(function(){return c.match(req,{ignoreSearch:true})});
    return Promise.race([net,slow]).then(function(res){return res||net}).catch(function(){
      return c.match(req,{ignoreSearch:true}).then(function(hit){return hit||Response.error()});
    });
  }));
});
