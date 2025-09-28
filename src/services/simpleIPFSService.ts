/**
 * Simple IPFS Service for Direct Backend Upload
 * 
 * This service uses your backend's direct Pinata integration:
 * - POST /pinata/upload (single file)
 * - POST /pinata/upload-multiple (multiple files)
 * - POST /pinata/verify/{hash} (verification)
 */

// Types for file upload operations
export interface IPFSUploadResult {
  IpfsHash: string;
  PinSize: number;
  Timestamp: string;
}

export interface MultipleUploadResult {
  totalFiles: number;
  successfulUploads: number;
  results: Array<{
    filename: string;
    success: boolean;
    result?: IPFSUploadResult;
    error?: string;
  }>;
}

export interface FileUploadProgress {
  fileName: string;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
  ipfsHash?: string;
  gatewayUrl?: string;
}

export class SimpleIPFSService {
  private readonly baseURL: string;
  private readonly gatewayURL: string;

  constructor() {
    this.baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
    this.gatewayURL = 'https://pink-kind-marmot-29.mypinata.cloud/ipfs/';
  }

  /**
   * Upload a single file to IPFS
   */
  async uploadFile(
    file: File, 
    onProgress?: (progress: FileUploadProgress) => void
  ): Promise<IPFSUploadResult> {
    const formData = new FormData();
    formData.append('file', file);

    // Update progress - starting upload
    onProgress?.({
      fileName: file.name,
      progress: 0,
      status: 'uploading'
    });

    try {
      const response = await fetch(`${this.baseURL}/pinata/upload`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      const result: IPFSUploadResult = await response.json();

      // Update progress - success
      onProgress?.({
        fileName: file.name,
        progress: 100,
        status: 'success',
        ipfsHash: result.IpfsHash,
        gatewayUrl: this.getFileUrl(result.IpfsHash)
      });

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      
      // Update progress - error
      onProgress?.({
        fileName: file.name,
        progress: 0,
        status: 'error',
        error: errorMessage
      });

      throw error;
    }
  }

  /**
   * Upload multiple files to IPFS
   */
  async uploadFiles(
    files: File[], 
    onProgress?: (progress: FileUploadProgress) => void
  ): Promise<MultipleUploadResult> {
    const formData = new FormData();
    
    // Add each file to form data
    files.forEach(file => {
      formData.append('files', file);
    });

    // Update progress for all files
    files.forEach(file => {
      onProgress?.({
        fileName: file.name,
        progress: 0,
        status: 'uploading'
      });
    });

    try {
      const response = await fetch(`${this.baseURL}/pinata/upload-multiple`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      const result: MultipleUploadResult = await response.json();

      // Update progress for each file based on results
      result.results.forEach(fileResult => {
        onProgress?.({
          fileName: fileResult.filename,
          progress: 100,
          status: fileResult.success ? 'success' : 'error',
          error: fileResult.error,
          ipfsHash: fileResult.result?.IpfsHash,
          gatewayUrl: fileResult.result ? this.getFileUrl(fileResult.result.IpfsHash) : undefined
        });
      });

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      
      // Update progress - error for all files
      files.forEach(file => {
        onProgress?.({
          fileName: file.name,
          progress: 0,
          status: 'error',
          error: errorMessage
        });
      });

      throw error;
    }
  }

  /**
   * Verify a file exists on IPFS
   */
  async verifyFile(ipfsHash: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseURL}/pinata/verify/${ipfsHash}`, {
        method: 'POST'
      });

      if (!response.ok) {
        return false;
      }

      const result = await response.json();
      return result.exists || false;
    } catch (error) {
      console.error('Verification failed:', error);
      return false;
    }
  }

  /**
   * Verify multiple files exist on IPFS
   */
  async verifyFiles(ipfsHashes: string[]): Promise<Record<string, boolean>> {
    try {
      const response = await fetch(`${this.baseURL}/pinata/verify-multiple`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ hashes: ipfsHashes })
      });

      if (!response.ok) {
        throw new Error('Verification failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Batch verification failed:', error);
      // Return all false if verification fails
      return ipfsHashes.reduce((acc, hash) => ({ ...acc, [hash]: false }), {});
    }
  }

  /**
   * Get IPFS file URL using gateway
   */
  getFileUrl(ipfsHash: string): string {
    return `${this.gatewayURL}${ipfsHash}`;
  }

  /**
   * Categorize file based on name and type
   */
  public categorizeFile(fileName: string): 'kyc' | 'legal' | 'audit' | 'other' {
    const name = fileName.toLowerCase();
    
    if (name.includes('kyc') || name.includes('identity') || name.includes('passport')) {
      return 'kyc';
    }
    if (name.includes('legal') || name.includes('license') || name.includes('certificate')) {
      return 'legal';
    }
    if (name.includes('audit') || name.includes('financial') || name.includes('statement')) {
      return 'audit';
    }
    
    return 'other';
  }

  /**
   * Transform upload result to document format for API
   */
  transformToDocumentFormat(
    fileName: string, 
    uploadResult: IPFSUploadResult, 
    category?: 'kyc' | 'legal' | 'audit' | 'other'
  ) {
    return {
      file_name: fileName,
      file_type: fileName.split('.').pop() || '',
      ipfs_hash: uploadResult.IpfsHash,
      file_size: uploadResult.PinSize,
      mime_type: this.getMimeType(fileName),
      category: category || this.categorizeFile(fileName)
    };
  }

  /**
   * Get MIME type from file extension
   */
  private getMimeType(fileName: string): string {
    const extension = fileName.split('.').pop()?.toLowerCase();
    
    const mimeTypes: Record<string, string> = {
      'pdf': 'application/pdf',
      'doc': 'application/msword',
      'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif',
      'txt': 'text/plain',
      'json': 'application/json',
      'xml': 'application/xml',
      'csv': 'text/csv',
      'zip': 'application/zip'
    };

    return mimeTypes[extension || ''] || 'application/octet-stream';
  }
}

// Export singleton instance
export const simpleIPFSService = new SimpleIPFSService();
