/* Respaldo para preguntas: se abre con PIN desde el candado de la última lámina. El servidor valida el PIN y entrega el contenido. */
import { $ } from './paper.js';
const box = document.createElement('div');
box.id = 'rsM'; box.hidden = true;
box.innerHTML = `<div class="rs-b"><button class="rs-x" aria-label="Cerrar">Cerrar</button>
  <form class="rs-pin"><label for="rsPin">PIN</label><input id="rsPin" inputmode="numeric" autocomplete="off" maxlength="8"><button>Entrar</button><p class="rs-e" aria-live="polite"></p></form>
  <div class="rs-c"></div></div>`;
document.body.appendChild(box);
const close = () => { box.hidden = true; $('.rs-c', box).innerHTML = ''; $('.rs-pin', box).hidden = false; $('#rsPin').value = ''; $('.rs-e', box).textContent = ''; };
$('.rs-x', box).onclick = close;
box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') close(); });
box.addEventListener('wheel', e => e.stopPropagation());
$('.rs-pin', box).onsubmit = async e => {
  e.preventDefault(); const err = $('.rs-e', box); err.textContent = '';
  try {
    const r = await fetch('/api/respaldo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin: $('#rsPin').value }) });
    const d = await r.json();
    if (!d.ok) { err.textContent = d.msg || 'No se pudo abrir.'; return; }
    $('.rs-pin', box).hidden = true; $('.rs-c', box).innerHTML = d.html;
  } catch (x) { err.textContent = 'No se pudo conectar.'; }
};
window.__respaldo = () => { box.hidden = false; setTimeout(() => $('#rsPin').focus(), 50); };
