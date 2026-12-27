self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>self.clients.claim());
self.addEventListener('push',e=>{
  let d={};
  try{ d=e.data.json(); }catch(_){}
  e.waitUntil(self.registration.showNotification(d.title||'💬 ChatJET',{
    body:d.body||'', tag:d.tag||'chatjet', data:{url:d.url||'/'}
  }));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window'}).then(cs=>{
    for(const c of cs) if('focus' in c) return c.focus();
    return clients.openWindow((e.notification.data&&e.notification.data.url)||'./');
  }));
});