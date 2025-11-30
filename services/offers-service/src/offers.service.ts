import { PrismaClient, OfferStatus, LoadStatus } from '@prisma/client';
import { NotFoundError, BadRequestError, ForbiddenError, ConflictError } from '@freight-direct/shared';

const prisma = new PrismaClient();

export interface CreateOfferDto {
  loadId: string;
  rateOffered: number;
  message?: string;
}

class OffersService {
  async createOffer(userId: string, data: CreateOfferDto) {
    // Get carrier profile
    const carrierProfile = await prisma.carrierProfile.findUnique({
      where: { userId },
    });

    if (!carrierProfile) {
      throw new BadRequestError('Carrier profile not found');
    }

    // Get load
    const load = await prisma.load.findUnique({
      where: { id: data.loadId },
    });

    if (!load) {
      throw new NotFoundError('Load');
    }

    if (load.status !== LoadStatus.OPEN) {
      throw new BadRequestError('Load is not open for offers');
    }

    // Check if carrier already has an offer on this load
    const existingOffer = await prisma.offer.findUnique({
      where: {
        loadId_carrierId: {
          loadId: data.loadId,
          carrierId: carrierProfile.id,
        },
      },
    });

    if (existingOffer) {
      throw new ConflictError('You already have an offer on this load');
    }

    // Create offer
    const offer = await prisma.offer.create({
      data: {
        loadId: data.loadId,
        carrierId: carrierProfile.id,
        rateOffered: data.rateOffered,
        currentRate: data.rateOffered,
        message: data.message,
        negotiationHistory: [
          {
            actor: 'carrier',
            rate: data.rateOffered,
            message: data.message,
            timestamp: new Date().toISOString(),
          },
        ],
      },
      include: {
        load: true,
        carrier: {
          include: { user: true },
        },
      },
    });

    // Update load status
    await prisma.load.update({
      where: { id: data.loadId },
      data: { status: LoadStatus.OFFERS_RECEIVED },
    });

    return offer;
  }

  async getMyOffers(userId: string) {
    const carrierProfile = await prisma.carrierProfile.findUnique({
      where: { userId },
    });

    if (!carrierProfile) {
      return [];
    }

    return prisma.offer.findMany({
      where: { carrierId: carrierProfile.id },
      include: {
        load: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOffersByLoad(loadId: string) {
    return prisma.offer.findMany({
      where: { loadId },
      include: {
        carrier: {
          include: { user: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOfferById(id: string) {
    const offer = await prisma.offer.findUnique({
      where: { id },
      include: {
        load: true,
        carrier: {
          include: { user: true },
        },
      },
    });

    if (!offer) {
      throw new NotFoundError('Offer');
    }

    return offer;
  }

  async counterOffer(id: string, userId: string, newRate: number, message?: string) {
    const offer = await this.getOfferById(id);

    // Verify user is shipper of the load
    const shipperProfile = await prisma.shipperProfile.findUnique({
      where: { userId },
    });

    if (!shipperProfile || offer.load.shipperId !== shipperProfile.id) {
      throw new ForbiddenError('Only the shipper can counter this offer');
    }

    if (offer.status !== OfferStatus.PENDING) {
      throw new BadRequestError('Can only counter pending offers');
    }

    // Update offer
    const history = offer.negotiationHistory as any[];
    history.push({
      actor: 'shipper',
      rate: newRate,
      message,
      timestamp: new Date().toISOString(),
    });

    return prisma.offer.update({
      where: { id },
      data: {
        currentRate: newRate,
        status: OfferStatus.COUNTERED,
        negotiationHistory: history,
      },
      include: {
        load: true,
        carrier: {
          include: { user: true },
        },
      },
    });
  }

  async acceptOffer(id: string, userId: string) {
    const offer = await this.getOfferById(id);

    // Verify user is shipper of the load
    const shipperProfile = await prisma.shipperProfile.findUnique({
      where: { userId },
    });

    if (!shipperProfile || offer.load.shipperId !== shipperProfile.id) {
      throw new ForbiddenError('Only the shipper can accept this offer');
    }

    if (offer.status !== OfferStatus.PENDING && offer.status !== OfferStatus.COUNTERED) {
      throw new BadRequestError('Can only accept pending or countered offers');
    }

    // Use transaction to ensure atomicity
    return prisma.$transaction(async (tx: any) => {
      // Accept this offer
      const acceptedOffer = await tx.offer.update({
        where: { id },
        data: { status: OfferStatus.ACCEPTED },
        include: {
          load: true,
          carrier: {
            include: { user: true },
          },
        },
      });

      // Reject all other offers on this load
      await tx.offer.updateMany({
        where: {
          loadId: offer.loadId,
          id: { not: id },
          status: { in: [OfferStatus.PENDING, OfferStatus.COUNTERED] },
        },
        data: { status: OfferStatus.REJECTED },
      });

      // Update load status
      await tx.load.update({
        where: { id: offer.loadId },
        data: { status: LoadStatus.AWARDED },
      });

      // Create contract
      await tx.contract.create({
        data: {
          loadId: offer.loadId,
          offerId: id,
          agreedRate: acceptedOffer.currentRate,
        },
      });

      return acceptedOffer;
    });
  }

  async rejectOffer(id: string, userId: string) {
    const offer = await this.getOfferById(id);

    // Verify user is shipper of the load
    const shipperProfile = await prisma.shipperProfile.findUnique({
      where: { userId },
    });

    if (!shipperProfile || offer.load.shipperId !== shipperProfile.id) {
      throw new ForbiddenError('Only the shipper can reject this offer');
    }

    return prisma.offer.update({
      where: { id },
      data: { status: OfferStatus.REJECTED },
    });
  }

  async withdrawOffer(id: string, userId: string) {
    const offer = await this.getOfferById(id);

    // Verify user is carrier who made the offer
    const carrierProfile = await prisma.carrierProfile.findUnique({
      where: { userId },
    });

    if (!carrierProfile || offer.carrierId !== carrierProfile.id) {
      throw new ForbiddenError('You can only withdraw your own offers');
    }

    if (offer.status === OfferStatus.ACCEPTED) {
      throw new BadRequestError('Cannot withdraw accepted offers');
    }

    return prisma.offer.update({
      where: { id },
      data: { status: OfferStatus.WITHDRAWN },
    });
  }
}

export default new OffersService();

