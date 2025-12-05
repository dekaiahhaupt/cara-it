import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());

// Helper to read/write data
const readData = async () => {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return { users: [], links: [] };
    }
};

const writeData = async (data) => {
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
};

// --- Auth Routes ---

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    const data = await readData();
    const user = data.users.find(u => u.username === username && u.password === password);

    if (user) {
        const { password, ...userWithoutPass } = user;
        res.json(userWithoutPass);
    } else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

// --- User Routes ---

app.get('/api/users', async (req, res) => {
    const data = await readData();
    // Return users without passwords for security
    const safeUsers = data.users.map(({ password, ...u }) => u);
    res.json(safeUsers);
});

app.post('/api/users', async (req, res) => {
    const newUser = req.body;
    const data = await readData();

    if (data.users.find(u => u.username === newUser.username)) {
        return res.status(400).json({ error: 'User already exists' });
    }

    data.users.push(newUser);
    await writeData(data);

    const { password, ...userWithoutPass } = newUser;
    res.json(userWithoutPass);
});

app.delete('/api/users/:username', async (req, res) => {
    const { username } = req.params;
    if (username === 'admin') {
        return res.status(400).json({ error: 'Cannot delete admin' });
    }

    const data = await readData();
    data.users = data.users.filter(u => u.username !== username);
    await writeData(data);
    res.json({ success: true });
});

// --- Link Routes ---

app.get('/api/links', async (req, res) => {
    const data = await readData();
    res.json(data.links);
});

app.post('/api/links', async (req, res) => {
    const newLink = req.body;
    const data = await readData();

    // Assign ID
    const id = Math.max(...data.links.map(l => l.id), 0) + 1;
    const linkWithId = { ...newLink, id };

    data.links.push(linkWithId);
    await writeData(data);
    res.json(linkWithId);
});

app.delete('/api/links/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const data = await readData();
    data.links = data.links.filter(l => l.id !== id);
    await writeData(data);
    res.json({ success: true });
});



// Serve static files from the React app
const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));

// The "catchall" handler: for any request that doesn't
// match one above, send back React's index.html file.
app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
