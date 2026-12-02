import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { CreateHomenagemDto } from './dto/create-homenagem.dto.js';
import { QueryHomenagemDto } from './dto/query-homenagem.dto.js';
import { UpdateHomenagemDto } from './dto/update-homenagem.dto.js';

type ReacaoRow = {
  emoji: string;
  usuarioId: string;
};

function serializeReactions(reacoes: ReacaoRow[], currentUserId?: string) {
  const counts = new Map<string, { count: number; reactedByMe: boolean }>();

  for (const reacao of reacoes) {
    const entry = counts.get(reacao.emoji) ?? { count: 0, reactedByMe: false };
    entry.count += 1;
    if (currentUserId && reacao.usuarioId === currentUserId) {
      entry.reactedByMe = true;
    }
    counts.set(reacao.emoji, entry);
  }

  return Array.from(counts.entries()).map(([emoji, info]) => ({
    emoji,
    count: info.count,
    reactedByMe: info.reactedByMe,
  }));
}

@Injectable()
export class HomenagensService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateHomenagemDto, userId?: number) {
    return this.prisma.homenagem.create({
      data: { ...dto, data: new Date(dto.data), criadoPorId: userId },
    });
  }

  async findAll({ page = 1, limit = 10, busca }: QueryHomenagemDto, currentUserId?: string) {
    const where = busca
      ? {
          OR: [
            { titulo: { contains: busca, mode: 'insensitive' as const } },
            { homenageado: { contains: busca, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.homenagem.findMany({
        where,
        orderBy: { data: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          reacoes: {
            select: { emoji: true, usuarioId: true },
          },
        },
      }),
      this.prisma.homenagem.count({ where }),
    ]);

    const items = rows.map(({ reacoes, ...rest }) => ({
      ...rest,
      reactions: serializeReactions(reacoes, currentUserId),
    }));

    return { items, total, page, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number, currentUserId?: string) {
    const item = await this.prisma.homenagem.findUnique({
      where: { id },
      include: {
        reacoes: {
          select: { emoji: true, usuarioId: true },
        },
      },
    });
    if (!item) throw new NotFoundException('Homenagem não encontrada');

    const { reacoes, ...rest } = item;
    return {
      ...rest,
      reactions: serializeReactions(reacoes, currentUserId),
    };
  }

  async update(id: number, dto: UpdateHomenagemDto) {
    await this.findOne(id);
    return this.prisma.homenagem.update({
      where: { id },
      data: { ...dto, ...(dto.data && { data: new Date(dto.data) }) },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.homenagem.delete({ where: { id } });
  }

  async setReaction(homenagemId: number, usuarioId: string, emoji: string) {
    await this.findOne(homenagemId);

    await this.prisma.homenagemReacao.upsert({
      where: {
        homenagemId_usuarioId: {
          homenagemId,
          usuarioId,
        },
      },
      update: { emoji },
      create: {
        homenagemId,
        usuarioId,
        emoji,
      },
    });

    return this.findOne(homenagemId, usuarioId);
  }

  async removeReaction(homenagemId: number, usuarioId: string, emoji?: string) {
    await this.findOne(homenagemId);

    await this.prisma.homenagemReacao.deleteMany({
      where: {
        homenagemId,
        usuarioId,
        ...(emoji ? { emoji } : {}),
      },
    });

    return this.findOne(homenagemId, usuarioId);
  }
}
