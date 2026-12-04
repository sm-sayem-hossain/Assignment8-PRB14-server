const { MongoClient } = require("mongodb");
require("dotenv").config();

const SEED_BOOKS = [
  {
    title: "Atomic Habits",
    author: "James Clear",
    category: "Others",
    image: "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/1f/1b/d3/1f1bd34a-aa29-25e8-b133-7e19b38a5702/9780735211308.d.jpg/600x900bb.jpg",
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
    image: "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/2c/e4/ce/2ce4ceea-1b96-3e9c-3a13-0a6b6b723091/9781524704551.d.jpg/600x900bb.jpg",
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
    image: "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/31/d7/8c/31d78c22-9fe6-4977-2d3e-e02e037bb182/9780857197696.jpg/600x900bb.jpg",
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
    image: "https://is1-ssl.mzstatic.com/image/thumb/Publication128/v4/85/65/db/8565db0b-0a9d-0c64-f99f-7ef3e1123e94/9780062316103_marketingimage.jpg/600x900bb.jpg",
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
    image: "https://is1-ssl.mzstatic.com/image/thumb/Publication111/v4/86/92/67/86926703-1976-45e5-b49f-1094dfd80cba/9780553896923.jpg/600x900bb.jpg",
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
    image: "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/9d/26/72/9d267264-14ff-6964-573c-c22d3398fe05/9780525559481.d.jpg/600x900bb.jpg",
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
    image: "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/7a/44/22/7a4422b4-7a14-685d-4282-2883c6c14605/9780547761404.jpg/600x900bb.jpg",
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
    image: "https://is1-ssl.mzstatic.com/image/thumb/Publication6/v4/39/05/1b/39051b03-69be-35bf-80c9-2f1d412c2995/9780307800985.jpg/600x900bb.jpg",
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
    image: "https://is1-ssl.mzstatic.com/image/thumb/Publication111/v4/5a/23/10/5a231085-a455-131c-8e1b-8d1331f6e5de/9780062416216_marketingimage.jpg/600x900bb.jpg",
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
