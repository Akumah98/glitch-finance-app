import { Router, Request, Response } from 'express';
import * as bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/user.model';
import { auth } from '../middleware/auth.middleware';

const router = Router();

// Registration route
router.post('/register', async (req: Request, res: Response) => {
  console.log('Registration request body:', req.body);
  
  try {
    const { email, password, firstName, lastName } = req.body;

    // Check if user already exists using the model's static method
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      console.log(`Registration failed: Email ${email} already in use`);
      return res.status(409).json({ 
        success: false,
        message: 'Email already in use.',
        field: 'email'
      });
    }

    // Hash the password
    const passwordHash = await bcrypt.hash(password, 12);
    
    // Create new user
    const newUser = new User({ 
      email: email.toLowerCase().trim(),
      passwordHash,
      firstName: firstName.trim(),
      lastName: lastName.trim()
    });
    
    // Save the user to the database
    const savedUser = await newUser.save();
    console.log('User registered successfully:', { 
      email: savedUser.email,
      userId: savedUser._id 
    });
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: savedUser._id },
      process.env.JWT_SECRET as string,
      { expiresIn: '1d' }
    );
    
    // Return success response with user data (excluding password hash)
    const userResponse = savedUser.toObject();
    res.status(201).json({ 
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: userResponse._id,
        email: userResponse.email,
        firstName: userResponse.firstName,
        lastName: userResponse.lastName
      }
    });
    
  } catch (error: unknown) {
    console.error('Registration error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    res.status(500).json({ 
      message: 'Server error during registration.',
      error: errorMessage
    });
  }
});

// Login route
router.post('/login', async (req: Request, res: Response) => {
  console.log('Login request body:', req.body);
  
  try {
    const { email, password } = req.body;
    
    // Validate input
    if (!email || !password) {
      return res.status(400).json({ 
        success: false,
        message: 'Email and password are required.',
        field: !email ? 'email' : 'password'
      });
    }

    console.log('Looking for user with email:', email);
    
    // Find user by email using the static method
    const user = await User.findByEmail(email.toLowerCase().trim());
    
    // Check if user exists
    if (!user) {
      console.log(`Login failed: No user found with email ${email}`);
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password.',
        field: 'email'
      });
    }

    console.log('User found, comparing password...');
    
    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      console.log(`Login failed: Invalid password for user ${email}`);
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password.',
        field: 'password'
      });
    }

    console.log('Password valid, generating token...');
    
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is not defined in environment variables');
      throw new Error('Server configuration error');
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );
    
    console.log('Token generated successfully');

    // Get user data without sensitive information
    const userResponse = user.toObject();
    
    console.log(`User logged in successfully: ${user.email}`);
    
    // Return success response with user data and token
    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: userResponse._id,
        email: userResponse.email,
        firstName: userResponse.firstName,
        lastName: userResponse.lastName
      }
    });
    
  } catch (error: unknown) {
    console.error('Login error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    res.status(500).json({ 
      success: false,
      message: 'Server error during login.',
      error: errorMessage 
    });
  }
});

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

// Logout route
router.post('/logout', auth, async (req: Request, res: Response) => {
  try {
    // In a real application, you might want to invalidate the token here
    // This could be done by adding it to a blacklist in your database or cache
    // For now, we'll just return success since the client will remove the token
    
    res.status(200).json({
      success: true,
      message: 'Logout successful',
      user: null
    });
  } catch (error: unknown) {
    console.error('Logout error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    res.status(500).json({
      success: false,
      message: 'Server error during logout',
      error: errorMessage
    });
  }
});

// Get current user route
router.get('/me', auth, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated'
      });
    }

    res.status(200).json({
      success: true,
      user: req.user
    });
  } catch (error: unknown) {
    console.error('Get current user error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user data',
      error: errorMessage
    });
  }
});

export default router;