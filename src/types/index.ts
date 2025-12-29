import { Request } from 'express';
import { JwtPayload } from 'jsonwebtoken';

// Extend Express Request to include user
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    userType: 'driver' | 'rider';
  };
}

export interface JWTPayload extends JwtPayload {
  id: string;
  email: string;
  userType: 'driver' | 'rider';
}

// User types
export type UserType = 'driver' | 'rider';

// Booking status
export type BookingStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled';

// Trip status
export type TripStatus = 'in_progress' | 'completed' | 'cancelled';

// Payment status
export type PaymentStatus = 'pending' | 'paid' | 'refunded';

