import { useCallback } from "react";
import { useDropzone } from "react-dropzone";

interface DropzoneProps {
  onFileAccepted: (file: File) => void;
  fileName?: string;
}

export default function Dropzone({ onFileAccepted, fileName }: DropzoneProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles[0]) onFileAccepted(acceptedFiles[0]);
    },
    [onFileAccepted]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
  });

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
        isDragActive ? "border-primary bg-indigo-50" : "border-gray-300 bg-white"
      }`}
    >
      <input {...getInputProps()} />
      {fileName ? (
        <p className="text-sm text-gray-700">Selected: {fileName}</p>
      ) : isDragActive ? (
        <p className="text-sm text-primary">Drop the PDF here...</p>
      ) : (
        <p className="text-sm text-gray-500">Drag & drop your resume PDF here, or click to browse</p>
      )}
    </div>
  );
}
