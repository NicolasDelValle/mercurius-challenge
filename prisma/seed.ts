import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  const paymentMethods = [
    { code: 'EFECTIVO', name: 'Efectivo' },
    { code: 'TARJETA', name: 'Tarjeta' },
    { code: 'TRANSFERENCIA', name: 'Transferencia Bancaria' },
  ];

  for (const method of paymentMethods) {
    await prisma.paymentMethod.upsert({
      where: { code: method.code },
      update: {
        name: method.name,
        active: true,
      },
      create: {
        code: method.code,
        name: method.name,
        active: true,
      },
    });
    console.log(`Payment method: ${method.code} - ${method.name}`);
  }

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seed:');
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
