
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { InputType } from '../types';
import { MicrophoneIcon, StopCircleIcon, UploadIcon, AudioFileIcon, XCircleIcon } from './icons';

interface AudioInputProps {
  onAudioReady: (file: File | Blob) => void;
  onClear: () => void;
  disabled: boolean;
}

export const AudioInput: React.FC<AudioInputProps> = ({ onAudioReady, onClear, disabled }) => {
  const [inputType, setInputType] = useState<InputType>(InputType.Upload);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleClear = () => {
    setAudioURL(null);
    setFileName('');
    onClear();
  };
  
  useEffect(() => {
    handleClear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputType]);

  const handleStartRecording = useCallback(async () => {
    handleClear();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioURL(url);
        setFileName('recording.webm');
        onAudioReady(audioBlob);
        stream.getTracks().forEach(track => track.stop()); // Stop the microphone access
      };
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone. Please ensure permissions are granted.");
    }
  }, [onAudioReady]);

  const handleStopRecording = useCallback(() => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleClear();
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAudioURL(url);
      setFileName(file.name);
      onAudioReady(file);
    }
  };

  const TabButton: React.FC<{ type: InputType; label: string }> = ({ type, label }) => (
    <button
      onClick={() => setInputType(type)}
      className={`py-2 px-4 text-sm font-medium transition-colors duration-200 ${
        inputType === type
          ? 'text-brand-primary border-b-2 border-brand-primary'
          : 'text-gray-400 hover:text-white'
      }`}
      disabled={disabled}
    >
      {label}
    </button>
  );

  return (
    <div className="w-full">
      <div className="flex justify-center border-b border-brand-muted mb-6">
        <TabButton type={InputType.Upload} label="Upload File" />
        <TabButton type={InputType.Record} label="Record Audio" />
      </div>

      <div className="min-h-[200px] flex flex-col items-center justify-center">
        {inputType === InputType.Upload && !audioURL && (
          <label htmlFor="audio-upload" className="w-full flex flex-col items-center justify-center p-8 border-2 border-dashed border-brand-muted rounded-lg cursor-pointer hover:border-brand-primary hover:bg-gray-800/50 transition-colors">
            <UploadIcon className="w-10 h-10 mb-3 text-brand-muted" />
            <span className="text-gray-300 font-semibold">Click to upload</span>
            <span className="text-xs text-gray-500">MP3, WAV, WEBM, M4A, etc.</span>
            <input id="audio-upload" type="file" accept="audio/*" className="hidden" onChange={handleFileChange} disabled={disabled} />
          </label>
        )}

        {inputType === InputType.Record && !audioURL && (
          <div className="text-center">
            <button onClick={isRecording ? handleStopRecording : handleStartRecording} disabled={disabled} className="flex items-center justify-center w-24 h-24 bg-red-600 hover:bg-red-700 rounded-full transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-red-500/50 shadow-lg">
              {isRecording ? <StopCircleIcon className="w-12 h-12 text-white animate-pulse" /> : <MicrophoneIcon className="w-12 h-12 text-white" />}
            </button>
            <p className="mt-4 text-gray-400">{isRecording ? 'Recording...' : 'Click to start recording'}</p>
          </div>
        )}

        {audioURL && (
           <div className="w-full p-4 bg-gray-800 rounded-lg flex flex-col items-center text-center">
             <div className="flex items-center gap-2 text-brand-primary mb-3">
               <AudioFileIcon className="w-5 h-5"/>
               <p className="font-mono text-sm truncate" title={fileName}>{fileName}</p>
             </div>
             <audio controls src={audioURL} className="w-full max-w-sm rounded-lg"></audio>
             <button onClick={handleClear} className="mt-4 flex items-center gap-1.5 text-sm text-red-400 hover:text-red-300 transition-colors">
               <XCircleIcon className="w-4 h-4" />
               Clear Audio
             </button>
           </div>
        )}
      </div>
    </div>
  );
};
