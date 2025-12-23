const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { StatusCodes } = require('http-status-codes');
const { addUser, findUserByEmail, findUserByEmailOrUsername } = require('../utils/users');
const { addToBlacklist } = require('../utils/tokenBlacklist');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Helper functions for signup
const validateSignupFields = (username, email, password, confirmPassword, lastname, birthdate) => {
  if (!username || !email || !password || !confirmPassword || !lastname || !birthdate) {
    return {
      isValid: false,
      error: 'Username, email, password, confirmPassword, lastname, and birthdate are required'
    };
  }
  return { isValid: true };
};

const validatePasswordMatch = (password, confirmPassword) => {
  if (password !== confirmPassword) {
    return {
      isValid: false,
      error: 'Passwords do not match'
    };
  }
  return { isValid: true };
};

const validateAge = (birthdate) => {
  const birthDate = new Date(birthdate);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  if (age < 18) {
    return {
      isValid: false,
      error: 'You must be at least 18 years old to register'
    };
  }
  return { isValid: true };
};

const checkUserExists = async (email, username) => {
  const existingUser = await findUserByEmailOrUsername(email, username);
  if (existingUser) {
    return {
      exists: true,
      error: 'User with this email or username already exists'
    };
  }
  return { exists: false };
};

const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10);
};

const createUser = async (userData) => {
  return await addUser(userData);
};

// Helper functions for login
const validateLoginFields = (email, password) => {
  if (!email || !password) {
    return {
      isValid: false,
      error: 'Email and password are required'
    };
  }
  return { isValid: true };
};

const findAndValidateUser = async (email) => {
  const user = await findUserByEmail(email);
  if (!user) {
    return {
      user: null,
      error: 'Invalid email or password'
    };
  }
  return { user };
};

const verifyPassword = async (password, hashedPassword) => {
  const isValid = await bcrypt.compare(password, hashedPassword);
  if (!isValid) {
    return {
      isValid: false,
      error: 'Invalid email or password'
    };
  }
  return { isValid: true };
};

// Shared helper functions
const generateToken = (userId, email) => {
  return jwt.sign(
    { userId, email },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
};

const formatUserResponse = (user) => {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    lastname: user.lastname,
    birthdate: user.birthdate
  };
};

const extractTokenFromHeader = (authHeader) => {
  return authHeader.substring(7); // Remove 'Bearer ' prefix
};

const handlePrismaError = (error) => {
  if (error.code === 'P2002') {
    return {
      isPrismaError: true,
      statusCode: StatusCodes.CONFLICT,
      error: 'User with this email or username already exists'
    };
  }
  return { isPrismaError: false };
};

const signup = async (req, res) => {
  try {
    const { username, email, password, confirmPassword, lastname, birthdate } = req.body;

    // Validate required fields
    const fieldsValidation = validateSignupFields(username, email, password, confirmPassword, lastname, birthdate);
    if (!fieldsValidation.isValid) {
      return res.status(StatusCodes.BAD_REQUEST).json({ error: fieldsValidation.error });
    }

    // Validate password match
    const passwordValidation = validatePasswordMatch(password, confirmPassword);
    if (!passwordValidation.isValid) {
      return res.status(StatusCodes.BAD_REQUEST).json({ error: passwordValidation.error });
    }

    // Validate age
    const ageValidation = validateAge(birthdate);
    if (!ageValidation.isValid) {
      return res.status(StatusCodes.BAD_REQUEST).json({ error: ageValidation.error });
    }

    // Check if user already exists
    const userExists = await checkUserExists(email, username);
    if (userExists.exists) {
      return res.status(StatusCodes.CONFLICT).json({ error: userExists.error });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await createUser({
      username,
      email,
      lastname,
      birthdate,
      password: hashedPassword
    });

    // Generate JWT token
    const token = generateToken(user.id, user.email);

    res.status(StatusCodes.CREATED).json({
      message: 'User created successfully',
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    console.error('Signup error:', error);
    
    // Handle Prisma unique constraint errors
    const prismaError = handlePrismaError(error);
    if (prismaError.isPrismaError) {
      return res.status(prismaError.statusCode).json({ error: prismaError.error });
    }
    
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: 'Internal server error' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    const fieldsValidation = validateLoginFields(email, password);
    if (!fieldsValidation.isValid) {
      return res.status(StatusCodes.BAD_REQUEST).json({ error: fieldsValidation.error });
    }

    // Find and validate user
    const userResult = await findAndValidateUser(email);
    if (!userResult.user) {
      return res.status(StatusCodes.UNAUTHORIZED).json({ error: userResult.error });
    }

    // Verify password
    const passwordValidation = await verifyPassword(password, userResult.user.password);
    if (!passwordValidation.isValid) {
      return res.status(StatusCodes.UNAUTHORIZED).json({ error: passwordValidation.error });
    }

    // Generate JWT token
    const token = generateToken(userResult.user.id, userResult.user.email);

    res.json({
      message: 'Login successful',
      token,
      user: formatUserResponse(userResult.user)
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: 'Internal server error' });
  }
};

const logout = async (req, res) => {
  try {
    // Get token from Authorization header (already validated by middleware)
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    // Add token to blacklist (now async)
    await addToBlacklist(token);

    res.json({
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: 'Internal server error' });
  }
};

module.exports = {
  signup,
  login,
  logout
};

