import React, { useState, useRef } from 'react';


export default function App() {
const [text, setText] = useState('');
const [messages, setMessages] = useState([]);
const audioRef = useRef();


async function sendTTS(msgText) {
const resp = await fetch('http://localhost:8080/api/tts', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ text: msgText, voice: 'alloy' }),
});


if (!resp.ok) {
console.error('TTS failed', await resp.text());
return;
}


const blob = await resp.blob();
const url = URL.createObjectURL(blob);
audioRef.current.src = url;
audioRef.current.play();
}


async function onSend(e) {
e?.preventDefault();
if (!text.trim()) return;


const userMsg = { who: 'you', text };
setMessages((m) => [...m, userMsg]);


// Example bot response
const botText = `Echo: ${text}`;
setTimeout(() => setMessages((m) => [...m, { who: 'bot', text: botText }]), 400);


await sendTTS(botText);
setText('');
}


return (
<div className="container">
<h1>Shakty Voice Agent — Demo</h1>
<div className="chat">
{messages.map((m, i) => (
<div key={i} className={`msg ${m.who}`}>
<strong>{m.who}:</strong> {m.text}
</div>
))}
</div>


<form onSubmit={onSend} className="controls">
<input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type message or record audio" />
<button type="submit">Send</button>
</form>


<audio ref={audioRef} controls style={{ display: 'none' }} />
<p className="note">This demo uses backend proxy to ElevenLabs TTS. Replace bot logic with LLM or voice-NLP logic.</p>
</div>
);
}