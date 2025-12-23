// Mock dependencies before requiring the controller
jest.mock('../../utils/users');
jest.mock('../../utils/tokenBlacklist');
jest.mock('bcrypt');
jest.mock('jsonwebtoken');

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { addUser, findUserByEmail, findUserByEmailOrUsername } = require('../../utils/users');
const { addToBlacklist } = require('../../utils/tokenBlacklist');

// Import controller after mocks are set up
const { signup, login, logout } = require('../../controllers/authController');

describe('Auth Controller', () => {
    let mockReq;
    let mockRes;

    beforeEach(() => {
        jest.clearAllMocks();

        mockReq = {
            body: {},
            headers: {}
        };

        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis()
        };
    });

    describe('signup', () => {
        const validSignupData = {
            username: 'testuser',
            email: 'test@example.com',
            password: 'password123',
            confirmPassword: 'password123',
            lastname: 'Doe',
            birthdate: '1990-01-15'
        };

        it('should create a new user successfully', async () => {
            mockReq.body = validSignupData;

            findUserByEmailOrUsername.mockResolvedValue(null);
            bcrypt.hash.mockResolvedValue('hashedPassword');
            addUser.mockResolvedValue({
                id: 1,
                username: 'testuser',
                email: 'test@example.com',
                lastname: 'Doe',
                birthdate: new Date('1990-01-15')
            });
            jwt.sign.mockReturnValue('mock-jwt-token');

            await signup(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(201);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'User created successfully',
                    token: 'mock-jwt-token',
                    user: expect.objectContaining({
                        id: 1,
                        username: 'testuser',
                        email: 'test@example.com'
                    })
                })
            );
        });

        it('should return 400 if required fields are missing', async () => {
            mockReq.body = { username: 'testuser' };

            await signup(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: 'Username, email, password, confirmPassword, lastname, and birthdate are required'
            });
        });

        it('should return 400 if passwords do not match', async () => {
            mockReq.body = {
                ...validSignupData,
                confirmPassword: 'differentPassword'
            };

            await signup(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: 'Passwords do not match'
            });
        });

        it('should return 400 if user is under 18', async () => {
            const today = new Date();
            const underageDate = new Date(today.getFullYear() - 17, today.getMonth(), today.getDate());

            mockReq.body = {
                ...validSignupData,
                birthdate: underageDate.toISOString().split('T')[0]
            };

            await signup(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: 'You must be at least 18 years old to register'
            });
        });

        it('should return 409 if user already exists', async () => {
            mockReq.body = validSignupData;

            findUserByEmailOrUsername.mockResolvedValue({
                id: 1,
                email: 'test@example.com'
            });

            await signup(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(409);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: 'User with this email or username already exists'
            });
        });

        it('should return 409 on Prisma unique constraint error', async () => {
            mockReq.body = validSignupData;

            findUserByEmailOrUsername.mockResolvedValue(null);
            bcrypt.hash.mockResolvedValue('hashedPassword');
            addUser.mockRejectedValue({ code: 'P2002' });

            await signup(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(409);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: 'User with this email or username already exists'
            });
        });

        it('should return 500 on unexpected error', async () => {
            mockReq.body = validSignupData;

            findUserByEmailOrUsername.mockRejectedValue(new Error('Database error'));

            await signup(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: 'Internal server error'
            });
        });
    });

    describe('login', () => {
        const validLoginData = {
            email: 'test@example.com',
            password: 'password123'
        };

        it('should login successfully with valid credentials', async () => {
            mockReq.body = validLoginData;

            findUserByEmail.mockResolvedValue({
                id: 1,
                username: 'testuser',
                email: 'test@example.com',
                password: 'hashedPassword',
                lastname: 'Doe',
                birthdate: new Date('1990-01-15')
            });
            bcrypt.compare.mockResolvedValue(true);
            jwt.sign.mockReturnValue('mock-jwt-token');

            await login(mockReq, mockRes);

            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Login successful',
                    token: 'mock-jwt-token',
                    user: expect.objectContaining({
                        id: 1,
                        username: 'testuser',
                        email: 'test@example.com'
                    })
                })
            );
        });

        it('should return 400 if email or password is missing', async () => {
            mockReq.body = { email: 'test@example.com' };

            await login(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: 'Email and password are required'
            });
        });

        it('should return 401 if user is not found', async () => {
            mockReq.body = validLoginData;

            findUserByEmail.mockResolvedValue(null);

            await login(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: 'Invalid email or password'
            });
        });

        it('should return 401 if password is incorrect', async () => {
            mockReq.body = validLoginData;

            findUserByEmail.mockResolvedValue({
                id: 1,
                email: 'test@example.com',
                password: 'hashedPassword'
            });
            bcrypt.compare.mockResolvedValue(false);

            await login(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: 'Invalid email or password'
            });
        });

        it('should return 500 on unexpected error', async () => {
            mockReq.body = validLoginData;

            findUserByEmail.mockRejectedValue(new Error('Database error'));

            await login(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: 'Internal server error'
            });
        });
    });

    describe('logout', () => {
        it('should logout successfully', async () => {
            mockReq.headers.authorization = 'Bearer valid-token';
            addToBlacklist.mockResolvedValue();

            await logout(mockReq, mockRes);

            expect(addToBlacklist).toHaveBeenCalledWith('valid-token');
            expect(mockRes.json).toHaveBeenCalledWith({
                message: 'Logout successful'
            });
        });

        it('should return 500 on error', async () => {
            mockReq.headers.authorization = 'Bearer valid-token';
            addToBlacklist.mockRejectedValue(new Error('Redis error'));

            await logout(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: 'Internal server error'
            });
        });
    });
});
