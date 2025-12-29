import { Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import prisma from '../config/database';
import config from '../config/env';
import { AuthRequest } from '../types/index';
import { sendSuccess, sendError } from '../utils/response';
import { CustomError } from '../middleware/errorHandler';

export const register = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { email, password, name, phone, userType } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      sendError(res, 'User with this email already exists', 409);
      return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phone,
        userType,
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        userType: true,
        createdAt: true,
      },
    });

    // Create driver profile if userType is driver
    if (userType === 'driver') {
      await prisma.driver.create({
        data: {
          userId: user.id,
          verificationStatus: 'pending',
        },
      });
    }

    // Generate JWT token
    const payload = {
      id: user.id,
      email: user.email,
      userType: user.userType,
    };
    const secret = config.jwt.secret;
    const options = {
      expiresIn: config.jwt.expiresIn,
    } as SignOptions;
    const token = jwt.sign(payload, secret, options);

    sendSuccess(res, { user, token }, 'User registered successfully', 201);
  } catch (error) {
    console.error('Register error:', error);
    sendError(res, 'Registration failed', 500);
  }
};

export const login = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      sendError(res, 'Invalid email or password', 401);
      return;
    }

    // Check password
    const isPasswordValid  = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      sendError(res, 'Invalid email or password', 401);
      return;
    }

    // Generate JWT token
    const payload = {
      id: user.id,
      email: user.email,
      userType: user.userType,
    };
    const secret = config.jwt.secret;
    const options = {
      expiresIn: config.jwt.expiresIn,
    } as SignOptions;
    const token = jwt.sign(payload, secret, options);

    // Return user data (without password)
    const { password: _, ...userWithoutPassword } = user;

    sendSuccess(res, { user: userWithoutPassword, token }, 'Login successful');
  } catch (error) {
    console.error('Login error:', error);
    sendError(res, 'Login failed', 500);
  }
};

