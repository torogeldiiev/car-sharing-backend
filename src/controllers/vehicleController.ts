import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types/index';
import { sendSuccess, sendError } from '../utils/response';

export const getVehicles = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { available, driverId } = req.query;

    const where: Record<string, unknown> = {};

    if (available === 'true') {
      where.isAvailable = true;
    }

    if (driverId) {
      where.driverId = driverId;
    }

    const vehicles = await prisma.vehicle.findMany({
      where,
      include: {
        driver: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    sendSuccess(res, vehicles, 'Vehicles retrieved successfully');
  } catch (error) {
    console.error('Get vehicles error:', error);
    sendError(res, 'Failed to retrieve vehicles', 500);
  }
};

export const getVehicle = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      include: {
        driver: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
      },
    });

    if (!vehicle) {
      sendError(res, 'Vehicle not found', 404);
      return;
    }

    sendSuccess(res, vehicle, 'Vehicle retrieved successfully');
  } catch (error) {
    console.error('Get vehicle error:', error);
    sendError(res, 'Failed to retrieve vehicle', 500);
  }
};

export const createVehicle = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.userType !== 'driver') {
      sendError(res, 'Only drivers can create vehicles', 403);
      return;
    }

    // Get driver profile
    const driver = await prisma.driver.findUnique({
      where: { userId: req.user.id },
    });

    if (!driver) {
      sendError(res, 'Driver profile not found', 404);
      return;
    }

    const {
      make,
      model,
      year,
      color,
      licensePlate,
      vehicleType,
      seats,
      fuelType,
      photos,
      hourlyRate,
      dailyRate,
    } = req.body;

    const vehicle = await prisma.vehicle.create({
      data: {
        driverId: driver.id,
        make,
        model,
        year: parseInt(year),
        color,
        licensePlate,
        vehicleType,
        seats: parseInt(seats),
        fuelType,
        photos: photos || [],
        hourlyRate: parseFloat(hourlyRate),
        dailyRate: parseFloat(dailyRate),
        isAvailable: true,
      },
    });

    sendSuccess(res, vehicle, 'Vehicle created successfully', 201);
  } catch (error) {
    console.error('Create vehicle error:', error);
    sendError(res, 'Failed to create vehicle', 500);
  }
};

export const updateVehicle = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.userType !== 'driver') {
      sendError(res, 'Only drivers can update vehicles', 403);
      return;
    }

    const { id } = req.params;

    // Check if vehicle belongs to the driver
    const driver = await prisma.driver.findUnique({
      where: { userId: req.user.id },
    });

    if (!driver) {
      sendError(res, 'Driver profile not found', 404);
      return;
    }

    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
    });

    if (!vehicle) {
      sendError(res, 'Vehicle not found', 404);
      return;
    }

    if (vehicle.driverId !== driver.id) {
      sendError(res, 'You can only update your own vehicles', 403);
      return;
    }

    const updateData: Record<string, unknown> = {};

    const allowedFields = [
      'make',
      'model',
      'year',
      'color',
      'licensePlate',
      'vehicleType',
      'seats',
      'fuelType',
      'photos',
      'hourlyRate',
      'dailyRate',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === 'year' || field === 'seats') {
          updateData[field] = parseInt(req.body[field]);
        } else if (field === 'hourlyRate' || field === 'dailyRate') {
          updateData[field] = parseFloat(req.body[field]);
        } else {
          updateData[field] = req.body[field];
        }
      }
    });

    const updatedVehicle = await prisma.vehicle.update({
      where: { id },
      data: updateData,
    });

    sendSuccess(res, updatedVehicle, 'Vehicle updated successfully');
  } catch (error) {
    console.error('Update vehicle error:', error);
    sendError(res, 'Failed to update vehicle', 500);
  }
};

export const deleteVehicle = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.userType !== 'driver') {
      sendError(res, 'Only drivers can delete vehicles', 403);
      return;
    }

    const { id } = req.params;

    // Check if vehicle belongs to the driver
    const driver = await prisma.driver.findUnique({
      where: { userId: req.user.id },
    });

    if (!driver) {
      sendError(res, 'Driver profile not found', 404);
      return;
    }

    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
    });

    if (!vehicle) {
      sendError(res, 'Vehicle not found', 404);
      return;
    }

    if (vehicle.driverId !== driver.id) {
      sendError(res, 'You can only delete your own vehicles', 403);
      return;
    }

    await prisma.vehicle.delete({
      where: { id },
    });

    sendSuccess(res, null, 'Vehicle deleted successfully');
  } catch (error) {
    console.error('Delete vehicle error:', error);
    sendError(res, 'Failed to delete vehicle', 500);
  }
};

export const toggleAvailability = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user || req.user.userType !== 'driver') {
      sendError(res, 'Only drivers can toggle availability', 403);
      return;
    }

    const { id } = req.params;

    // Check if vehicle belongs to the driver
    const driver = await prisma.driver.findUnique({
      where: { userId: req.user.id },
    });

    if (!driver) {
      sendError(res, 'Driver profile not found', 404);
      return;
    }

    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
    });

    if (!vehicle) {
      sendError(res, 'Vehicle not found', 404);
      return;
    }

    if (vehicle.driverId !== driver.id) {
      sendError(res, 'You can only update your own vehicles', 403);
      return;
    }

    const updatedVehicle = await prisma.vehicle.update({
      where: { id },
      data: {
        isAvailable: !vehicle.isAvailable,
      },
    });

    sendSuccess(res, updatedVehicle, 'Vehicle availability updated successfully');
  } catch (error) {
    console.error('Toggle availability error:', error);
    sendError(res, 'Failed to update availability', 500);
  }
};

