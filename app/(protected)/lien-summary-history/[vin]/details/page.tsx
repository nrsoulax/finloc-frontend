"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useHeader } from '@/contexts/HeaderContext';
import LienSummaryHeader from '@/components/common/LienSummaryHeader/LienSummaryHeader';
import { toast } from 'react-toastify';

interface LienSummaryData {
  date: string;
  opportunity: string;
  done: string;
  waivers: string;
  payoutLien: {
    company: string;
    id: string;
  };
  searchUnits: {
    province: string;
    count: number;
    total: number;
    companies: Array<{
      name: string;
      id: string;
    }>;
  };
  searchOwner: {
    province: string;
    company: string;
    messages: string[];
  };
}

const summaryData: LienSummaryData = {
  date: 'March 21, 2025',
  opportunity: '14965',
  done: 'AI',
  waivers: 'Not applicable',
  payoutLien: {
    company: '9314-9433 Québec Inc.',
    id: '24-0852525-0001'
  },
  searchUnits: {
    province: 'Province of Québec',
    count: 1,
    total: 1,
    companies: [
      { name: '9314-9433 Québec Inc.', id: '24-0852525-0001' },
      { name: 'Finloc 2000 Inc.', id: '15-0636587-0001' }
    ]
  },
  searchOwner: {
    province: 'Province of Québec',
    company: 'Finloc 2000 Inc.',
    messages: [
      'No lien search since it a financing company',
      'No lien search since it is a dealer'
    ]
  }
};

const Details: React.FC = () => {
  const { vin } = useParams<{ vin: string }>();
  const router = useRouter();
  const { setBreadcrumb } = useHeader();

  useEffect(() => {
    setBreadcrumb({
      items: [
        { label: 'VIN Record List', link: '/lien-process' },
        { label: vin || '', link: `/lien-summary-history/${vin}` },
        { label: 'Lien Summary', link: `/lien-summary-history/${vin}` },
        { label: 'Lien Summary Details', link: undefined }
      ]
    });
    return () => {
      setBreadcrumb(null);
    };
  }, [vin, setBreadcrumb]);

  // Custom download handler
  const handleCustomDownload = async (vin: string) => {
    try {
      
      // Example API call for download
      // const response = await fetch(`/api/lien-summary/${vin}/download`, {
      //   method: 'GET',
      //   headers: {
      //     'Authorization': `Bearer ${localStorage.getItem('token')}`,
      //   },
      // });

      // if (!response.ok) {
      //   throw new Error('Download failed');
      // }

      // const blob = await response.blob();
      // const url = window.URL.createObjectURL(blob);
      // const a = document.createElement('a');
      // a.href = url;
      // a.download = `lien-summary-${vin}-${new Date().toISOString().split('T')[0]}.pdf`;
      // document.body.appendChild(a);
      // a.click();
      // window.URL.revokeObjectURL(url);
      // document.body.removeChild(a);
      
       toast.success('Custom download completed successfully!');
    } catch (error) {
      console.error('Custom download error:', error);
      toast.error('Failed to download file');
    }
  };

  // Simplified button configuration - labels will be automatically translated
  const headerButtons = [
    {
      type: 'download' as const,
      icon: 'download' as const
    },
    {
      type: 'audit-logs' as const,
      icon: 'eye' as const
    },
    {
      type: 'generate-waiver' as const,
      icon: 'plus' as const
    },
    {
      type: 'edit-summary' as const,
      icon: 'edit' as const
    }
  ];

  return (
    <div className="w-full min-h-screen bg-[#FAFAFA]">
      {/* Header Section - Using simplified configuration */}
      <LienSummaryHeader 
        vin={vin || ''} 
        buttons={headerButtons}
        onDownload={handleCustomDownload}
      />

      {/* Document Card */}
      <div className="bg-white rounded-lg shadow-sm max-w-3xl mx-auto p-8 border border-[#E3E3E3] h-[70vh]">
        {/* Lien Summary Section */}
        <div className="mb-2">
          <div className="font-bold text-lg underline mb-1">Lien summary</div>
          <div className="flex flex-wrap gap-x-8 gap-y-1 text-sm">
            <div className="flex gap-1"><span className="text-black/80">On</span> <span>{summaryData.date}</span></div>
            <div className="flex gap-1"><span className="text-black/80">Opportunity</span> <span>{summaryData.opportunity}</span></div>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-1 text-sm">
            <div className="flex gap-1"><span className="text-black/80">Done</span> <span>{summaryData.done}</span></div>
          </div>
          <hr className="my-2 border-black/60" />
        </div>
        {/* Waivers Section */}
        <div className="mb-4">
          <div className="font-bold">Waivers needed:</div>
          <div className="text-red-500">{summaryData.waivers}</div>
        </div>
        {/* Payout Section */}
        <div className="mb-4">
          <div className="font-bold">Payout and confirmation lien will be discharged</div>
          <div className="text-red-500">{summaryData.payoutLien.company} ({summaryData.payoutLien.id})</div>
        </div>
        {/* Search on Units Section */}
        <div className="mb-4">
          <div className="font-bold">Search on units</div>
          <div className="flex flex-wrap gap-x-8 gap-y-1 text-sm">
            <div className="flex gap-1"><span className="text-black/80">Province of Québec ➔</span></div>
            <div className="flex gap-1"><span>{summaryData.searchUnits.count}</span> <span>Unit(s) out of</span> <span>{summaryData.searchUnits.total}</span></div>
          </div>
          <div className="space-y-1 mt-1">
            {summaryData.searchUnits.companies.map((company, idx) => (
              <div key={idx} className="text-red-500 text-sm">
                {company.name} ({company.id})
              </div>
            ))}
          </div>
        </div>
        {/* Search on Owner Section */}
        <div className="mb-2">
          <div className="font-bold">Search on owner</div>
          <div className="flex flex-wrap gap-x-8 gap-y-1 text-sm">
            <div className="flex gap-1"><span className="text-black/80">Province of Québec ➔</span></div>
            <div className="flex gap-1"><span>{summaryData.searchOwner.company}</span></div>
          </div>
          <div className="space-y-1 mt-1">
            {summaryData.searchOwner.messages.map((msg, idx) => (
              <div key={idx} className="text-red-500 text-sm">{msg}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Details; 