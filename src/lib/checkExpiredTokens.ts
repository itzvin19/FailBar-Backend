import { prisma } from "./prisma";


export async function checkExpiredTokens() {
  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

  await prisma.token.deleteMany({
    where: {
      createdAt: { lt: tenMinutesAgo }
    }
  });
  console.log('Tokens expirados eliminados');
}

