# AI Self-Introduction Analyzer

A browser-based tool that scores a 30-second spoken self-introduction.
Built with **React + Vite + Tailwind CSS**, the **Web Speech API** for transcription,
and the **Groq LLM API** for content analysis.

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Use it

1. **Get a free Groq API key** at https://console.groq.com/keys and paste it into the key field
   (stored only in your browser's localStorage).
2. Click **Start recording** and speak for up to 30 seconds, or **Upload** an audio file (`.mp3`, `.m4a`, `.wav`).
3. Click **Analyze my intro** to get a scorecard.

> The Web Speech API used for live transcription is **only available in Chrome and Edge**.
> Audio capture and upload work in any modern browser.

## Scorecard contents

- **Overall score** (0–100) plus a written summary
- **Delivery metrics**: duration, word count, words-per-minute pace, filler words
- **Content analysis**: grammar, vocabulary, structure, confidence, clarity (each 0–100 with feedback)
- **Actionable improvements**

## Project structure

```
src/
├── App.jsx                  # top-level state + layout
├── main.jsx
├── index.css                # Tailwind directives
├── components/
│   ├── Recorder.jsx         # record / upload UI + transcript preview
│   └── Scorecard.jsx        # results view
└── lib/
    ├── useRecorder.js       # MediaRecorder + Web Speech API hook
    ├── metrics.js           # WPM, filler word counting
    └── groq.js              # Groq chat-completions client
```
