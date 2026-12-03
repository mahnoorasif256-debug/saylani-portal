import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import { Server as SocketIOServer } from 'socket.io';
import { connectDB } from './config/db.js';
import { createCorsOptions } from './config/cors.js';
import { verifyToken } from './utility/generateToken.js';
import { errorHandler, notFound } from './middlewares/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import lostFoundRoutes from './routes/lostFoundRoutes.js';
import complaintRoutes from './routes/complaintRoutes.js';
import volunteerRoutes from './routes/volunteerRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import chatRoutes from './routes/chatRoutes.js';

const app = express();
const server = http.createServer(app);
const corsOptions = createCorsOptions();

const io = new SocketIOServer(server, {
  cors: corsOptions,
});

io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Socket authentication required'));
    }
    const decoded = verifyToken(token);
    socket.user = decoded;
    next();
  } catch {
    next(new Error('Invalid socket authentication token'));
  }
});

io.on('connection', (socket) => {
  if (socket.user?.id) {
    socket.join(`user:${socket.user.id}`);
  }
  if (socket.user?.role) {
    socket.join(`role:${socket.user.role}`);
  }

  socket.on('chat:typing', ({ channel, userName }) => {
    if (typeof channel !== 'string' || typeof userName !== 'string') return;
    socket.broadcast.emit('chat:typing', {
      channel: channel.slice(0, 30),
      userName: userName.slice(0, 80),
      userId: socket.user?.id,
    });
  });
});

app.set('io', io);

app.use(cors(corsOptions));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'saylani-campus-portal-backend' });
});

app.use('/api/auth', authRoutes);
app.use('/api/lost-found', lostFoundRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/volunteers', volunteerRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/chat', chatRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDB();
    server.listen(PORT, () => {
      console.log(`Saylani Mass IT Hub backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
}

startServer();