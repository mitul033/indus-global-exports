const supabase = require('../config/supabase');

// Inserts an inquiry record directly into the Supabase database
const createInquiry = async (inquiryData) => {
    const { data, error } = await supabase
        .from('inquiries')
        .insert([
            {
                full_name: inquiryData.full_name,
                company_name: inquiryData.company_name,
                country: inquiryData.country,
                email: inquiryData.email,
                phone: inquiryData.phone,
                product_interest: inquiryData.product_interest,
                message: inquiryData.message
            }
        ])
        .select(); // Returns the created row

    if (error) {
        throw new Error(`Supabase Database Error: ${error.message}`);
    }

    return data[0];
};

module.exports = {
    createInquiry
};
