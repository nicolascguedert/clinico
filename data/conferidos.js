/**
 * data/conferidos.js
 * Registro de fichas do bulário que um PROFISSIONAL já revisou contra a bula oficial / PCDT / protocolo.
 *
 * Como usar: depois de conferir uma ficha, acrescente uma linha com o id dela:
 *
 *   'losartana-50': { por: 'Dr(a). Nome Sobrenome (CRM/SC 00000)', em: '2026-12-10', fonte: 'Bula Losartana — ANVISA' },
 *
 * Enquanto o id não estiver aqui, a ficha aparece como "Rascunho" no app.
 */

export const CONFERIDOS = {
  // 'losartana-50': { por: 'Nome do revisor', em: 'AAAA-MM-DD', fonte: 'Bula ANVISA / PCDT / protocolo' }
};
