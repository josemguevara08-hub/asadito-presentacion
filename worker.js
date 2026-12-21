// Sitio estático + salas para el control remoto desde el celular.
import { DurableObject } from 'cloudflare:workers';

export class Room extends DurableObject {
  async fetch(req) {
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1]);
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  // reenvía cada mensaje a los demás conectados a la misma sala
  webSocketMessage(ws, msg) {
    for (const s of this.ctx.getWebSockets()) if (s !== ws) { try { s.send(msg); } catch (e) {} }
  }
  webSocketClose(ws, code) { try { ws.close(code, 'adios'); } catch (e) {} }
}

/* Respaldo con PIN: el contenido viaja cifrado (v6/respaldo.enc) y solo el servidor lo abre.
   El PIN y la llave viven como secretos del worker (RESPALDO_PIN y RESPALDO_KEY), nunca en el repositorio. */
const tries = new Map();
async function respaldo(req, env) {
  if (req.method !== 'POST') return new Response('Método no permitido', { status: 405 });
  if (!env.RESPALDO_PIN || !env.RESPALDO_KEY) return Response.json({ ok: false, msg: 'El respaldo todavía no está configurado.' }, { status: 503 });
  const ip = req.headers.get('CF-Connecting-IP') || 'x', now = Date.now(), t = (tries.get(ip) || []).filter(x => now - x < 10 * 60e3);
  if (t.length >= 5) return Response.json({ ok: false, msg: 'Demasiados intentos. Espera unos minutos.' }, { status: 429 });
  let pin = ''; try { pin = String((await req.json()).pin || ''); } catch (e) {}
  if (pin !== String(env.RESPALDO_PIN)) { t.push(now); tries.set(ip, t); return Response.json({ ok: false, msg: 'PIN incorrecto.' }, { status: 401 }); }
  tries.delete(ip);
  const enc = await (await env.ASSETS.fetch(new URL('/v6/respaldo.enc', req.url))).text();
  const raw = Uint8Array.from(atob(enc.trim()), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', Uint8Array.from(atob(env.RESPALDO_KEY), c => c.charCodeAt(0)), 'AES-GCM', false, ['decrypt']);
  const html = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, key, raw.slice(12)));
  return Response.json({ ok: true, html }, { headers: { 'Cache-Control': 'no-store' } });
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/api/respaldo') return respaldo(req, env);
    const m = u.pathname.match(/^\/sala\/([A-Z0-9]{4,10})$/);
    if (m) {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Se espera una conexión WebSocket', { status: 426 });
      return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
    }
    return env.ASSETS.fetch(req);
  },
};
