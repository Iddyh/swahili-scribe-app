
import React, { useState, useCallback } from 'react';
import { AudioInput } from './components/AudioInput';
import { TranscriptionDisplay } from './components/TranscriptionDisplay';
import { Loader } from './components/Loader';
import { transcribeAudio } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';
import { LogoIcon } from './components/icons';

const App: React.FC = () => {
  const [audioFile, setAudioFile] = useState<File | Blob | null>(null);
  const [transcription, setTranscription] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleTranscription = useCallback(async () => {
    if (!audioFile) {
      setError('Please provide an audio file first.');
      return;
    }

    setIsLoading(true);
    setError('');
    setTranscription('');

    try {
      const { base64, mimeType } = await fileToBase64(audioFile);
      const result = await transcribeAudio(base64, mimeType);
      setTranscription(result);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred.';
      setError(`Transcription failed: ${errorMessage}`);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [audioFile]);
  
  const resetState = () => {
    setAudioFile(null);
    setTranscription('');
    setError('');
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-3xl mx-auto">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <LogoIcon className="w-10 h-10 text-brand-primary" />
            <h1 className="text-4xl font-bold tracking-tight text-white">
              Swahili Transcriber <span className="text-brand-primary">AI</span>
            </h1>
          </div>
          <p className="text-lg text-gray-400">
            Upload or record Swahili audio and get a native-level transcription in seconds.
          </p>
        </header>

        <main className="bg-brand-surface rounded-xl shadow-2xl p-6 transition-all duration-300">
          {!transcription && !isLoading && (
            <>
              <AudioInput onAudioReady={setAudioFile} disabled={isLoading} onClear={resetState} />
              <div className="mt-6 text-center">
                <button
                  onClick={handleTranscription}
                  disabled={!audioFile || isLoading}
                  className="w-full sm:w-auto bg-brand-primary hover:bg-brand-secondary disabled:bg-brand-muted disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-lg shadow-lg transform transition-transform duration-200 ease-in-out hover:scale-105 focus:outline-none focus:ring-4 focus:ring-green-500/50"
                >
                  Transcribe Audio
                </button>
              </div>
            </>
          )}

          {isLoading && <Loader />}
          
          {error && !isLoading && (
            <div className="mt-6 p-4 bg-red-900/50 border border-red-700 text-red-200 rounded-lg text-center">
              <p className="font-semibold">Error</p>
              <p>{error}</p>
            </div>
          )}

          {transcription && !isLoading && (
            <TranscriptionDisplay transcription={transcription} onReset={resetState} />
          )}
        </main>
        
        <footer className="text-center mt-8 text-sm text-brand-muted">
          <p>Powered by Google Gemini</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
