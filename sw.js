/* Service worker de Ancla: recibe notificaciones push y las muestra,
   incluso con la app cerrada o el celular bloqueado. */

self.addEventListener("install", function(event){
  self.skipWaiting();
});

self.addEventListener("activate", function(event){
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", function(event){
  var data = {};
  try{ data = event.data ? event.data.json() : {}; }
  catch(e){ data = { title: "Ancla", body: event.data ? event.data.text() : "" }; }

  var title = data.title || "Ancla";
  var options = {
    body: data.body || "",
    icon: "icon-192.png",
    badge: "icon-192.png",
    tag: data.tag || "ancla-recordatorio",
    renotify: true,
    data: { url: data.url || "./" }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", function(event){
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || "./";
  /* Si la app ya está abierta, un focus() solo la trae al frente pero no
     cambia de pantalla (cambiar nada más el hash no hace que la página
     vuelva a correr su script). Por eso además le mandamos el link por
     postMessage: la página escucha ese mensaje y abre el ejercicio sola.
     Si no hay ninguna ventana abierta, se abre una nueva con el link, que
     sí lee el ejercicio al cargar. */
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function(list){
      for(var i = 0; i < list.length; i++){
        var client = list[i];
        if("focus" in client){
          client.postMessage({ type: "ancla-abrir-link", url: url });
          return client.focus();
        }
      }
      if(self.clients.openWindow) return self.clients.openWindow(url);
    })
  );
});
