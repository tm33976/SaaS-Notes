// src/app/notes/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Note {
  id: string;
  title: string;
  content: string;
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchNotes = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login'); // Redirect if not logged in
        return;
      }

      const res = await fetch('/api/notes', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setNotes(data);
      } else {
        // Handle token expiration or other errors
        localStorage.removeItem('token');
        router.push('/login');
      }
      setIsLoading(false);
    };
    fetchNotes();
  }, [router]);

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const token = localStorage.getItem('token');

    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title: newNoteTitle }),
    });

    if (res.status === 403) {
      // This is the "Upgrade to Pro" message
      const { error } = await res.json();
      setError(error);
    } else if (res.ok) {
      const newNote = await res.json();
      setNotes([newNote, ...notes]); // Add new note to the top of the list
      setNewNoteTitle('');
    } else {
      setError('Failed to create note.');
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    const token = localStorage.getItem('token');
    if (!confirm('Are you sure you want to delete this note?')) return;

    const res = await fetch(`/api/notes/${noteId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (res.ok) {
      setNotes(notes.filter((note) => note.id !== noteId));
    } else {
      alert('Failed to delete note.');
    }
  };
  
  if (isLoading) return <p>Loading...</p>;

  return (
    <div style={{ maxWidth: '600px', margin: '50px auto' }}>
      <h1>My Notes</h1>
      
      <form onSubmit={handleCreateNote} style={{ marginBottom: '20px' }}>
        <input
          type="text"
          value={newNoteTitle}
          onChange={(e) => setNewNoteTitle(e.target.value)}
          placeholder="New note title"
          required
          style={{ width: '80%', padding: '8px' }}
        />
        <button type="submit" style={{ width: '18%', padding: '8px' }}>Create</button>
      </form>

      {error && <p style={{ color: 'red', fontWeight: 'bold' }}>{error}</p>}

      <div>
        {notes.map((note) => (
          <div key={note.id} style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{note.title}</span>
            <button onClick={() => handleDeleteNote(note.id)} style={{ backgroundColor: '#ff4d4d', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer' }}>
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}