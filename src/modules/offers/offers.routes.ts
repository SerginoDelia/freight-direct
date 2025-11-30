import { Router } from 'express';
import offersController from './offers.controller';
import { validate } from '@shared/middleware/validate';
import { authenticate, authorize } from '@shared/middleware/auth';
import { createOfferSchema, counterOfferSchema } from './offers.validation';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/v1/offers/my
 * @desc    Get my offers (carrier)
 * @access  Private (Carrier)
 */
router.get('/my', authorize('CARRIER'), offersController.getMyOffers);

/**
 * @route   GET /api/v1/offers/load/:loadId
 * @desc    Get offers for a load
 * @access  Private (Shipper)
 */
router.get('/load/:loadId', authorize('SHIPPER'), offersController.getOffersByLoad);

/**
 * @route   GET /api/v1/offers/:id
 * @desc    Get offer by ID
 * @access  Private
 */
router.get('/:id', offersController.getOfferById);

/**
 * @route   POST /api/v1/offers
 * @desc    Create new offer
 * @access  Private (Carrier)
 */
router.post(
  '/',
  authorize('CARRIER'),
  validate(createOfferSchema),
  offersController.createOffer
);

/**
 * @route   POST /api/v1/offers/:id/counter
 * @desc    Counter an offer
 * @access  Private (Shipper)
 */
router.post(
  '/:id/counter',
  authorize('SHIPPER'),
  validate(counterOfferSchema),
  offersController.counterOffer
);

/**
 * @route   POST /api/v1/offers/:id/accept
 * @desc    Accept an offer
 * @access  Private (Shipper)
 */
router.post('/:id/accept', authorize('SHIPPER'), offersController.acceptOffer);

/**
 * @route   POST /api/v1/offers/:id/reject
 * @desc    Reject an offer
 * @access  Private (Shipper)
 */
router.post('/:id/reject', authorize('SHIPPER'), offersController.rejectOffer);

/**
 * @route   POST /api/v1/offers/:id/withdraw
 * @desc    Withdraw an offer
 * @access  Private (Carrier)
 */
router.post('/:id/withdraw', authorize('CARRIER'), offersController.withdrawOffer);

export default router;

