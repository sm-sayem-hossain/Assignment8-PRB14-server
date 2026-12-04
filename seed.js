const { MongoClient } = require("mongodb");
require("dotenv").config();

const SEED_BOOKS = [
  {
    title: "Atomic Habits",
    author: "James Clear",
    category: "Others",
    image: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
    description:
      "An insightful guide on how tiny daily habits compound into remarkable personal and professional transformation through clear systems.",
    totalCopies: 5,
    addedByName: "Anya Sharma",
    addedByEmail: "anya@booknook.org",
    addedAt: "2026-11-28T10:00:00.000Z",
  },
  {
    title: "Ikigai",
    author: "Hector Garcia & Francesc Miralles",
    category: "Others",
    image: "https://covers.openlibrary.org/b/isbn/9780143130727-L.jpg",
    description:
      "A gentle exploration of the Japanese secret to a long, purposeful, and joyful life drawn from the centenarians of Okinawa.",
    totalCopies: 4,
    addedByName: "Anya Sharma",
    addedByEmail: "anya@booknook.org",
    addedAt: "2026-11-27T14:30:00.000Z",
  },
  {
    title: "The Psychology of Money",
    author: "Morgan Housel",
    category: "Others",
    image: "https://covers.openlibrary.org/b/isbn/9780857197689-L.jpg",
    description:
      "Timeless lessons on wealth, greed, and happiness showing how financial decisions are shaped more by human behavior than spreadsheets.",
    totalCopies: 3,
    addedByName: "Rafi Ahmed",
    addedByEmail: "rafi@booknook.org",
    addedAt: "2026-11-26T09:15:00.000Z",
  },
  {
    title: "Sapiens: A Brief History of Humankind",
    author: "Yuval Noah Harari",
    category: "History",
    image: "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg",
    description:
      "A sweeping narrative of how Homo sapiens evolved from foraging bands to builders of empires, science, and modern global society.",
    totalCopies: 6,
    addedByName: "Anya Sharma",
    addedByEmail: "anya@booknook.org",
    addedAt: "2026-11-25T16:45:00.000Z",
  },
  {
    title: "A Brief History of Time",
    author: "Stephen Hawking",
    category: "Science",
    image: "https://covers.openlibrary.org/b/isbn/9780553380163-L.jpg",
    description:
      "A landmark introduction to cosmology, black holes, and the origin of the universe written for curious minds everywhere.",
    totalCopies: 3,
    addedByName: "Rafi Ahmed",
    addedByEmail: "rafi@booknook.org",
    addedAt: "2026-11-24T11:20:00.000Z",
  },
  {
    title: "The Midnight Library",
    author: "Matt Haig",
    category: "Fiction",
    image: "https://covers.openlibrary.org/b/isbn/9780525559474-L.jpg",
    description:
      "Between life and death lies a library of infinite books, each offering Nora Seed a chance to experience another life she could have lived.",
    totalCopies: 4,
    addedByName: "Anya Sharma",
    addedByEmail: "anya@booknook.org",
    addedAt: "2026-11-23T08:00:00.000Z",
  },
  {
    title: "The Little Prince",
    author: "Antoine de Saint-Exupery",
    category: "Kids",
    image: "https://covers.openlibrary.org/b/isbn/9780156012195-L.jpg",
    description:
      "A poetic tale of a young prince who travels from asteroid to asteroid, discovering the quiet truths of friendship and imagination.",
    totalCopies: 5,
    addedByName: "Nadia Karim",
    addedByEmail: "nadia@booknook.org",
    addedAt: "2026-11-21T13:10:00.000Z",
  },
  {
    title: "Cosmos",
    author: "Carl Sagan",
    category: "Science",
    image: "https://covers.openlibrary.org/b/isbn/9780345539434-L.jpg",
    description:
      "A lyrical journey through fifteen billion years of cosmic evolution, weaving together astronomy, history, and human curiosity.",
    totalCopies: 2,
    addedByName: "Rafi Ahmed",
    addedByEmail: "rafi@booknook.org",
    addedAt: "2026-11-19T17:00:00.000Z",
  },
  {
    title: "The Alchemist",
    author: "Paulo Coelho",
    category: "Fiction",
    image: "https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg",
    description:
      "The timeless story of Santiago, an Andalusian shepherd boy who journeys across the desert in search of treasure and his personal legend.",
    totalCopies: 4,
    addedByName: "Nadia Karim",
    addedByEmail: "nadia@booknook.org",
    addedAt: "2026-11-18T12:00:00.000Z",
  },
];

async function seed() {
  const client = new MongoClient(process.env.MONGODB_URI);
  try {
    await client.connect();
    const db = client.db(process.env.DB_NAME || "booknook");
    const booksCollection = db.collection("books");
    const count = await booksCollection.countDocuments();
    if (count === 0) {
      const res = await booksCollection.insertMany(SEED_BOOKS);
      console.log(`Seeded ${res.insertedCount} books into MongoDB.`);
    } else {
      console.log(`Books collection already has ${count} documents.`);
    }
  } finally {
    await client.close();
  }
}

seed();
