import { useDropzone } from "react-dropzone";

const MAX = 5 * 1024 * 1024;

export default function Dropzone({ file, onFile, onReject }: {
  file: File | null;
  onFile: (file: File) => void;
  onReject: (message: string) => void;
}) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    maxFiles: 1,
    maxSize: MAX,
    onDropAccepted: (files) => onFile(files[0]),
    onDropRejected: () => onReject("Choose one PDF or Word (.docx) file, 5 MB or smaller."),
  });

  return (
    <div {...getRootProps()}
      className={`group cursor-pointer border px-6 py-14 text-center transition-all duration-300 ${
        isDragActive ? "scale-[1.02] border-coral bg-coral text-deep" : file ? "border-coral" : "border-dashed border-line hover:border-coral"}`}>
      <input {...getInputProps()} aria-label="Resume file" />
      <p key={file?.name} className={`rise break-all font-display text-3xl font-medium sm:text-4xl ${isDragActive ? "" : "text-coral"}`}>
        {isDragActive ? "let go" : file ? file.name : "drop your resume"}
      </p>
      <p className={`mt-2 text-sm ${isDragActive ? "" : "text-muted"}`}>
        {file ? "Click to choose a different file" : "or click to choose a PDF or Word file, up to 5 MB"}
      </p>
    </div>
  );
}
