const { body, validationResult } = require('express-validator');

// Validation and sanitization rules for incoming inquiries
const validateInquiry = [
    body('full_name')
        .trim()
        .notEmpty().withMessage('Contact name is required.')
        .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters.')
        .escape(),
        
    body('company_name')
        .trim()
        .notEmpty().withMessage('Company name is required.')
        .isLength({ min: 2, max: 100 }).withMessage('Company name must be between 2 and 100 characters.')
        .escape(),
        
    body('country')
        .trim()
        .notEmpty().withMessage('Country is required.')
        .isLength({ min: 2, max: 100 }).withMessage('Country name must be between 2 and 100 characters.')
        .escape(),
        
    body('email')
        .trim()
        .notEmpty().withMessage('Email address is required.')
        .isEmail().withMessage('Please provide a valid business email address.')
        .normalizeEmail(),
        
    body('phone')
        .trim()
        .notEmpty().withMessage('Phone or WhatsApp number is required.')
        .matches(/^[\d\s+\-()]{7,25}$/).withMessage('Please enter a valid phone number.')
        .escape(),
        
    body('product_interest')
        .trim()
        .notEmpty().withMessage('Please select your primary product category interest.')
        .isIn([
            'Agricultural Spices & Grains',
            'Premium Textiles & Yarns',
            'Ceramic Tiles & Sanitaryware',
            'Precision Engineering Goods',
            'Industrial Dyes & Allied Chemicals',
            'Handcrafted Heritage Decor',
            'Custom Sourcing Service / Other'
        ]).withMessage('Selected sourcing line is invalid.')
        .escape(),
        
    body('message')
        .trim()
        .notEmpty().withMessage('Brief specifications or message are required.')
        .isLength({ min: 10, max: 2000 }).withMessage('Specifications must be between 10 and 2000 characters.')
        .escape(),
        
    // Middleware function to capture and return validation errors
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array().map(err => ({
                    field: err.path,
                    message: err.msg
                }))
            });
        }
        next();
    }
];

module.exports = {
    validateInquiry
};
