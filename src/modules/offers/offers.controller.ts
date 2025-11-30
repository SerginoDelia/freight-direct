import { Request, Response, NextFunction } from 'express';
import offersService from './offers.service';

class OffersController {
  async createOffer(req: Request, res: Response, next: NextFunction) {
    try {
      const offer = await offersService.createOffer(req.user!.id, req.body);
      
      res.status(201).json({
        success: true,
        data: offer,
        message: 'Offer submitted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async getMyOffers(req: Request, res: Response, next: NextFunction) {
    try {
      const offers = await offersService.getMyOffers(req.user!.id);
      
      res.status(200).json({
        success: true,
        data: offers,
      });
    } catch (error) {
      next(error);
    }
  }

  async getOffersByLoad(req: Request, res: Response, next: NextFunction) {
    try {
      const offers = await offersService.getOffersByLoad(req.params.loadId);
      
      res.status(200).json({
        success: true,
        data: offers,
      });
    } catch (error) {
      next(error);
    }
  }

  async getOfferById(req: Request, res: Response, next: NextFunction) {
    try {
      const offer = await offersService.getOfferById(req.params.id);
      
      res.status(200).json({
        success: true,
        data: offer,
      });
    } catch (error) {
      next(error);
    }
  }

  async counterOffer(req: Request, res: Response, next: NextFunction) {
    try {
      const { newRate, message } = req.body;
      const offer = await offersService.counterOffer(req.params.id, req.user!.id, newRate, message);
      
      res.status(200).json({
        success: true,
        data: offer,
        message: 'Counter offer sent',
      });
    } catch (error) {
      next(error);
    }
  }

  async acceptOffer(req: Request, res: Response, next: NextFunction) {
    try {
      const offer = await offersService.acceptOffer(req.params.id, req.user!.id);
      
      res.status(200).json({
        success: true,
        data: offer,
        message: 'Offer accepted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async rejectOffer(req: Request, res: Response, next: NextFunction) {
    try {
      const offer = await offersService.rejectOffer(req.params.id, req.user!.id);
      
      res.status(200).json({
        success: true,
        data: offer,
        message: 'Offer rejected',
      });
    } catch (error) {
      next(error);
    }
  }

  async withdrawOffer(req: Request, res: Response, next: NextFunction) {
    try {
      const offer = await offersService.withdrawOffer(req.params.id, req.user!.id);
      
      res.status(200).json({
        success: true,
        data: offer,
        message: 'Offer withdrawn',
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new OffersController();

