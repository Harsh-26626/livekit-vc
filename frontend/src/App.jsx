import { useState } from 'react';
import { LiveKitRoom, VideoConference } from '@livekit/components-react';
import '@livekit/components-styles';

// Local LiveKit server WebSocket URL and Express backend URL
const LIVEKIT_URL = `wss://${window.location.host}`;
const BACKEND_URL = '/api';

export default function App() {
  const [name, setName] = useState('');
  const [roomName, setRoomName] = useState('class-1');
  const [role, setRole] = useState('student');
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Ask our Express backend for a LiveKit access token
  async function handleJoin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/get-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomName: roomName.trim(),
          participantName: name.trim(),
          role,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not get token');
      }

      setToken(data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // If we have a token, connect to the LiveKit room
  if (token) {
    return (
      <div style={{ height: '100vh', width: '100vw' }}>
        <LiveKitRoom
          serverUrl={LIVEKIT_URL}
          token={token}
          connect={true}
          video={true}
          audio={true}
          data-lk-theme="default"
          style={{ height: '100%' }}
          onDisconnected={() => setToken('')}
        >
          <VideoConference />
        </LiveKitRoom>
      </div>
    );
  }

  // Otherwise, show a simple join form
  return (
    <div style={styles.container}>
      <form onSubmit={handleJoin} style={styles.card}>
        <h2 style={{ marginTop: 0 }}>Join LiveKit Room</h2>

        <label style={styles.label}>Your Name</label>
        <input
          type="text"
          placeholder="e.g. Rahul"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={styles.input}
        />

        <label style={styles.label}>Room Name</label>
        <input
          type="text"
          placeholder="e.g. class-1"
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
          required
          style={styles.input}
        />

        <label style={styles.label}>Join As</label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          style={styles.input}
        >
          <option value="host">Host (Teacher)</option>
          <option value="student">Student</option>
        </select>

        {error && <p style={{ color: 'red', margin: '8px 0' }}>{error}</p>}

        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? 'Joining...' : 'Join Room'}
        </button>
      </form>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111827',
    fontFamily: 'sans-serif',
  },
  card: {
    backgroundColor: '#1f2937',
    color: '#f9fafb',
    padding: '24px',
    borderRadius: '10px',
    width: '320px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  label: {
    fontSize: '14px',
    color: '#d1d5db',
  },
  input: {
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #374151',
    backgroundColor: '#111827',
    color: '#f9fafb',
    fontSize: '14px',
  },
  button: {
    marginTop: '8px',
    padding: '12px',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    fontSize: '15px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
};