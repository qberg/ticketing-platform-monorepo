// Test setup file
import dotenv from 'dotenv';

// Load environment variables for testing
dotenv.config({ path: '.env.test' });

// Set default environment variables for testing
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/test_db';
process.env.ADMIN_API_KEY = 'test-admin-key';
process.env.TIME_BASED_WEIGHT = '0.4';
process.env.DEMAND_BASED_WEIGHT = '0.3';
process.env.INVENTORY_BASED_WEIGHT = '0.3';
