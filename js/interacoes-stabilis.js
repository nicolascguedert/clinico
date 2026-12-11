/**
 * js/interacoes-stabilis.js
 * Adaptador de compatibilidade para o Motor Central de Segurança Farmacológica v2.6.0
 */

import { normalizarAtivo } from '../data/schema-ubs.js';
import { auditarSegurancaPrescricao } from './seguranca-medicamentosa.js';

export {
  REGRAS_INTERACOES_UBS,
  CLASSES_TERAPEUTICAS_DUPLICIDADE,
  PERFIS_PACIENTE,
  PERFIS_EXTRAS
} from './interacoes-stabilis-dados.js'; // Dados estáticos preservados

export function extrairAtivosItem(item = {}) {
  const bruto = item.ativo || item.nome || '';
  const partes = String(bruto)
    .split(/\+|\/|\be\b/i)
    .map((p) => normalizarAtivo(p))
    .filter(Boolean);
  return [...new Set(partes)];
}

/**
 * Função de entrada histórica: redireciona para o motor unificado mantendo contrato.
 */
export function analisarInteracoesPrescricao(itensPrescricao = [], contexto = {}) {
  return auditarSegurancaPrescricao(itensPrescricao, contexto);
}