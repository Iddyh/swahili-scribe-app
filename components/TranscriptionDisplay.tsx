import React, { useState, useEffect, useMemo } from 'react';
import { CheckIcon, ClipboardIcon, ArrowPathIcon, PencilIcon, XCircleIcon } from './icons';

interface TranscriptionDisplayProps {
  transcription: string;
  onReset: () => void;
}

export const TranscriptionDisplay: React.FC<TranscriptionDisplayProps> = ({ transcription, onReset }) => {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(transcription);

  useEffect(() => {
    setEditedText(transcription);
    setIsEditing(false);
  }, [transcription]);

  const speakerCount = useMemo(() => {
    if (!transcription) return 0;
    const speakerLabels = new Set(transcription.match(/Speaker \d+:/g));
    return speakerLabels.size;
  }, [transcription]);

  const handleCopy = () => {
    navigator.clipboard.writeText(editedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedText(transcription);
    setIsEditing(false);
  };

  const renderTranscription = () => {
    return editedText.split('\n').map((line, index) => {
      const speakerMatch = line.match(/^(Speaker \d+:)(.*)/);
      if (speakerMatch) {
        const [, speakerLabel, speech] = speakerMatch;
        return (
          <p key={index} className="leading-relaxed">
            <strong className="text-brand-primary font-semibold mr-2">{speakerLabel}</strong>
            <span className="text-gray-300">{speech}</span>
          </p>
        );
      }
      // Preserve empty lines and render non-speaker lines
      return <p key={index} className="leading-relaxed">{line || '\u00A0'}</p>;
    });
  };

  return (
    <div className="w-full p-4 animate-fade-in">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-white">Transcription Result</h2>
          {speakerCount > 0 && (
             <span className="text-xs font-medium bg-brand-muted/70 text-gray-300 px-2 py-1 rounded-full">
               {speakerCount} Speaker{speakerCount > 1 ? 's' : ''}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                className="flex items-center gap-1.5 bg-brand-primary hover:bg-brand-secondary px-3 py-1.5 rounded-md text-sm transition-colors text-white"
                title="Save Changes"
              >
                <CheckIcon className="w-4 h-4" />
                Save
              </button>
              <button
                onClick={handleCancel}
                className="flex items-center gap-1.5 bg-brand-muted/50 hover:bg-brand-muted px-3 py-1.5 rounded-md text-sm transition-colors"
                title="Cancel"
              >
                <XCircleIcon className="w-4 h-4" />
                Cancel
              </button>
            </>
          ) : (
            <>
               <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-1.5 bg-brand-muted/50 hover:bg-brand-muted px-3 py-1.5 rounded-md text-sm transition-colors"
                title="Edit Transcription"
              >
                <PencilIcon className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 bg-brand-muted/50 hover:bg-brand-muted px-3 py-1.5 rounded-md text-sm transition-colors"
                title="Copy to Clipboard"
              >
                {copied ? <CheckIcon className="w-4 h-4 text-brand-primary" /> : <ClipboardIcon className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <button
                onClick={onReset}
                className="flex items-center gap-1.5 bg-brand-primary hover:bg-brand-secondary px-3 py-1.5 rounded-md text-sm transition-colors text-white"
                title="New Transcription"
              >
                <ArrowPathIcon className="w-4 h-4"/>
                New
              </button>
            </>
          )}
        </div>
      </div>
      <div className="w-full p-4 bg-brand-bg rounded-lg max-h-96 overflow-y-auto border border-brand-muted focus-within:border-brand-primary focus-within:ring-1 focus-within:ring-brand-primary transition-colors">
        {isEditing ? (
          <textarea
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            className="w-full h-80 bg-transparent text-gray-300 font-mono text-sm leading-relaxed resize-none border-0 focus:ring-0 p-0"
            aria-label="Transcription editor"
            autoFocus
          />
        ) : (
           <div className="font-mono text-sm whitespace-pre-wrap">
            {renderTranscription()}
          </div>
        )}
      </div>
    </div>
  );
};