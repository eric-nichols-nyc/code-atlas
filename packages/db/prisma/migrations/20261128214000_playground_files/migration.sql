-- CreateEnum
CREATE TYPE "PlaygroundRuntime" AS ENUM ('javascript', 'react');

-- CreateTable
CREATE TABLE "PlaygroundFile" (
    "userId" TEXT NOT NULL,
    "id" UUID NOT NULL,
    "runtime" "PlaygroundRuntime" NOT NULL,
    "title" VARCHAR(80) NOT NULL,
    "source" TEXT NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "PlaygroundFile_pkey" PRIMARY KEY ("userId","id")
);

-- CreateIndex
CREATE INDEX "PlaygroundFile_userId_runtime_createdAt_id_idx" ON "PlaygroundFile"("userId", "runtime", "createdAt", "id");

-- AddForeignKey
ALTER TABLE "PlaygroundFile" ADD CONSTRAINT "PlaygroundFile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

