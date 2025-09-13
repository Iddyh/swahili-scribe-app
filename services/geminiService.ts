import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

/**
 * Transcribes an audio file using the Gemini API.
 * @param base64Audio The base64 encoded audio data.
 * @param mimeType The MIME type of the audio data.
 * @returns The transcribed text.
 */
export async function transcribeAudio(base64Audio: string, mimeType: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          parts: [
            {
              inlineData: {
                data: base64Audio,
                mimeType: mimeType,
              },
            },
            {
              text: 'Please transcribe this Swahili audio and identify the different speakers.',
            },
          ],
        },
      ],
      config: {
        systemInstruction: "You are an expert transcriber specializing in Swahili. Your task is to transcribe the audio and perform speaker diarization. Identify each speaker and label them as 'Speaker 1', 'Speaker 2', and so on. Format the output with the speaker label followed by their speech on the same line. Place each speaker's turn on a new line. For example:\nSpeaker 1: [transcription]\nSpeaker 2: [transcription]\nIf you can only identify one speaker, do not add any labels and provide only the raw transcription.",
      }
    });

    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Could not transcribe audio. The API returned an error.");
  }
}