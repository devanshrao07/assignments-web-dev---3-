require("dotenv").config();

const express = require("express");
const http = require("http");
const jwt = require("jsonwebtoken");

const { Server } = require("socket.io");

const { connectDB } = require("./db");

const authRoutes = require("./routes/auth");
const noteRoutes = require("./routes/notes");

const {
    authenticateToken,
    allowRoles
} = require("./middleware/auth");

const appEvents = require("./utils/events");

const app = express();

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

app.use(express.json());


// HOME ROUTE
app.get("/", (req, res) => {

    res.json({
        message: "Secure Connect API is running"
    });

});


// AUTH ROUTES
app.use("/api/auth", authRoutes);


// NOTES ROUTES
app.use("/api/notes", noteRoutes);


// PROTECTED PROFILE ROUTE
app.get("/api/profile", authenticateToken, (req, res) => {

    res.json({
        message: "Protected route accessed",
        user: req.user
    });

});


// ADMIN ROUTE
app.get(
    "/api/admin",
    authenticateToken,
    allowRoles("admin"),
    (req, res) => {

        res.json({
            message: "Welcome administrator"
        });

    }
);


// SOCKET.IO AUTHENTICATION
io.use((socket, next) => {

    const token = socket.handshake.auth.token;

    if (!token) {
        return next(new Error("Authentication token required"));
    }

    try {

        socket.user = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        next();

    } catch (error) {

        next(new Error("Invalid or expired token"));

    }

});


// REAL-TIME CHAT
io.on("connection", (socket) => {

    console.log(
        "User connected:",
        socket.user.username
    );


    // JOIN ROOM
    socket.on("joinRoom", (roomName) => {

        const room = String(roomName || "general")
            .trim()
            .slice(0, 40) || "general";

        socket.join(room);

        socket.emit("joinedRoom", {
            room: room,
            message: "Joined room successfully"
        });

    });


    // SEND MESSAGE
    socket.on("chatMessage", (data) => {

        if (
            !data ||
            typeof data.message !== "string" ||
            !data.message.trim()
        ) {
            return;
        }

        const room = String(data.room || "general")
            .trim()
            .slice(0, 40) || "general";

        const chatData = {

            username: socket.user.username,

            message: data.message.trim().slice(0, 1000),

            room: room,

            sentAt: new Date().toISOString()

        };

        // EventEmitter
        appEvents.emit("chat:message", chatData);

        // Broadcast message
        io.to(room).emit("newMessage", chatData);

    });


    // DISCONNECT
    socket.on("disconnect", () => {

        console.log(
            "User disconnected:",
            socket.user.username
        );

    });

});


// START SERVER
const PORT = process.env.PORT || 3000;

async function startServer() {

    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is missing");
    }

    await connectDB();

    server.listen(PORT, () => {

        console.log(
            `Server running at http://localhost:${PORT}`
        );

    });

}

startServer().catch((error) => {

    console.error("Server startup failed:", error);

    process.exit(1);

});