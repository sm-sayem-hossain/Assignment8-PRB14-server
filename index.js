const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { MongoClient, ObjectId } = require("mongodb");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 5001;

app.use(
  cors({
    origin: ["http://localhost:3000", process.env.CLIENT_URL].filter(Boolean),
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));

function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized: Missing token" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
}

const client = new MongoClient(process.env.MONGODB_URI);

async function run() {
  try {
    await client.connect();
    const db = client.db(process.env.DB_NAME || "booknook");
    const booksCollection = db.collection("books");
    const borrowsCollection = db.collection("borrows");

    console.log("Connected to MongoDB Atlas successfully!");

    app.get("/", (req, res) => {
      res.send("BookNook Server is running");
    });

    // 1. GET /books — get all books (public), supports ?limit=6 & ?email=...
    app.get("/books", async (req, res) => {
      try {
        const limit = parseInt(req.query.limit, 10);
        const email = req.query.email;
        const query = email ? { addedByEmail: email } : {};

        let cursor = booksCollection.find(query).sort({ addedAt: -1 });
        if (!Number.isNaN(limit) && limit > 0) {
          cursor = cursor.limit(limit);
        }

        const books = await cursor.toArray();
        res.json(books);
      } catch (err) {
        res.status(500).json({ message: "Failed to fetch books", error: err.message });
      }
    });

    // 2. GET /books/:id — get one book (protected)
    app.get("/books/:id", verifyToken, async (req, res) => {
      try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) {
          return res.status(400).json({ message: "Invalid book ID" });
        }
        const book = await booksCollection.findOne({ _id: new ObjectId(id) });
        if (!book) {
          return res.status(404).json({ message: "Book not found" });
        }
        res.json(book);
      } catch (err) {
        res.status(500).json({ message: "Failed to fetch book", error: err.message });
      }
    });

    // 3. POST /books — add a book (protected)
    app.post("/books", verifyToken, async (req, res) => {
      try {
        const {
          title,
          author,
          category,
          image,
          description,
          totalCopies,
          addedByName,
          addedByEmail,
        } = req.body;

        if (!title || !author || !category || !image || !description) {
          return res.status(400).json({ message: "All book fields are required" });
        }

        const newBook = {
          title,
          author,
          category,
          image,
          description,
          totalCopies: Math.max(1, Number(totalCopies) || 1),
          addedByName: addedByName || req.user.name || "Reader",
          addedByEmail: addedByEmail || req.user.email,
          addedAt: new Date().toISOString(),
        };

        const result = await booksCollection.insertOne(newBook);
        res.status(201).json({ ...newBook, _id: result.insertedId });
      } catch (err) {
        res.status(500).json({ message: "Failed to add book", error: err.message });
      }
    });

    // 4. PATCH /books/:id — update a book (protected, owner only)
    app.patch("/books/:id", verifyToken, async (req, res) => {
      try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) {
          return res.status(400).json({ message: "Invalid book ID" });
        }

        const existing = await booksCollection.findOne({ _id: new ObjectId(id) });
        if (!existing) {
          return res.status(404).json({ message: "Book not found" });
        }
        if (existing.addedByEmail !== req.user.email) {
          return res.status(403).json({ message: "Forbidden: You can only edit your own books" });
        }

        const { title, author, category, image, description, totalCopies } = req.body;
        const updateDoc = {
          $set: {
            ...(title !== undefined && { title }),
            ...(author !== undefined && { author }),
            ...(category !== undefined && { category }),
            ...(image !== undefined && { image }),
            ...(description !== undefined && { description }),
            ...(totalCopies !== undefined && {
              totalCopies: Math.max(0, Number(totalCopies)),
            }),
          },
        };

        await booksCollection.updateOne({ _id: new ObjectId(id) }, updateDoc);
        const updated = await booksCollection.findOne({ _id: new ObjectId(id) });
        res.json(updated);
      } catch (err) {
        res.status(500).json({ message: "Failed to update book", error: err.message });
      }
    });

    // 5. DELETE /books/:id — delete a book (protected, owner only)
    app.delete("/books/:id", verifyToken, async (req, res) => {
      try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) {
          return res.status(400).json({ message: "Invalid book ID" });
        }

        const existing = await booksCollection.findOne({ _id: new ObjectId(id) });
        if (!existing) {
          return res.status(404).json({ message: "Book not found" });
        }
        if (existing.addedByEmail !== req.user.email) {
          return res.status(403).json({ message: "Forbidden: You can only delete your own books" });
        }

        await booksCollection.deleteOne({ _id: new ObjectId(id) });
        res.json({ deleted: true, id });
      } catch (err) {
        res.status(500).json({ message: "Failed to delete book", error: err.message });
      }
    });

    // 6. POST /borrows — borrow a book (protected, uses $inc & prevents double borrow)
    app.post("/borrows", verifyToken, async (req, res) => {
      try {
        const { bookId, returnDate } = req.body;
        const userEmail = req.user.email;

        if (!bookId || !ObjectId.isValid(bookId)) {
          return res.status(400).json({ message: "Valid bookId is required" });
        }

        const book = await booksCollection.findOne({ _id: new ObjectId(bookId) });
        if (!book) {
          return res.status(404).json({ message: "Book not found" });
        }

        if (book.totalCopies <= 0) {
          return res.status(400).json({ message: "Book is currently not available" });
        }

        const alreadyBorrowed = await borrowsCollection.findOne({
          bookId,
          userEmail,
        });
        if (alreadyBorrowed) {
          return res.status(400).json({ message: "You have already borrowed this book" });
        }

        const borrowDoc = {
          bookId,
          bookTitle: book.title,
          bookImage: book.image,
          userEmail,
          borrowDate: new Date().toISOString().split("T")[0],
          returnDate:
            returnDate ||
            new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
        };

        const result = await borrowsCollection.insertOne(borrowDoc);

        await booksCollection.updateOne(
          { _id: new ObjectId(bookId) },
          { $inc: { totalCopies: -1 } }
        );

        res.status(201).json({ ...borrowDoc, _id: result.insertedId });
      } catch (err) {
        res.status(500).json({ message: "Failed to borrow book", error: err.message });
      }
    });

    // 7. GET /borrows — get the borrows of the logged in user (protected)
    app.get("/borrows", verifyToken, async (req, res) => {
      try {
        const borrows = await borrowsCollection
          .find({ userEmail: req.user.email })
          .sort({ _id: -1 })
          .toArray();
        res.json(borrows);
      } catch (err) {
        res.status(500).json({ message: "Failed to fetch borrows", error: err.message });
      }
    });

    // 8. DELETE /borrows/:id — return a book (protected, uses $inc to increase copy)
    app.delete("/borrows/:id", verifyToken, async (req, res) => {
      try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) {
          return res.status(400).json({ message: "Invalid borrow ID" });
        }

        const borrowRecord = await borrowsCollection.findOne({ _id: new ObjectId(id) });
        if (!borrowRecord) {
          return res.status(404).json({ message: "Borrow record not found" });
        }
        if (borrowRecord.userEmail !== req.user.email) {
          return res.status(403).json({ message: "Forbidden" });
        }

        await borrowsCollection.deleteOne({ _id: new ObjectId(id) });

        if (ObjectId.isValid(borrowRecord.bookId)) {
          await booksCollection.updateOne(
            { _id: new ObjectId(borrowRecord.bookId) },
            { $inc: { totalCopies: 1 } }
          );
        }

        res.json({ returned: true, id });
      } catch (err) {
        res.status(500).json({ message: "Failed to return book", error: err.message });
      }
    });

    app.listen(port, () => {
      console.log(`BookNook server listening on port ${port}`);
    });
  } catch (err) {
    console.error("MongoDB connection error:", err);
  }
}

run();
