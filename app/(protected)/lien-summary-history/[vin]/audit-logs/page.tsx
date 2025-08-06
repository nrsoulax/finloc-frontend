"use client";

import React, { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useHeader } from '@/contexts/HeaderContext';
import CommonButton from '@/components/common/Button/Button';
import Image from 'next/image';
import shareIcon from '@/assets/images/icons/Share.png';

interface AuditLogRecord {
  user: string;
  oldValue: string;
  newValue: string;
  field: string;
  timestamp: string;
}

const AuditLogs: React.FC = () => {
  const { vin } = useParams<{ vin: string }>();
  const { setBreadcrumb } = useHeader();

  useEffect(() => {
    setBreadcrumb({
      items: [
        { label: 'VIN Record List', link: '/lien-process' },
        { label: vin || '', link: `/lien-summary-history/${vin}` },
        { label: 'Lien Summary History', link: `/lien-summary-history/${vin}` },
        { label: 'Audit Logs - Lien Summary', link: undefined }
      ]
    });

    return () => {
      setBreadcrumb(null);
    };
  }, [vin, setBreadcrumb]);

  // Mock data - replace with actual API data
  const data: AuditLogRecord[] = [
    {
      user: 'Elijah Adebayo',
      oldValue: 'ABC Bank',
      newValue: 'ABC Financial Corp',
      field: 'Secured Party Name',
      timestamp: 'Today at 2:30 PM'
    },
    {
      user: 'Elijah Adebayo',
      oldValue: 'Active',
      newValue: 'Discharged',
      field: 'Lien Status',
      timestamp: 'Today at 1:22 PM'
    },
    {
      user: 'Elijah Adebayo',
      oldValue: '-',
      newValue: 'REG123456',
      field: 'Registration Number',
      timestamp: 'Today at 1:22 PM'
    },
    {
      user: 'Elijah Adebayo',
      oldValue: 'John D.',
      newValue: 'John Doe',
      field: 'Debtor Name',
      timestamp: 'Today at 1:00 PM'
    }
  ];

  return (
    <div className="p-6">
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="p-6">
          {/* Today Section */}
          <div>
            <div className="flex items-center justify-center mb-8">
              <div className="flex-1 h-[1px] bg-gray-200"></div>
              <h2 className="text-gray-600 text-sm font-medium px-4">Today</h2>
              <div className="flex-1 h-[1px] bg-gray-200"></div>
            </div>
            <div className="space-y-8">
              {data.map((log, index) => (
                <div key={index} className="flex flex-col">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-[15px]">{log.user}</span>
                    <span className="text-gray-400 text-[15px]">{log.timestamp}</span>
                  </div>
                  <div className="pl-4">
                    <div className="flex items-start">
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-400 mt-[10px] mr-2.5"></span>
                      <div className="flex items-center gap-2 text-[15px]">
                        <span className="text-gray-500">{log.oldValue}</span>
                        <span className="text-gray-500 mx-1">➔</span>
                        <span className="text-[#FE0000] font-medium">{log.newValue}</span>
                        <span className="text-gray-400 ml-2">({log.field})</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Export Button at Bottom */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-md py-4">
        <div className="flex justify-end max-w-5xl ml-auto px-6">
          <CommonButton
            icon={<Image src={shareIcon} alt="Export" width={20} height={20} className="w-5 h-5" />}
            variant="outline"
            color="red"
            className="flex-1 sm:flex-none justify-center"
          >
            <span>Export CSV</span>
          </CommonButton>
        </div>
      </div>
    </div>
  );
};

export default AuditLogs; 