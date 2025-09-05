import { useState, useRef } from "react";

export default function VoiceAssistant() {
    const [recording, setRecording] = useState(false);
    const [responseAudio, setResponseAudio] = useState(null);
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);
    

    const startRecording = async () => {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);

        mediaRecorderRef.current.ondataavailable = (event) => {
            if (event.data.size > 0) {
                audioChunksRef.current.push(event.data);
            }
        };

        mediaRecorderRef.current.onstop = async () => {
            const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
            audioChunksRef.current = [];
            
            const formData = new FormData();
            formData.append("audio", audioBlob);

            try {
                const response = await fetch("http://localhost:8000/api/process-audio", {
                    method: "POST",
                    body: formData,
                });
            
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
            
                const responseBlob = await response.blob(); // Convert response to Blob
                const audioUrl = URL.createObjectURL(responseBlob); // Create Object URL
                setResponseAudio(audioUrl); // Update state to trigger playback
            } catch (error) {
                console.error("Fetch error:", error);
                alert("Failed to fetch response from backend. Check the console for more details.");
            }
        };

        mediaRecorderRef.current.start();
        setRecording(true);
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
            setRecording(false);
        }
    };

    return (
        <div className="flex flex-col items-center p-6 bg-gray-100 min-h-screen">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">Voice Assistant</h1>
            <button 
                onClick={recording ? stopRecording : startRecording} 
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md transition duration-200">
                {recording ? "Stop Recording" : "Start Recording"}
            </button>
            {responseAudio && (
                <audio controls className="mt-6 w-full max-w-md border border-gray-300 rounded-lg shadow-md">
                    <source src={responseAudio} type="audio/mpeg" />
                </audio>
            )}
        </div>
    );
}
