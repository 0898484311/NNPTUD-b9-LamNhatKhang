const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const userModel = require('../schemas/users');
const roleModel = require('../schemas/roles');
const mailHandler = require('../utils/senMailHandler');

const MONGODB_URI = 'mongodb://localhost:27017/NNPTUD-C6';
const CSV_FILE = path.join(__dirname, '../import_user.csv');

// Helper function for delay
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function generateRandomPassword(length = 16) {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";
    let retVal = "";
    for (let i = 0, n = charset.length; i < length; ++i) {
        retVal += charset.charAt(Math.floor(Math.random() * n));
    }
    return retVal;
}

async function startImport() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        let role = await roleModel.findOne({ name: 'user' });
        if (!role) {
            console.log("No 'user' role found, creating it...");
            role = new roleModel({ name: 'user', description: 'Regular User Role' });
            await role.save();
        }

        const data = fs.readFileSync(CSV_FILE, 'utf8');
        const lines = data.split('\n').filter(line => line.trim() !== '');
        const usersToImport = lines.slice(1);

        console.log(`Starting process for ${usersToImport.length} users...`);

        // Use a loop with a delay to respect Mailtrap's rate limit (1 email per second)
        for (const line of usersToImport) {
            const parts = line.includes('\t') ? line.split('\t') : line.split(',');
            const [username, email] = parts.map(s => s.trim());
            
            if (!username || !email) continue;

            const password = await generateRandomPassword();

            try {
                let user = await userModel.findOne({ $or: [{ username }, { email }] });
                
                if (user) {
                    user.password = password;
                    await user.save();
                    console.log(`Updated ${username}.`);
                } else {
                    user = new userModel({
                        username,
                        email,
                        password,
                        role: role._id,
                        status: true
                    });
                    await user.save();
                    console.log(`Imported ${username}.`);
                }

                // Send email
                await mailHandler.sendPasswordEmail(email, password);
                console.log(`Sent email to ${email} ✅`);

                // Wait 1.1 seconds before next email to avoid Mailtrap 550 rate limit
                await delay(1100);

            } catch (err) {
                console.error(`Error processing ${username} (${email}): ${err.message}`);
                // If it's a rate limit error, wait longer
                if (err.message.includes('550')) {
                    console.log('Rate limit hit, waiting 5 seconds...');
                    await delay(5000);
                }
            }
        }

        console.log('All process completed successfully!');
        process.exit(0);

    } catch (error) {
        console.error('Process failed:', error);
        process.exit(1);
    }
}

startImport();
