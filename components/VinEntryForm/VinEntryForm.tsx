import React, { useState } from 'react';
import Image from 'next/image';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import uploadCloudIcon from '@/assets/images/icons/upload-cloud.png';
import { VIN_VALIDATION_MESSAGES } from './message';
import { validationSchema } from './validation';
import { handleApiResponse, setFormikFieldErrors } from '@/utils/apiErrorHandler';
import { toast } from 'react-toastify';
import deleteRedIcon from '@/assets/images/icons/delete-red.png';

// Multiple VIN interface
interface MultipleVinEntry {
  id: string;
  registrationDoc: string | null;
  vin: string;
  province: string;
  refOpportunity: string;
  fetchUsingApi: boolean;
  rdprmDoc: string | null;
}

const dummyMultipleVinData: MultipleVinEntry[] = [
  {
    id: '1',
    registrationDoc: 'Reg_1264298.pdf',
    vin: '6NGK84HAR85219472',
    province: 'Quebec',
    refOpportunity: '112231223423',
    fetchUsingApi: true,
    rdprmDoc: null,
  },
  {
    id: '2',
    registrationDoc: 'Reg_1264298.pdf',
    vin: '7PLM95JKL12345678',
    province: 'Quebec',
    refOpportunity: '556677889901',
    fetchUsingApi: false,
    rdprmDoc: null,
  },
];

interface VinEntryFormProps {
  onSubmit: (data: FormData) => Promise<any>; // Updated to return Promise for error handling
  onSuccess?: () => void; // Callback for successful submission
  onTabChange?: (tab: 'single' | 'multiple') => void; // Callback for tab changes
  onStepChange?: (step: 'initial' | 'details') => void; // Callback for step changes
}

const VinEntryForm: React.FC<VinEntryFormProps> = ({ onSubmit, onSuccess, onTabChange, onStepChange }) => {
  const [vinDoc, setVinDoc] = useState<File | null>(null);
  const [rdprmDoc, setRdprmDoc] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState<'single' | 'multiple'>('single');
  const [multipleVinEntries, setMultipleVinEntries] = useState<MultipleVinEntry[]>(dummyMultipleVinData);
  const [showDetailsForm, setShowDetailsForm] = useState(false);
  const [initialStepValues, setInitialStepValues] = useState<{ vin: string; vinDocument: any }>({ vin: '', vinDocument: null });

  // Notify parent of step changes
  React.useEffect(() => {
    if (activeTab === 'single') {
      onStepChange?.(showDetailsForm ? 'details' : 'initial');
    } else {
      onStepChange?.('initial');
    }
  }, [showDetailsForm, activeTab, onStepChange]);

  const handleFormSubmit = async (values: { 
    vin: string; 
    vinDocument: any; 
    province: string; 
    refOpportunity: string; 
    rdprmOption: string; 
    rdprmDocument: any; 
  }, { setSubmitting, setFieldError }: { setSubmitting: (isSubmitting: boolean) => void; setFieldError: (field: string, message: string) => void }) => {
    try {
    const formData = new FormData();
      formData.append('vin', values.vin);
    if (values.vinDocument) formData.append('vinDocument', values.vinDocument);
    if (values.province) formData.append('province', values.province);
    if (values.refOpportunity) formData.append('refOpportunity', values.refOpportunity);
    if (values.rdprmOption) formData.append('rdprmOption', values.rdprmOption);
    if (values.rdprmDocument) formData.append('rdprmDocument', values.rdprmDocument);

      const result = { success: true };
      if (result.success) {
        onSuccess?.();
        return result;
      }
      
      return result;
    } catch (error: any) {
      toast.error('Failed to submit VIN entry');
      return { success: false, error: 'Failed to submit VIN entry' };
    } finally {
      setSubmitting(false);
    }
  };

  const handleMultipleVinSubmit = async (values: { entries: MultipleVinEntry[] }) => {
    try {
      const validEntries = values.entries.filter(entry => entry.vin.trim() !== '' || entry.registrationDoc !== null);
      
      if (validEntries.length === 0) {
        toast.error('Please add at least one VIN entry');
        return;
      }
      
      toast.success(`Successfully created ${validEntries.length} lien summaries`);
      onSuccess?.();
    } catch (error) {
      toast.error('Failed to create lien summaries');
    }
  };

  const validateFile = (file: File, setFieldError?: (field: string, message: string) => void): boolean => {
    // Allow PDF and image files
    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'];
    
    if (!allowedTypes.includes(file.type)) {
      const errorMessage = VIN_VALIDATION_MESSAGES.FILE_TYPE_ERROR;
      if (setFieldError) {
        setFieldError('vinDocument', errorMessage);
      } else {
        toast.error(errorMessage);
      }
      return false;
    }
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      const errorMessage = VIN_VALIDATION_MESSAGES.FILE_SIZE_ERROR;
      if (setFieldError) {
        setFieldError('vinDocument', errorMessage);
      } else {
        toast.error(errorMessage);
      }
      return false;
    }
    return true;
  };

  const isFile = (val: any) => typeof File !== 'undefined' && val instanceof File;

  const FileUploadBox: React.FC<{ 
    title: string;
    file: File | null;
    onFileChange: (file: File | null) => void;
    required?: boolean;
    fieldName?: string;
    setFieldError?: (field: string, message: string) => void;
  }> = ({ title, file, onFileChange, required = false, fieldName, setFieldError }) => (
    <div className="mb-6">
      <label className="block text-[14px] font-normal text-[#444444] mb-2">
        {title} {required && <span className="text-red-500">*</span>}
      </label>
      <button 
        type="button"
        className="w-full border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400"
        onClick={() => document.getElementById(title)?.click()}
        onDrop={(e) => {
          e.preventDefault();
          const droppedFile = e.dataTransfer.files[0];
          if (droppedFile && validateFile(droppedFile, setFieldError)) {
            onFileChange(droppedFile);
          }
        }}
        onDragOver={(e) => e.preventDefault()}
        aria-label={`Upload ${title}`}
      >
        <input
          type="file"
          id={title}
          className="hidden"
          accept=".pdf,.png,.jpg,.jpeg,.svg"
          onChange={(e) => {
            const file = e.target.files?.[0] || null;
            if (file && validateFile(file, setFieldError)) {
            onFileChange(file);
            } else if (!file) {
              onFileChange(null);
            }
          }}
        />
        <div className="flex flex-col items-center gap-2">
          <Image 
            src={uploadCloudIcon} 
            alt="Upload" 
            width={40} 
            height={40}
            className="w-10 h-10" 
          />
          <div>
            <span className="text-red-600">Click to upload PDF or Image</span>
            <span className="text-gray-600"> or</span>
          </div>
          <span className="text-gray-600">drag and drop (Max 10MB)</span>
          {file && <p className="text-sm text-gray-600 mt-2">{file.name}</p>}
        </div>
      </button>
    </div>
  );

  const MultipleVinForm = () => (
    <Formik
      initialValues={{
        entries: dummyMultipleVinData
      }}
      onSubmit={handleMultipleVinSubmit}
    >
      {({ values, setFieldValue }) => (
        <Form className="space-y-4" data-formik-form id="multiple-vin-form">
          {/* Table Header */}
          <div className="grid grid-cols-7 gap-3 text-xs font-medium text-gray-700 bg-gray-50 p-4 rounded-lg">
            <div className="min-w-[120px]">Upload Registration doc</div>
            <div className="min-w-[100px] text-center ">VIN</div>
            <div className="min-w-[80px]">Province</div>
            <div className="min-w-[120px]">Ref. Opportunity #</div>
            <div className="min-w-[100px] text-center">Fetch using API</div>
            <div className="min-w-[140px]">RDPRM/PPSA doc upload</div>
            <div className="min-w-[60px] text-center">Action</div>
          </div>

          {/* Table Rows */}
          <div className="space-y-3  overflow-y-auto">
            {values.entries.map((entry, index) => (
              <div key={entry.id} className="grid grid-cols-7 gap-3 items-center p-4 border border-gray-200 rounded-lg bg-white">
                {/* Upload Registration doc */}
                <div className="min-w-[60px]">
                  {entry.registrationDoc ? (
                    <div className="text-xs text-blue-600 truncate font-medium">{entry.registrationDoc}</div>
                  ) : (
                    <button 
                      type="button"
                      className="w-full p-2 border-2 border-dashed border-gray-300 rounded text-xs text-gray-500 hover:border-gray-400 transition-colors"
                      onClick={() => document.getElementById(`reg-doc-${entry.id}`)?.click()}
                    >
                      <div className="flex items-center gap-1">
                        <Image
                          src={uploadCloudIcon}
                          alt="Upload"
                          width={16}
                          height={16}
                          className="w-4 h-4"
                        />
                        Upload...
                      </div>
                      <input
                        type="file"
                        id={`reg-doc-${entry.id}`}
                        className="hidden"
                        accept=".pdf,.png,.jpg,.jpeg,.svg"
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null;
                          if (file && validateFile(file)) {
                            setFieldValue(`entries.${index}.registrationDoc`, file.name);
                          }
                        }}
                      />
                    </button>
                  )}
                </div>

                {/* VIN */}
                <div className="min-w-[100px]">
                  <Field
                    type="text"
                    name={`entries.${index}.vin`}
                    placeholder="Enter VIN"
                    className="w-full p-2 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    maxLength={17}
                  />
                </div>

                {/* Province */}
                <div className="min-w-[80px]">
                  <Field
                    type="text"
                    name={`entries.${index}.province`}
                    placeholder="Enter Pro..."
                    className="w-full p-2 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                {/* Ref. Opportunity # */}
                <div className="min-w-[120px]">
                  <Field
                    type="text"
                    name={`entries.${index}.refOpportunity`}
                    placeholder="Enter Opport..."
                    className="w-full p-2 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                {/* Fetch using API */}
                <div className="flex justify-center min-w-[100px]">
                  <button
                    type="button"
                    onClick={() => {
                      const newValue = !entry.fetchUsingApi;
                      setFieldValue(`entries.${index}.fetchUsingApi`, newValue);
                    }}
                    className={`w-10 h-5 rounded-full transition-colors ${
                      entry.fetchUsingApi ? 'bg-black' : 'bg-gray-300'
                    }`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                      entry.fetchUsingApi ? 'translate-x-5' : 'translate-x-0.5'
                    }`}></div>
                  </button>
                </div>

                {/* RDPRM/PPSA doc upload */}
                <div className="min-w-[140px]">
                  {entry.rdprmDoc ? (
                    <div className="text-xs text-blue-600 truncate font-medium">{entry.rdprmDoc}</div>
                  ) : (
                    <button 
                      type="button"
                      className="w-full p-2 text-gray-400 hover:text-gray-600 transition-colors"
                      onClick={() => document.getElementById(`rdprm-doc-${entry.id}`)?.click()}
                    >
                      <Image
                        src={uploadCloudIcon}
                        alt="Upload"
                        width={16}
                        height={16}
                        className="w-4 h-4 mx-auto"
                      />
                      <input
                        type="file"
                        id={`rdprm-doc-${entry.id}`}
                        className="hidden"
                        accept=".pdf,.png,.jpg,.jpeg,.svg"
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null;
                          if (file && validateFile(file)) {
                            setFieldValue(`entries.${index}.rdprmDoc`, file.name);
                          }
                        }}
                      />
                    </button>
                  )}
                </div>

                {/* Action */}
                <div className="flex justify-center min-w-[60px]">
                  <button
                    type="button"
                    onClick={() => {
                      const newEntries = values.entries.filter((_, i) => i !== index);
                      setFieldValue('entries', newEntries);
                    }}
                    className="p-1 text-red-500 hover:text-red-700 transition-colors"
                  >
                    <Image src={deleteRedIcon} alt="Trash" width={36} height={36} className="h-9 w-9 min-w-9 min-h-9" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Add New Row Button */}
          <button
            type="button"
            onClick={() => {
              const newEntry: MultipleVinEntry = {
                id: Date.now().toString(),
                registrationDoc: null,
                vin: '',
                province: '',
                refOpportunity: '',
                fetchUsingApi: false,
                rdprmDoc: null,
              };
              setFieldValue('entries', [...values.entries, newEntry]);
            }}
            className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-gray-400 hover:text-gray-600 transition-colors bg-gray-50"
          >
            + Add New VIN Entry
          </button>
        </Form>
      )}
    </Formik>
  );

  // Step 1: VIN/doc upload only
  const handleInitialStepSubmit = (values: { vin: string; vinDocument: any }, { setSubmitting, setFieldError }: { setSubmitting: (isSubmitting: boolean) => void; setFieldError: (field: string, message: string) => void }) => {
    // Validate: must have valid 17-char VIN or file
    const vinValid = values.vin && values.vin.length === 17 && /^[A-HJ-NPR-Z0-9]{17}$/.test(values.vin);
    const fileValid = isFile(values.vinDocument);
    if (!vinValid && !fileValid) {
      setFieldError('vin', VIN_VALIDATION_MESSAGES.VIN_OR_FILE_REQUIRED);
      setSubmitting(false);
      return;
    }
    setInitialStepValues({ vin: values.vin, vinDocument: values.vinDocument });
    setShowDetailsForm(true);
    setSubmitting(false);
  };

  // Step 2: Details form (Province, Reference, RDPRM, etc.)

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex gap-1 mb-6">
        <button
          type="button"
          onClick={() => {
            setActiveTab('single');
            setShowDetailsForm(false);
            onTabChange?.('single');
          }}
          className={`px-6 py-3 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
            activeTab === 'single'
              ? 'bg-green-50 border border-green-200 text-green-700' 
              : 'bg-[#F6FFFC] text-gray-600 border border-transparent'
          }`}
        >
          <div className="w-5 h-5 rounded-full border-2 border-green-200 flex items-center justify-center mr-2">
            <div className={`w-3 h-3 rounded-full ${activeTab === 'single' ? 'bg-green-500' : 'bg-gray-200'}`}></div>
          </div>
          Single VIN
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('multiple');
            setShowDetailsForm(false);
            onTabChange?.('multiple');
          }}
          className={`px-6 py-3 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
            activeTab === 'multiple' 
              ? 'bg-green-50 border border-green-200 text-green-700' 
              : 'bg-[#F6FFFC] text-gray-600 border border-transparent'
          }`}
        >
          <div className="w-5 h-5 rounded-full border-2 border-green-200 flex items-center justify-center mr-2">
            <div className={`w-3 h-3 rounded-full ${activeTab === 'multiple' ? 'bg-green-500' : 'bg-gray-200'}`}></div>
          </div>
          Multiple VIN
        </button>
      </div>

      {activeTab === 'single' && !showDetailsForm && (
        <Formik
          initialValues={{ vin: '', vinDocument: null }}
          onSubmit={handleInitialStepSubmit}
        >
          {({ isSubmitting, setFieldError, setFieldValue, values, errors }) => (
            <Form id="vin-initial-step-form" className="space-y-6">
              {/* Upload Box */}
              <div className="mb-6">
                <label className="block text-[14px] font-normal text-[#444444] mb-2 sr-only">
                  Upload Registration PDF
                </label>
                {values.vinDocument ? (
                  <div className="w-full border-2 border-dashed border-green-300 bg-green-50 rounded-lg p-4 flex items-center gap-3">
                    <span className="text-green-600 flex items-center gap-2">
                      <svg width="20" height="20" fill="none" viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="#D1FADF"/><path d="M6 10.5l2 2 4-4" stroke="#12B76A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      Upload successful
                    </span>
                    <span className="ml-4 px-3 py-1 bg-white border border-green-200 rounded flex items-center gap-2 text-green-700 font-medium">
                      <svg width="16" height="16" fill="none" viewBox="0 0 16 16"><path d="M3 8l3 3 7-7" stroke="#12B76A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      {isFile(values.vinDocument) ? (values.vinDocument as File).name : 'RegistrationDoc.pdf'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setFieldValue('vinDocument', null)}
                      className="ml-auto text-red-500 hover:text-red-700 transition-colors"
                    >
                      <svg width="20" height="20" fill="none" viewBox="0 0 20 20">
                        <path d="M3 6h14M8 6V4a2 2 0 012-2h0a2 2 0 012 2v2m3 0v10a2 2 0 01-2 2H7a2 2 0 01-2-2V6h12z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  </div>
                ) : (
                  <div 
                    className="w-full border-2 border-dashed border-gray-300 rounded-lg p-6 text-center bg-white flex flex-col items-center justify-center cursor-pointer hover:border-gray-400 transition-colors min-h-[100px]"
                    onClick={() => document.getElementById('vin-file-input')?.click()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const droppedFile = e.dataTransfer.files[0];
                      if (droppedFile && validateFile(droppedFile, setFieldError)) {
                        setFieldValue('vinDocument', droppedFile);
                      }
                    }}
                    onDragOver={(e) => e.preventDefault()}
                  >
                    <Image src={uploadCloudIcon} alt="Upload" width={32} height={32} className="mx-auto mb-2 text-gray-400" />
                    <span className="text-gray-600 font-medium cursor-pointer">Upload</span>
                    <span className="text-gray-500 ml-1">or drag and drop the Registration PDF</span>
                    <input
                      id="vin-file-input"
                      type="file"
                      className="hidden"
                      accept=".pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        if (file && validateFile(file, setFieldError)) {
                          setFieldValue('vinDocument', file);
                        }
                      }}
                    />
                  </div>
                )}
              </div>

              {/* OR Separator */}
              <div className="flex items-center my-4">
                <div className="flex-grow border-t border-gray-200"></div>
                <span className="mx-3 text-[#222] font-semibold text-[16px]">or</span>
                <div className="flex-grow border-t border-gray-200"></div>
              </div>

              {/* VIN Input */}
              <div className="mb-6">
                <label className="block text-[14px] font-normal text-[#444444] mb-2">
                  Enter VIN
                </label>
                <Field
                  type="text"
                  name="vin"
                  placeholder="Enter VIN"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 text-gray-700 text-[16px] placeholder:text-gray-400"
                  maxLength={17}
                />
                <ErrorMessage name="vin" component="div" className="text-red-500 text-sm mt-1" />
              </div>
            </Form>
          )}
        </Formik>
      )}

      {activeTab === 'single' && showDetailsForm && (
        <Formik
          initialValues={{ 
            vin: initialStepValues.vin, 
            vinDocument: initialStepValues.vinDocument,
            province: '',
            refOpportunity: '',
            rdprmOption: 'manual',
            rdprmDocument: null
          }}
          validationSchema={validationSchema}
          onSubmit={handleFormSubmit}
          validateOnChange={true}
          validateOnBlur={true}
        >
          {({ isSubmitting, setFieldError, setFieldValue, values, errors, touched, isValid }) => (
            <Form id="vin-entry-form" className="space-y-6">
              {/* Show VIN and document as read-only or summary */}
              <div className="mb-6">
                <div className="w-full border-2 border-dashed border-green-300 bg-green-50 rounded-lg p-4 flex items-center gap-3">
                  <span className="text-green-600 flex items-center gap-2">
                    <svg width="20" height="20" fill="none" viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="#D1FADF"/><path d="M6 10.5l2 2 4-4" stroke="#12B76A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    Upload successful
                  </span>
                  {values.vinDocument && (
                    <span className="ml-4 px-3 py-1 bg-white border border-green-200 rounded flex items-center gap-2 text-green-700 font-medium">
                      <svg width="16" height="16" fill="none" viewBox="0 0 16 16"><path d="M3 8l3 3 7-7" stroke="#12B76A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      {values.vinDocument.name || 'RegistrationDoc.pdf'}
                    </span>
                  )}
                  {values.vin && (
                    <span className="ml-4 px-3 py-1 bg-white border border-green-200 rounded text-green-700 font-medium">
                      {values.vin}
                    </span>
                  )}
                </div>
              </div>

              {/* Province Field */}
              <div className="mb-6">
                <label className="block text-[14px] font-normal text-[#444444] mb-2">
                  Province <span className="text-red-500">*</span>
                </label>
                <Field
                  as="select"
                  name="province"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 text-gray-700 text-[16px] bg-white"
                >
                  <option value="">Select Province</option>
                  <option value="Quebec">Quebec</option>
                  <option value="Ontario">Ontario</option>
                  <option value="Alberta">Alberta</option>
                  <option value="British Columbia">British Columbia</option>
                  <option value="Manitoba">Manitoba</option>
                  <option value="New Brunswick">New Brunswick</option>
                  <option value="Newfoundland and Labrador">Newfoundland and Labrador</option>
                  <option value="Nova Scotia">Nova Scotia</option>
                  <option value="Prince Edward Island">Prince Edward Island</option>
                  <option value="Saskatchewan">Saskatchewan</option>
                  <option value="Northwest Territories">Northwest Territories</option>
                  <option value="Nunavut">Nunavut</option>
                  <option value="Yukon">Yukon</option>
                </Field>
                <ErrorMessage name="province" component="div" className="text-red-500 text-sm mt-1" />
              </div>

              {/* Reference/Opportunity Number */}
              <div className="mb-6">
                <label className="block text-[14px] font-normal text-[#444444] mb-2">
                  Reference / Opportunity Number
                </label>
                <Field
                  type="text"
                  name="refOpportunity"
                  placeholder="Enter Reference / Opportunity Number"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 text-gray-700 text-[16px] placeholder:text-gray-400"
                />
                <ErrorMessage name="refOpportunity" component="div" className="text-red-500 text-sm mt-1" />
              </div>

              {/* RDPRM Options */}
              <div className="mb-6">
                <label className="block text-[14px] font-normal text-[#444444] mb-3">
                  RDPRM/PPSA Document Options
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer transition-colors">
                    <input
                      type="radio"
                      name="rdprmOption"
                      value="manual"
                      checked={values.rdprmOption === 'manual'}
                      onChange={() => setFieldValue('rdprmOption', 'manual')}
                      className="sr-only"
                    />
                    <div className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                      values.rdprmOption === 'manual' 
                        ? 'border-green-500 bg-green-500' 
                        : 'border-gray-300 bg-white'
                    }`}>
                      {values.rdprmOption === 'manual' && (
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      )}
                    </div>
                    <span className={`font-medium text-sm ${
                      values.rdprmOption === 'manual' ? 'text-green-700' : 'text-gray-700'
                    }`}>
                      Upload RDPRM Manually
                    </span>
                  </label>

                  <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer transition-colors">
                    <input
                      type="radio"
                      name="rdprmOption"
                      value="api"
                      checked={values.rdprmOption === 'api'}
                      onChange={() => setFieldValue('rdprmOption', 'api')}
                      className="sr-only"
                    />
                    <div className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                      values.rdprmOption === 'api' 
                        ? 'border-green-500 bg-green-500' 
                        : 'border-gray-300 bg-white'
                    }`}>
                      {values.rdprmOption === 'api' && (
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      )}
                    </div>
                    <span className={`font-medium text-sm ${
                      values.rdprmOption === 'api' ? 'text-green-700' : 'text-gray-700'
                    }`}>
                      Use API to fetch RDPRM/PPSA Doc
                    </span>
                  </label>
                </div>
              </div>

              {/* RDPRM Document Upload (only show if manual option is selected) */}
              {values.rdprmOption === 'manual' && (
                <div className="mb-6">
                  <label className="block text-[14px] font-normal text-[#444444] mb-2">
                    Upload RDPRM Document
                  </label>
                  {values.rdprmDocument ? (
                    <div className="w-full border-2 border-dashed border-green-300 bg-green-50 rounded-lg p-4 flex items-center gap-3">
                      <span className="text-green-600 flex items-center gap-2">
                        <svg width="20" height="20" fill="none" viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="#D1FADF"/><path d="M6 10.5l2 2 4-4" stroke="#12B76A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        Upload successful
                      </span>
                      <span className="ml-4 px-3 py-1 bg-white border border-green-200 rounded flex items-center gap-2 text-green-700 font-medium">
                        <svg width="16" height="16" fill="none" viewBox="0 0 16 16"><path d="M3 8l3 3 7-7" stroke="#12B76A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        {isFile(values.rdprmDocument) ? (values.rdprmDocument as File).name : 'RDPRMDoc.pdf'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setFieldValue('rdprmDocument', null)}
                        className="ml-auto text-red-500 hover:text-red-700 transition-colors"
                      >
                        <svg width="20" height="20" fill="none" viewBox="0 0 20 20">
                          <path d="M3 6h14M8 6V4a2 2 0 012-2h0a2 2 0 012 2v2m3 0v10a2 2 0 01-2 2H7a2 2 0 01-2-2V6h12z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <div 
                      className="w-full border-2 border-dashed border-gray-300 rounded-lg p-6 text-center bg-white flex flex-col items-center justify-center cursor-pointer hover:border-gray-400 transition-colors min-h-[100px]"
                      onClick={() => document.getElementById('rdprm-file-input')?.click()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const droppedFile = e.dataTransfer.files[0];
                        if (droppedFile && validateFile(droppedFile, setFieldError)) {
                          setFieldValue('rdprmDocument', droppedFile);
                        }
                      }}
                      onDragOver={(e) => e.preventDefault()}
                    >
                      <Image src={uploadCloudIcon} alt="Upload" width={32} height={32} className="mx-auto mb-2 text-gray-400" />
                      <span className="text-gray-600 font-medium cursor-pointer">Upload RDPRM doc</span>
                      <span className="text-gray-500 ml-1">or drag and drop</span>
                      <input
                        id="rdprm-file-input"
                        type="file"
                        className="hidden"
                        accept=".pdf,.png,.jpg,.jpeg,.svg"
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null;
                          if (file && validateFile(file, setFieldError)) {
                            setFieldValue('rdprmDocument', file);
                          }
                        }}
                      />
                    </div>
                  )}
                  <ErrorMessage name="rdprmDocument" component="div" className="text-red-500 text-sm mt-1" />
                </div>
              )}
            </Form>
          )}
        </Formik>
      )}

      {activeTab === 'multiple' && <MultipleVinForm />}
    </div>
  );
};

export default VinEntryForm; 