/**
 * Secure IPFS Service using Backend Signed URLs
 * 
 * This service implements the secure upload approach:
 * 1. Request signed upload URL from our backend
 * 2. Upload file directly to Pinata using signed URL
 * 3. Save file metadata to our backend
 * 
 * Benefits:
 * - API keys stay secure on backend
 * - Direct upload to Pinata (better performance)
 * - 30-second URL expiry for security
 */

import { apiService } from "./apiService";

// Types for file upload operations
export interface SecureUploadResult {
  ipfsHash: string;
  gatewayUrl: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
}

export interface FileUploadProgress {
  fileName: string;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}

export class SecureIPFSService {
  private readonly IPFS_GATEWAY = import.meta.env.VITE_IPFS_GATEWAY || 'https://gateway.pinata.cloud/ipfs/';

  /**
   * Upload a single file to IPFS using signed URL
   */
  async uploadFile(
    file: File, 
    onProgress?: (progress: FileUploadProgress) => void
  ): Promise<SecureUploadResult> {
    const progressUpdate = (status: FileUploadProgress['status'], progress: number = 0, error?: string) => {
      if (onProgress) {
        onProgress({
          fileName: file.name,
          progress,
          status,
          error
        });
      }
    };

    try {
      // Validate file
      this.validateFile(file);
      
      progressUpdate('pending', 0);

      // Step 1: Get signed upload URL from our backend
      progressUpdate('uploading', 10);
      const { url: signedUrl } = await apiService.getSignedUploadUrl();

      // Step 2: Upload file directly to Pinata using signed URL
      progressUpdate('uploading', 30);
      
      const formData = new FormData();
      formData.append('file', file);
      
      const uploadResponse = await fetch(signedUrl, {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error(`Upload failed: ${uploadResponse.statusText}`);
      }

      const uploadResult = await uploadResponse.json();
      const ipfsHash = uploadResult.IpfsHash || uploadResult.cid;

      progressUpdate('uploading', 70);

      // Step 3: Generate gateway URL
      const gatewayUrl = `${this.IPFS_GATEWAY}${ipfsHash}`;

      progressUpdate('uploading', 90);

      // Step 4: Save file metadata to our backend
      await apiService.saveFileMetadata({
        file_name: file.name,
        file_type: this.getFileExtension(file.name),
        ipfs_hash: ipfsHash,
        file_size: file.size,
        mime_type: file.type,
        category: this.categorizeFile(file.name)
      });

      const result: SecureUploadResult = {
        ipfsHash,
        gatewayUrl,
        fileName: file.name,
        fileSize: file.size,
        uploadedAt: new Date().toISOString()
      };

      progressUpdate('success', 100);
      return result;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      progressUpdate('error', 0, errorMessage);
      console.error('Secure IPFS upload failed:', error);
      throw error;
    }
  }

  /**
   * Upload multiple files concurrently with individual progress tracking
   */
  async uploadFiles(
    files: File[], 
    onProgress?: (fileProgress: Record<string, FileUploadProgress>) => void
  ): Promise<SecureUploadResult[]> {
    const progressMap: Record<string, FileUploadProgress> = {};
    
    // Initialize progress for all files
    files.forEach(file => {
      progressMap[file.name] = {
        fileName: file.name,
        progress: 0,
        status: 'pending'
      };
    });

    const updateProgress = () => {
      if (onProgress) {
        onProgress({ ...progressMap });
      }
    };

    // Upload files concurrently
    const uploadPromises = files.map(file => 
      this.uploadFile(file, (progress) => {
        progressMap[file.name] = progress;
        updateProgress();
      })
    );

    try {
      updateProgress();
      const results = await Promise.all(uploadPromises);
      return results;
    } catch (error) {
      console.error('Batch upload failed:', error);
      throw error;
    }
  }

  /**
   * Upload JSON metadata to IPFS
   */
  async uploadJSON(data: any, name: string): Promise<string> {
    try {
      // Get signed upload URL
      const { url: signedUrl } = await apiService.getSignedUploadUrl();

      // Create JSON blob
      const jsonBlob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json'
      });

      // Create file from blob
      const jsonFile = new File([jsonBlob], `${name}.json`, {
        type: 'application/json'
      });

      // Upload using signed URL
      const formData = new FormData();
      formData.append('file', jsonFile);
      
      const uploadResponse = await fetch(signedUrl, {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error(`JSON upload failed: ${uploadResponse.statusText}`);
      }

      const uploadResult = await uploadResponse.json();
      const ipfsHash = uploadResult.IpfsHash || uploadResult.cid;

      // Save metadata
      await apiService.saveFileMetadata({
        file_name: jsonFile.name,
        file_type: 'json',
        ipfs_hash: ipfsHash,
        file_size: jsonFile.size,
        mime_type: jsonFile.type,
        category: 'other'
      });

      return ipfsHash;
    } catch (error) {
      console.error('JSON upload to IPFS failed:', error);
      throw error;
    }
  }

  /**
   * Get file content from IPFS
   */
  async getFile(ipfsHash: string): Promise<Blob> {
    try {
      const response = await fetch(`${this.IPFS_GATEWAY}${ipfsHash}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch file: ${response.statusText}`);
      }

      return await response.blob();
    } catch (error) {
      console.error('Error retrieving IPFS file:', error);
      throw error;
    }
  }

  /**
   * Get JSON data from IPFS
   */
  async getJSON<T = any>(ipfsHash: string): Promise<T> {
    try {
      const response = await fetch(`${this.IPFS_GATEWAY}${ipfsHash}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch JSON: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error retrieving IPFS JSON:', error);
      throw error;
    }
  }

  /**
   * Generate IPFS gateway URL
   */
  getGatewayUrl(ipfsHash: string): string {
    return `${this.IPFS_GATEWAY}${ipfsHash}`;
  }

  /**
   * Validate file before upload
   */
  private validateFile(file: File): void {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = [
      '.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg', '.gif', 
      '.zip', '.csv', '.txt', '.json', '.xml'
    ];

    // Check file size
    if (file.size > maxSize) {
      throw new Error(`File size exceeds 10MB limit. Current size: ${(file.size / 1024 / 1024).toFixed(2)}MB`);
    }

    // Check file type
    const extension = this.getFileExtension(file.name);
    if (!allowedTypes.includes(extension)) {
      throw new Error(`File type not supported. Allowed types: ${allowedTypes.join(', ')}`);
    }
  }

  /**
   * Get file extension from filename
   */
  private getFileExtension(fileName: string): string {
    return '.' + fileName.split('.').pop()?.toLowerCase() || '';
  }

  /**
   * Automatically categorize file based on name/type
   */
  categorizeFile(fileName: string): 'kyc' | 'legal' | 'audit' | 'other' {
    const lowerName = fileName.toLowerCase();
    
    if (lowerName.includes('kyc') || lowerName.includes('identity') || lowerName.includes('id')) {
      return 'kyc';
    } else if (lowerName.includes('legal') || lowerName.includes('contract') || lowerName.includes('agreement') || lowerName.includes('terms')) {
      return 'legal';
    } else if (lowerName.includes('audit') || lowerName.includes('financial') || lowerName.includes('statement') || lowerName.includes('report')) {
      return 'audit';
    } else {
      return 'other';
    }
  }

  /**
   * Validate IPFS hash format
   */
  isValidIPFSHash(hash: string): boolean {
    // Basic IPFS hash validation (both v0 and v1)
    const ipfsHashPattern = /^(Qm[1-9A-HJ-NP-Za-km-z]{44}|b[A-Za-z2-7]{58}|B[A-Z2-7]{58}|z[1-9A-HJ-NP-Za-km-z]{48})$/;
    return ipfsHashPattern.test(hash);
  }
}

// Export singleton instance
export const secureIPFSService = new SecureIPFSService();
export default secureIPFSService;
