import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileUp, Check, X, Zap } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAppStore } from '../../store';
import { faker } from '@faker-js/faker';
import { backings } from '../../utils/mockData';
import { AssetType } from '../../types';
import { 
  SUPPORTED_JURISDICTION,
  CORE_ASSET_TYPES,
  SPECIALTY_ASSET_TYPES 
} from '../../constants/jurisdiction';

// Create asset type options from jurisdiction constants
const assetTypes = [
  ...CORE_ASSET_TYPES.map(type => type.id.toLowerCase().replace('_', '-') as AssetType),
  ...SPECIALTY_ASSET_TYPES.map(type => type.id.toLowerCase().replace('_', '-') as AssetType)
];

const jurisdictions = [SUPPORTED_JURISDICTION]; // Only US supported

export const AssetSubmissionForm: React.FC = () => {
  const navigate = useNavigate();
  const { addAsset, user } = useAppStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    tokenAddress: '',
    assetType: '' as AssetType,
    jurisdiction: SUPPORTED_JURISDICTION, // Default to US
    maturity: '',
    yieldRate: '',
    backing: '',
    documents: [] as { name: string; file: File }[]
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const fileObj = { name: file.name, file };
      
      setFormData(prev => ({
        ...prev,
        documents: [...prev.documents, fileObj]
      }));
    }
  };
  
  const removeDocument = (index: number) => {
    setFormData(prev => ({
      ...prev,
      documents: prev.documents.filter((_, i) => i !== index)
    }));
  };
  
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name) newErrors.name = 'Asset name is required';
    if (!formData.tokenAddress) newErrors.tokenAddress = 'Token address is required';
    if (!formData.assetType) newErrors.assetType = 'Asset type is required';
    if (!formData.jurisdiction) newErrors.jurisdiction = 'Jurisdiction is required';
    if (!formData.maturity) newErrors.maturity = 'Maturity date is required';
    
    const yieldRate = parseFloat(formData.yieldRate);
    if (isNaN(yieldRate) || yieldRate <= 0) {
      newErrors.yieldRate = 'Yield rate must be a positive number';
    }
    
    if (!formData.backing) newErrors.backing = 'Backing is required';
    
    // Require at least one document
    if (formData.documents.length === 0) {
      newErrors.documents = 'At least one document is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Generate mock documents
      const mockDocuments = formData.documents.map(doc => {
        // Determine document type based on name
        const docType = 
          doc.name.toLowerCase().includes('kyc') ? 'kyc' : 
          doc.name.toLowerCase().includes('legal') ? 'legal' : 
          doc.name.toLowerCase().includes('audit') ? 'audit' : 'other';

        return {
          id: `doc-${faker.string.nanoid(10)}`,
          name: doc.name,
          url: URL.createObjectURL(doc.file), // In a real app, this would be a real URL
          type: docType as 'kyc' | 'legal' | 'audit' | 'other',
          uploadedAt: new Date()
        };
      });
      
      // Add the new asset to the store
      addAsset({
        id: `asset-${faker.string.nanoid(10)}`,
        name: formData.name,
        tokenAddress: formData.tokenAddress,
        assetType: formData.assetType as AssetType,
        jurisdiction: formData.jurisdiction,
        maturity: formData.maturity,
        yieldRate: parseFloat(formData.yieldRate),
        backing: formData.backing,
        documents: mockDocuments,
        status: 'pending',
        issuerId: user?.id || 'unknown',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      setSubmitSuccess(true);
      
      // Reset the form after a short delay so the user can see the success message
      setTimeout(() => {
        setFormData({
          name: '',
          tokenAddress: '',
          assetType: '' as AssetType,
          jurisdiction: SUPPORTED_JURISDICTION,
          maturity: '',
          yieldRate: '',
          backing: '',
          documents: []
        });
        setSubmitSuccess(false);
        navigate('/dashboard');
      }, 2000);
      
    } catch (error) {
      console.error('Error submitting asset:', error);
      setErrors({ form: 'Failed to submit asset. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick fill function for demo/testing purposes
  const handleQuickFill = () => {
    // Create a mock PDF file for testing
    const mockFileContent = 'Mock PDF content for testing';
    const mockFile = new File([mockFileContent], 'asset_documentation.pdf', { type: 'application/pdf' });
    
    setFormData({
      name: `${faker.helpers.arrayElement(['Manhattan', 'Brooklyn', 'Chicago', 'Miami', 'Austin'])} ${faker.helpers.arrayElement([
        'Premium REIT Portfolio',
        'Corporate Bond Fund', 
        'Municipal Bond Trust',
        'Commercial REIT Holdings',
        'Government Bond Series',
        'Infrastructure Bond Fund'
      ])}`,
      tokenAddress: `0x${faker.string.alphanumeric(40).toLowerCase()}`,
      assetType: faker.helpers.arrayElement(assetTypes),
      jurisdiction: SUPPORTED_JURISDICTION, // Always US
      maturity: faker.date.future({ years: 5 }).toISOString().split('T')[0],
      yieldRate: faker.number.float({ min: 3.5, max: 12.5, fractionDigits: 2 }).toString(),
      backing: faker.helpers.arrayElement(backings),
      documents: [
        { name: 'reit_prospectus.pdf', file: mockFile },
        { name: 'financial_statements.pdf', file: mockFile },
        { name: 'sec_filing.pdf', file: mockFile }
      ]
    });
    
    // Clear any existing errors
    setErrors({});
  };
  
  if (submitSuccess) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="rounded-full bg-success-100 p-3 mb-4">
          <Check className="h-6 w-6 text-success-600" />
        </div>
        <h2 className="text-xl font-semibold text-dark-900 mb-2">Asset Submitted Successfully!</h2>
        <p className="text-dark-500 mb-6">
          Your asset has been submitted and is pending verification.
        </p>
        <Button onClick={() => navigate('/dashboard')}>
          Return to Dashboard
        </Button>
      </div>
    );
  }
  
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errors.form && (
        <div className="bg-error-100 text-error-700 p-3 rounded-md">
          {errors.form}
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-dark-700 font-medium mb-1" htmlFor="name">
            Asset Name*
          </label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md ${
              errors.name ? 'border-error-500' : 'border-dark-300'
            }`}
            placeholder="e.g., US Treasury Bond 2026"
          />
          {errors.name && <p className="mt-1 text-error-600 text-sm">{errors.name}</p>}
        </div>
        
        <div>
          <label className="block text-dark-700 font-medium mb-1" htmlFor="tokenAddress">
            Token Contract Address*
          </label>
          <input
            id="tokenAddress"
            name="tokenAddress"
            type="text"
            value={formData.tokenAddress}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md ${
              errors.tokenAddress ? 'border-error-500' : 'border-dark-300'
            }`}
            placeholder="0x..."
          />
          {errors.tokenAddress && <p className="mt-1 text-error-600 text-sm">{errors.tokenAddress}</p>}
        </div>
        
        <div>
          <label className="block text-dark-700 font-medium mb-1" htmlFor="assetType">
            Asset Type*
          </label>
          <select
            id="assetType"
            name="assetType"
            value={formData.assetType}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md bg-white ${
              errors.assetType ? 'border-error-500' : 'border-dark-300'
            }`}
          >
            <option value="">Select asset type</option>
            {[...CORE_ASSET_TYPES, ...SPECIALTY_ASSET_TYPES].map(type => (
              <option key={type.id} value={type.id.toLowerCase().replace('_', '-')}>
                {type.name}
              </option>
            ))}
          </select>
          {errors.assetType && <p className="mt-1 text-error-600 text-sm">{errors.assetType}</p>}
        </div>
        
        <div>
          <label className="block text-dark-700 font-medium mb-1" htmlFor="jurisdiction">
            Jurisdiction*
          </label>
          <select
            id="jurisdiction"
            name="jurisdiction"
            value={formData.jurisdiction}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md bg-white ${
              errors.jurisdiction ? 'border-error-500' : 'border-dark-300'
            }`}
          >
            <option value="">Select jurisdiction</option>
            {jurisdictions.map(jurisdiction => (
              <option key={jurisdiction} value={jurisdiction}>
                {jurisdiction}
              </option>
            ))}
          </select>
          {errors.jurisdiction && <p className="mt-1 text-error-600 text-sm">{errors.jurisdiction}</p>}
        </div>
        
        <div>
          <label className="block text-dark-700 font-medium mb-1" htmlFor="maturity">
            Maturity*
          </label>
          <input
            id="maturity"
            name="maturity"
            type="text"
            value={formData.maturity}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md ${
              errors.maturity ? 'border-error-500' : 'border-dark-300'
            }`}
            placeholder="e.g., June 2026, 1 year, etc."
          />
          {errors.maturity && <p className="mt-1 text-error-600 text-sm">{errors.maturity}</p>}
        </div>
        
        <div>
          <label className="block text-dark-700 font-medium mb-1" htmlFor="yieldRate">
            Expected Annual Yield Rate (%)*
          </label>
          <input
            id="yieldRate"
            name="yieldRate"
            type="text"
            value={formData.yieldRate}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md ${
              errors.yieldRate ? 'border-error-500' : 'border-dark-300'
            }`}
            placeholder="e.g., 5.5"
          />
          {errors.yieldRate && <p className="mt-1 text-error-600 text-sm">{errors.yieldRate}</p>}
        </div>
        
        <div>
          <label className="block text-dark-700 font-medium mb-1" htmlFor="backing">
            Backing/Collateral*
          </label>
          <select
            id="backing"
            name="backing"
            value={formData.backing}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md bg-white ${
              errors.backing ? 'border-error-500' : 'border-dark-300'
            }`}
          >
            <option value="">Select backing type</option>
            {backings.map(backing => (
              <option key={backing} value={backing}>
                {backing}
              </option>
            ))}
          </select>
          {errors.backing && <p className="mt-1 text-error-600 text-sm">{errors.backing}</p>}
        </div>
      </div>
      
      <div>
        <label className="block text-dark-700 font-medium mb-1">
          Documents (KYC, legal proof, audits)*
        </label>
        
        <div className="border border-dashed border-dark-300 rounded-md p-4 text-center">
          <input
            type="file"
            id="document-upload"
            onChange={handleFileChange}
            className="hidden"
          />
          <label
            htmlFor="document-upload"
            className="flex flex-col items-center justify-center cursor-pointer"
          >
            <FileUp className="h-8 w-8 text-dark-400 mb-2" />
            <p className="text-dark-500">Click to upload documents</p>
            <p className="text-dark-400 text-sm mt-1">PDF, DOC, DOCX, or images</p>
          </label>
        </div>
        
        {errors.documents && <p className="mt-1 text-error-600 text-sm">{errors.documents}</p>}
        
        {formData.documents.length > 0 && (
          <div className="mt-4 space-y-2">
            <h4 className="font-medium text-dark-700">Uploaded documents:</h4>
            <ul className="space-y-2">
              {formData.documents.map((doc, index) => (
                <li 
                  key={index}
                  className="flex items-center justify-between bg-dark-50 px-3 py-2 rounded-md"
                >
                  <span className="truncate">{doc.name}</span>
                  <button
                    type="button"
                    onClick={() => removeDocument(index)}
                    className="text-error-500 hover:text-error-700 p-1"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      
      <div className="flex justify-end pt-4">
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Asset for Verification'}
        </Button>
      </div>

      {/* Floating Action Button for Quick Fill */}
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={handleQuickFill}
          className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 rounded-full px-4 py-3"
          title="Quick Fill Demo Data - Populate form with sample asset data for testing"
          disabled={isSubmitting}
          type="button"
        >
          <Zap className="h-5 w-5" />
          <span className="font-medium">Quick Fill</span>
        </Button>
      </div>
    </form>
  );
};
