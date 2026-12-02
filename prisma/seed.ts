import 'dotenv/config';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { hash } from 'bcryptjs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import {
  CategoriaDocumento,
  StatusEvento,
  TipoEvento,
  TipoUsuario,
} from '../src/generated/prisma/enums.js';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('Configure DATABASE_URL no ambiente antes de executar a seed.');
}

const adapter = new PrismaPg({ connectionString: databaseUrl });
const prisma = new PrismaClient({ adapter });

function daysFromNow(days: number, hour = 9, minute = 0): Date {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(hour, minute, 0, 0);
  return date;
}

const INSTITUICOES_SEED = [
  {
    nome: 'IFSP Campus São Paulo',
    slug: 'ifsp-sao-paulo',
    descricao:
      'Campus sede do Instituto Federal de São Paulo, referência em tecnologia, engenharia e formação docente.',
    logoUrl: 'https://picsum.photos/seed/ifsp-sao-paulo/400/300',
  },
  {
    nome: 'IFSP Campus Campinas',
    slug: 'ifsp-campinas',
    descricao:
      'Unidade voltada à inovação, pesquisa aplicada e eventos de extensão na região metropolitana de Campinas.',
    logoUrl: 'https://picsum.photos/seed/ifsp-campinas/400/300',
  },
  {
    nome: 'IFSP Campus Guarulhos',
    slug: 'ifsp-guarulhos',
    descricao:
      'Campus com forte atuação em projetos culturais, esportivos e tecnológicos abertos à comunidade.',
    logoUrl: 'https://picsum.photos/seed/ifsp-guarulhos/400/300',
  },
  {
    nome: 'IFSP Campus São Carlos',
    slug: 'ifsp-sao-carlos',
    descricao:
      'Polo de desenvolvimento científico, aeronáutico e de software livre do interior paulista.',
    logoUrl: 'https://picsum.photos/seed/ifsp-sao-carlos/400/300',
  },
  {
    nome: 'Atlética IFSP',
    slug: 'atletica-ifsp',
    descricao:
      'Associação atlética acadêmica responsável pelos campeonatos esportivos e integração estudantil.',
    logoUrl: 'https://picsum.photos/seed/atletica-ifsp/400/300',
  },
] as const;

const CATEGORIAS_SEED = [
  { nome: 'Tecnologia', slug: 'tecnologia' },
  { nome: 'Cultura', slug: 'cultura' },
  { nome: 'Esporte', slug: 'esporte' },
  { nome: 'Arte', slug: 'arte' },
  { nome: 'Literatura', slug: 'literatura' },
  { nome: 'Meio ambiente', slug: 'meio-ambiente' },
] as const;

const EVENTOS_SEED = [
  {
    titulo: 'Semana de Tecnologia e Inovação IFSP',
    descricao:
      'Palestras, minicursos e maratona de programação sobre inteligência artificial, desenvolvimento mobile e computação em nuvem.',
    local: 'Auditório Central — IFSP Campus São Paulo',
    imagemUrl: 'https://picsum.photos/seed/ifsp-semana-tec/800/600',
    inicioEm: daysFromNow(7, 13, 0),
    finalEm: daysFromNow(7, 21, 0),
    registroUrl: 'https://eventos.ifsp.edu.br/semana-tecnologia',
    status: StatusEvento.PUBLICADO,
    instituicaoSlug: 'ifsp-sao-paulo',
    categoriaSlug: 'tecnologia',
  },
  {
    titulo: 'Hackathon Cidades Inteligentes',
    descricao:
      'Desafio de 24 horas para criação de soluções sustentáveis e acessíveis voltadas para o transporte e educação pública.',
    local: 'Laboratório de Inovação — IFSP Campus Campinas',
    imagemUrl: 'https://picsum.photos/seed/ifsp-hackathon/800/600',
    inicioEm: daysFromNow(14, 9, 0),
    finalEm: daysFromNow(15, 18, 0),
    registroUrl: 'https://eventos.ifsp.edu.br/hackathon-campinas',
    status: StatusEvento.PUBLICADO,
    instituicaoSlug: 'ifsp-campinas',
    categoriaSlug: 'tecnologia',
  },
  {
    titulo: 'Mostra Cultural e Sarau Literário',
    descricao:
      'Apresentações musicais, leitura de poesias, exposições fotográficas e feira de troca de livros organizada pelos estudantes.',
    local: 'Pátio de Convivência — IFSP Campus Guarulhos',
    imagemUrl: 'https://picsum.photos/seed/ifsp-sarau/800/600',
    inicioEm: daysFromNow(10, 17, 30),
    finalEm: daysFromNow(10, 21, 30),
    registroUrl: null,
    status: StatusEvento.PUBLICADO,
    instituicaoSlug: 'ifsp-guarulhos',
    categoriaSlug: 'cultura',
  },
  {
    titulo: 'Jogos Intercampi IFSP',
    descricao:
      'Torneio estudantil com competições de futsal, vôlei, basquete, tênis de mesa e xadrez reunindo delegações de vários campi.',
    local: 'Ginásio Poliesportivo — IFSP Campus São Paulo',
    imagemUrl: 'https://picsum.photos/seed/ifsp-intercampi/800/600',
    inicioEm: daysFromNow(21, 8, 30),
    finalEm: daysFromNow(22, 18, 0),
    registroUrl: 'https://eventos.ifsp.edu.br/intercampi',
    status: StatusEvento.PUBLICADO,
    instituicaoSlug: 'atletica-ifsp',
    categoriaSlug: 'esporte',
  },
  {
    titulo: 'Oficina de Arte Urbana e Gravura',
    descricao:
      'Atividade prática aberta ao público para experimentação com xilogravura, estêncil e muralismo coletivo.',
    local: 'Ateliê de Artes — IFSP Campus Guarulhos',
    imagemUrl: 'https://picsum.photos/seed/ifsp-arte-urbana/800/600',
    inicioEm: daysFromNow(18, 14, 0),
    finalEm: daysFromNow(18, 17, 0),
    registroUrl: null,
    status: StatusEvento.PUBLICADO,
    instituicaoSlug: 'ifsp-guarulhos',
    categoriaSlug: 'arte',
  },
  {
    titulo: 'Simpósio de Sustentabilidade e Meio Ambiente',
    descricao:
      'Debates sobre transição energética, gestão de resíduos sólidos e projetos de extensão ambiental no campus.',
    local: 'Auditório Verde — IFSP Campus São Carlos',
    imagemUrl: 'https://picsum.photos/seed/ifsp-sustentabilidade/800/600',
    inicioEm: daysFromNow(25, 10, 0),
    finalEm: daysFromNow(25, 16, 30),
    registroUrl: 'https://eventos.ifsp.edu.br/simposio-ambiental',
    status: StatusEvento.PUBLICADO,
    instituicaoSlug: 'ifsp-sao-carlos',
    categoriaSlug: 'meio-ambiente',
  },
  {
    titulo: 'Clube de Leitura: Clássicos Brasileiros',
    descricao:
      'Roda de conversa mensal dedicada à análise de contos e romances da literatura brasileira contemporânea.',
    local: 'Biblioteca Central — IFSP Campus São Paulo',
    imagemUrl: 'https://picsum.photos/seed/ifsp-leitura/800/600',
    inicioEm: daysFromNow(12, 18, 0),
    finalEm: daysFromNow(12, 20, 0),
    registroUrl: null,
    status: StatusEvento.PUBLICADO,
    instituicaoSlug: 'ifsp-sao-paulo',
    categoriaSlug: 'literatura',
  },
  {
    titulo: 'Feira de Robótica e Automação',
    descricao:
      'Exposição de protótipos, seguidores de linha e projetos de IoT desenvolvidos pelos cursos técnicos e superiores.',
    local: 'Bloco B — IFSP Campus São Carlos',
    imagemUrl: 'https://picsum.photos/seed/ifsp-robotica/800/600',
    inicioEm: daysFromNow(30, 9, 0),
    finalEm: daysFromNow(30, 17, 0),
    registroUrl: 'https://eventos.ifsp.edu.br/feira-robotica',
    status: StatusEvento.PUBLICADO,
    instituicaoSlug: 'ifsp-sao-carlos',
    categoriaSlug: 'tecnologia',
  },
] as const;

const HOMENAGENS_SEED = [
  {
    titulo: '25 Anos de Dedicação ao Ensino Público',
    homenageado: 'Prof. Dr. Carlos Eduardo Mendes',
    descricao:
      'Reconhecimento pela trajetória exemplar na formação de engenheiros e tecnólogos e pela coordenação de projetos de extensão comunitária.',
    fotoUrl: 'https://picsum.photos/seed/ifsp-homenagem-1/600/400',
    data: daysFromNow(-15, 10, 0),
  },
  {
    titulo: 'Destaque em Pesquisa e Inovação Tecnológica',
    homenageado: 'Profa. Ma. Mariana Oliveira Santos',
    descricao:
      'Homenagem pela orientação da equipe vencedora da Mostra Nacional de Robótica e pelo incentivo à participação feminina na computação.',
    fotoUrl: 'https://picsum.photos/seed/ifsp-homenagem-2/600/400',
    data: daysFromNow(-8, 14, 0),
  },
  {
    titulo: 'Mérito Estudantil e Ação Social',
    homenageado: 'Coletivo Estudantil Conecta IFSP',
    descricao:
      'Pelo trabalho contínuo de acolhimento aos ingressantes, monitoria solidária e organização de campanhas culturais no campus.',
    fotoUrl: 'https://picsum.photos/seed/ifsp-homenagem-3/600/400',
    data: daysFromNow(-3, 16, 0),
  },
] as const;

const currentYear = new Date().getUTCFullYear();

const CALENDARIO_SEED = [
  {
    titulo: 'Período de Rematrícula 2026/2',
    descricao: 'Prazo oficial para solicitação de rematrícula e ajuste de disciplinas pelo SUAP.',
    dataInicio: new Date(Date.UTC(currentYear, 11, 4, 8, 0, 0)),
    dataFim: new Date(Date.UTC(currentYear, 11, 8, 23, 59, 0)),
    tipo: TipoEvento.MATRICULA,
    campus: 'Todos os campi',
    anoLetivo: currentYear,
  },
  {
    titulo: 'Semana de Avaliações Finais',
    descricao: 'Aplicação das provas finais e entregas de projetos integradores do semestre.',
    dataInicio: new Date(Date.UTC(currentYear, 11, 10, 8, 0, 0)),
    dataFim: new Date(Date.UTC(currentYear, 11, 16, 22, 0, 0)),
    tipo: TipoEvento.PROVA,
    campus: 'IFSP Campus São Paulo',
    anoLetivo: currentYear,
  },
  {
    titulo: 'Encerramento do Semestre Letivo',
    descricao: 'Último dia de atividades letivas regulares do ano.',
    dataInicio: new Date(Date.UTC(currentYear, 11, 19, 8, 0, 0)),
    dataFim: null,
    tipo: TipoEvento.FIM_AULAS,
    campus: 'Todos os campi',
    anoLetivo: currentYear,
  },
  {
    titulo: 'Recesso Acadêmico de Final de Ano',
    descricao: 'Período de recesso escolar após o encerramento do semestre letivo.',
    dataInicio: new Date(Date.UTC(currentYear, 11, 22, 0, 0, 0)),
    dataFim: new Date(Date.UTC(currentYear, 11, 31, 23, 59, 0)),
    tipo: TipoEvento.RECESSO,
    campus: 'Todos os campi',
    anoLetivo: currentYear,
  },
  {
    titulo: 'Confraternização Universal',
    descricao: 'Feriado nacional — não haverá expediente administrativo nem aulas.',
    dataInicio: new Date(Date.UTC(currentYear + 1, 0, 1, 0, 0, 0)),
    dataFim: null,
    tipo: TipoEvento.FERIADO,
    campus: 'Todos os campi',
    anoLetivo: currentYear + 1,
  },
  {
    titulo: 'Início das Aulas — 1º Semestre',
    descricao: 'Recepção dos estudantes ingressantes e início oficial das aulas.',
    dataInicio: new Date(Date.UTC(currentYear + 1, 1, 9, 7, 30, 0)),
    dataFim: null,
    tipo: TipoEvento.INICIO_AULAS,
    campus: 'Todos os campi',
    anoLetivo: currentYear + 1,
  },
] as const;

const DOCUMENTOS_SEED = [
  {
    titulo: 'Edital nº 42/2026 — Processo Seletivo de Monitoria',
    descricao:
      'Dispõe sobre a seleção de estudantes para atuação em projetos de monitoria acadêmica com bolsa auxílio.',
    categoria: CategoriaDocumento.EDITAL,
    arquivoNome: 'edital-monitoria-2026.pdf',
    arquivoPath: 'seed-edital-monitoria-2026.pdf',
    dataPublicacao: daysFromNow(-10, 9, 0),
  },
  {
    titulo: 'Edital nº 51/2026 — Auxílio Permanência Estudantil',
    descricao:
      'Normas e cronograma para inscrição e renovação do programa de assistência estudantil.',
    categoria: CategoriaDocumento.EDITAL,
    arquivoNome: 'edital-auxilio-permanencia-2026.pdf',
    arquivoPath: 'seed-edital-auxilio-permanencia-2026.pdf',
    dataPublicacao: daysFromNow(-5, 11, 0),
  },
  {
    titulo: 'Portaria nº 118/2026 — Calendário Acadêmico Unificado',
    descricao:
      'Aprova as datas oficiais de início e término dos períodos letivos, recessos e feriados institucionais.',
    categoria: CategoriaDocumento.PORTARIA,
    arquivoNome: 'portaria-calendario-2026.pdf',
    arquivoPath: 'seed-portaria-calendario-2026.pdf',
    dataPublicacao: daysFromNow(-20, 14, 0),
  },
  {
    titulo: 'Resolução nº 14/2026 — Normas de Eventos e Extensão',
    descricao:
      'Estabelece diretrizes para submissão, aprovação e certificação de eventos acadêmicos e culturais.',
    categoria: CategoriaDocumento.RESOLUCAO,
    arquivoNome: 'resolucao-eventos-2026.pdf',
    arquivoPath: 'seed-resolucao-eventos-2026.pdf',
    dataPublicacao: daysFromNow(-30, 16, 0),
  },
] as const;

function ensureSeedPdfFile(fileName: string, title: string): number {
  const uploadDir = join(process.cwd(), 'uploads', 'documentos');
  if (!existsSync(uploadDir)) {
    mkdirSync(uploadDir, { recursive: true });
  }

  const filePath = join(uploadDir, fileName);
  const safeTitle = title.replace(/[()\\]/g, '');
  const content = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length ${44 + safeTitle.length} >> stream
BT /F1 14 Tf 50 760 Td (${safeTitle}) Tj ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
340
%%EOF
`;

  if (!existsSync(filePath)) {
    writeFileSync(filePath, content, 'utf-8');
  }

  return Buffer.byteLength(content, 'utf-8');
}

async function ensureSeedUser() {
  const email = process.env.ADMIN_EMAIL ?? 'admin@ifsp.edu.br';
  const nome = process.env.ADMIN_NAME ?? 'Administrador IFSP';
  const senha = process.env.ADMIN_PASSWORD ?? 'Admin@123';

  const existing = await prisma.usuario.findUnique({ where: { email } });
  if (existing) {
    return existing;
  }

  const senhaHash = await hash(senha, 10);
  return prisma.usuario.create({
    data: {
      nome,
      email,
      senha: senhaHash,
      cargo: TipoUsuario.ADMIN,
    },
  });
}

async function main(): Promise<void> {
  const creator = await ensureSeedUser();

  const instituicaoIdBySlug = new Map<string, string>();
  for (const inst of INSTITUICOES_SEED) {
    const record = await prisma.instituicao.upsert({
      where: { slug: inst.slug },
      update: {
        nome: inst.nome,
        descricao: inst.descricao,
        logoUrl: inst.logoUrl,
      },
      create: {
        nome: inst.nome,
        slug: inst.slug,
        descricao: inst.descricao,
        logoUrl: inst.logoUrl,
      },
    });
    instituicaoIdBySlug.set(inst.slug, record.id);
  }

  const categoriaIdBySlug = new Map<string, string>();
  for (const cat of CATEGORIAS_SEED) {
    const record = await prisma.categoria.upsert({
      where: { slug: cat.slug },
      update: { nome: cat.nome },
      create: { nome: cat.nome, slug: cat.slug },
    });
    categoriaIdBySlug.set(cat.slug, record.id);
  }

  let createdEvents = 0;
  for (const evt of EVENTOS_SEED) {
    const instituicaoId = instituicaoIdBySlug.get(evt.instituicaoSlug);
    const categoriaId = categoriaIdBySlug.get(evt.categoriaSlug) ?? null;

    if (!instituicaoId) {
      throw new Error(`Instituição não encontrada para slug: ${evt.instituicaoSlug}`);
    }

    const existingEvent = await prisma.evento.findFirst({
      where: {
        titulo: evt.titulo,
        instituicaoId,
      },
    });

    if (!existingEvent) {
      await prisma.evento.create({
        data: {
          titulo: evt.titulo,
          descricao: evt.descricao,
          local: evt.local,
          imagemUrl: evt.imagemUrl,
          inicioEm: evt.inicioEm,
          finalEm: evt.finalEm,
          registroUrl: evt.registroUrl,
          status: evt.status,
          instituicaoId,
          categoriaId,
          criadoPorId: creator.id,
        },
      });
      createdEvents += 1;
    } else if (!existingEvent.imagemUrl) {
      await prisma.evento.update({
        where: { id: existingEvent.id },
        data: { imagemUrl: evt.imagemUrl },
      });
    }
  }

  let createdHomenagens = 0;
  for (const h of HOMENAGENS_SEED) {
    const existing = await prisma.homenagem.findFirst({
      where: { titulo: h.titulo, homenageado: h.homenageado },
    });

    if (!existing) {
      await prisma.homenagem.create({
        data: {
          titulo: h.titulo,
          homenageado: h.homenageado,
          descricao: h.descricao,
          fotoUrl: h.fotoUrl,
          data: h.data,
        },
      });
      createdHomenagens += 1;
    }
  }

  let createdCalendario = 0;
  for (const cal of CALENDARIO_SEED) {
    const existing = await prisma.eventoCalendario.findFirst({
      where: { titulo: cal.titulo, anoLetivo: cal.anoLetivo },
    });

    if (!existing) {
      await prisma.eventoCalendario.create({
        data: {
          titulo: cal.titulo,
          descricao: cal.descricao,
          dataInicio: cal.dataInicio,
          dataFim: cal.dataFim,
          tipo: cal.tipo,
          campus: cal.campus,
          anoLetivo: cal.anoLetivo,
        },
      });
      createdCalendario += 1;
    }
  }

  let createdDocumentos = 0;
  for (const doc of DOCUMENTOS_SEED) {
    const fileSize = ensureSeedPdfFile(doc.arquivoPath, doc.titulo);
    const existing = await prisma.documento.findFirst({
      where: { arquivoPath: doc.arquivoPath },
    });

    if (!existing) {
      await prisma.documento.create({
        data: {
          titulo: doc.titulo,
          descricao: doc.descricao,
          categoria: doc.categoria,
          arquivoNome: doc.arquivoNome,
          arquivoPath: doc.arquivoPath,
          arquivoMimetype: 'application/pdf',
          arquivoTamanho: fileSize,
          dataPublicacao: doc.dataPublicacao,
          ativo: true,
        },
      });
      createdDocumentos += 1;
    }
  }

  console.log(
    `Seed concluída: ${INSTITUICOES_SEED.length} instituições, ${CATEGORIAS_SEED.length} categorias, ${createdEvents} eventos, ${createdHomenagens} homenagens, ${createdCalendario} datas do calendário, ${createdDocumentos} documentos criados.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error('Erro ao executar seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
