const express = require('express');
const rateLimit = require('express-rate-limit');
const { validateInquiry } = require('../middleware/validation');
const { handleInquirySubmission } = require('../controllers/inquiryController');

const router = express.Router();

// Define a rate limiter specifically for the inquiry route to prevent spam abuse
// Limit to 5 inquiry submissions per 15 minutes per IP address
const inquiryRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit each IP to 5 requests per windowMs
    message: {
        success: false,
        message: 'Too many sourcing inquiries submitted from this network connection. Please check your details and try again in 15 minutes.'
    },
    standardHeaders: true, // Return rate limit info in standard response headers
    legacyHeaders: false // Disable deprecated legacy rate limit headers
});

// Bind route: POST /api/inquiry (server.js will mount this route correctly)
router.post('/', inquiryRateLimiter, validateInquiry, handleInquirySubmission);

module.exports = router;
