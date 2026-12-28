// @ts-check
import { lerBase } from '../motor/base.js';
import { refazer } from '../motor/casos.js';

/** Refaz a história fora da linha principal, para a página e a maquete não travarem enquanto o motor roda. */
self.addEventListener('message', (ev) => {
  const { buffer, linhas, de, ate } = ev.data;
  self.postMessage(refazer(lerBase(buffer, linhas), de, ate));
});
