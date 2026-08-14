import { useRef, useState } from "react";
import "./uploader.css";

function PDFUploader({ onFileSelected }) {
  const inputRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState("");

  const validateFile = (file) => {
    if (!file) return false;

    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file.");
      return false;
    }

    const maxSize = 50 * 1024 * 1024;

    if (file.size > maxSize) {
      setError("PDF files must be smaller than 50 MB.");
      return false;
    }

    setError("");
    return true;
  };

  const selectFile = (file) => {
    if (!validateFile(file)) {
      return;
    }

    setSelectedFile(file);
    onFileSelected(file);
  };

  const handleInputChange = (event) => {
    const file = event.target.files?.[0];

    if (file) {
      selectFile(file);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();

    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];

    if (file) {
      selectFile(file);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleBrowse = () => {
    inputRef.current?.click();
  };

  const handleRemove = () => {
    setSelectedFile(null);
    setError("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }

    onFileSelected(null);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";

    const units = ["Bytes", "KB", "MB", "GB"];
    const index = Math.floor(
      Math.log(bytes) / Math.log(1024)
    );

    return `${(bytes / Math.pow(1024, index)).toFixed(1)} ${
      units[index]
    }`;
  };

  return (
    <div className="pdf-uploader">

      {!selectedFile ? (
        <>
          <div
            className={`upload-dropzone ${
              isDragging ? "dragging" : ""
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={handleBrowse}
          >
            <div className="upload-icon">
              📄
            </div>

            <h2>Drop your PDF here</h2>

            <p>
              or click to browse your files
            </p>

            <span>
              PDF files up to 50 MB
            </span>

            <input
              ref={inputRef}
              type="file"
              accept="application/pdf"
              onChange={handleInputChange}
              hidden
            />
          </div>

          {error && (
            <div className="upload-error">
              {error}
            </div>
          )}
        </>
      ) : (
        <div className="selected-file">

          <div className="file-icon">
            📕
          </div>

          <div className="file-info">
            <strong>
              {selectedFile.name}
            </strong>

            <span>
              {formatFileSize(selectedFile.size)}
            </span>
          </div>

          <button
            type="button"
            className="remove-file"
            onClick={handleRemove}
          >
            Remove
          </button>

        </div>
      )}

    </div>
  );
}

export default PDFUploader;