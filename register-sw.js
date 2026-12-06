if ("serviceWorker" in navigator) {

  window.addEventListener("load", function () {

    navigator.serviceWorker
      .register("service-worker.js")
      .then(function (registration) {

        console.log("Service Worker registrado correctamente");

      })
      .catch(function (error) {

        console.log("Error registrando Service Worker:", error);

      });

  });

}