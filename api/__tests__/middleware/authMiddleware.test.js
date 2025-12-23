// Mock dependencies
jest.mock('../../utils/tokenBlacklist');
jest.mock('jsonwebtoken');

const jwt = require('jsonwebtoken');
const { isBlacklisted } = require('../../utils/tokenBlacklist');
const { authenticateToken } = require('../../middleware/authMiddleware');

describe('Auth Middleware', () => {
    let mockReq;
    let mockRes;
    let mockNext;

    beforeEach(() => {
        jest.clearAllMocks();

        mockReq = {
            headers: {}
        };

        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis()
        };

        mockNext = jest.fn();
    });

    describe('authenticateToken', () => {
        it('should return 401 if no authorization header is provided', async () => {
            await authenticateToken(mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: 'Access token is required'
            });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should return 401 if authorization header does not start with Bearer', async () => {
            mockReq.headers.authorization = 'Basic some-token';

            await authenticateToken(mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: 'Access token is required'
            });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should return 401 if token is blacklisted', async () => {
            mockReq.headers.authorization = 'Bearer blacklisted-token';
            isBlacklisted.mockResolvedValue(true);

            await authenticateToken(mockReq, mockRes, mockNext);

            expect(isBlacklisted).toHaveBeenCalledWith('blacklisted-token');
            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: 'Token has been invalidated. Please login again.'
            });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should return 401 if token is expired', async () => {
            mockReq.headers.authorization = 'Bearer expired-token';
            isBlacklisted.mockResolvedValue(false);

            jwt.verify.mockImplementation((token, secret, callback) => {
                callback({ name: 'TokenExpiredError' }, null);
            });

            await authenticateToken(mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: 'Token has expired'
            });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should return 403 if token is invalid', async () => {
            mockReq.headers.authorization = 'Bearer invalid-token';
            isBlacklisted.mockResolvedValue(false);

            jwt.verify.mockImplementation((token, secret, callback) => {
                callback({ name: 'JsonWebTokenError' }, null);
            });

            await authenticateToken(mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(403);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: 'Invalid token'
            });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should call next and attach user to request if token is valid', async () => {
            const decodedToken = { userId: 1, email: 'test@example.com' };
            mockReq.headers.authorization = 'Bearer valid-token';
            isBlacklisted.mockResolvedValue(false);

            jwt.verify.mockImplementation((token, secret, callback) => {
                callback(null, decodedToken);
            });

            await authenticateToken(mockReq, mockRes, mockNext);

            expect(mockReq.user).toEqual(decodedToken);
            expect(mockNext).toHaveBeenCalled();
            expect(mockRes.status).not.toHaveBeenCalled();
        });

        it('should return 500 on unexpected error', async () => {
            mockReq.headers.authorization = 'Bearer some-token';
            isBlacklisted.mockRejectedValue(new Error('Redis connection error'));

            await authenticateToken(mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: 'Internal server error'
            });
            expect(mockNext).not.toHaveBeenCalled();
        });
    });
});
