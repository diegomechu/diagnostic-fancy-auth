const request = require('supertest');

// Mock dependencies before requiring app
jest.mock('../../utils/prisma', () => ({
    user: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn()
    }
}));

jest.mock('../../utils/redis', () => ({
    setex: jest.fn().mockResolvedValue('OK'),
    get: jest.fn().mockResolvedValue(null),
    on: jest.fn()
}));

const app = require('../../app');
const prisma = require('../../utils/prisma');
const redis = require('../../utils/redis');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

describe('Auth Routes Integration Tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /health', () => {
        it('should return health status', async () => {
            const response = await request(app).get('/health');

            expect(response.status).toBe(200);
            expect(response.body).toEqual({ status: 'ok' });
        });
    });

    describe('POST /auth/signup', () => {
        const validUser = {
            username: 'testuser',
            email: 'test@example.com',
            password: 'password123',
            confirmPassword: 'password123',
            lastname: 'Doe',
            birthdate: '1990-01-15'
        };

        it('should create a new user', async () => {
            prisma.user.findFirst.mockResolvedValue(null);
            prisma.user.create.mockResolvedValue({
                id: 1,
                username: 'testuser',
                email: 'test@example.com',
                lastname: 'Doe',
                birthdate: new Date('1990-01-15')
            });

            const response = await request(app)
                .post('/auth/signup')
                .send(validUser);

            expect(response.status).toBe(201);
            expect(response.body.message).toBe('User created successfully');
            expect(response.body.token).toBeDefined();
            expect(response.body.user.email).toBe('test@example.com');
        });

        it('should return 400 for missing fields', async () => {
            const response = await request(app)
                .post('/auth/signup')
                .send({ username: 'test' });

            expect(response.status).toBe(400);
            expect(response.body.error).toContain('required');
        });

        it('should return 400 for password mismatch', async () => {
            const response = await request(app)
                .post('/auth/signup')
                .send({
                    ...validUser,
                    confirmPassword: 'different'
                });

            expect(response.status).toBe(400);
            expect(response.body.error).toBe('Passwords do not match');
        });

        it('should return 400 for underage users', async () => {
            const today = new Date();
            const underageDate = new Date(today.getFullYear() - 17, today.getMonth(), today.getDate());

            const response = await request(app)
                .post('/auth/signup')
                .send({
                    ...validUser,
                    birthdate: underageDate.toISOString().split('T')[0]
                });

            expect(response.status).toBe(400);
            expect(response.body.error).toBe('You must be at least 18 years old to register');
        });

        it('should return 409 for existing user', async () => {
            prisma.user.findFirst.mockResolvedValue({
                id: 1,
                email: 'test@example.com'
            });

            const response = await request(app)
                .post('/auth/signup')
                .send(validUser);

            expect(response.status).toBe(409);
            expect(response.body.error).toBe('User with this email or username already exists');
        });
    });

    describe('POST /auth/login', () => {
        const loginCredentials = {
            email: 'test@example.com',
            password: 'password123'
        };

        it('should login successfully with valid credentials', async () => {
            const hashedPassword = await bcrypt.hash('password123', 10);

            prisma.user.findUnique.mockResolvedValue({
                id: 1,
                username: 'testuser',
                email: 'test@example.com',
                password: hashedPassword,
                lastname: 'Doe',
                birthdate: new Date('1990-01-15')
            });

            const response = await request(app)
                .post('/auth/login')
                .send(loginCredentials);

            expect(response.status).toBe(200);
            expect(response.body.message).toBe('Login successful');
            expect(response.body.token).toBeDefined();
            expect(response.body.user.email).toBe('test@example.com');
        });

        it('should return 400 for missing credentials', async () => {
            const response = await request(app)
                .post('/auth/login')
                .send({ email: 'test@example.com' });

            expect(response.status).toBe(400);
            expect(response.body.error).toBe('Email and password are required');
        });

        it('should return 401 for invalid email', async () => {
            prisma.user.findUnique.mockResolvedValue(null);

            const response = await request(app)
                .post('/auth/login')
                .send(loginCredentials);

            expect(response.status).toBe(401);
            expect(response.body.error).toBe('Invalid email or password');
        });

        it('should return 401 for wrong password', async () => {
            const hashedPassword = await bcrypt.hash('differentpassword', 10);

            prisma.user.findUnique.mockResolvedValue({
                id: 1,
                email: 'test@example.com',
                password: hashedPassword
            });

            const response = await request(app)
                .post('/auth/login')
                .send(loginCredentials);

            expect(response.status).toBe(401);
            expect(response.body.error).toBe('Invalid email or password');
        });
    });

    describe('POST /auth/logout', () => {
        it('should logout successfully with valid token', async () => {
            const token = jwt.sign(
                { userId: 1, email: 'test@example.com' },
                process.env.JWT_SECRET || 'your-secret-key-change-in-production',
                { expiresIn: '24h' }
            );

            redis.get.mockResolvedValue(null); // Token not blacklisted
            redis.setex.mockResolvedValue('OK');

            const response = await request(app)
                .post('/auth/logout')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(200);
            expect(response.body.message).toBe('Logout successful');
        });

        it('should return 401 without authorization header', async () => {
            const response = await request(app)
                .post('/auth/logout');

            expect(response.status).toBe(401);
            expect(response.body.error).toBe('Access token is required');
        });

        it('should return 401 for blacklisted token', async () => {
            const token = jwt.sign(
                { userId: 1, email: 'test@example.com' },
                process.env.JWT_SECRET || 'your-secret-key-change-in-production',
                { expiresIn: '24h' }
            );

            redis.get.mockResolvedValue('1'); // Token is blacklisted

            const response = await request(app)
                .post('/auth/logout')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(401);
            expect(response.body.error).toBe('Token has been invalidated. Please login again.');
        });

        it('should return 403 for invalid token', async () => {
            redis.get.mockResolvedValue(null);

            const response = await request(app)
                .post('/auth/logout')
                .set('Authorization', 'Bearer invalid-token');

            expect(response.status).toBe(403);
            expect(response.body.error).toBe('Invalid token');
        });
    });

    describe('CORS', () => {
        it('should handle OPTIONS preflight request', async () => {
            const response = await request(app)
                .options('/auth/login')
                .set('Origin', 'http://localhost:5173');

            expect(response.status).toBe(200);
            expect(response.headers['access-control-allow-origin']).toBe('http://localhost:5173');
            expect(response.headers['access-control-allow-methods']).toContain('POST');
        });
    });
});
