/**
 * data/rename-limpo.js
 * RENAME 2024 com a correção das linhas que vieram corrompidas da extração do PDF.
 * Inclui normalizador multifatorial e metadados oficiais (v2.0.0 - Sessão 13)
 *
 * Problemas corrigidos (20 de 748 linhas):
 *  - nome partido no ponto/vírgula ("10." + "000.000 UI" = Interferona alfa 2b 10.000.000 UI);
 *  - código ATC colado no nome ("B05XA05 sulfato de zinco");
 *  - nome ausente, identificável pelo ATC (V07AB = água para injetáveis; A12CC02 = sulfato de magnésio);
 *  - prefixo "H*: Fitoterápicos" dentro do nome.
 *
 * O arquivo original (rename-2024.js) não é alterado. Todo o app consome este módulo.
 */

import { RENAME_2024, METADADOS_RENAME_2024 } from './rename-2024.js';
import { STATUS_RASTREAMENTO } from './metadados-listas.js';

const INTERFERONAS = {
  L03AB05: 'Interferona alfa 2b',
  L03AB10: 'Alfapeginterferona 2b',
  L03AB11: 'Alfapeginterferona 2a'
};

function limparCodigoAtc(a = '') {
  return String(a).replace(/[;*\s]+$/g, '').trim();
}

export function corrigirLinhaRename(linha) {
  const d = String(linha.d || '').trim();
  const f = String(linha.f || '').trim();
  const a = limparCodigoAtc(linha.a);
  const base = {
    ...linha,
    a,
    statusRastreamento: STATUS_RASTREAMENTO.OFICIAL_RASTREADO,
    fonteOficial: METADADOS_RENAME_2024.nomeCurto,
    dataConferencia: METADADOS_RENAME_2024.dataConferencia
  };

  // nome ausente: só o código ATC
  if (/^[A-Z]\d{2}[A-Z]{2}\d{2}$/.test(d) && a === 'A12CC02') {
    return { ...base, d: 'sulfato de magnésio', corrigido: true };
  }
  // ATC colado no início do nome: "B05XA05 sulfato de zinco"
  const atcColado = d.match(/^[A-Z]\d{2}[A-Z]{2}\d{2}\s+(.+)$/);
  if (atcColado) return { ...base, d: atcColado[1].trim(), corrigido: true };

  // interferonas (nome truncado em "10." ou começando por dose)
  if (INTERFERONAS[a] && (/^10\.$/.test(d) || /^\d/.test(d))) {
    const nome = INTERFERONAS[a];
    let forma = f;
    if (/^10\.$/.test(d) && /^000\.000/.test(f)) forma = `10.000.000 UI ${f.replace(/^000\.000 UI\s*/, '')}`;
    else if (/^10\.$/.test(d)) forma = f.replace(/^alfapeginterferona 2a\s*/i, '').trim();
    else forma = `${d.replace(/microgra- mas\//, 'microgramas/')} ${f}`.replace(/\s+/g, ' ').trim();
    return { ...base, d: nome, f: forma.replace(/\s+/g, ' ').trim(), corrigido: true };
  }

  // água para injetáveis (V07AB) e insumos de caneta
  if (/^-\s*solu[cç][aã]o injet[aá]vel$/i.test(d)) {
    if (a === 'V07AB') return { ...base, d: 'água para injetáveis', f, corrigido: true };
    const insumo = f.replace(/\s*-\s*-\s*$/, '').trim();
    return { ...base, d: insumo.charAt(0).toUpperCase() + insumo.slice(1), f: '', corrigido: true };
  }

  // prefixo "H*: Fitoterápicos "
  const fito = d.match(/^H\*:\s*Fitoter[áa]picos\s+(.+)$/i);
  if (fito) return { ...base, d: fito[1].trim(), corrigido: true };

  return base;
}

export const RENAME_LIMPO = RENAME_2024.map(corrigirLinhaRename);
export const RENAME_CORRIGIDAS = RENAME_LIMPO.filter((l) => l.corrigido).length;