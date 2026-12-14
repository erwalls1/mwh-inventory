// MWH Inventory service worker: shows the daily reorder alert and keeps the icon badge current.
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function(e){
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch(x){ d = {title:'MWH Inventory', body: e.data ? e.data.text() : ''}; }
  var jobs = [self.registration.showNotification(d.title || 'MWH Inventory', {
    body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'mwh-reorder', data: {url: d.url || './'}
  })];
  if (self.navigator && self.navigator.setAppBadge && typeof d.count === 'number') {
    jobs.push(d.count > 0 ? self.navigator.setAppBadge(d.count) : self.navigator.clearAppBadge());
  }
  e.waitUntil(Promise.all(jobs).catch(function(){}));
});
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window', includeUncontrolled:true}).then(function(list){
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) { list[i].navigate(url).catch(function(){}); return list[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
