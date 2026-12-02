-- CreateTable
CREATE TABLE "Curtida" (
    "id" UUID NOT NULL,
    "usuarioId" UUID NOT NULL,
    "eventoId" UUID NOT NULL,
    "criadoEm" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Curtida_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "homenagem_reacoes" (
    "id" SERIAL NOT NULL,
    "homenagemId" INTEGER NOT NULL,
    "usuarioId" UUID NOT NULL,
    "emoji" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "homenagem_reacoes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Curtida_eventoId_idx" ON "Curtida"("eventoId");

-- CreateIndex
CREATE UNIQUE INDEX "Curtida_usuarioId_eventoId_key" ON "Curtida"("usuarioId", "eventoId");

-- CreateIndex
CREATE INDEX "homenagem_reacoes_homenagemId_idx" ON "homenagem_reacoes"("homenagemId");

-- CreateIndex
CREATE UNIQUE INDEX "homenagem_reacoes_homenagemId_usuarioId_key" ON "homenagem_reacoes"("homenagemId", "usuarioId");

-- AddForeignKey
ALTER TABLE "Curtida" ADD CONSTRAINT "Curtida_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Curtida" ADD CONSTRAINT "Curtida_eventoId_fkey" FOREIGN KEY ("eventoId") REFERENCES "Evento"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "homenagem_reacoes" ADD CONSTRAINT "homenagem_reacoes_homenagemId_fkey" FOREIGN KEY ("homenagemId") REFERENCES "homenagens"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "homenagem_reacoes" ADD CONSTRAINT "homenagem_reacoes_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
