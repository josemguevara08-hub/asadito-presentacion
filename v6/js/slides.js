/* Todas las diapositivas, en el orden del artefacto (la 60 se borró). */
import { PART1 } from './part1.js';
import { PART2 } from './part2.js';
import { PART3 } from './part3.js';
import { PART4 } from './part4.js';
import { PART5 } from './part5.js';
export const SLIDES = [...PART1, ...PART2, ...PART3, ...PART4, ...PART5];
SLIDES.forEach(s => s.part = s.n <= 2 ? 'Apertura' : s.n <= 15 ? 'Parte I' : s.n <= 40 ? 'Parte II' : s.n <= 55 ? 'Parte III' : s.n <= 63 ? 'Parte IV' : 'Parte V');
