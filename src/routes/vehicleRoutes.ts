import { Router } from 'express';
import {
  getVehicles,
  getVehicle,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  toggleAvailability,
} from '../controllers/vehicleController';
import { authenticate, requireDriver } from '../middleware/auth';

const router = Router();

// Public route - get available vehicles
router.get('/', getVehicles);

// Get single vehicle
router.get('/:id', getVehicle);

// All routes below require authentication
router.use(authenticate);

// Driver-only routes
router.post('/', requireDriver, createVehicle);
router.put('/:id', requireDriver, updateVehicle);
router.delete('/:id', requireDriver, deleteVehicle);
router.put('/:id/availability', requireDriver, toggleAvailability);

export default router;

