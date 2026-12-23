import * as React from 'react'
import { Paperclip, UploadCloud, X } from 'lucide-react'

export interface UploadedFilePreview {
  name: string
  size: number
  url: string
}

export function FileUpload({
  accept,
  files,
  onFilesChange,
  multiple = false,
}: {
  accept?: string
  files: UploadedFilePreview[]
  onFilesChange: (files: UploadedFilePreview[]) => void
  multiple?: boolean
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)

  function handleFiles(fileList: FileList | null) {
    if (!fileList) return
    const previews: UploadedFilePreview[] = Array.from(fileList).map((file) => ({
      name: file.name,
      size: file.size,
      url: URL.createObjectURL(file),
    }))
    onFilesChange(multiple ? [...files, ...previews] : previews)
  }

  return (
    <div className="form-section">
      <div
        className="file-upload-dropzone"
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          handleFiles(e.dataTransfer.files)
        }}
      >
        <UploadCloud className="empty-state-icon" />
        <p className="form-hint">Click to upload or drag and drop a file here</p>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="sr-only-focusable"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
      {files.length > 0 && (
        <div className="table-toolbar-filters">
          {files.map((file, idx) => (
            <span key={`${file.name}-${idx}`} className="file-preview-chip">
              <Paperclip className="ui-button-icon" />
              {file.name}
              <button type="button" onClick={() => onFilesChange(files.filter((_, i) => i !== idx))} aria-label={`Remove ${file.name}`}>
                <X className="ui-button-icon" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
