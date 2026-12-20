// Asistente con IA: Gemini a través de Firebase AI Logic (sin clave dentro de la app).
import * as CFG from './firebase-config.js';
const IA = CFG.IA || null, FB = CFG.FB || null;
export const IA_ON = !!(IA && FB);
const SISTEMA = 'Eres el asistente de CondoControl, una herramienta para administrar edificios, condominios y urbanizaciones. Responde siempre en español, con claridad y brevedad, en un tono amable y profesional. Usa únicamente los datos que se te entregan; no inventes cifras, fechas ni nombres. Si falta información, dilo. No reveles datos personales de otros vecinos. Cuando redactes mensajes para WhatsApp, hazlos cortos y cordiales.';
let modelo = null;
export async function preguntarIA(prompt) {
  if (!IA_ON) throw new Error('La IA no está configurada');
  if (!modelo) {
    const G = `https://www.gstatic.com/firebasejs/${IA.sdk || '12.17.1'}/`;
    const app = await import(G + 'firebase-app.js'), ai = await import(G + 'firebase-ai.js');
    let a; try { a = app.getApp('ia'); } catch (e) { a = app.initializeApp(FB, 'ia'); }
    if (IA.appCheckKey) {
      const ac = await import(G + 'firebase-app-check.js');
      try { ac.initializeAppCheck(a, { provider: IA.appCheckTipo === 'enterprise' ? new ac.ReCaptchaEnterpriseProvider(IA.appCheckKey) : new ac.ReCaptchaV3Provider(IA.appCheckKey), isTokenAutoRefreshEnabled: true }); } catch (e) { /* ya estaba activo */ }
    }
    const srv = ai.getAI(a, { backend: new ai.GoogleAIBackend() });
    modelo = ai.getGenerativeModel(srv, { model: IA.modelo || 'gemini-3.5-flash', systemInstruction: SISTEMA });
  }
  const r = await modelo.generateContent(prompt);
  return r.response.text();
}
