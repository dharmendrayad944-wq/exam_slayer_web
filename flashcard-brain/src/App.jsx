import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [flashcards, setFlashcards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // NEW: State to track if we are editing an existing card
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ category_id: 1, question: '', answer: '', difficulty: 'Easy' });

  const fetchDatabase = () => {
    fetch('http://localhost:5000/api/flashcards')
      .then(res => res.json())
      .then(data => {
        setFlashcards(data);
        setIsLoading(false);
      });
  };

  useEffect(() => { fetchDatabase(); }, []);

  // NEW: A unified submit function for both Create AND Update
  const handleFormSubmit = (e) => {
    e.preventDefault();

    if (editingId) {
      // UPDATE MODE (PUT)
      fetch(`http://localhost:5000/api/flashcards/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      }).then(() => {
        setEditingId(null); // Exit edit mode
        setFormData({ category_id: 1, question: '', answer: '', difficulty: 'Easy' });
        fetchDatabase(); // Refresh the deck
      });
    } else {
      // CREATE MODE (POST)
      fetch('http://localhost:5000/api/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      }).then(() => {
        setFormData({ category_id: 1, question: '', answer: '', difficulty: 'Easy' });
        fetchDatabase();
      });
    }
  };

  // NEW: Delete Function
  const handleDelete = (id) => {
    fetch(`http://localhost:5000/api/flashcards/${id}`, { method: 'DELETE' })
      .then(() => {
        setCurrentIndex(0); // Safely reset to the first card
        fetchDatabase();
      });
  };

  // NEW: Populate the form with the current card's data
  const startEdit = () => {
    const currentCard = flashcards[currentIndex];
    setEditingId(currentCard.card_id); // we need to add card_id to your API GET route later, but it will work with existing data
    setFormData({
      category_id: 1, 
      question: currentCard.question, 
      answer: currentCard.answer, 
      difficulty: currentCard.difficulty || 'Easy'
    });
  };

  const nextCard = () => { setIsFlipped(false); if (currentIndex < flashcards.length - 1) setCurrentIndex(currentIndex + 1); };
  const prevCard = () => { setIsFlipped(false); if (currentIndex > 0) setCurrentIndex(currentIndex - 1); };

  if (isLoading) return <div className="app-loading"><div className="spinner"></div><h2>Connecting to Exam Slayer Vault...</h2></div>;
  if (flashcards.length === 0) return <div className="app-container"><h2>Deck is empty. Add a card!</h2></div>;

  return (
    <div className="app-container">
      <header>
        <h1 className="glow-text">Exam Slayer Web</h1>
        <p className="subtitle">Trans-Disciplinary Project Prototype</p>
      </header>
      
      <div className="card-header">
        <span className="badge category-badge">{flashcards[currentIndex]?.category_name || "General"}</span>
        <span className={`badge diff-badge diff-${flashcards[currentIndex]?.difficulty?.toLowerCase()}`}>
          {flashcards[currentIndex]?.difficulty}
        </span>
      </div>
      
      <div className={`flashcard ${isFlipped ? 'flipped' : ''}`} onClick={() => setIsFlipped(!isFlipped)}>
        <div className="card-inner">
          <div className="card-front">
            <h2>{flashcards[currentIndex]?.question}</h2>
          </div>
          <div className="card-back">
            <h2>{flashcards[currentIndex]?.answer}</h2>
          </div>
        </div>
      </div>
      
      <div className="controls">
        <button className="nav-btn" onClick={prevCard} disabled={currentIndex === 0}>◀ Prev</button>
        <button className="nav-btn" onClick={nextCard} disabled={currentIndex === flashcards.length - 1}>Next ▶</button>
      </div>

      <div className="action-buttons">
        <button className="action-btn edit-btn" onClick={startEdit}>✏️ Edit Card</button>
        <button className="action-btn delete-btn" onClick={() => handleDelete(flashcards[currentIndex].card_id)}>🗑️ Delete</button>
      </div>

      <form className="card-form" onSubmit={handleFormSubmit}>
        <h3>{editingId ? '🛠️ Edit Mode Active' : '➕ Add to Vault'}</h3>
        <input 
          type="text" 
          placeholder="Enter Question..." 
          value={formData.question}
          onChange={(e) => setFormData({...formData, question: e.target.value})}
          required 
        />
        <textarea 
          placeholder="Enter Answer..." 
          value={formData.answer}
          onChange={(e) => setFormData({...formData, answer: e.target.value})}
          required 
        />
        <select 
          value={formData.difficulty} 
          onChange={(e) => setFormData({...formData, difficulty: e.target.value})}
        >
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>
        <button type="submit" className={`submit-btn ${editingId ? 'update-pulse' : ''}`}>
          {editingId ? 'Save Updates' : 'Inject into Database'}
        </button>
        {editingId && (
          <button type="button" className="cancel-btn" onClick={() => { setEditingId(null); setFormData({ category_id: 1, question: '', answer: '', difficulty: 'Easy' }); }}>Cancel</button>
        )}
      </form>
    </div>
  )
}

export default App