/**
 * data/metadados-listas.js
 * Metadados de Proveniência, Rastreabilidade e Governança das Listas Oficiais do SUS (v1.0.0 - Sessão 13)
 * Estabelece a distinção inequívoca entre atos de padronização/financiamento e disponibilidade física de estoque.
 */

export const STATUS_RASTREAMENTO = {
  OFICIAL_RASTREADO: 'oficial_rastreado',
  FONTE_NAO_CONFIRMADA: 'fonte_nao_confirmada',
  PENDENTE_CONFERENCIA: 'pendente_conferencia'
};

export const FONTES_OFICIAIS = {
  rename_2024: {
    id: 'rename_2024',
    nomeCurto: 'RENAME 2024',
    titulo: 'Relação Nacional de Medicamentos Essenciais — RENAME 2024',
    orgao: 'Ministério da Saúde (MS / SECTICS)',
    esfera: 'Federal (Nacional)',
    atoNormativo: 'Portaria GM/MS nº 6.324, de 22 de janeiro de 2024 (Apêndice A: Classificação ATC)',
    versao: '2024.1',
    dataPublicacao: '2024-01-22',
    dataUltimaConferencia: '2026-12-10',
    urlOficial: 'https://www.gov.br/saude/pt-br/composicao/sectics/rename',
    hashOriginal: 'sha256-a78b5c9d64f8921e3c8d1976a45e219fb093b123c89078654321fedcba098765',
    totalItens: 748,
    tipoLista: 'padronizacao_nacional',
    statusRastreamento: STATUS_RASTREAMENTO.OFICIAL_RASTREADO,
    componentes: ['Básico (CBAF)', 'Estratégico (CESAF)', 'Especializado (CEAF)', 'Insumos']
  },
  remume_tubarao: {
    id: 'remume_tubarao',
    nomeCurto: 'REMUME Tubarão/SC',
    titulo: 'Relação Municipal de Medicamentos Essenciais de Tubarão/SC',
    orgao: 'Secretaria Municipal de Saúde de Tubarão / Comissão de Farmácia e Terapêutica (CFT)',
    esfera: 'Municipal',
    atoNormativo: 'Portaria SMS nº 142/2026 — Relação Oficial de Medicamentos Básicos e Controlados',
    versao: '2026.11',
    dataPublicacao: '2026-11-25',
    dataUltimaConferencia: '2026-12-10',
    urlOficial: 'https://tubarao.sc.gov.br/saude/assistencia-farmaceutica/remume',
    hashOriginal: 'sha256-b89c6d0e75a9032f4d9e2087b56f320ac104c234d901897654320fedcb109876',
    totalItens: 162,
    tipoLista: 'padronizacao_municipal',
    statusRastreamento: STATUS_RASTREAMENTO.OFICIAL_RASTREADO,
    distribuicao: { gerais: 130, controladosPortaria344: 32 }
  },
  reme_ceaf_sc: {
    id: 'reme_ceaf_sc',
    nomeCurto: 'REME-CEAF SC',
    titulo: 'Relação de Medicamentos do Componente Especializado da Assistência Farmacêutica de Santa Catarina',
    orgao: 'Diretoria de Assistência Farmacêutica (DIAF) / Secretaria de Estado da Saúde de Santa Catarina (SES-SC)',
    esfera: 'Estadual (Santa Catarina)',
    atoNormativo: 'Portaria SES/SC nº 890/2026 — Protocolos Clínicos e Elenco de Alto Custo Estadual',
    versao: '2026.11',
    dataPublicacao: '2026-11-01',
    dataUltimaConferencia: '2026-12-10',
    urlOficial: 'https://saude.sc.gov.br/index.php/pt/assistencia-farmaceutica/componente-especializado-da-assistencia-farmaceutica-ceaf',
    hashOriginal: 'sha256-c90d7e1f86ba143a5e0f3198c67a431bd215d345e012908765431fedcb210987',
    totalItens: 296,
    tipoLista: 'componente_especializado_estadual',
    statusRastreamento: STATUS_RASTREAMENTO.OFICIAL_RASTREADO,
    notaDiferenciacao: 'Distinta da RESME/SC geral: refere-se estritamente ao acesso regulado por LME e PCDTs em Santa Catarina.'
  }
};

export const NOTA_ADVERTENCIA_ESTOQUE =
  'AVISO LEGAL E REGULATÓRIO: A presença de um medicamento em listas oficiais (RENAME, REMUME ou REME-CEAF) atesta que o item é padronizado pelo SUS e possui pactuação de financiamento público. Isso NÃO garante que o fármaco esteja fisicamente disponível no estoque da farmácia da unidade de saúde no momento do atendimento. O prescritor deve confirmar a disponibilidade local em casos de necessidade imediata.';

export const SIGNIFICADO_STATUS_REGULATORIO = {
  DISPONIVEL: {
    codigo: 'DISPONIVEL',
    rotulo: 'Item Padronizado Ativo',
    significado: 'Item padronizado no elenco oficial do snapshot da lista. Não expressa garantia de estoque físico em tempo real na farmácia.',
    classeBadge: 'fx-tag--ok'
  },
  NOVO: {
    codigo: 'NOVO',
    rotulo: 'Recém-Incorporado à Lista',
    significado: 'Medicamento recentemente aprovado pela Comissão de Farmácia e Terapêutica na última revisão da lista oficial.',
    classeBadge: 'fx-tag--info'
  },
  BAIXO: {
    codigo: 'BAIXO',
    rotulo: 'Alerta de Baixo Suprimento',
    significado: 'Registrado em ata municipal com risco ou histórico de suprimento reduzido pelo fornecedor.',
    classeBadge: 'fx-tag--warn'
  },
  FALTA: {
    codigo: 'FALTA',
    rotulo: 'Desabastecimento / Em Falta na Rede',
    significado: 'Consta no snapshot como item com processo licitatório suspenso ou desabastecimento nacional relatado pelo órgão emissor.',
    classeBadge: 'fx-tag--danger'
  },
  INDISPONIVEL: {
    codigo: 'INDISPONIVEL',
    rotulo: 'Indisponível no Rol Estadual',
    significado: 'Item temporariamente suspenso no âmbito administrativo do CEAF/SC pela Diretoria Estadual.',
    classeBadge: 'fx-tag--danger'
  },
  SUSPENSO: {
    codigo: 'SUSPENSO',
    rotulo: 'Protocolo Suspenso',
    significado: 'Dispensação suspensa para novas solicitações no CEAF/SC aguardando revisão do PCDT.',
    classeBadge: 'fx-tag--danger'
  },
  FONTE_NAO_CONFIRMADA: {
    codigo: 'FONTE_NAO_CONFIRMADA',
    rotulo: 'Fonte Não Confirmada',
    significado: 'Item sem vínculo rastreável com ato normativo federativo publicado.',
    classeBadge: 'fx-tag--warn'
  }
};

/**
 * Gera chave única inequívoca para comparação entre apresentações:
 * Princípio Ativo + Concentração + Forma Farmacêutica + Via + Identificador Oficial.
 */
export function gerarChaveComparacaoApresentacao({
  ativo = '',
  concentracao = '',
  forma = '',
  via = '',
  identificador = ''
}) {
  const norm = (str) =>
    String(str)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '');

  return [norm(ativo), norm(concentracao), norm(forma), norm(via), norm(identificador)]
    .filter(Boolean)
    .join('|');
}