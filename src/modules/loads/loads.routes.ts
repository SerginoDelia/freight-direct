import { Router } from 'express';
import loadsController from './loads.controller';
import { validate } from '@shared/middleware/validate';
import { authenticate, authorize } from '@shared/middleware/auth';
import { createLoadSchema, updateLoadSchema } from './loads.validation';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/v1/loads
 * @desc    Get all loads (with filters)
 * @access  Private
 */
router.get('/', loadsController.getLoads);

/**
 * @route   GET /api/v1/loads/my
 * @desc    Get my loads (shipper)
 * @access  Private (Shipper)
 */
router.get('/my', authorize('SHIPPER'), loadsController.getMyLoads);

/**
 * @route   GET /api/v1/loads/:id
 * @desc    Get load by ID
 * @access  Private
 */
router.get('/:id', loadsController.getLoadById);

/**
 * @route   POST /api/v1/loads
 * @desc    Create new load
 * @access  Private (Shipper)
 */
router.post(
  '/',
  authorize('SHIPPER'),
  validate(createLoadSchema),
  loadsController.createLoad
);

/**
 * @route   PATCH /api/v1/loads/:id
 * @desc    Update load
 * @access  Private (Shipper - own loads only)
 */
router.patch(
  '/:id',
  authorize('SHIPPER'),
  validate(updateLoadSchema),
  loadsController.updateLoad
);

/**
 * @route   DELETE /api/v1/loads/:id
 * @desc    Delete load
 * @access  Private (Shipper - own loads only)
 */
router.delete('/:id', authorize('SHIPPER'), loadsController.deleteLoad);

export default router;

