import { IPFSAssetMetadata, IPFSDocumentReference, AssetSubmissionFormData } from '../types';

// IPFS service for uploading and retrieving metadata
class IPFSService {
  private readonly IPFS_GATEWAY = 'https://ipfs.io/ipfs/';
  private readonly PINATA_API_KEY = import.meta.env.VITE_PINATA_API_KEY;
  private readonly PINATA_SECRET_KEY = import.meta.env.VITE_PINATA_SECRET_KEY;
  private readonly PINATA_ENDPOINT = 'https://api.pinata.cloud/pinning/pinFileToIPFS';
  private readonly PINATA_JSON_ENDPOINT = 'https://api.pinata.cloud/pinning/pinJSONToIPFS';

  /**
   * Upload a single file to IPFS via Pinata
   */
  async uploadFile(file: File): Promise<string> {
    // DEMO MODE: Use hardcoded IPFS hash instead of actual upload
    const DEMO_IPFS_HASH = 'bafkreidba42xxuldqxfpo5oktuakw5sw5qjpccgyhnyxdc55n5xgu5rxda';
    
    console.log('🔄 [IPFS] DEMO MODE: Fake uploading file to IPFS...', { 
      name: file.name, 
      size: file.size, 
      type: file.type 
    });
    
    // Simulate upload delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    console.log('✅ [IPFS] DEMO MODE: Fake upload complete, hash:', DEMO_IPFS_HASH);
    return DEMO_IPFS_HASH;

    /* PRODUCTION CODE (commented out for demo):
    if (!this.PINATA_API_KEY || !this.PINATA_SECRET_KEY) {
      throw new Error('Pinata API credentials not configured');
    }

    const formData = new FormData();
    formData.append('file', file);
    
    const metadata = JSON.stringify({
      name: file.name,
      keyvalues: {
        uploadedAt: new Date().toISOString(),
        size: file.size.toString(),
        type: file.type
      }
    });
    formData.append('pinataMetadata', metadata);

    const options = JSON.stringify({
      cidVersion: 0,
    });
    formData.append('pinataOptions', options);

    try {
      const response = await fetch(this.PINATA_ENDPOINT, {
        method: 'POST',
        headers: {
          'pinata_api_key': this.PINATA_API_KEY,
          'pinata_secret_api_key': this.PINATA_SECRET_KEY,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`IPFS upload failed: ${response.statusText}`);
      }

      const result = await response.json();
      return result.IpfsHash;
    } catch (error) {
      console.error('Error uploading file to IPFS:', error);
      throw error;
    }
    */
  }

  /**
   * Upload JSON metadata to IPFS via Pinata
   */
  async uploadJSON(data: any, name: string): Promise<string> {
    // DEMO MODE: Use hardcoded IPFS hash instead of actual upload
    const DEMO_IPFS_HASH = 'bafkreidba42xxuldqxfpo5oktuakw5sw5qjpccgyhnyxdc55n5xgu5rxda';
    
    console.log('🔄 [IPFS] DEMO MODE: Fake uploading JSON to IPFS...', { name, dataKeys: Object.keys(data) });
    
    // Simulate upload delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('✅ [IPFS] DEMO MODE: Fake upload complete, hash:', DEMO_IPFS_HASH);
    return DEMO_IPFS_HASH;

    /* PRODUCTION CODE (commented out for demo):
    if (!this.PINATA_API_KEY || !this.PINATA_SECRET_KEY) {
      throw new Error('Pinata API credentials not configured');
    }

    const body = {
      pinataContent: data,
      pinataMetadata: {
        name: name,
        keyvalues: {
          uploadedAt: new Date().toISOString(),
          type: 'json'
        }
      },
      pinataOptions: {
        cidVersion: 0,
      }
    };
    */

    /* PRODUCTION CODE (commented out for demo):
    try {
      const response = await fetch(this.PINATA_JSON_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'pinata_api_key': this.PINATA_API_KEY,
          'pinata_secret_api_key': this.PINATA_SECRET_KEY,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`IPFS JSON upload failed: ${response.statusText}`);
      }

      const result = await response.json();
      return result.IpfsHash;
    } catch (error) {
      console.error('Error uploading JSON to IPFS:', error);
      throw error;
    }
    */
  }

  /**
   * Process asset submission form data and upload to IPFS
   */
  async processAssetSubmission(formData: AssetSubmissionFormData): Promise<{
    ipfsMetadataHash: string;
    contractParams: {
      tokenAddress: string;
      assetType: string;
      jurisdiction: string;
      ipfsMetadataHash: string;
    };
  }> {
    try {
      // Step 1: Upload documents to IPFS
      const documentReferences: IPFSDocumentReference[] = [];
      
      for (const file of formData.documents) {
        console.log(`Uploading document: ${file.name}`);
        const ipfsHash = await this.uploadFile(file);
        
        documentReferences.push({
          name: file.name,
          type: this.getDocumentType(file.name),
          ipfsHash,
          size: file.size,
          uploadedAt: Date.now(),
        });
      }

      // Step 2: Create metadata object
      const metadata: IPFSAssetMetadata = {
        name: formData.name,
        description: formData.description,
        assetType: formData.assetType,
        jurisdiction: formData.jurisdiction,
        maturity: formData.maturityDate,
        yieldRate: formData.expectedYield,
        backing: '', // This might need to be added to the form
        totalValue: formData.totalValue,
        minInvestment: formData.minInvestment,
        legalStructure: formData.legalStructure,
        regulatoryCompliance: formData.regulatoryCompliance,
        riskFactors: formData.riskFactors,
        collateral: formData.collateral,
        guarantees: formData.guarantees,
        documents: documentReferences,
        submissionTimestamp: Date.now(),
        version: '1.0.0',
      };

      // Step 3: Upload metadata to IPFS
      console.log('Uploading metadata to IPFS...');
      const metadataHash = await this.uploadJSON(
        metadata,
        `asset-metadata-${formData.name.replace(/\s+/g, '-').toLowerCase()}`
      );

      // Step 4: Return contract parameters
      return {
        ipfsMetadataHash: metadataHash,
        contractParams: {
          tokenAddress: formData.tokenAddress,
          assetType: formData.assetType,
          jurisdiction: formData.jurisdiction,
          ipfsMetadataHash: metadataHash,
        },
      };
    } catch (error) {
      console.error('Error processing asset submission:', error);
      throw error;
    }
  }

  /**
   * Retrieve metadata from IPFS
   */
  async getMetadata(ipfsHash: string): Promise<IPFSAssetMetadata> {
    try {
      const response = await fetch(`${this.IPFS_GATEWAY}${ipfsHash}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch metadata: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error retrieving IPFS metadata:', error);
      throw error;
    }
  }

  /**
   * Get document content from IPFS
   */
  async getDocument(ipfsHash: string): Promise<Blob> {
    try {
      const response = await fetch(`${this.IPFS_GATEWAY}${ipfsHash}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch document: ${response.statusText}`);
      }

      return await response.blob();
    } catch (error) {
      console.error('Error retrieving IPFS document:', error);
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
   * Determine document type based on filename
   */
  private getDocumentType(filename: string): 'kyc' | 'legal' | 'audit' | 'other' {
    const lowerName = filename.toLowerCase();
    
    if (lowerName.includes('kyc') || lowerName.includes('identity')) {
      return 'kyc';
    } else if (lowerName.includes('legal') || lowerName.includes('contract') || lowerName.includes('agreement')) {
      return 'legal';
    } else if (lowerName.includes('audit') || lowerName.includes('financial') || lowerName.includes('statement')) {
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
export const ipfsService = new IPFSService();
export default ipfsService;
