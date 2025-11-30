import { PrismaClient, LoadStatus, EquipmentType } from '@prisma/client';
import { NotFoundError, BadRequestError, ForbiddenError } from '@freight-direct/shared';

const prisma = new PrismaClient();

export interface CreateLoadDto {
  pickupAddressLine1: string;
  pickupAddressLine2?: string;
  pickupCity: string;
  pickupState: string;
  pickupZip: string;
  pickupDate: Date;
  pickupTimeStart?: string;
  pickupTimeEnd?: string;
  
  deliveryAddressLine1: string;
  deliveryAddressLine2?: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryZip: string;
  deliveryDate: Date;
  deliveryTimeStart?: string;
  deliveryTimeEnd?: string;
  
  equipmentType: EquipmentType;
  weight: number;
  commodity?: string;
  specialInstructions?: string;
  budgetMin?: number;
  budgetMax?: number;
}

export interface LoadFilters {
  status?: LoadStatus;
  pickupState?: string;
  deliveryState?: string;
  equipmentType?: EquipmentType;
  page?: number;
  limit?: number;
}

class LoadsService {
  async createLoad(userId: string, data: CreateLoadDto) {
    // Get shipper profile
    const shipperProfile = await prisma.shipperProfile.findUnique({
      where: { userId },
    });

    if (!shipperProfile) {
      throw new BadRequestError('Shipper profile not found');
    }

    // Create load
    const load = await prisma.load.create({
      data: {
        shipperId: shipperProfile.id,
        ...data,
      },
      include: {
        shipper: {
          include: { user: true },
        },
      },
    });

    // Update shipper stats
    await prisma.shipperProfile.update({
      where: { id: shipperProfile.id },
      data: { totalLoadsPosted: { increment: 1 } },
    });

    return load;
  }

  async getLoads(filters: LoadFilters) {
    const { page = 1, limit = 20, ...where } = filters;
    const skip = (page - 1) * limit;

    const [loads, total] = await Promise.all([
      prisma.load.findMany({
        where,
        include: {
          shipper: {
            include: { user: true },
          },
          _count: {
            select: { offers: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.load.count({ where }),
    ]);

    return {
      data: loads,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getMyLoads(userId: string) {
    const shipperProfile = await prisma.shipperProfile.findUnique({
      where: { userId },
    });

    if (!shipperProfile) {
      return [];
    }

    return prisma.load.findMany({
      where: { shipperId: shipperProfile.id },
      include: {
        _count: {
          select: { offers: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getLoadById(id: string) {
    const load = await prisma.load.findUnique({
      where: { id },
      include: {
        shipper: {
          include: { user: true },
        },
        _count: {
          select: { offers: true },
        },
      },
    });

    if (!load) {
      throw new NotFoundError('Load');
    }

    return load;
  }

  async updateLoad(id: string, userId: string, data: Partial<CreateLoadDto>) {
    const load = await this.getLoadById(id);

    // Verify ownership
    const shipperProfile = await prisma.shipperProfile.findUnique({
      where: { userId },
    });

    if (!shipperProfile || load.shipperId !== shipperProfile.id) {
      throw new ForbiddenError('You can only update your own loads');
    }

    return prisma.load.update({
      where: { id },
      data,
    });
  }

  async deleteLoad(id: string, userId: string) {
    const load = await this.getLoadById(id);

    // Verify ownership
    const shipperProfile = await prisma.shipperProfile.findUnique({
      where: { userId },
    });

    if (!shipperProfile || load.shipperId !== shipperProfile.id) {
      throw new ForbiddenError('You can only delete your own loads');
    }

    await prisma.load.delete({
      where: { id },
    });
  }
}

export default new LoadsService();

