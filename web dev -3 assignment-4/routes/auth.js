const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const { getDB } = require("../db");
const appEvents = require("../utils/events");

const router = express.Router();


// SIGNUP
router.post("/signup", async (req, res) => {

    try {

        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters"
            });
        }

        const users = getDB().collection("users");

        const cleanEmail = email.trim().toLowerCase();

        const existingUser = await users.findOne({
            email: cleanEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = {
            username: username.trim(),
            email: cleanEmail,
            password: hashedPassword,
            role: "user",
            createdAt: new Date()
        };

        const result = await users.insertOne(user);

        // Generate registration event
        appEvents.emit("user:registered", {
            username: user.username,
            email: user.email
        });

        res.status(201).json({
            message: "User registered",
            id: result.insertedId,
            username: user.username,
            email: user.email
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Signup failed"
        });

    }

});


// LOGIN
router.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password required"
            });
        }

        const user = await getDB()
            .collection("users")
            .findOne({
                email: email.trim().toLowerCase()
            });

        if (!user || !(await bcrypt.compare(password, user.password))) {

            return res.status(401).json({
                message: "Invalid email or password"
            });

        }

        // Generate JWT token
        const token = jwt.sign(
            {
                userId: user._id.toString(),
                username: user.username,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1d"
            }
        );

        res.json({
            message: "Login successful",
            token: token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Login failed"
        });

    }

});

module.exports = router;