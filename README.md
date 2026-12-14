# CondoControl
Prototipo SaaS de condominios (PWA + Capacitor). Sube todo a GitHub (rama main): el workflow genera el APK en Actions > Artifacts.
Demo: usuarios super / admin1 / apto201 / pedro, clave 1234 (hay botones rápidos en el login).
Correo: en www/js/app.js rellena EMAILJS y pon on:true (añade el script de EmailJS en index.html).
Firebase: reemplaza las funciones save() y S por Firestore usando condominioId (cid) como filtro en cada consulta.
