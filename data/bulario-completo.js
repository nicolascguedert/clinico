/**
 * data/bulario-completo.js
 * Junção do bulário original (data/bulario-ubs.js) com as fichas adicionadas em lotes
 * (data/bulario-lotes.js), aplicando o registro de conferência (data/conferidos.js),
 * os metadados de rastreabilidade (data/monografias-metadados.js) e normalização de esquema.
 */

import { BULARIO_UBS } from './bulario-ubs.js';
import { BULARIO_LOTES } from './bulario-lotes.js';
import { CONFERIDOS } from './conferidos.js';
import { aplicarMetadadosMonografia } from './monografias-metadados.js';
import { normalizarMedicamento } from './schema-ubs.js';

function aplicarRevisaoEConferencia(med) {
  const rev = (typeof CONFERIDOS === 'object' && CONFERIDOS) ? CONFERIDOS[med.id] : null;
  const base = rev
    ? {
        ...med,
        status: 'conferido',
        conferidoPor: rev.por || '',
        conferidoEm: rev.em || '',
        conferidoFonte: rev.fonte || ''
      }
    : med;

  const comMetadados = aplicarMetadadosMonografia(base);
  return normalizarMedicamento(comMetadados);
}

export const BULARIO_COMPLETO = [...BULARIO_UBS, ...BULARIO_LOTES].map(aplicarRevisaoEConferencia);