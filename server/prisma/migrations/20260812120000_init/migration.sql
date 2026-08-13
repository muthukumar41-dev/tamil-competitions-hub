-- CreateSchema
CREATE TABLE IF NOT EXISTS "districts" (
    "id" SERIAL NOT NULL,
    "nameEnglish" TEXT NOT NULL,
    "nameTamil" TEXT NOT NULL,
    CONSTRAINT "districts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "users" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "volunteerCode" TEXT,
    "districtId" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "mustChangePassword" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "competitions" (
    "id" SERIAL NOT NULL,
    "competitionName" TEXT NOT NULL,
    "competitionScope" TEXT NOT NULL,
    "districtId" INTEGER,
    "date" DATE NOT NULL,
    "time" TEXT NOT NULL,
    "venue" TEXT NOT NULL,
    "brochurePath" TEXT NOT NULL,
    "brochureOriginalName" TEXT NOT NULL,
    "brochureContentType" TEXT NOT NULL,
    "createdByUserId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "competitions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "id_sequences" (
    "name" TEXT NOT NULL,
    "value" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "id_sequences_pkey" PRIMARY KEY ("name")
);

CREATE UNIQUE INDEX IF NOT EXISTS "users_username_key" ON "users"("username");
CREATE UNIQUE INDEX IF NOT EXISTS "users_volunteerCode_key" ON "users"("volunteerCode");
CREATE INDEX IF NOT EXISTS "users_role_idx" ON "users"("role");
CREATE INDEX IF NOT EXISTS "users_districtId_idx" ON "users"("districtId");
CREATE INDEX IF NOT EXISTS "competitions_competitionScope_idx" ON "competitions"("competitionScope");
CREATE INDEX IF NOT EXISTS "competitions_districtId_idx" ON "competitions"("districtId");
CREATE INDEX IF NOT EXISTS "competitions_createdByUserId_idx" ON "competitions"("createdByUserId");
CREATE INDEX IF NOT EXISTS "competitions_date_idx" ON "competitions"("date");

ALTER TABLE "users" ADD CONSTRAINT "users_districtId_fkey" FOREIGN KEY ("districtId") REFERENCES "districts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "competitions" ADD CONSTRAINT "competitions_districtId_fkey" FOREIGN KEY ("districtId") REFERENCES "districts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "competitions" ADD CONSTRAINT "competitions_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
