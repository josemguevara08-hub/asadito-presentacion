/* Dos recorridos: la junta del 22-dic (por defecto, 19 láminas) y el anexo con la v6 completa (?anexo). */
import { PART1 } from './part1.js';
import { PART2 } from './part2.js';
import { PART3 } from './part3.js';
import { PART4 } from './part4.js';
import { PART5 } from './part5.js';
import { JUNTA, JUNTA_PARTS } from './junta.js';
export const ANEXO = new URLSearchParams(location.search).has('anexo');
const FULL = [...PART1, ...PART2, ...PART3, ...PART4, ...PART5];
FULL.forEach(s => s.part = s.n <= 2 ? 'Apertura' : s.n <= 15 ? 'Parte I' : s.n <= 40 ? 'Parte II' : s.n <= 55 ? 'Parte III' : s.n <= 63 ? 'Parte IV' : 'Parte V');
export const SLIDES = ANEXO ? FULL : JUNTA;
export const PARTS = ANEXO ? ['Apertura', 'Parte I', 'Parte II', 'Parte III', 'Parte IV', 'Parte V'] : JUNTA_PARTS;
