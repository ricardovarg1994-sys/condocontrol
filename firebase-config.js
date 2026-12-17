// 1) Dirección de tu web (la usan los enlaces que se envían por WhatsApp).
export const WEB = 'https://ricardovarg1994-sys.github.io/condocontrol/';

// 2) Conexión con Firebase. Mientras diga null, cada app guarda sus datos solo en su teléfono.
//    Para conectar las 3 apps y la web, reemplaza null por tu configuración, por ejemplo:
//    export const FB = { apiKey: "...", authDomain: "...", projectId: "...", storageBucket: "...", messagingSenderId: "...", appId: "..." };
export const FB = null;

// 3) Modo demostración (botones de acceso rápido y datos de ejemplo). Déjalo en false para uso real.
export const DEMO = false;

// 4) Envío automático de recibos por correo con EmailJS (opcional). Mientras diga null, cada recibo
//    se puede enviar con el botón "Correo" (abre tu aplicación de correo). Ejemplo:
//    export const EMAIL = { service: "service_xxxx", template: "template_xxxx", key: "TU_PUBLIC_KEY" };
export const EMAIL = null;
