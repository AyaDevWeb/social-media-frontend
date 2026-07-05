import React, { useState, useRef, useEffect } from "react";

/**
 * Componente para grabar mensajes de voz con duración visible
 *
 * @param {function} onSend - callback para enviar el audio grabado
 */
const VoiceRecorder = ({ onSend }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [audioUrl, setAudioUrl] = useState(null);
    const [duration, setDuration] = useState(0); // ⏱️ segundos
    const mediaRecorderRef = useRef(null);
    const chunks = useRef([]);
    const timerRef = useRef(null);

    // 🎤 Comienza la grabación
    const startRecording = async () => {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);

        recorder.ondataavailable = (e) => {
            if (e.data.size > 0) chunks.current.push(e.data);
        };

        recorder.onstop = () => {
            clearInterval(timerRef.current);
            setDuration(0);

            const blob = new Blob(chunks.current, { type: "audio/webm" });
            const url = URL.createObjectURL(blob);
            setAudioUrl(url);
            onSend?.(blob); // ⏩ Envía el audio si se ha proporcionado callback
            chunks.current = [];
        };

        recorder.start();
        mediaRecorderRef.current = recorder;
        setIsRecording(true);

        // ⏱️ Inicia contador de duración
        timerRef.current = setInterval(() => {
            setDuration((prev) => prev + 1);
        }, 1000);
    };

    // 🛑 Detiene la grabación
    const stopRecording = () => {
        mediaRecorderRef.current?.stop();
        setIsRecording(false);
    };

    // 🧼 Limpia temporizador si el componente se desmonta
    useEffect(() => {
        return () => clearInterval(timerRef.current);
    }, []);

    return (
        <div className="voice-recorder">
            <button
                type="button" // ✅ Esto evita que el botón se comporte como "submit"
                className={`voice-button ${isRecording ? "recording" : ""}`}
                onClick={isRecording ? stopRecording : startRecording}
                title={isRecording ? "Detener grabación" : "Grabar voz"}
            >
                {isRecording ? "⏹️" : "🎙️"}
            </button>

            {/* ⏱️ Duración en segundos */}
            {isRecording && (
                <span className="voice-duration">
                    {String(duration).padStart(2, "0")}s
                </span>
            )}
        </div>
    );
};

export default VoiceRecorder;
