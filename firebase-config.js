// 1) Dirección de tu web (la usan los enlaces que se envían por WhatsApp).
export const WEB = 'https://ricardovarg1994-sys.github.io/condocontrol/';

// 2) Conexión con Firebase.
export const FB = {
  apiKey: "AIzaSyDg-SXIsAJXh4S_6gD7ip4QqbgyFvnDjQA",
  authDomain: "condocontrol-649b7.firebaseapp.com",
  projectId: "condocontrol-649b7",
  storageBucket: "condocontrol-649b7.firebasestorage.app",
  messagingSenderId: "414995935271",
  appId: "1:414995935271:web:62941562556665fad19e02"
};

// 3) Modo demostración (déjalo en false para uso real).
export const DEMO = false;

// 4) Envío automático de correos con EmailJS (opcional).
export const EMAIL = null;

// 5) Asistente con IA (Gemini mediante Firebase AI Logic).
export const IA = {
  modelo: "gemini-3.5-flash",
  sdk: "12.17.1",
  appCheckKey: "PEGA_AQUI_LA_CLAVE_DEL_SITIO",
  appCheckTipo: "v3"
};
