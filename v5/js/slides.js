/* Todas las diapositivas, en el orden del artefacto (la 60 se borró). */
import { PART1 } from './part1.js';
export const SLIDES = [...PART1];
SLIDES.forEach(s => s.part = s.n <= 2 ? 'Apertura' : s.n <= 15 ? 'Parte I' : s.n <= 40 ? 'Parte II' : s.n <= 55 ? 'Parte III' : 'Parte IV');
