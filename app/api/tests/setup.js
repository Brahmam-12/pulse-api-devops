// Test environment variables (loaded before any module reads config).
process.env.NODE_ENV = 'test'
process.env.LOG_LEVEL = 'silent'
process.env.DATABASE_URL = 'postgres://test:test@localhost:5432/test'
process.env.REDIS_URL = 'redis://localhost:6379'
process.env.JWT_SECRET = 'test-secret-that-is-definitely-longer-than-32-chars'
process.env.JWT_EXPIRES_IN = '15m'
