"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/common/Button/Button';
import Image from 'next/image';
import editRedIcon from '@/assets/images/icons/edit-red.png';
import downloadRedIcon from '@/assets/images/icons/download-red.png';
import eyeRedIcon from '@/assets/images/icons/Eye-red.png';
import plusIcon from '@/assets/images/icons/plus.png';
import { toast } from 'react-toastify';
import { useLanguage } from '@/contexts/useLanguage';

interface LienSummaryHeaderProps {
  vin: string;
  buttons: {
    type: 'download' | 'audit-logs' | 'generate-waiver' | 'edit-summary' | 'cancel' | 'update-summary' | 'update-waiver';
    label?: string; // Made optional since we'll use translation keys
    labelKey?: string; // Translation key for the label
    onClick?: () => void;
    variant?: 'outline' | 'primary';
    icon?: 'download' | 'eye' | 'plus' | 'edit';
    data?: any; // Custom data for the button action
    apiEndpoint?: string; // Custom API endpoint
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE'; // HTTP method
  }[];
  onDownload?: (vin: string) => Promise<void>; // Custom download handler
  onUpdateSummary?: (vin: string, data?: any) => Promise<void>; // Custom update summary handler
  onUpdateWaiver?: (vin: string, data?: any) => Promise<void>; // Custom update waiver handler
}

const LienSummaryHeader: React.FC<LienSummaryHeaderProps> = ({ 
  vin, 
  buttons, 
  onDownload,
  onUpdateSummary,
  onUpdateWaiver
}) => {
  const router = useRouter();
  const { t } = useLanguage();

  const getIcon = (iconType?: string) => {
    switch (iconType) {
      case 'download':
        return <Image src={downloadRedIcon} alt="Download" width={20} height={20} className="w-5 h-5" />;
      case 'eye':
        return <Image src={eyeRedIcon} alt="Eye" width={20} height={20} className="w-5 h-5" />;
      case 'plus':
        return <Image src={plusIcon} alt="Plus" width={20} height={20} className="w-5 h-5" />;
      case 'edit':
        return <Image src={editRedIcon} alt="Edit" width={20} height={20} className="w-5 h-5" />;
      default:
        return null;
    }
  };

  const getButtonLabel = (button: any) => {
    // If custom label is provided, use it
    if (button.label) {
      return button.label;
    }

    // If translation key is provided, use it
    if (button.labelKey) {
      return t(button.labelKey);
    }

    // Default labels based on button type
    switch (button.type) {
      case 'download':
        return t('common.download');
      case 'audit-logs':
        return t('common.showAuditLogs');
      case 'generate-waiver':
        return t('common.generateWaiver');
      case 'edit-summary':
        return t('common.editSummary');
      case 'cancel':
        return t('common.cancel');
      case 'update-summary':
        return t('common.updateSummary');
      case 'update-waiver':
        return t('common.updateWaiver');
      default:
        return button.label || 'Button';
    }
  };

  const handleDownload = async (button: any) => {
    try {
      // If custom download handler is provided, use it
      if (onDownload) {
        await onDownload(vin);
        return;
      }

      // If custom API endpoint is provided, use it
      if (button.apiEndpoint) {
        toast.info(t('common.preparingDownload'));
        const response = await fetch(button.apiEndpoint, {
          method: button.method || 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          body: button.method !== 'GET' ? JSON.stringify(button.data) : undefined,
        });

        if (!response.ok) {
          throw new Error('Download failed');
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `lien-summary-${vin}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        toast.success(t('common.downloadCompleted'));
        return;
      }

      // Default download behavior
      toast.info(t('common.preparingDownload'));
      
      // Simulate download process
      setTimeout(() => {
        toast.success(t('common.downloadCompleted'));
      }, 1000);
    } catch (error) {
      console.error('Download error:', error);
      toast.error(t('common.downloadFailed'));
    }
  };

  const handleUpdateSummary = async (button: any) => {
    try {
      // If custom update handler is provided, use it
      if (onUpdateSummary) {
        await onUpdateSummary(vin, button.data);
        return;
      }

      // If custom API endpoint is provided, use it
      if (button.apiEndpoint) {
        toast.info(t('common.updatingSummary'));
        const response = await fetch(button.apiEndpoint, {
          method: button.method || 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(button.data),
        });

        if (!response.ok) {
          throw new Error('Update failed');
        }

        toast.success(t('common.summaryUpdated'));
        router.push(`/lien-summary-history/${vin}/details`);
        return;
      }

      // Default update behavior
      toast.info(t('common.updatingSummary'));
      
      setTimeout(() => {
        toast.success(t('common.summaryUpdated'));
        router.push(`/lien-summary-history/${vin}/details`);
      }, 1000);
    } catch (error) {
      console.error('Update error:', error);
      toast.error(t('common.updateFailed'));
    }
  };

  const handleUpdateWaiver = async (button: any) => {
    try {
      // If custom update handler is provided, use it
      if (onUpdateWaiver) {
        await onUpdateWaiver(vin, button.data);
        return;
      }

      // If custom API endpoint is provided, use it
      if (button.apiEndpoint) {
        toast.info(t('common.updatingWaiver'));
        const response = await fetch(button.apiEndpoint, {
          method: button.method || 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(button.data),
        });

        if (!response.ok) {
          throw new Error('Update failed');
        }

        toast.success(t('common.waiverUpdated'));
        router.push(`/lien-summary-history/${vin}/generate-waiver`);
        return;
      }

      // Default update behavior
      toast.info(t('common.updatingWaiver'));
      
      setTimeout(() => {
        toast.success(t('common.waiverUpdated'));
        router.push(`/lien-summary-history/${vin}/generate-waiver`);
      }, 1000);
    } catch (error) {
      console.error('Update error:', error);
      toast.error(t('common.waiverUpdateFailed'));
    }
  };

  const handleButtonClick = (button: any) => {
    // If custom onClick is provided, use it
    if (button.onClick) {
      button.onClick();
      return;
    }

    // Handle different button types
    switch (button.type) {
      case 'download':
        handleDownload(button);
        break;
      case 'audit-logs':
        router.push(`/lien-summary-history/${vin}/audit-logs`);
        break;
      case 'generate-waiver':
        router.push(`/lien-summary-history/${vin}/generate-waiver`);
        break;
      case 'edit-summary':
        router.push(`/lien-summary-history/${vin}/edit`);
        break;
      case 'cancel':
        router.push(`/lien-summary-history/${vin}/details`);
        break;
      case 'update-summary':
        handleUpdateSummary(button);
        break;
      case 'update-waiver':
        handleUpdateWaiver(button);
        break;
      default:
        console.warn(`Unknown button type: ${button.type}`);
        break;
    }
  };

  return (
    <div className="flex items-center justify-between bg-[#f8fafc] border border-dashed border-[#b6c2d9] rounded-t-lg px-8 py-4 mb-2">
      {/* VIN on the left */}
      <div className="text-lg font-semibold text-gray-800">{vin}</div>
      {/* Action buttons on the right */}
      <div className="flex gap-2">
        {buttons.map((button, index) => (
          <Button
            key={index}
            variant={button.variant || "outline"}
            icon={getIcon(button.icon)}
            onClick={() => handleButtonClick(button)}
          >
            {getButtonLabel(button)}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default LienSummaryHeader; 