import express from 'express';
import 'dotenv/config';
import cors from 'cors';
import path from 'path';
import { AccessToken } from 'livekit-server-sdk';

const app = express();
const PORT = process.env.PORT || 5000;

const LIVEKIT_API_KEY = 'devkey';
const LIVEKIT_API_SECRET = process.env.LIVEKIT_SECRET;

app.use(cors({
    origin: process.env.CORS_ORIGIN
}));
app.use(express.json());
const __dirname = import.meta.dirname;
const publicFolder = path.join(__dirname, 'public');
app.use(express.static(publicFolder));

app.get('/api', (_, res) => {
    return res.status(200).json({success: true, message: 'LiveKit token server is running!'})
});

// Generate a LiveKit access token for a Host or Student
app.post('/api/get-token', async (req, res) => {
    try {
        const { roomName, participantName, role } = req.body;

        if(!roomName || !participantName)
            return res.status(400).json({
                success: false,
                error: 'roomName and participantName are required!'
            });

        const userRole = role === "host" ? 'host' : 'student';

        const token = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
            identity: participantName,
            name: `${participantName} (${userRole})`,
            metadata: JSON.stringify({role: userRole})
        });

        token.addGrant({
            roomJoin: true,
            room: roomName,
            canPublish: true,
            canSubscribe: true,
            roomAdmin: userRole === 'host'
        });

        const jwt = await token.toJwt();

        res.status(200).json({success: true, token: jwt, message: "Token generated successfully!"});
    } catch (e) {
        console.log('Error creating token: ', e);
        res.status(500).json({success: false,  error: process.env.MODE === "dev" ? e.message : "Failed to generate token"});
    }
});

app.use((_, res) => {
    res.sendFile(path.join(publicFolder, 'index.html'));
});

app.listen(PORT, (e) => {
    if(e) {
        console.log(`Error starting application: ${e.message}`);
        process.exit(1);
    }

    console.log(`Server running on PORT: ${PORT}`);
});