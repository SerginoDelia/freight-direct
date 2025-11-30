import { Response, NextFunction } from 'express';
import { AuthRequest } from '@freight-direct/shared';
import loadsService from './loads.service';

class LoadsController {
  async createLoad(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const load = await loadsService.createLoad(req.user!.id, req.body);
      
      res.status(201).json({
        success: true,
        data: load,
        message: 'Load created successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async getLoads(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await loadsService.getLoads(req.query as any);
      
      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getMyLoads(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const loads = await loadsService.getMyLoads(req.user!.id);
      
      res.status(200).json({
        success: true,
        data: loads,
      });
    } catch (error) {
      next(error);
    }
  }

  async getLoadById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const load = await loadsService.getLoadById(req.params.id);
      
      res.status(200).json({
        success: true,
        data: load,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateLoad(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const load = await loadsService.updateLoad(req.params.id, req.user!.id, req.body);
      
      res.status(200).json({
        success: true,
        data: load,
        message: 'Load updated successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteLoad(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await loadsService.deleteLoad(req.params.id, req.user!.id);
      
      res.status(200).json({
        success: true,
        message: 'Load deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new LoadsController();

