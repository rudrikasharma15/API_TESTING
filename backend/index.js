require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');
const bodyParser = require('body-parser');
const cors = require('cors');


const app = express();
const PORT = process.env.PORT || 8080;


app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));


// TTS Proxy
app.post('/api/tts', async (req, res) => {
try {
const { text, voice = 'alloy' } = req.body;
if (!text) return res.status(400).json({ error: 'text required' });


const elevenUrl = `https://api.elevenlabs.io/v1/text-to-speech/${voice}`;
const elevenRes = await fetch(elevenUrl, {
method: 'POST',
headers: {
'Content-Type': 'application/json',
'xi-api-key': process.env.ELEVEN_API_KEY
},
body: JSON.stringify({ text })
});


if (!elevenRes.ok) {
const errText = await elevenRes.text();
return res.status(502).send(errText);
}


const arrayBuffer = await elevenRes.arrayBuffer();
const buffer = Buffer.from(arrayBuffer);


res.set({
'Content-Type': 'audio/mpeg',
'Content-Length': buffer.length,
'Cache-Control': 'no-store'
});
res.send(buffer);
} catch (err) {
console.error(err);
res.status(500).json({ error: err.message });
}
});


// Voices list proxy
app.get('/api/voices', async (req, res) => {
try {
const voicesRes = await fetch('https://api.elevenlabs.io/v1/voices', {
headers: { 'xi-api-key': process.env.ELEVEN_API_KEY }
});
const data = await voicesRes.json();
res.json(data);
} catch (err) {
res.status(500).json({ error: err.message });
}
});


app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));