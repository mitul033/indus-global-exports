const supabaseService = require('../services/supabaseService');

// Handles B2B sourcing inquiry creation requests
const handleInquirySubmission = async (req, res, next) => {
    try {
        const { full_name, company_name, country, email, phone, product_interest, message } = req.body;

        // Perform Supabase insert
        const newRecord = await supabaseService.createInquiry({
            full_name,
            company_name,
            country,
            email,
            phone,
            product_interest,
            message
        });

        // Respond with success structure
        return res.status(201).json({
            success: true,
            message: 'Inquiry transmitted successfully. Our trade sourcing desk will contact you soon.',
            data: {
                id: newRecord.id,
                created_at: newRecord.created_at
            }
        });
    } catch (error) {
        // Forward error to centralized Express global error handler middleware
        next(error);
    }
};

module.exports = {
    handleInquirySubmission
};
