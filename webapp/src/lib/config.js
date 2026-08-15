/**
 * Para onde o usuário vai depois de logar/cadastrar com sucesso — o
 * dashboard do protótipo HTML (`../index.html`, fora deste app React).
 *
 * Em dev, o Vite serve esse arquivo em /prototype (ver vite.config.js, que
 * espelha a pasta pai sob esse prefixo). Em produção, sobrescreva via
 * VITE_PROTOTYPE_URL para apontar pra onde o protótipo estiver hospedado.
 */
export const PROTOTYPE_URL = import.meta.env.VITE_PROTOTYPE_URL || '/prototype/index.html';
