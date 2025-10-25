import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Document } from 'mongoose';
import User from '../models/user.model';

// Define the user document interface
interface IUserDocument extends Document {
  _id: any;
  email: string;
  firstName: string;
  lastName: string;
  password?: string;
  comparePassword?(candidatePassword: string): Promise<boolean>;
}

// Extend the Express Request type to include the user property
declare global {
  namespace Express {
    interface Request {
      user?: {
        _id: string;
        email: string;
        firstName: string;
        lastName: string;
      };
    }
  }
}

export const auth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Get token from Authorization header
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret') as { userId?: string; _id?: string };

    const userId = decoded.userId || decoded._id;

    if (!userId) {
      return res.status(401).json({ message: 'Invalid token payload' });
    }

    // Find user by ID from token
    const user = await User.findById(userId).select('-password') as IUserDocument;
    
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    // Convert to plain object and explicitly type it
    const userObj = user.toObject();
    
    // Add user to request object with proper typing
    req.user = {
      _id: userObj._id.toString(),
      email: userObj.email,
      firstName: userObj.firstName,
      lastName: userObj.lastName
    };

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(401).json({ message: 'Token is not valid' });
  }
};
