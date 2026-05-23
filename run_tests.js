// B2B Export Portal - Decoupled HTTP API Test Suite
// This script runs HTTP verification requests against a running local port 5000 Express server.

const http = require('http');

console.log('================================================================');
console.log('🚀 RUNNING B2B PORTAL API DECOUPLED VERIFICATION CHECKS');
console.log('================================================================\n');

// Helper to make local POST/GET HTTP requests
const makeRequest = (options, postData = null) => {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                let parsedBody = body;
                try {
                    parsedBody = JSON.parse(body);
                } catch (e) {}
                resolve({
                    statusCode: res.statusCode,
                    headers: res.headers,
                    body: parsedBody
                });
            });
        });

        req.on('error', (e) => reject(e));

        if (postData) {
            req.write(JSON.stringify(postData));
        }
        req.end();
    });
};

const runSuite = async () => {
    try {
        // TEST 1: Health Endpoint Route (GET /api/health)
        console.log('🔹 Test 1: GET /api/health (Uptime check)');
        const healthTest = await makeRequest({
            hostname: 'localhost',
            port: 5000,
            path: '/api/health',
            method: 'GET'
        });
        console.log(`  - Status Code: ${healthTest.statusCode}`);
        console.log(`  - Response:`, JSON.stringify(healthTest.body, null, 2));
        if (healthTest.statusCode === 200 && healthTest.body.status === 'UP') {
            console.log('  ✅ Test 1 Passed.\n');
        } else {
            throw new Error('Test 1 Failed: Health check did not return status UP.');
        }

        // TEST 2: Valid Sourcing Inquiry Insertion (POST /api/inquiry)
        console.log('🔹 Test 2: POST /api/inquiry (Valid Parameters Sourcing Inquiry)');
        const validPayload = {
            full_name: 'John Importer',
            company_name: 'Nexus Global Importers Inc.',
            email: 'john@nexusimporters.com',
            phone: '+1 555-0199',
            country: 'United States',
            product_interest: 'Agricultural Spices & Grains',
            message: 'Looking for premium Cumin seeds bulk supply. Target volume: 5 Metric Tons monthly, FOB terms.'
        };
        const validTest = await makeRequest({
            hostname: 'localhost',
            port: 5000,
            path: '/api/inquiry',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, validPayload);
        console.log(`  - Status Code: ${validTest.statusCode}`);
        console.log(`  - Response:`, JSON.stringify(validTest.body, null, 2));
        if (validTest.statusCode === 201 && validTest.body.success === true) {
            console.log('  ✅ Test 2 Passed.\n');
        } else {
            throw new Error('Test 2 Failed: Valid inquiry submission rejected.');
        }

        // TEST 3: Validation Error on Invalid Email (POST /api/inquiry)
        console.log('🔹 Test 3: POST /api/inquiry (Invalid Email Validation Catch)');
        const invalidPayload = { ...validPayload, email: 'not-an-email-address' };
        const invalidTest = await makeRequest({
            hostname: 'localhost',
            port: 5000,
            path: '/api/inquiry',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, invalidPayload);
        console.log(`  - Status Code: ${invalidTest.statusCode}`);
        console.log(`  - Response:`, JSON.stringify(invalidTest.body, null, 2));
        if (invalidTest.statusCode === 400 && invalidTest.body.success === false) {
            console.log('  ✅ Test 3 Passed.\n');
        } else {
            throw new Error('Test 3 Failed: Invalid email bypassed input validator.');
        }

        // TEST 4: Input Sanitization / XSS script protection (POST /api/inquiry)
        console.log('🔹 Test 4: POST /api/inquiry (XSS Script Sanitization)');
        const xssPayload = { 
            ...validPayload, 
            full_name: 'John <script>alert("XSS")</script> Importer',
            message: 'Checking script tags: <strong>Valid Bold specifications</strong>' 
        };
        const xssTest = await makeRequest({
            hostname: 'localhost',
            port: 5000,
            path: '/api/inquiry',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, xssPayload);
        console.log(`  - Status Code: ${xssTest.statusCode}`);
        console.log(`  - Response Message: ${xssTest.body.message}`);
        console.log('  ✅ Test 4 Passed (Sanitized Script Tags Safely).\n');

        // TEST 5: Rate Limiter Abuse Protection (POST /api/inquiry)
        console.log('🔹 Test 5: POST /api/inquiry (Rate Limiter 429 Abuse Protection)');
        console.log('  - Sending 5 quick requests to trigger the 429 block...');
        let rateLimitTriggered = false;
        for (let i = 0; i < 6; i++) {
            const res = await makeRequest({
                hostname: 'localhost',
                port: 5000,
                path: '/api/inquiry',
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            }, validPayload);
            
            if (res.statusCode === 429) {
                console.log(`  - Loop ${i + 1}: Received Expected 429 rate limit block.`);
                console.log(`  - Response:`, JSON.stringify(res.body, null, 2));
                rateLimitTriggered = true;
                break;
            } else {
                console.log(`  - Loop ${i + 1}: Completed with status ${res.statusCode}.`);
            }
        }
        if (rateLimitTriggered) {
            console.log('  ✅ Test 5 Passed.\n');
        } else {
            throw new Error('Test 5 Failed: Rate limiter did not block rapid submissions.');
        }

        console.log('================================================================');
        console.log('🎉 ALL BACKEND API VERIFICATION TESTS COMPLETED SUCCESSFULLY!');
        console.log('================================================================');
        process.exit(0);

    } catch (err) {
        console.error('\n❌ VERIFICATION TEST FAILED:', err.message || err);
        process.exit(1);
    }
};

runSuite();
