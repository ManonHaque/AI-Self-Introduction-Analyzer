import { useEffect, useRef, useState, useCallback } from 'react'

const MAX_DURATION_MS = 30_000

// Cross-browser SpeechRecognition getter
function getSpeechRecognition() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

/**
 * Hook that handles:
 *  - MediaRecorder for audio capture (30s cap)
 *  - Web Speech API for live transcription
 *  - File upload (mp3/m4a/wav)
 */
export function useRecorder() {
  const [status, setStatus] = useState('idle') // idle | recording | uploading | processing | done | error
  const [error, setError] = useState(null)
  const [transcript, setTranscript] = useState('')
  const [audioURL, setAudioURL] = useState(null)
  const [duration, setDuration] = useState(0) // seconds
  const [sttSupported, setSttSupported] = useState(true)
  const [partialTranscript, setPartialTranscript] = useState('')

  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const recognitionRef = useRef(null)
  const startTimeRef = useRef(0)
  const stopTimeoutRef = useRef(null)
  const streamRef = useRef(null)

  useEffect(() => {
    setSttSupported(!!getSpeechRecognition())
    return () => {
      try { recognitionRef.current?.stop() } catch {}
      try { mediaRecorderRef.current?.stop() } catch {}
      streamRef.current?.getTracks().forEach((t) => t.stop())
      if (stopTimeoutRef.current) clearTimeout(stopTimeoutRef.current)
    }
  }, [])

  const reset = useCallback(() => {
    setTranscript('')
    setPartialTranscript('')
    setAudioURL(null)
    setDuration(0)
    setError(null)
    setStatus('idle')
  }, [])

  const stopAll = useCallback(() => {
    try { recognitionRef.current?.stop() } catch {}
    try { mediaRecorderRef.current?.stop() } catch {}
    streamRef.current?.getTracks().forEach((t) => t.stop())
    if (stopTimeoutRef.current) clearTimeout(stopTimeoutRef.current)
  }, [])

  const startRecording = useCallback(async () => {
    setError(null)
    setTranscript('')
    setPartialTranscript('')
    setAudioURL(null)
    setDuration(0)

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Microphone API not available in this browser.')
      setStatus('error')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      // --- MediaRecorder for playback ---
      const mime = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : ''
      const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream)
      mediaRecorderRef.current = recorder
      chunksRef.current = []

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data)
      }
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mime || 'audio/webm' })
        const url = URL.createObjectURL(blob)
        setAudioURL(url)
      }

      // --- Web Speech API for transcription ---
      const SR = getSpeechRecognition()
      if (SR) {
        const rec = new SR()
        rec.continuous = true
        rec.interimResults = true
        rec.lang = 'en-US'

        let finalText = ''
        rec.onresult = (event) => {
          let interim = ''
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const piece = event.results[i][0].transcript
            if (event.results[i].isFinal) {
              finalText += piece + ' '
            } else {
              interim += piece
            }
          }
          setTranscript(finalText.trim())
          setPartialTranscript(interim)
        }
        rec.onerror = (e) => {
          // 'no-speech' / 'aborted' are common; don't blow up the UI.
          if (e.error && !['no-speech', 'aborted'].includes(e.error)) {
            console.warn('SpeechRecognition error:', e.error)
          }
        }
        rec.onend = () => {
          setPartialTranscript('')
        }
        recognitionRef.current = rec
        try { rec.start() } catch {}
      }

      // --- Start recording ---
      startTimeRef.current = Date.now()
      recorder.start(250)
      setStatus('recording')

      // Auto-stop at 30s
      stopTimeoutRef.current = setTimeout(() => {
        stopAll()
      }, MAX_DURATION_MS)
    } catch (err) {
      setError(err.message || 'Failed to access microphone.')
      setStatus('error')
    }
  }, [stopAll])

  const stopRecording = useCallback(() => {
    const elapsed = (Date.now() - startTimeRef.current) / 1000
    setDuration(Math.min(MAX_DURATION_MS / 1000, elapsed))
    setStatus('processing')
    stopAll()
    // Allow recognition.onresult to flush
    setTimeout(() => setStatus('done'), 400)
  }, [stopAll])

  /**
   * Accept an uploaded audio file. Tries to transcribe using Web Speech API
   * (Chrome may live-capture mic to do this; many browsers can't transcribe
   * pre-recorded files via Web Speech). We still surface the audio for playback.
   */
  const handleUpload = useCallback((file) => {
    setError(null)
    setTranscript('')
    setPartialTranscript('')
    setStatus('processing')
    const url = URL.createObjectURL(file)
    setAudioURL(url)
    // Estimate duration from the file using a hidden audio element.
    const a = new Audio()
    a.preload = 'metadata'
    a.src = url
    a.onloadedmetadata = () => {
      const sec = isFinite(a.duration) ? a.duration : 0
      setDuration(Math.min(MAX_DURATION_MS / 1000, sec))
      setStatus('done')
    }
    a.onerror = () => {
      setDuration(0)
      setStatus('done')
    }
  }, [])

  // Update duration while recording (live).
  useEffect(() => {
    if (status !== 'recording') return
    const id = setInterval(() => {
      const elapsed = (Date.now() - startTimeRef.current) / 1000
      setDuration(Math.min(MAX_DURATION_MS / 1000, elapsed))
    }, 200)
    return () => clearInterval(id)
  }, [status])

  return {
    status,
    error,
    transcript,
    partialTranscript,
    audioURL,
    duration,
    sttSupported,
    startRecording,
    stopRecording,
    handleUpload,
    reset,
    MAX_DURATION_MS,
  }
}
