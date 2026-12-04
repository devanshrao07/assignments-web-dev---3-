const express = require("express");
const { ObjectId } = require("mongodb");

const { getDB } = require("../db");

const {
    authenticateToken
} = require("../middleware/auth");

const router = express.Router();

// Protect all notes routes
router.use(authenticateToken);


// CREATE NOTE
router.post("/", async (req, res) => {

    const { title, content } = req.body;

    if (!title || !content) {
        return res.status(400).json({
            message: "Title and content required"
        });
    }

    const note = {
        title: title.trim(),
        content: content.trim(),
        ownerId: req.user.userId,
        createdAt: new Date(),
        updatedAt: new Date()
    };

    const result = await getDB()
        .collection("notes")
        .insertOne(note);

    res.status(201).json({
        _id: result.insertedId,
        ...note
    });

});


// READ NOTES
router.get("/", async (req, res) => {

    const notes = await getDB()
        .collection("notes")
        .find({
            ownerId: req.user.userId
        })
        .sort({
            createdAt: -1
        })
        .toArray();

    res.json(notes);

});


// UPDATE NOTE
router.put("/:id", async (req, res) => {

    if (!ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
            message: "Invalid note ID"
        });
    }

    const { title, content } = req.body;

    const update = {
        updatedAt: new Date()
    };

    if (typeof title === "string") {
        update.title = title.trim();
    }

    if (typeof content === "string") {
        update.content = content.trim();
    }

    const result = await getDB()
        .collection("notes")
        .findOneAndUpdate(
            {
                _id: new ObjectId(req.params.id),
                ownerId: req.user.userId
            },
            {
                $set: update
            },
            {
                returnDocument: "after"
            }
        );

    if (!result) {
        return res.status(404).json({
            message: "Note not found"
        });
    }

    res.json(result);

});


// DELETE NOTE
router.delete("/:id", async (req, res) => {

    if (!ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
            message: "Invalid note ID"
        });
    }

    const result = await getDB()
        .collection("notes")
        .deleteOne({
            _id: new ObjectId(req.params.id),
            ownerId: req.user.userId
        });

    if (result.deletedCount === 0) {
        return res.status(404).json({
            message: "Note not found"
        });
    }

    res.json({
        message: "Note deleted successfully"
    });

});

module.exports = router;