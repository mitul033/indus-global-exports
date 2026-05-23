// Global Centralized Error Handling Middleware
// Prevents leaks of internal Postgres/Supabase SQL structures to external clients

const errorHandler = (err, req, res, next) => {
    console.error('SERVER ERROR CAUGHT BY MIDDLEWARE:');
    console.error(err.stack || err);

    // Default error parameters
    let statusCode = err.statusCode || 500;
    let message = 'An unexpected error occurred at the sourcing portal server. Please try again later.';

    // Catch database connection issues specifically
    if (err.message && err.message.includes('fetch failed')) {
        statusCode = 503;
        message = 'Sourcing database is currently offline or unreachable. Please try again soon.';
    }

    res.status(statusCode).json({
        success: false,
        message,
        // Only return stack trace in non-production local environments
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
};

module.exports = errorHandler;
