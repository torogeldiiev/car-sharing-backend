import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types/index';
import { sendSuccess, sendError } from '../utils/response';

export const startTrip = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.userType !== 'driver') {
      sendError(res, 'Only drivers can start trips', 403);
      return;
    }

    const { bookingId } = req.params;

    // Check if booking exists and is accepted
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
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
      sendError(res, 'You can only start trips for your vehicles', 403);
      return;
    }

    if (booking.status !== 'accepted') {
      sendError(res, 'Booking must be accepted before starting trip', 400);
      return;
    }

    // Check if trip already exists
    const existingTrip = await prisma.trip.findUnique({
      where: { bookingId },
    });

    if (existingTrip) {
      sendError(res, 'Trip already exists for this booking', 400);
      return;
    }

    // Create trip
    const trip = await prisma.trip.create({
      data: {
        bookingId,
        startTime: new Date(),
        status: 'in_progress',
        paymentStatus: 'pending',
      },
    });

    sendSuccess(res, trip, 'Trip started successfully', 201);
  } catch (error) {
    console.error('Start trip error:', error);
    sendError(res, 'Failed to start trip', 500);
  }
};

export const endTrip = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.userType !== 'driver') {
      sendError(res, 'Only drivers can end trips', 403);
      return;
    }

    const { id } = req.params;
    const { finalPrice, distanceKm, durationMinutes } = req.body;

    const trip = await prisma.trip.findUnique({
      where: { id },
      include: {
        booking: {
          include: {
            vehicle: {
              include: {
                driver: true,
              },
            },
          },
        },
      },
    });

    if (!trip) {
      sendError(res, 'Trip not found', 404);
      return;
    }

    // Check if trip belongs to driver's vehicle
    if (trip.booking.vehicle.driver.userId !== req.user.id) {
      sendError(res, 'You can only end trips for your vehicles', 403);
      return;
    }

    if (trip.status !== 'in_progress') {
      sendError(res, 'Trip is not in progress', 400);
      return;
    }

    // Update trip
    const updatedTrip = await prisma.trip.update({
      where: { id },
      data: {
        endTime: new Date(),
        status: 'completed',
        finalPrice: finalPrice ? parseFloat(finalPrice) : null,
        distanceKm: distanceKm ? parseFloat(distanceKm) : null,
        durationMinutes: durationMinutes ? parseInt(durationMinutes) : null,
      },
    });

    sendSuccess(res, updatedTrip, 'Trip ended successfully');
  } catch (error) {
    console.error('End trip error:', error);
    sendError(res, 'Failed to end trip', 500);
  }
};

export const getTrips = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      sendError(res, 'User not authenticated', 401);
      return;
    }

    let trips: Awaited<ReturnType<typeof prisma.trip.findMany>> = [];

    if (req.user.userType === 'rider') {
      // Get trips for rider's bookings
      const bookings = await prisma.booking.findMany({
        where: { riderId: req.user.id },
        select: { id: true },
      });

      trips = await prisma.trip.findMany({
        where: {
          bookingId: {
            in: bookings.map((b) => b.id),
          },
        },
        include: {
          booking: {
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
          },
        },
        orderBy: {
          startTime: 'desc',
        },
      });
    } else {
      // Get trips for driver's vehicles
      const driver = await prisma.driver.findUnique({
        where: { userId: req.user.id },
      });

      if (driver) {
        const vehicles = await prisma.vehicle.findMany({
          where: { driverId: driver.id },
          select: { id: true },
        });

        const bookings = await prisma.booking.findMany({
          where: {
            vehicleId: {
              in: vehicles.map((v) => v.id),
            },
          },
          select: { id: true },
        });

        trips = await prisma.trip.findMany({
          where: {
            bookingId: {
              in: bookings.map((b) => b.id),
            },
          },
          include: {
            booking: {
              include: {
                vehicle: true,
              },
            },
          },
          orderBy: {
            startTime: 'desc',
          },
        });
      } else {
        trips = [];
      }
    }

    sendSuccess(res, trips, 'Trips retrieved successfully');
  } catch (error) {
    console.error('Get trips error:', error);
    sendError(res, 'Failed to retrieve trips', 500);
  }
};

export const getTrip = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      sendError(res, 'User not authenticated', 401);
      return;
    }

    const { id } = req.params;

    const trip = await prisma.trip.findUnique({
      where: { id },
      include: {
        booking: {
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
        },
      },
    });

    if (!trip) {
      sendError(res, 'Trip not found', 404);
      return;
    }

    // Check if user has access
    const isRider = trip.booking.riderId === req.user.id;
    const isDriver = trip.booking.vehicle.driver.userId === req.user.id;

    if (!isRider && !isDriver) {
      sendError(res, 'Access denied', 403);
      return;
    }

    sendSuccess(res, trip, 'Trip retrieved successfully');
  } catch (error) {
    console.error('Get trip error:', error);
    sendError(res, 'Failed to retrieve trip', 500);
  }
};

export const updateLocation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.userType !== 'driver') {
      sendError(res, 'Only drivers can update location', 403);
      return;
    }

    const { id } = req.params;
    const { latitude, longitude } = req.body;

    const trip = await prisma.trip.findUnique({
      where: { id },
      include: {
        booking: {
          include: {
            vehicle: {
              include: {
                driver: true,
              },
            },
          },
        },
      },
    });

    if (!trip) {
      sendError(res, 'Trip not found', 404);
      return;
    }

    // Check if trip belongs to driver's vehicle
    if (trip.booking.vehicle.driver.userId !== req.user.id) {
      sendError(res, 'You can only update location for your trips', 403);
      return;
    }

    if (trip.status !== 'in_progress') {
      sendError(res, 'Trip is not in progress', 400);
      return;
    }

    // Update vehicle location
    await prisma.vehicle.update({
      where: { id: trip.booking.vehicleId },
      data: {
        currentLatitude: parseFloat(latitude),
        currentLongitude: parseFloat(longitude),
      },
    });

    sendSuccess(res, { latitude, longitude }, 'Location updated successfully');
  } catch (error) {
    console.error('Update location error:', error);
    sendError(res, 'Failed to update location', 500);
  }
};

