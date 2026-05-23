const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const inquiryRoutes = require('./routes/inquiryRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// ==========================================================================
// 1. Request Logging & Security Hardening
// ==========================================================================
// Enable Morgan standard request logging for server diagnostics
app.use(morgan('short')); // Outputs clean, readable requests log lines (method, url, status, response time)

// Set security-related HTTP headers using Helmet (prevents framing, clickjacking, etc.)
app.use(helmet());

// Configure Cross-Origin Resource Sharing (CORS)
const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(cors({
    origin: corsOrigin === '*' ? '*' : corsOrigin.split(','),
    methods: ['POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400 // Pre-flight cache for 24 hours
}));

// ==========================================================================
// 2. Body Parsers (Request Payload Limits)
// ==========================================================================
app.use(express.json({ limit: '10kb' })); // Restricts payloads to 10kb to prevent Denial of Service attacks
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Trust proxy settings (Required if deploying behind Nginx, Heroku, Cloudflare, etc. for rate limits)
app.set('trust proxy', 1);

// ==========================================================================
// 3. Routing Layer
// ==========================================================================
// Sourcing inquiries API route
app.use('/api/inquiry', inquiryRoutes);

// Base health and uptime status check endpoint (Deployment diagnostic)
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'UP',
        message: 'Indus Global Exports - Sourcing Desk API is active and online.',
        uptime: `${Math.floor(process.uptime())}s`,
        timestamp: new Date().toISOString()
    });
});

// Capture non-existent routes
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Resource not found on this server: ${req.method} ${req.originalUrl}`
    });
});

// ==========================================================================
// 4. Centralized Error Handler
// ==========================================================================
app.use(errorHandler);

// ==========================================================================
// 5. Server Bootstrap
// ==========================================================================
app.listen(PORT, () => {
    console.log('====================================================');
    console.log(`INDUS GLOBAL EXPORTS - SOURCING DESK SERVER ACTIVE`);
    console.log(`Running on Port: ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`Database target setup verification checklist active`);
    console.log('====================================================');
});
