
/**
 * Converts a File or Blob object into a base64 string and its mime type.
 * @param file The File or Blob to convert.
 * @returns A promise that resolves to an object containing the base64 string and mime type.
 */
export const fileToBase64 = (file: File | Blob): Promise<{ base64: string, mimeType: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      if (!base64) {
        reject(new Error("Failed to extract base64 data from file."));
        return;
      }
      resolve({ base64, mimeType: file.type });
    };
    reader.onerror = (error) => reject(error);
  });
};
