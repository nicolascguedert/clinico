/**
 * data/bulario-completo.js
 * Junção do bulário original (data/bulario-ubs.js) com as fichas adicionadas em lotes
 * (data/bulario-lotes.js), aplicando o registro de revisão (data/conferidos.js).
 * Todo o app consome ESTE módulo.
 */

import { BULARIO_UBS } from './bulario-ubs.js';
import { BULARIO_LOTES } from './bulario-lotes.js';
import { CONFERIDOS } from './conferidos.js';

function aplicarRevisao(med) {
  const rev = CONFERIDOS[med.id];
  if (!rev) return med;
  return {
    ...med,
    status: 'conferido',
    conferidoPor: rev.por || '',
    conferidoEm: rev.em || '',
    conferidoFonte: rev.fonte || ''
  };
}

export const BULARIO_COMPLETO = [...BULARIO_UBS, ...BULARIO_LOTES].map(aplicarRevisao);