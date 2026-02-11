"use client";

import { useCallback, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  ALLOWED_EXTENSIONS,
  MAX_FILE_SIZE_LABEL,
} from "@/constants/file.constants";
import { formatFileSize } from "@/lib/validators/file.validator";

/**
 * FileUpload component props
 */
interface FileUploadProps {
  /** Currently selected file */
  file: File | null;
  /** Called when file is selected */
  onFileSelect: (file: File | null) => { success: boolean; error?: string };
  /** Whether the input is disabled */
  disabled?: boolean;
  /** Error message to display */
  error?: string | null;
  /** Additional class name */
  className?: string;
}

/**
 * File upload component with drag and drop support
 */
export const FileUpload = ({
  file,
  onFileSelect,
  disabled = false,
  error,
  className,
}: FileUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const displayError = error || localError;

  /**
   * Handle file selection from input or drop
   */
  const handleFile = useCallback(
    (selectedFile: File | null) => {
      setLocalError(null);
      const result = onFileSelect(selectedFile);
      if (!result.success && result.error) {
        setLocalError(result.error);
      }
    },
    [onFileSelect],
  );

  /**
   * Handle input change
   */
  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = event.target.files?.[0] || null;
      handleFile(selectedFile);
    },
    [handleFile],
  );

  /**
   * Handle drag events
   */
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      if (disabled) return;

      const droppedFile = e.dataTransfer.files?.[0] || null;
      handleFile(droppedFile);
    },
    [disabled, handleFile],
  );

  /**
   * Trigger file input click
   */
  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  /**
   * Remove selected file
   */
  const handleRemove = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      handleFile(null);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    },
    [handleFile],
  );

  return (
    <div className={cn("space-y-2", className)}>
      {/* Drop zone */}
      <div
        onClick={handleClick}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={cn(
          "relative flex flex-col items-center justify-center w-full min-h-[150px] p-6",
          "border-2 border-dashed rounded-lg cursor-pointer transition-colors",
          "hover:bg-muted/50",
          isDragging && "border-primary bg-primary/5",
          displayError && "border-destructive",
          disabled && "opacity-50 cursor-not-allowed",
          !isDragging && !displayError && "border-muted-foreground/25",
        )}
      >
        {/* Hidden input */}
        <input
          ref={inputRef}
          type="file"
          accept={ALLOWED_EXTENSIONS.join(",")}
          onChange={handleInputChange}
          disabled={disabled}
          className="hidden"
        />

        {file ? (
          // File selected state
          <div className="flex flex-col items-center gap-2 text-center">
            <svg
              className="w-10 h-10 text-green-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <p className="font-medium text-foreground">{file.name}</p>
              <p className="text-sm text-muted-foreground">
                {formatFileSize(file.size)}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRemove}
              disabled={disabled}
            >
              Remover arquivo
            </Button>
          </div>
        ) : (
          // Empty state
          <div className="flex flex-col items-center gap-2 text-center">
            <svg
              className="w-10 h-10 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <div>
              <p className="font-medium text-foreground">
                Arraste o arquivo ou clique para selecionar
              </p>
              <p className="text-sm text-muted-foreground">
                Extensões permitidas: {ALLOWED_EXTENSIONS.join(", ")}
              </p>
              <p className="text-sm text-muted-foreground">
                Tamanho máximo: {MAX_FILE_SIZE_LABEL}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Error message */}
      {displayError && <p className="text-sm text-destructive">{displayError}</p>}
    </div>
  );
};

export default FileUpload;
