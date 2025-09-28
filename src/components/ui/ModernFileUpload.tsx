/**
 * Modern File Upload Component with IPFS Integration
 * 
 * Features:
 * - Drag & drop interface
 * - Multiple file upload
 * - Real-time progress tracking
 * - File validation and error handling
 * - Secure IPFS upload using Pinata signed URLs
 * - Beautiful UI with Tailwind CSS
 */

import React, { useState, useCallback, useRef } from 'react';
import { Upload, X, FileText, CheckCircle, AlertCircle, Hash, Eye } from 'lucide-react';
import { simpleIPFSService, FileUploadProgress } from '../../services/simpleIPFSService';

interface UploadedFile {
  id: string;
  fileName: string;
  ipfsHash: string;
  fileSize: number;
  gatewayUrl: string;
  uploadedAt: string;
  category: 'kyc' | 'legal' | 'audit' | 'other';
}

interface ModernFileUploadProps {
  maxFiles?: number;
  onFilesChange?: (files: UploadedFile[]) => void;
  allowedTypes?: string[];
  maxFileSize?: number; // in MB
  categories?: Array<{ value: string; label: string }>;
  className?: string;
}

const defaultCategories = [
  { value: 'kyc', label: 'KYC Documents' },
  { value: 'legal', label: 'Legal Documents' },
  { value: 'audit', label: 'Audit Reports' },
  { value: 'other', label: 'Other' }
];

export const ModernFileUpload: React.FC<ModernFileUploadProps> = ({
  maxFiles = 10,
  onFilesChange,
  allowedTypes = ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg', '.gif', '.zip', '.csv', '.txt'],
  maxFileSize = 10,
  categories = defaultCategories,
  className = ''
}) => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, FileUploadProgress>>({});
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle file selection
  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    
    // Check file limit
    if (uploadedFiles.length + fileArray.length > maxFiles) {
      alert(`Maximum ${maxFiles} files allowed`);
      return;
    }

    setIsUploading(true);

    try {
      // Upload files using simple IPFS service
      const results = await simpleIPFSService.uploadFiles(
        fileArray,
        (progress: FileUploadProgress) => {
          setUploadProgress(prev => ({
            ...prev,
            [progress.fileName]: progress
          }));
        }
      );

      // Convert results to uploaded files with categories
      const newFiles: UploadedFile[] = results.results
        .filter(result => result.success && result.result)
        .map((result, index) => ({
          id: `${Date.now()}-${index}`,
          fileName: result.filename,
          ipfsHash: result.result!.IpfsHash,
          fileSize: result.result!.PinSize,
          gatewayUrl: simpleIPFSService.getFileUrl(result.result!.IpfsHash),
          uploadedAt: new Date().toISOString(),
          category: simpleIPFSService.categorizeFile(result.filename)
        }));

      // Update state
      const allFiles = [...uploadedFiles, ...newFiles];
      setUploadedFiles(allFiles);
      
      // Notify parent component
      if (onFilesChange) {
        onFilesChange(allFiles);
      }

      // Clear progress after successful upload
      setTimeout(() => {
        setUploadProgress({});
      }, 2000);

    } catch (error) {
      console.error('File upload failed:', error);
      alert('File upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  }, [uploadedFiles, maxFiles, onFilesChange]);

  // Drag and drop handlers
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFiles(files);
    }
  }, [handleFiles]);

  // File input change handler
  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
    // Reset input value to allow selecting the same file again
    e.target.value = '';
  }, [handleFiles]);

  // Remove file
  const removeFile = useCallback((fileId: string) => {
    const newFiles = uploadedFiles.filter(file => file.id !== fileId);
    setUploadedFiles(newFiles);
    if (onFilesChange) {
      onFilesChange(newFiles);
    }
  }, [uploadedFiles, onFilesChange]);

  // Update file category
  const updateFileCategory = useCallback((fileId: string, category: string) => {
    const newFiles = uploadedFiles.map(file => 
      file.id === fileId ? { ...file, category: category as any } : file
    );
    setUploadedFiles(newFiles);
    if (onFilesChange) {
      onFilesChange(newFiles);
    }
  }, [uploadedFiles, onFilesChange]);

  // Get file icon
  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    const iconClass = "h-5 w-5";
    
    switch (extension) {
      case 'pdf':
        return <FileText className={`${iconClass} text-red-500`} />;
      case 'doc':
      case 'docx':
        return <FileText className={`${iconClass} text-blue-500`} />;
      case 'png':
      case 'jpg':
      case 'jpeg':
      case 'gif':
        return <FileText className={`${iconClass} text-green-500`} />;
      default:
        return <FileText className={`${iconClass} text-gray-500`} />;
    }
  };

  // Get progress bar color
  const getProgressColor = (status: FileUploadProgress['status']) => {
    switch (status) {
      case 'success':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      case 'uploading':
        return 'bg-blue-500';
      default:
        return 'bg-gray-300';
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Upload Area */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center transition-colors
          ${isDragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}
          ${isUploading ? 'opacity-50 pointer-events-none' : ''}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={allowedTypes.join(',')}
          onChange={handleFileInputChange}
          className="hidden"
        />
        
        <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Upload Documents
        </h3>
        
        <p className="text-gray-600 mb-4">
          Drag and drop files here, or{' '}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-blue-600 hover:text-blue-800 font-medium"
            disabled={isUploading}
          >
            browse files
          </button>
        </p>
        
        <p className="text-sm text-gray-500">
          Supports: {allowedTypes.join(', ')} • Max size: {maxFileSize}MB each • Max files: {maxFiles}
        </p>

        {isUploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 rounded-lg">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
              <p className="text-sm text-gray-600">Uploading to IPFS...</p>
            </div>
          </div>
        )}
      </div>

      {/* Upload Progress */}
      {Object.keys(uploadProgress).length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium text-gray-900">Upload Progress</h4>
          {Object.values(uploadProgress).map((progress) => (
            <div key={progress.fileName} className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">{progress.fileName}</span>
                <div className="flex items-center space-x-2">
                  {progress.status === 'success' && <CheckCircle className="h-4 w-4 text-green-500" />}
                  {progress.status === 'error' && <AlertCircle className="h-4 w-4 text-red-500" />}
                  <span className="text-sm text-gray-600">{Math.round(progress.progress)}%</span>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(progress.status)}`}
                  style={{ width: `${progress.progress}%` }}
                ></div>
              </div>
              {progress.error && (
                <p className="text-sm text-red-600 mt-1">{progress.error}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium text-gray-900">Uploaded Documents ({uploadedFiles.length})</h4>
          {uploadedFiles.map((file) => (
            <div key={file.id} className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  {getFileIcon(file.fileName)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {file.fileName}
                    </p>
                    <p className="text-xs text-gray-500">
                      {(file.fileSize / 1024 / 1024).toFixed(2)} MB • Uploaded {new Date(file.uploadedAt).toLocaleString()}
                    </p>
                    <div className="mt-2 flex items-center space-x-4">
                      <div className="flex items-center space-x-1">
                        <Hash className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-600 font-mono">
                          {file.ipfsHash.substring(0, 20)}...
                        </span>
                      </div>
                      <a
                        href={file.gatewayUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:text-blue-800 flex items-center space-x-1"
                      >
                        <Eye className="h-3 w-3" />
                        <span>View</span>
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 ml-4">
                  <select
                    value={file.category}
                    onChange={(e) => updateFileCategory(file.id, e.target.value)}
                    className="text-sm border border-gray-300 rounded px-2 py-1"
                  >
                    {categories.map(category => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                  
                  <button
                    onClick={() => removeFile(file.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary */}
      {uploadedFiles.length > 0 && (
        <div className="bg-blue-50 rounded-lg p-4">
          <h5 className="font-medium text-blue-900 mb-2">Upload Summary</h5>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-blue-700">Total Files:</span>
              <span className="ml-2 font-medium">{uploadedFiles.length}</span>
            </div>
            <div>
              <span className="text-blue-700">Total Size:</span>
              <span className="ml-2 font-medium">
                {(uploadedFiles.reduce((sum, file) => sum + file.fileSize, 0) / 1024 / 1024).toFixed(2)} MB
              </span>
            </div>
            <div>
              <span className="text-blue-700">KYC Docs:</span>
              <span className="ml-2 font-medium">
                {uploadedFiles.filter(f => f.category === 'kyc').length}
              </span>
            </div>
            <div>
              <span className="text-blue-700">Legal Docs:</span>
              <span className="ml-2 font-medium">
                {uploadedFiles.filter(f => f.category === 'legal').length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModernFileUpload;
