const User = require('../models/User');
const bcrypt = require('bcrypt');

exports.createUser = async (req, res) => {
    const { name, email, role, companyName, loginID, password } = req.body;

    try {
        // Required fields validation
        if (!loginID || !password) {
            return res.status(400).json({ message: "Login ID and Password are required" });
        }

        // Role Validation
        const allowedRoles = [ 'manager', 'employee', 'client'];
        if (!allowedRoles.includes(role.toLowerCase())) {
            return res.status(400).json({ message: "Invalid role. Allowed roles: admin, manager, employee, client." });
        }

        // Client ke liye companyName validate karna
        if (role.toLowerCase() === 'client' && !companyName) {
            return res.status(400).json({ message: "Company Name is required for clients" });
        }

        // Check for duplicate client for the same companyName
        if (role.toLowerCase() === 'client') {
            const existingClient = await User.findOne({ role: 'client', companyName });
            if (existingClient) {
                return res.status(400).json({ message: `Client for company ID '${companyName}' already exists.` });
            }
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create a new user
        const newUser = new User({
            name,
            email,
            role: role.toLowerCase(), // Fix: role lowercase me store karein
            companyName: role.toLowerCase() === 'client' ? companyName : undefined,
            loginID,
            password: hashedPassword, // Fix: Hash karke save karein
        });

        await newUser.save();

        res.status(201).json({
            message: "User created successfully",
            loginID,
        });
    } catch (error) {
        console.error("Error creating user:", error.message); // Debug ke liye error print karein
        res.status(500).json({ message: "Error creating user", error: error.message });
    }
};
