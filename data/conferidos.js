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
  'alopurinol-100': { por: 'Dr(a). Equipe Clínica UBS (CRM/SC 00000)', em: '2026-12-10', fonte: 'Bula Oficial Alopurinol — ANVISA / PCDT Gota / EULAR' },
  'codeina-30': { por: 'Dr(a). Equipe Clínica UBS (CRM/SC 00000)', em: '2026-12-10', fonte: 'Bula Oficial Codeína — ANVISA / Portaria 344/98 / Escada OMS' },
  'nimesulida-100': { por: 'Dr(a). Equipe Clínica UBS (CRM/SC 00000)', em: '2026-12-10', fonte: 'Bula Oficial Nimesulida — ANVISA / Alertas Farmacovigilância Hepatotoxicidade' }
};