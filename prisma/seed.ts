import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create demo shipper user
  const shipperPasswordHash = await bcrypt.hash('password123', 12);
  const shipper = await prisma.user.upsert({
    where: { email: 'shipper@example.com' },
    update: {},
    create: {
      email: 'shipper@example.com',
      passwordHash: shipperPasswordHash,
      firstName: 'John',
      lastName: 'Shipper',
      phone: '555-0101',
      role: 'SHIPPER',
      status: 'ACTIVE',
    },
  });

  const shipperProfile = await prisma.shipperProfile.upsert({
    where: { userId: shipper.id },
    update: {},
    create: {
      userId: shipper.id,
      companyName: 'ABC Logistics Inc',
      city: 'Los Angeles',
      state: 'CA',
    },
  });

  // Create demo carrier user
  const carrierPasswordHash = await bcrypt.hash('password123', 12);
  const carrier = await prisma.user.upsert({
    where: { email: 'carrier@example.com' },
    update: {},
    create: {
      email: 'carrier@example.com',
      passwordHash: carrierPasswordHash,
      firstName: 'Mike',
      lastName: 'Carrier',
      phone: '555-0102',
      role: 'CARRIER',
      status: 'ACTIVE',
    },
  });

  const carrierProfile = await prisma.carrierProfile.upsert({
    where: { userId: carrier.id },
    update: {},
    create: {
      userId: carrier.id,
      companyName: 'XYZ Trucking LLC',
      mcNumber: 'MC123456',
      dotNumber: 'DOT789012',
      equipmentTypes: ['DRY_VAN', 'REEFER'],
      city: 'Phoenix',
      state: 'AZ',
    },
  });

  // Create some demo loads
  const load1 = await prisma.load.create({
    data: {
      shipperId: shipperProfile.id,
      pickupAddressLine1: '123 Main St',
      pickupCity: 'Los Angeles',
      pickupState: 'CA',
      pickupZip: '90001',
      pickupDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
      deliveryAddressLine1: '456 Oak Ave',
      deliveryCity: 'Phoenix',
      deliveryState: 'AZ',
      deliveryZip: '85001',
      deliveryDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), // 4 days from now
      equipmentType: 'DRY_VAN',
      weight: 40000,
      commodity: 'Electronics',
      budgetMin: 2000,
      budgetMax: 2500,
      status: 'OPEN',
    },
  });

  const load2 = await prisma.load.create({
    data: {
      shipperId: shipperProfile.id,
      pickupAddressLine1: '789 Industrial Blvd',
      pickupCity: 'San Francisco',
      pickupState: 'CA',
      pickupZip: '94102',
      pickupDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      deliveryAddressLine1: '321 Commerce Dr',
      deliveryCity: 'Las Vegas',
      deliveryState: 'NV',
      deliveryZip: '89101',
      deliveryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      equipmentType: 'REEFER',
      weight: 35000,
      commodity: 'Perishable Goods',
      specialInstructions: 'Maintain temperature at 35°F',
      budgetMin: 2800,
      budgetMax: 3200,
      status: 'OPEN',
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log('\nDemo accounts:');
  console.log('Shipper: shipper@example.com / password123');
  console.log('Carrier: carrier@example.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

