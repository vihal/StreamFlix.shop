import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './auth.js';
import videoRoutes from './videos.js';
import './database.js'; // Initialize database
import { metricsMiddleware, getMetrics, getContentType } from './metrics.js';
import { startConversionWorker } from './converter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Prometheus metrics middleware - MUST be before routes
app.use(metricsMiddleware);

// Metrics endpoint for Prometheus scraping
app.get('/metrics', async (req, res) => {
    try {
        res.set('Content-Type', getContentType());
        res.end(await getMetrics());
    } catch (err) {
        res.status(500).end(err.message);
    }
});

// Serve static files (thumbnails)
app.use('/thumbnails', express.static(path.join(__dirname, '..', 'uploads', 'thumbnails')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/videos', videoRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running', metrics: '/metrics' });
});

// Serve frontend in production
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '..', 'dist')));

    app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'));
    });
}

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
});

// Get local IP addresses
import { networkInterfaces } from 'os';

function getLocalIPs() {
    const nets = networkInterfaces();
    const results = [];

    for (const name of Object.keys(nets)) {
        for (const net of nets[name]) {
            // Skip internal and non-IPv4 addresses
            if (net.family === 'IPv4' && !net.internal) {
                results.push(net.address);
            }
        }
    }

    return results;
}

// Start server
const server = app.listen(PORT, HOST, () => {
    console.log('\n🚀 Netflix Clone Server Started!\n');
    console.log(`   Local:            http://localhost:${PORT}`);
    console.log(`   Metrics:          http://localhost:${PORT}/metrics`);

    const localIPs = getLocalIPs();
    if (localIPs.length > 0) {
        console.log('   On Your Network:');
        localIPs.forEach(ip => {
            console.log(`                     http://${ip}:${PORT}`);
        });
    }

    console.log('\n📱 Share the network URL with your friends to let them access!');
    console.log('🔑 Default admin credentials:');
    console.log('   Username: admin');
    console.log('   Password: admin123');
    console.log('   ⚠️  Change this password after first login!\n');

    // Start background video conversion worker
    startConversionWorker();
});

// Graceful shutdown handlers
function gracefulShutdown(signal) {
    console.log(`\n📴 Received ${signal}, shutting down gracefully...`);
    server.close(() => {
        console.log('✅ Server closed successfully');
        process.exit(0);
    });

    // Force close after 10 seconds
    setTimeout(() => {
        console.error('⚠️ Could not close connections in time, forcefully shutting down');
        process.exit(1);
    }, 10000);
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

export default app;

