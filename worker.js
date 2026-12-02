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

export default {
  async fetch(req, env) {
    const u = new URL(req.url), m = u.pathname.match(/^\/sala\/([A-Z0-9]{4,10})$/);
    if (m) {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Se espera una conexión WebSocket', { status: 426 });
      return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
    }
    return env.ASSETS.fetch(req);
  },
};
