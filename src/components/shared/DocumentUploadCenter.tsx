import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload,
  FileText,
  Image,
  File,
  X,
  CheckCircle,
  AlertCircle,
  Eye,
  Hash
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  file?: File;
  ipfsHash?: string;
  url?: string;
  category: DocumentCategory;
  uploadStatus: 'pending' | 'uploading' | 'success' | 'error';
  uploadProgress?: number;
  error?: string;
}

type DocumentCategory = 
  | 'legal'
  | 'financial'
  | 'audit'
  | 'kyc'
  | 'compliance'
  | 'technical'
  | 'other';

interface DocumentUploadCenterProps {
  onDocumentsChange: (documents: Document[]) => void;
  maxFiles?: number;
  maxFileSize?: number; // in bytes
  acceptedTypes?: string[];
  requiredCategories?: DocumentCategory[];
  existingDocuments?: Document[];
}

export const DocumentUploadCenter: React.FC<DocumentUploadCenterProps> = ({
  onDocumentsChange,
  maxFiles = 10,
  maxFileSize = 10 * 1024 * 1024, // 10MB
  acceptedTypes = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.jpg', '.jpeg', '.png'],
  requiredCategories = ['legal', 'financial'],
  existingDocuments = []
}) => {
  const [documents, setDocuments] = useState<Document[]>(existingDocuments);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const categories: { value: DocumentCategory; label: string; description: string; color: string }[] = [
    { 
      value: 'legal', 
      label: 'Legal Documents', 
      description: 'Contracts, agreements, legal opinions',
      color: 'bg-blue-100 text-blue-800'
    },
    { 
      value: 'financial', 
      label: 'Financial Statements', 
      description: 'Audited financials, cash flow, balance sheets',
      color: 'bg-green-100 text-green-800'
    },
    { 
      value: 'audit', 
      label: 'Audit Reports', 
      description: 'Independent audit reports and certifications',
      color: 'bg-purple-100 text-purple-800'
    },
    { 
      value: 'kyc', 
      label: 'KYC Documents', 
      description: 'Identity verification and compliance documents',
      color: 'bg-orange-100 text-orange-800'
    },
    { 
      value: 'compliance', 
      label: 'Regulatory Compliance', 
      description: 'Regulatory filings and compliance certificates',
      color: 'bg-red-100 text-red-800'
    },
    { 
      value: 'technical', 
      label: 'Technical Documentation', 
      description: 'Technical specifications and reports',
      color: 'bg-gray-100 text-gray-800'
    },
    { 
      value: 'other', 
      label: 'Other', 
      description: 'Miscellaneous supporting documents',
      color: 'bg-yellow-100 text-yellow-800'
    }
  ];

  const generateId = () => Math.random().toString(36).substring(2, 15);

  const validateFile = (file: File): string | null => {
    if (file.size > maxFileSize) {
      return `File size exceeds ${(maxFileSize / 1024 / 1024).toFixed(1)}MB limit`;
    }

    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!acceptedTypes.includes(fileExtension)) {
      return `File type not supported. Accepted types: ${acceptedTypes.join(', ')}`;
    }

    return null;
  };

  const uploadToIPFS = async (_file: File): Promise<string> => {
    // Simulate IPFS upload
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (Math.random() > 0.1) { // 90% success rate
          resolve(`Qm${Math.random().toString(36).substring(2, 15)}`);
        } else {
          reject(new Error('Upload failed'));
        }
      }, 2000 + Math.random() * 3000);
    });
  };

  const addFiles = useCallback((files: FileList | File[]) => {
    const fileArray = Array.from(files);
    
    if (documents.length + fileArray.length > maxFiles) {
      setUploadError(`Cannot upload more than ${maxFiles} files`);
      return;
    }

    const newDocuments: Document[] = [];

    for (const file of fileArray) {
      const error = validateFile(file);
      if (error) {
        setUploadError(error);
        continue;
      }

      const document: Document = {
        id: generateId(),
        name: file.name,
        type: file.type,
        size: file.size,
        file,
        category: 'other', // Default category
        uploadStatus: 'pending'
      };

      newDocuments.push(document);
    }

    if (newDocuments.length > 0) {
      setDocuments(prev => [...prev, ...newDocuments]);
      setUploadError(null);
    }
  }, [documents, maxFiles, maxFileSize, acceptedTypes]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      addFiles(e.dataTransfer.files);
    }
  }, [addFiles]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      addFiles(e.target.files);
    }
  }, [addFiles]);

  const updateDocumentCategory = (documentId: string, category: DocumentCategory) => {
    setDocuments(prev => prev.map(doc => 
      doc.id === documentId ? { ...doc, category } : doc
    ));
  };

  const removeDocument = (documentId: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== documentId));
  };

  const uploadDocument = async (documentId: string) => {
    const document = documents.find(doc => doc.id === documentId);
    if (!document || !document.file) return;

    setDocuments(prev => prev.map(doc =>
      doc.id === documentId 
        ? { ...doc, uploadStatus: 'uploading', uploadProgress: 0 }
        : doc
    ));

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setDocuments(prev => prev.map(doc => {
          if (doc.id === documentId && doc.uploadProgress !== undefined) {
            const newProgress = Math.min(doc.uploadProgress + Math.random() * 20, 90);
            return { ...doc, uploadProgress: newProgress };
          }
          return doc;
        }));
      }, 500);

      const ipfsHash = await uploadToIPFS(document.file);
      
      clearInterval(progressInterval);
      
      setDocuments(prev => prev.map(doc =>
        doc.id === documentId 
          ? { 
              ...doc, 
              uploadStatus: 'success',
              uploadProgress: 100,
              ipfsHash,
              url: `https://ipfs.io/ipfs/${ipfsHash}`
            }
          : doc
      ));
    } catch (error) {
      setDocuments(prev => prev.map(doc =>
        doc.id === documentId 
          ? { 
              ...doc, 
              uploadStatus: 'error',
              error: error instanceof Error ? error.message : 'Upload failed'
            }
          : doc
      ));
    }
  };

  const uploadAllDocuments = async () => {
    const pendingDocs = documents.filter(doc => doc.uploadStatus === 'pending');
    
    for (const doc of pendingDocs) {
      await uploadDocument(doc.id);
      // Small delay between uploads to avoid overwhelming the system
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  };

  React.useEffect(() => {
    onDocumentsChange(documents);
  }, [documents, onDocumentsChange]);

  const getFileIcon = (type: string) => {
    if (type.includes('image')) return Image;
    if (type.includes('pdf') || type.includes('document')) return FileText;
    return File;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getCategoryStats = () => {
    const stats = categories.map(category => ({
      ...category,
      count: documents.filter(doc => doc.category === category.value).length,
      required: requiredCategories.includes(category.value)
    }));
    return stats;
  };

  const allRequiredCategoriesFilled = requiredCategories.every(category =>
    documents.some(doc => doc.category === category && doc.uploadStatus === 'success')
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Upload className="h-5 w-5" />
            <span>Document Upload Center</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Upload Area */}
          <div
            className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive 
                ? 'border-blue-400 bg-blue-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              Upload Documents
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              Drag and drop files here, or click to select files
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Maximum {maxFiles} files, {(maxFileSize / 1024 / 1024).toFixed(1)}MB per file
            </p>
            <p className="text-xs text-gray-500">
              Supported: {acceptedTypes.join(', ')}
            </p>
            
            <input
              type="file"
              multiple
              accept={acceptedTypes.join(',')}
              onChange={handleFileInput}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>

          {uploadError && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <div className="flex">
                <AlertCircle className="h-5 w-5 text-red-400" />
                <div className="ml-3">
                  <p className="text-sm text-red-700">{uploadError}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setUploadError(null)}
                  className="ml-auto"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Category Overview */}
          {documents.length > 0 && (
            <div className="mt-6">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Document Categories</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {getCategoryStats().map(category => (
                  <div
                    key={category.value}
                    className={`p-3 rounded-lg border ${
                      category.required && category.count === 0
                        ? 'border-red-200 bg-red-50'
                        : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900">
                        {category.label}
                      </span>
                      <Badge variant={category.count > 0 ? 'primary' : 'neutral'}>
                        {category.count}
                      </Badge>
                    </div>
                    {category.required && (
                      <p className="text-xs text-red-600 mt-1">Required</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Document List */}
          {documents.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-medium text-gray-900">
                  Uploaded Documents ({documents.length}/{maxFiles})
                </h4>
                {documents.some(doc => doc.uploadStatus === 'pending') && (
                  <Button
                    onClick={uploadAllDocuments}
                    size="sm"
                    className="flex items-center space-x-2"
                  >
                    <Upload className="h-4 w-4" />
                    <span>Upload All</span>
                  </Button>
                )}
              </div>

              <div className="space-y-3">
                <AnimatePresence>
                  {documents.map((document) => {
                    const FileIcon = getFileIcon(document.type);
                    const category = categories.find(c => c.value === document.category);
                    
                    return (
                      <motion.div
                        key={document.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg"
                      >
                        <FileIcon className="h-8 w-8 text-gray-500 flex-shrink-0" />
                        
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {document.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatFileSize(document.size)}
                          </p>
                          
                          {document.uploadStatus === 'uploading' && document.uploadProgress !== undefined && (
                            <div className="mt-2">
                              <div className="bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                  style={{ width: `${document.uploadProgress}%` }}
                                />
                              </div>
                              <p className="text-xs text-gray-600 mt-1">
                                Uploading... {Math.round(document.uploadProgress)}%
                              </p>
                            </div>
                          )}
                          
                          {document.ipfsHash && (
                            <div className="mt-1 flex items-center space-x-2">
                              <Hash className="h-3 w-3 text-gray-400" />
                              <span className="text-xs text-gray-600 font-mono">
                                {document.ipfsHash.substring(0, 20)}...
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center space-x-3">
                          <select
                            value={document.category}
                            onChange={(e) => updateDocumentCategory(document.id, e.target.value as DocumentCategory)}
                            className="text-xs border border-gray-300 rounded px-2 py-1"
                            disabled={document.uploadStatus === 'uploading'}
                          >
                            {categories.map(category => (
                              <option key={category.value} value={category.value}>
                                {category.label}
                              </option>
                            ))}
                          </select>

                          {category && (
                            <Badge className={category.color}>
                              {category.label}
                            </Badge>
                          )}

                          <div className="flex items-center space-x-1">
                            {document.uploadStatus === 'pending' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => uploadDocument(document.id)}
                              >
                                Upload
                              </Button>
                            )}

                            {document.uploadStatus === 'success' && (
                              <>
                                <CheckCircle className="h-5 w-5 text-green-500" />
                                {document.url && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => window.open(document.url, '_blank')}
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                )}
                              </>
                            )}

                            {document.uploadStatus === 'error' && (
                              <div className="flex items-center space-x-1">
                                <AlertCircle className="h-5 w-5 text-red-500" />
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => uploadDocument(document.id)}
                                >
                                  Retry
                                </Button>
                              </div>
                            )}

                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => removeDocument(document.id)}
                              disabled={document.uploadStatus === 'uploading'}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              {/* Upload Summary */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Upload Progress</p>
                    <p className="text-xs text-gray-600">
                      {documents.filter(doc => doc.uploadStatus === 'success').length} of {documents.length} documents uploaded
                    </p>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {allRequiredCategoriesFilled ? (
                      <div className="flex items-center text-green-600">
                        <CheckCircle className="h-5 w-5 mr-1" />
                        <span className="text-sm">All required categories complete</span>
                      </div>
                    ) : (
                      <div className="flex items-center text-orange-600">
                        <AlertCircle className="h-5 w-5 mr-1" />
                        <span className="text-sm">Missing required documents</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
