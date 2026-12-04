const EventEmitter = require("events");

const appEvents = new EventEmitter();

// User registration event
appEvents.on("user:registered", (user) => {

    console.log(
        "New user registered:",
        user.email
    );

});

// Chat message event
appEvents.on("chat:message", (data) => {

    console.log(
        data.username + ": " + data.message
    );

});

module.exports = appEvents;