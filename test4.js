const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');

async function main() {
  try {
    const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' });
    const prisma = new PrismaClient({ adapter });
    
    console.log("Client connected!");
    const users = await prisma.user.findMany();
    console.log("Users:", users.length);
  } catch (e) {
    console.error("Error:", e);
  }
}
main();
