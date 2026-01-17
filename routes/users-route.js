const express = require('express');
const bcrypt = require('bcryptjs');
const UserModel = require('../models/user-model');
const jwt = require('jsonwebtoken');
const validateToken = require('../middlewares/validate-token');

const router = express.Router();

// POST route for user registration
router.post('/register', async (req, res) => {
    try {
        const { email, password, name } = req.body;

        // Check if user already exists
        const existingUser = await UserModel.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const newUser = new UserModel({
            email,
            password: hashedPassword,
            name
        });

        // Save user to database
        await newUser.save();

        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

//user Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await UserModel.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'User not found' });
        }

        //check if password is correct
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(400).json({ message: 'Invalid password' });
        }

        //create and assign a token
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET_KEY);

        return res.status(200).json({ token, message: 'Login successful' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });

    }
});

//get current user
router.get('/current-user', validateToken, async (req, res) => {
    try {
        const user = await UserModel.findById(req.user.id).select('-password');
        return res.status(200).json({ data: user, message: "User fetched successfully" });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
});


//get all users
router.get('/get-all-users', validateToken, async (req, res) => {
    try {
        const users = await UserModel.find().select("-password").sort({ createdAt: -1 });
        return res.status(200).json({ data: users, message: "User fetched successfully" })
    }
    catch (error) {
        return res.status(500).json({ message: error.message });
    }
})

router.put('/update-user', validateToken , async (req,res) => {
    try {
        await UserModel.findByIdAndUpdate(req.body.userId, req.body);
        return res.status(200).json({ message: "User updated successfully" })
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
})




module.exports = router;
