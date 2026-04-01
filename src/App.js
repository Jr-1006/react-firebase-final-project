import { useState, useEffect, useCallback } from "react";
import { db } from "./firebase";
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  setDoc,
} from "firebase/firestore";
import "./App.css";

const notesCollection = collection(db, "notes");

function App() {
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotes = useCallback(async () => {
    const data = await getDocs(notesCollection);
    setNotes(
      data.docs.map((d) => ({
        ...d.data(),
        id: d.id,
      }))
    );
    setLoading(false);
  }, []);

  const addNote = async () => {
    const text = note.trim();
    if (text === "") return;

    const id = crypto.randomUUID();
    const payload = { text, createdAt: new Date() };
    setNote("");
    setNotes((prev) => [{ id, ...payload }, ...prev]);

    try {
      await setDoc(doc(db, "notes", id), payload);
    } catch {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      setNote(text);
    }
  };

  const deleteNote = async (id) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    try {
      await deleteDoc(doc(db, "notes", id));
    } catch {
      fetchNotes();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") addNote();
  };

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  return (
    <div className="app">
      <div className="noise" />

      <header className="header">
        <div className="header-top">
          <span className="label">NOTESPACE</span>
          <span className="count">{notes.length} notes</span>
        </div>
        <h1 className="title">
          Your <em>thoughts</em>,<br />
          captured.
        </h1>
      </header>

      <main className="main">
        <div className="input-row">
          <input
            className="input"
            type="text"
            placeholder="What's on your mind?"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button type="button" className="btn-add" onClick={addNote}>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </div>

        <div className="notes-section">
          {loading ? (
            <div className="empty-state">
              <div className="spinner large" />
            </div>
          ) : notes.length === 0 ? (
            <div className="empty-state">
              <p className="empty-text">
                Nothing here yet.
                <br />
                Add your first note above.
              </p>
            </div>
          ) : (
            <ul className="notes-list">
              {notes.map((n, i) => (
                <li
                  className="note-item"
                  key={n.id}
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <span className="note-index">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="note-text">{n.text}</p>
                  <button
                    type="button"
                    className="btn-delete"
                    onClick={() => deleteNote(n.id)}
                    aria-label="Delete note"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14H6L5 6" />
                      <path d="M10 11v6M14 11v6" />
                      <path d="M9 6V4h6v2" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      <footer className="footer">
        <span>Powered by Firebase + React</span>
      </footer>
    </div>
  );
}

export default App;
