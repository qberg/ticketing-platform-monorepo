import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { EventController } from './controllers/eventController';
import { BookingController } from './controllers/bookingController';
import { AnalyticsController } from './controllers/analyticsController';
import { DevelopmentController } from './controllers/developmentController';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Controllers
const eventController = new EventController();
const bookingController = new BookingController();
const analyticsController = new AnalyticsController();
const developmentController = new DevelopmentController();

// Routes
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Event routes
app.get('/events', (req, res) => eventController.getAllEvents(req, res));
app.get('/events/:id', (req, res) => eventController.getEventById(req, res));
app.post('/events', (req, res) => eventController.createEvent(req, res));

// Booking routes
app.post('/bookings', (req, res) => bookingController.createBooking(req, res));
app.get('/bookings', (req, res) => bookingController.getUserBookings(req, res));
app.get('/bookings/event/:eventId', (req, res) => bookingController.getBookingsByEvent(req, res));

// Analytics routes
app.get('/analytics/events/:id', (req, res) => analyticsController.getEventAnalytics(req, res));
app.get('/analytics/summary', (req, res) => analyticsController.getSystemAnalytics(req, res));

// Development routes
app.post('/seed', (req, res) => developmentController.seedDatabase(req, res));

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 API server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});
