import { Router } from 'express';
import {
  startTrip,
  endTrip,
  getTrips,
  getTrip,
  updateLocation,
} from '../controllers/tripController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.post('/:bookingId/start', startTrip);
router.post('/:id/end', endTrip);
router.get('/', getTrips);
router.get('/:id', getTrip);
router.put('/:id/location', updateLocation);

export default router;

