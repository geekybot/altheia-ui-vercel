/**
 * React Hook for IPFS File Upload using Simple Backend Integration
 */

import { useState } from 'react';
import { simpleIPFSService, FileUploadProgress } from '../services/simpleIPFSService';

interface UseIPFSUploadOptions {
  onProgress?: (progress: FileUploadProgress) => void;
  onSuccess?: (files: UploadedFileData[]) => void;
  onError?: (error: string) => void;
}

export interface UploadedFileData {
  id: string;
  fileName: string;
  ipfsHash: string;
  fileSize: number;
  gatewayUrl: string;
  uploadedAt: string;
  category: 'kyc' | 'legal' | 'audit' | 'other';
}

export interface UseIPFSUploadReturn {
  uploadSingle: (file: File) => Promise<UploadedFileData>;
  uploadMultiple: (files: File[]) => Promise<UploadedFileData[]>;
  verifyFile: (ipfsHash: string) => Promise<boolean>;
  transformToDocumentFormat: (files: UploadedFileData[]) => any[];
  uploading: boolean;
  error: string | null;
  progress: Record<string, FileUploadProgress>;
}

export const useIPFSUpload = (options: UseIPFSUploadOptions = {}): UseIPFSUploadReturn => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<Record<string, FileUploadProgress>>({});

  const { onProgress, onSuccess, onError } = options;

  const uploadSingle = async (file: File): Promise<UploadedFileData> => {
    setUploading(true);
    setError(null);

    try {
      const result = await simpleIPFSService.uploadFile(file, (progressUpdate) => {
        setProgress(prev => ({
          ...prev,
          [progressUpdate.fileName]: progressUpdate
        }));
        onProgress?.(progressUpdate);
      });

      const uploadedFile: UploadedFileData = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        fileName: file.name,
        ipfsHash: result.IpfsHash,
        fileSize: result.PinSize,
        gatewayUrl: simpleIPFSService.getFileUrl(result.IpfsHash),
        uploadedAt: new Date().toISOString(),
        category: simpleIPFSService.categorizeFile(file.name)
      };

      onSuccess?.([uploadedFile]);
      return uploadedFile;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Upload failed';
      setError(errorMessage);
      onError?.(errorMessage);
      throw err;
    } finally {
      setUploading(false);
      setTimeout(() => setProgress({}), 3000);
    }
  };

  const uploadMultiple = async (files: File[]): Promise<UploadedFileData[]> => {
    setUploading(true);
    setError(null);

    try {
      const result = await simpleIPFSService.uploadFiles(files, (progressUpdate) => {
        setProgress(prev => ({
          ...prev,
          [progressUpdate.fileName]: progressUpdate
        }));
        onProgress?.(progressUpdate);
      });

      const uploadedFiles: UploadedFileData[] = result.results
        .filter(fileResult => fileResult.success && fileResult.result)
        .map((fileResult, index) => ({
          id: `${Date.now()}-${index}-${Math.random().toString(36).substr(2, 9)}`,
          fileName: fileResult.filename,
          ipfsHash: fileResult.result!.IpfsHash,
          fileSize: fileResult.result!.PinSize,
          gatewayUrl: simpleIPFSService.getFileUrl(fileResult.result!.IpfsHash),
          uploadedAt: new Date().toISOString(),
          category: simpleIPFSService.categorizeFile(fileResult.filename)
        }));

      onSuccess?.(uploadedFiles);
      return uploadedFiles;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Upload failed';
      setError(errorMessage);
      onError?.(errorMessage);
      throw err;
    } finally {
      setUploading(false);
      setTimeout(() => setProgress({}), 3000);
    }
  };

  const verifyFile = async (ipfsHash: string): Promise<boolean> => {
    try {
      return await simpleIPFSService.verifyFile(ipfsHash);
    } catch (err) {
      console.error('Verification failed:', err);
      return false;
    }
  };

  const transformToDocumentFormat = (files: UploadedFileData[]) => {
    return files.map(file => 
      simpleIPFSService.transformToDocumentFormat(
        file.fileName,
        {
          IpfsHash: file.ipfsHash,
          PinSize: file.fileSize,
          Timestamp: file.uploadedAt
        },
        file.category
      )
    );
  };

  return {
    uploadSingle,
    uploadMultiple,
    verifyFile,
    transformToDocumentFormat,
    uploading,
    error,
    progress
  };
};
