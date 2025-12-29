import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types/index';
import { sendSuccess, sendError } from '../utils/response';

export const createBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      sendError(res, 'User not authenticated', 401);
      return;
    }

    const { vehicleId, pickupLocation, endLocation, date, time, duration } = req.body;

    // Check if vehicle exists and is available
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
    });

    if (!vehicle) {
      sendError(res, 'Vehicle not found', 404);
      return;
    }

    if (!vehicle.isAvailable) {
      sendError(res, 'Vehicle is not available', 400);
      return;
    }

    // Create booking
    const booking = await prisma.booking.create({
      data: {
        riderId: req.user.id,
        vehicleId,
        pickupLocation,
        endLocation,
        date: new Date(date),
        time,
        duration: parseInt(duration),
        status: 'pending',
      },
      include: {
        vehicle: {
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
        },
      },
    });

    sendSuccess(res, booking, 'Booking created successfully', 201);
  } catch (error) {
    console.error('Create booking error:', error);
    sendError(res, 'Failed to create booking', 500);
  }
};

export const getBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      sendError(res, 'User not authenticated', 401);
      return;
    }

    const where: Record<string, unknown> = {};

    if (req.user.userType === 'rider') {
      where.riderId = req.user.id;
    } else if (req.user.userType === 'driver') {
      // Get driver's vehicles and find bookings for those vehicles
      const driver = await prisma.driver.findUnique({
        where: { userId: req.user.id },
      });

      if (driver) {
        const vehicles = await prisma.vehicle.findMany({
          where: { driverId: driver.id },
          select: { id: true },
        });

        where.vehicleId = {
          in: vehicles.map((v) => v.id),
        };
      }
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        vehicle: {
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
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    sendSuccess(res, bookings, 'Bookings retrieved successfully');
  } catch (error) {
    console.error('Get bookings error:', error);
    sendError(res, 'Failed to retrieve bookings', 500);
  }
};

export const getBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      sendError(res, 'User not authenticated', 401);
      return;
    }

    const { id } = req.params;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        vehicle: {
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
        },
      },
    });

    if (!booking) {
      sendError(res, 'Booking not found', 404);
      return;
    }

    // Check if user has access to this booking
    if (
      booking.riderId !== req.user.id &&
      booking.vehicle.driver.userId !== req.user.id
    ) {
      sendError(res, 'Access denied', 403);
      return;
    }

    sendSuccess(res, booking, 'Booking retrieved successfully');
  } catch (error) {
    console.error('Get booking error:', error);
    sendError(res, 'Failed to retrieve booking', 500);
  }
};

export const acceptBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.userType !== 'driver') {
      sendError(res, 'Only drivers can accept bookings', 403);
      return;
    }

    const { id } = req.params;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        vehicle: {
          include: {
            driver: true,
          },
        },
      },
    });

    if (!booking) {
      sendError(res, 'Booking not found', 404);
      return;
    }

    // Check if booking belongs to driver's vehicle
    if (booking.vehicle.driver.userId !== req.user.id) {
      sendError(res, 'You can only accept bookings for your vehicles', 403);
      return;
    }

    if (booking.status !== 'pending') {
      sendError(res, 'Booking is not pending', 400);
      return;
    }

    const updatedBooking = await prisma.booking.update({
      where: { id },
      data: {
        status: 'accepted',
      },
    });

    sendSuccess(res, updatedBooking, 'Booking accepted successfully');
  } catch (error) {
    console.error('Accept booking error:', error);
    sendError(res, 'Failed to accept booking', 500);
  }
};

export const rejectBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.userType !== 'driver') {
      sendError(res, 'Only drivers can reject bookings', 403);
      return;
    }

    const { id } = req.params;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        vehicle: {
          include: {
            driver: true,
          },
        },
      },
    });

    if (!booking) {
      sendError(res, 'Booking not found', 404);
      return;
    }

    // Check if booking belongs to driver's vehicle
    if (booking.vehicle.driver.userId !== req.user.id) {
      sendError(res, 'You can only reject bookings for your vehicles', 403);
      return;
    }

    if (booking.status !== 'pending') {
      sendError(res, 'Booking is not pending', 400);
      return;
    }

    const updatedBooking = await prisma.booking.update({
      where: { id },
      data: {
        status: 'rejected',
      },
    });

    sendSuccess(res, updatedBooking, 'Booking rejected');
  } catch (error) {
    console.error('Reject booking error:', error);
    sendError(res, 'Failed to reject booking', 500);
  }
};

export const cancelBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      sendError(res, 'User not authenticated', 401);
      return;
    }

    const { id } = req.params;

    const booking = await prisma.booking.findUnique({
      where: { id },
    });

    if (!booking) {
      sendError(res, 'Booking not found', 404);
      return;
    }

    // Check if user has permission to cancel
    if (booking.riderId !== req.user.id) {
      sendError(res, 'You can only cancel your own bookings', 403);
      return;
    }

    if (booking.status === 'cancelled') {
      sendError(res, 'Booking is already cancelled', 400);
      return;
    }

    const updatedBooking = await prisma.booking.update({
      where: { id },
      data: {
        status: 'cancelled',
      },
    });

    sendSuccess(res, updatedBooking, 'Booking cancelled successfully');
  } catch (error) {
    console.error('Cancel booking error:', error);
    sendError(res, 'Failed to cancel booking', 500);
  }
};

