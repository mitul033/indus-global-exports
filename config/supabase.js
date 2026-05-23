const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let supabase;

// Check if credentials are missing or set to placeholder templates
const isMissingKeys = !supabaseUrl || !supabaseServiceKey || 
                      supabaseUrl.includes('your-project-id') || 
                      supabaseServiceKey.includes('your-private-supabase');

if (isMissingKeys) {
    console.warn('\n================================================================');
    console.warn('⚠️  OFFLINE PREVIEW MODE: Missing active Supabase environment keys.');
    console.warn('   Defaulting to Local Mock Database Mode (API remains fully active).');
    console.warn('================================================================\n');

    // High-fidelity local database mock client
    supabase = {
        from: (tableName) => ({
            insert: (rows) => ({
                select: () => {
                    const row = rows[0];
                    return {
                        data: [{
                            id: 'mock-uuid-12345-67890',
                            created_at: new Date().toISOString(),
                            ...row
                        }],
                        error: null
                    };
                }
            })
        })
    };
} else {
    // Initialize standard live Supabase client using Service Role key
    supabase = createClient(supabaseUrl, supabaseServiceKey, {
        auth: {
            persistSession: false // Disable session persistence in server context
        }
    });
}

module.exports = supabase;
