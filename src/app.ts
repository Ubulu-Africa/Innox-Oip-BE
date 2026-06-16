import express, { Request, Response, NextFunction } from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import swaggerJsDoc from 'swagger-jsdoc';
import { connectDB } from './config/db.js';
import { connectRedis } from './config/redis.js';
import { startEmailWorker } from './workers/email.worker.js';
import { auditLogger } from './middleware/audit.js';
import routes from './routes/index.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 5000;

// 1. Mount standard middlewares
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Audit log middleware for mutations
app.use(auditLogger);

// 2. Swagger API Docs Setup
const swaggerOptions = {
  swaggerDefinition: {
    openapi: '3.0.0',
    info: {
      title: 'InnoX OIP Core API',
      version: '1.0.0',
      description: 'API services matching the Innovation Programme Management Platform',
    },
    servers: [
      {
        url: `http://localhost:${PORT}/api`,
      },
    ],
  },
  apis: ['./src/routes/*.routes.ts'],
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// 3. Connect DB & Redis
connectDB();
connectRedis();

// Start background email worker
startEmailWorker();

// Initialize background tasks scheduler
import { initScheduler } from './utils/scheduler.js';
initScheduler();

// 4. Socket.io setup for real-time messaging
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  console.log(`Socket client connected: ${socket.id}`);

  // Mentorship messaging room channel
  socket.on('join_match_room', (matchId: string) => {
    socket.join(matchId);
    console.log(`Socket client ${socket.id} joined match room: ${matchId}`);
  });

  socket.on('send_message', (data: { matchId: string; senderId: string; body: string }) => {
    // Broadcast received message to all participants in match channel room
    io.to(data.matchId).emit('receive_message', {
      _id: crypto.randomUUID(),
      ...data,
      createdAt: new Date()
    });
  });

  socket.on('disconnect', () => {
    console.log(`Socket client disconnected: ${socket.id}`);
  });
});

// 5. Mount API Routes
app.use('/api', routes);

// Base route health check
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date() });
});

// 6. Global Error Handling Middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled request error:', err);
  
  if (err.name === 'ZodError') {
    res.status(400).json({ error: 'Validation error', details: err.errors });
    return;
  }

  if (err.message === 'User not found' || err.message === 'UserProfile not found') {
    res.status(401).json({ error: 'Unauthorized: User session is invalid or has been cleared.' });
    return;
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  res.status(statusCode).json({ error: message });
});

// 7. Start server listener
httpServer.listen(PORT, () => {
  console.log(`Server successfully started on port ${PORT}`);
  console.log(`API documentation available at http://localhost:${PORT}/api-docs`);
});

export { io };
// reload-trigger-6
