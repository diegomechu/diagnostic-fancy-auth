// Mock dependencies
jest.mock('../../utils/redis');
jest.mock('jsonwebtoken');

const redis = require('../../utils/redis');
const jwt = require('jsonwebtoken');
const { addToBlacklist, isBlacklisted } = require('../../utils/tokenBlacklist');

describe('Token Blacklist', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('addToBlacklist', () => {
        it('should add token to blacklist with TTL from token expiration', async () => {
            const mockToken = 'valid-token';
            const currentTime = Math.floor(Date.now() / 1000);
            const expirationTime = currentTime + 3600; // 1 hour from now

            jwt.decode.mockReturnValue({ exp: expirationTime });
            redis.setex.mockResolvedValue('OK');

            await addToBlacklist(mockToken);

            expect(jwt.decode).toHaveBeenCalledWith(mockToken);
            expect(redis.setex).toHaveBeenCalledWith(
                `blacklist:token:${mockToken}`,
                expect.any(Number),
                '1'
            );

            // TTL should be approximately 3600 (with some tolerance for test execution time)
            const calledTTL = redis.setex.mock.calls[0][1];
            expect(calledTTL).toBeGreaterThan(3590);
            expect(calledTTL).toBeLessThanOrEqual(3600);
        });

        it('should use default TTL of 24 hours if token has no expiration', async () => {
            const mockToken = 'token-without-exp';

            jwt.decode.mockReturnValue({ userId: 1 }); // No exp field
            redis.setex.mockResolvedValue('OK');

            await addToBlacklist(mockToken);

            expect(redis.setex).toHaveBeenCalledWith(
                `blacklist:token:${mockToken}`,
                86400, // 24 hours in seconds
                '1'
            );
        });

        it('should use default TTL if token cannot be decoded', async () => {
            const mockToken = 'invalid-token';

            jwt.decode.mockReturnValue(null);
            redis.setex.mockResolvedValue('OK');

            await addToBlacklist(mockToken);

            expect(redis.setex).toHaveBeenCalledWith(
                `blacklist:token:${mockToken}`,
                86400,
                '1'
            );
        });

        it('should not add expired token to blacklist', async () => {
            const mockToken = 'expired-token';
            const currentTime = Math.floor(Date.now() / 1000);
            const pastExpiration = currentTime - 3600; // 1 hour ago

            jwt.decode.mockReturnValue({ exp: pastExpiration });

            await addToBlacklist(mockToken);

            expect(redis.setex).not.toHaveBeenCalled();
        });

        it('should handle Redis errors gracefully', async () => {
            const mockToken = 'valid-token';
            const currentTime = Math.floor(Date.now() / 1000);

            jwt.decode.mockReturnValue({ exp: currentTime + 3600 });
            redis.setex.mockRejectedValue(new Error('Redis connection failed'));

            // Should not throw
            await expect(addToBlacklist(mockToken)).resolves.toBeUndefined();
        });
    });

    describe('isBlacklisted', () => {
        it('should return true if token is in blacklist', async () => {
            const mockToken = 'blacklisted-token';

            redis.get.mockResolvedValue('1');

            const result = await isBlacklisted(mockToken);

            expect(redis.get).toHaveBeenCalledWith(`blacklist:token:${mockToken}`);
            expect(result).toBe(true);
        });

        it('should return false if token is not in blacklist', async () => {
            const mockToken = 'valid-token';

            redis.get.mockResolvedValue(null);

            const result = await isBlacklisted(mockToken);

            expect(redis.get).toHaveBeenCalledWith(`blacklist:token:${mockToken}`);
            expect(result).toBe(false);
        });

        it('should return false on Redis error (fail open)', async () => {
            const mockToken = 'some-token';

            redis.get.mockRejectedValue(new Error('Redis connection failed'));

            const result = await isBlacklisted(mockToken);

            expect(result).toBe(false);
        });
    });
});
