const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();

// 1. Initialize Server
const app = express();
app.use(cors()); 
app.use(express.json());

// 2. Build the Database
const db = new sqlite3.Database(':memory:');

db.serialize(() => {
  db.run(`CREATE TABLE Categories (category_id INT PRIMARY KEY, category_name VARCHAR(50))`);
  db.run(`CREATE TABLE Flashcards (card_id INT PRIMARY KEY, category_id INT, question TEXT, answer TEXT, difficulty VARCHAR(20))`);

  db.run(`INSERT INTO Categories (category_id, category_name) VALUES (1, 'Database Relationships'), (2, 'Advanced Queries')`);

  db.run(`INSERT INTO Flashcards (card_id, category_id, question, answer, difficulty) VALUES 
    (101, 1, 'How do you model a one-to-many relationship?', 'By placing a Foreign Key in the "many" table that references the Primary Key of the "one" table.', 'Medium'),
    (102, 2, 'What is the purpose of a CASE clause in SQL?', 'It acts like an IF-THEN-ELSE statement, returning specific values based on defined conditions.', 'Medium')`);
});

// 3A. READ: The GET Route (Sends data to React)
app.get('/api/flashcards', (req, res) => {
  const query = `
   SELECT Flashcards.card_id, Categories.category_name, Flashcards.question, Flashcards.answer, Flashcards.difficulty
    FROM Flashcards
    JOIN Categories ON Flashcards.category_id = Categories.category_id;
  `;
  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// 3B. CREATE: The POST Route (Receives new data from React)
app.post('/api/flashcards', (req, res) => {
  // Grab the data React just sent us
  const { category_id, question, answer, difficulty } = req.body;
  
  // Generate a random ID for the new card
  const card_id = Date.now(); 

  // Inject it into the SQL database
  const query = `INSERT INTO Flashcards (card_id, category_id, question, answer, difficulty) VALUES (?, ?, ?, ?, ?)`;
  
  db.run(query, [card_id, category_id, question, answer, difficulty], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Card successfully added to vault!" });
  });
});

// 3C. UPDATE: The PUT Route (Edit a card)
app.put('/api/flashcards/:id', (req, res) => {
  const { question, answer, difficulty } = req.body;
  const { id } = req.params; // Grabs the ID from the URL

  const query = `UPDATE Flashcards SET question = ?, answer = ?, difficulty = ? WHERE card_id = ?`;
  
  db.run(query, [question, answer, difficulty, id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Card updated successfully!" });
  });
});

// 3D. DELETE: The DELETE Route (Trash a card)
app.delete('/api/flashcards/:id', (req, res) => {
  const { id } = req.params;

  const query = `DELETE FROM Flashcards WHERE card_id = ?`;
  
  db.run(query, [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Card deleted successfully!" });
  });
});

// 4. Start the Server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`API Server running at http://localhost:${PORT}`);
});