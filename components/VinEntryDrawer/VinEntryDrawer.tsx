import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import { AppThunkDispatch } from '@/store';
import actionsHandler from '@/store/actions/actionHandler';
import Drawer from '@/components/common/Drawer/Drawer';
import VinEntryForm from '@/components/VinEntryForm/VinEntryForm';

interface VinEntryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  title?: string;
  width?: string;
  customSubmitHandler?: (formData: FormData) => Promise<any>;
  customSuccessMessage?: string;
  showCloseButton?: boolean;
  showSubmitButton?: boolean;
  submitButtonText?: string;
  closeButtonText?: string;
  onTabChange?: (tab: 'single' | 'multiple') => void;
  onStepChange?: (step: 'initial' | 'details') => void;
  initialTab?: 'single' | 'multiple';
  initialStep?: 'initial' | 'details';
}

const VinEntryDrawer: React.FC<VinEntryDrawerProps> = ({
  isOpen,
  onClose,
  onSuccess,
  title = "New VIN Search",
  width,
  customSubmitHandler,
  customSuccessMessage = "VIN record created successfully!",
  showCloseButton = true,
  showSubmitButton = true,
  submitButtonText,
  closeButtonText = "Close",
  onTabChange,
  onStepChange,
  initialTab = 'single',
  initialStep = 'initial'
}) => {
  const [activeTab, setActiveTab] = useState<'single' | 'multiple'>(initialTab);
  const [currentStep, setCurrentStep] = useState<'initial' | 'details'>(initialStep);
  const dispatch = useDispatch<AppThunkDispatch>();

  // Determine width based on activeTab
  const drawerWidth = activeTab === 'multiple' ? 'w-[80%]' : 'w-[45%]';

  // Default submit handler
  const defaultSubmitHandler = async (formData: FormData) => {
    const { authenticatedCall: createLienRecord } = actionsHandler("createLien");
    
    const response = await dispatch(createLienRecord({
      payload: formData,
      method: "post",
      customHeader: {
        "Content-Type": "multipart/form-data"
      }
    }));
    
    return response;
  };

  // Use custom handler if provided, otherwise use default
  const handleVinSubmit = customSubmitHandler || defaultSubmitHandler;

  const handleVinSubmitSuccess = () => {
    toast.success(customSuccessMessage);
    handleDrawerClose();
    // You can add logic here to refresh dashboard data if needed
  };

  const handleTabChange = (tab: 'single' | 'multiple') => {
    setActiveTab(tab);
    onTabChange?.(tab);
  };

  const handleStepChange = (step: 'initial' | 'details') => {
    setCurrentStep(step);
    onStepChange?.(step);
  };

  const handleDrawerClose = () => {
    onClose();
    setActiveTab(initialTab); // Reset to initial tab when closing
    setCurrentStep(initialStep); // Reset to initial step when closing
  };

  // Determine submit button text based on current state
  const getSubmitButtonText = () => {
    if (submitButtonText) return submitButtonText;
    
    if (activeTab === 'single') {
      return currentStep === 'details' ? 'Create Lien Summary' : 'Create Lien';
    }
    return 'Create Lien';
  };

  // Determine form ID based on current state
  const getFormId = () => {
    if (activeTab === 'single') {
      return currentStep === 'details' ? 'vin-entry-form' : 'vin-initial-step-form';
    }
    return 'multiple-vin-form';
  };

  const drawerFooter = (
    <div className="flex justify-end gap-3">
      {showCloseButton && (
        <button
          type="button"
          onClick={handleDrawerClose}
          className="px-6 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 font-medium hover:bg-gray-50 transition-colors"
        >
          {closeButtonText}
        </button>
      )}
      {showSubmitButton && (
        <button
          type="submit"
          form={getFormId()}
          className="px-6 py-2 rounded-lg bg-[#EC1415] text-white font-medium hover:bg-[#D31314] transition-colors"
        >
          {getSubmitButtonText()}
        </button>
      )}
    </div>
  );

  return (
    <Drawer
      isOpen={isOpen}
      onClose={handleDrawerClose}
      title={title}
      footerContent={drawerFooter}
      width={drawerWidth}
    >
      <VinEntryForm 
        onSubmit={handleVinSubmit} 
        onSuccess={handleVinSubmitSuccess}
        onTabChange={handleTabChange}
        onStepChange={handleStepChange}
      />
    </Drawer>
  );
};

export default VinEntryDrawer; 