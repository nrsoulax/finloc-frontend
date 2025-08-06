"use client";

import React, { useState, useRef } from 'react';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import { AppThunkDispatch } from '@/store';
import actionsHandler from '@/store/actions/actionHandler';
import VinEntryDrawer from '@/components/VinEntryDrawer';

import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { useRouter } from 'next/navigation';

const dummyData = [
  {
    status: 'Lien Search TO DO',
    color: 'border-red-400',
    count: 1,
    liens: [
      {
        id: '17319',
        vin: '6NGK84HAR85219472',
        amount: '220 K$ (18)',
        company: 'C.A.T Leasing Inc. - Location C.A.T',
        user: 'Julie Gauthier',
        validUntil: '07-07-2025',
        tags: ['Payout', 'Waiver'],
        statusColor: 'border-yellow-400',
        showButton: true,
      },
      {
        id: '17319',
        vin: '6NGK84HAR85219472',
        company: 'No liens found',
        user: 'Julie Gauthier',
        tags: [],
        statusColor: 'border-yellow-400',
        showButton: false,
      },
    ],
  },
  {
    status: 'LIEN Summary To REVIEW',
    color: 'border-blue-400',
    count: 5,
    liens: Array(5).fill({
      id: '17319',
      vin: '6NGK84HAR85219472',
      amount: '220 K$ (18)',
      company: 'C.A.T Leasing Inc. - Location C.A.T',
      user: 'Julie Gauthier',
      validUntil: '07-07-2025',
      tags: ['Payout', 'Waiver'],
      statusColor: 'border-blue-400',
      showButton: false,
    }),
  },
  {
    status: 'Lien Summary TO CORRECT',
    color: 'border-green-400',
    count: 3,
    liens: Array(3).fill({
      id: '17319',
      vin: '6NGK84HAR85219472',
      amount: '220 K$ (18)',
      company: 'C.A.T Leasing Inc. - Location C.A.T',
      user: 'Julie Gauthier',
      validUntil: '07-07-2025',
      tags: ['Payout', 'Waiver'],
      statusColor: 'border-green-400',
      showButton: false,
    }),
  },
  {
    status: 'Lien Summary APPROVED',
    color: 'border-green-400',
    count: 7,
    liens: Array(7).fill({
      id: '17319',
      vin: '6NGK84HAR85219472',
      amount: '220 K$ (18)',
      company: 'C.A.T Leasing Inc. - Location C.A.T',
      user: 'Julie Gauthier',
      validUntil: '07-07-2025',
      tags: ['Payout', 'Waiver'],
      statusColor: 'border-green-400',
      showButton: false,
    }),
  },
  {
    status: 'Waiver & Payout Request',
    color: 'border-green-400',
    count: 1,
    liens: [
      {
        id: '17319',
        vin: '6NGK84HAR85219472',
        amount: '220 K$ (18)',
        company: 'C.A.T Leasing Inc. - Location C.A.T',
        user: 'Julie Gauthier',
        validUntil: '07-07-2025',
        tags: ['Payout', 'Waiver'],
        statusColor: 'border-green-400',
        showButton: false,
      },
    ],
  },
  {
    status: 'Successfully Closed',
    color: 'border-gray-400',
    count: 1,
    liens: [
      {
        id: '17319',
        vin: '6NGK84HAR85219472',
        amount: '220 K$ (18)',
        company: 'C.A.T Leasing Inc. - Location C.A.T',
        user: 'Julie Gauthier',
        validUntil: '07-07-2025',
        tags: ['Payout', 'Waiver'],
        statusColor: 'border-green-400',
        showButton: false,
      },
    ],
  },
  {
    status: 'Deal Cancelled',
    color: 'border-red-400',
    count: 1,
    liens: [
      {
        id: '17319',
        vin: '6NGK84HAR85219472',
        amount: '220 K$ (18)',
        company: 'C.A.T Leasing Inc. - Location C.A.T',
        user: 'Julie Gauthier',
        validUntil: '07-07-2025',
        tags: ['Payout', 'Waiver'],
        statusColor: 'border-red-400',
        showButton: false,
      },
    ],
  },
];

const tagColors: Record<string, string> = {
  Waiver: 'bg-green-100 text-green-700',
  Payout: 'bg-green-100 text-green-700',
};

export default function Dashboard() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const dispatch = useDispatch<AppThunkDispatch>();
  const router = useRouter();

  // Ref for horizontal scroll
  const scrollRef = useRef<HTMLDivElement>(null);

  // Mouse drag scroll logic
  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    let isDown = false;
    let startX: number;
    let scrollLeft: number;

    const mouseDownHandler = (e: MouseEvent) => {
      isDown = true;
      el.classList.add('cursor-grabbing');
      startX = e.pageX - el.offsetLeft;
      scrollLeft = el.scrollLeft;
    };

    const mouseLeaveHandler = () => {
      isDown = false;
      el.classList.remove('cursor-grabbing');
    };

    const mouseUpHandler = () => {
      isDown = false;
      el.classList.remove('cursor-grabbing');
    };

    const mouseMoveHandler = (e: MouseEvent) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - el.offsetLeft;
      const walk = (x - startX) * 1.5; // scroll-fast
      el.scrollLeft = scrollLeft - walk;
    };

    el.addEventListener('mousedown', mouseDownHandler);
    el.addEventListener('mouseleave', mouseLeaveHandler);
    el.addEventListener('mouseup', mouseUpHandler);
    el.addEventListener('mousemove', mouseMoveHandler);

    return () => {
      el.removeEventListener('mousedown', mouseDownHandler);
      el.removeEventListener('mouseleave', mouseLeaveHandler);
      el.removeEventListener('mouseup', mouseUpHandler);
      el.removeEventListener('mousemove', mouseMoveHandler);
    };
  }, []);

  const handleVinSubmit = async (formData: FormData) => {
    const { authenticatedCall: createLienRecord } = actionsHandler("createLien");
    
    const response = await dispatch(createLienRecord({
      payload: formData,
      method: "post",
      customHeader: {
        "Content-Type": "multipart/form-data"
      }
    }));
    
    // Return response to be handled by the form's error handler
    return response;
  };

  const handleVinSubmitSuccess = () => {
   // toast.success(DASHBOARD_MESSAGES.VIN_RECORD_CREATED_SUCCESS);
    setIsDrawerOpen(false);
    // You can add logic here to refresh dashboard data if needed
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
  };

  return (
    <div className="max-w-8xl mx-auto min-h-screen flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        {/* Left side - Dashboard title */}
        <div className="mb-4 md:mb-0">
          {/* <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1> */}
        </div>
        
        {/* Right side - Search bar */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search by VIN, Bank, User..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
          
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
          </div>
        </div>
      </div>
      <div
        ref={scrollRef}
        className="flex-1 overflow-x-auto scrollbar-none select-none"
        style={{ cursor: 'grab' }}
      >
        <div className="grid grid-flow-col auto-cols-[minmax(320px,1fr)] gap-4 h-full">
          {dummyData.map((col, idx) => (
            <div
              key={col.status}
              className="bg-white rounded-lg shadow p-3 flex flex-col h-full min-h-[500px] max-h-[calc(100vh-180px)]"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-gray-700 text-left">{col.status}</span>
                <span className="font-bold text-sm text-gray-700 text-right">{col.count}</span>
              </div>
              {idx === 0 && (
                <button 
                  onClick={() => setIsDrawerOpen(true)}
                  className="w-full bg-[#FE0000] hover:bg-[#fe0000de] text-white font-semibold py-2 rounded-lg mb-3 flex items-center justify-center gap-2"
                >
                  <span className="text-lg">+ New Lien</span>
                </button>
              )}
              <div className="flex-1 space-y-3 overflow-y-auto scrollbar-none pr-1"> {/* Vertical scroll, hide scrollbar */}
                {col.liens.map((lien, i) => (
                  <div
                    key={i}
                    className={`border-l-4 ${lien.statusColor} bg-gray-50 rounded-lg p-3 mb-2 shadow-sm cursor-pointer hover:bg-gray-100 transition`}
                    onClick={() => router.push(`/lien-summary-history/${lien.vin}/details`)}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-sm text-gray-800">{lien.id}</span>
                      <div className="flex gap-2">
                        {lien.tags?.map((tag: string) => (
                          <span
                            key={tag}
                            className={`px-2 py-0.5 rounded text-xs font-medium ${tagColors[tag] || 'bg-gray-200 text-gray-700'}`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="text-xs text-gray-700 font-medium mb-1">{lien.vin}</div>
                    <div className="text-xs text-gray-600 mb-1">{lien.amount}</div>
                    <div className="text-xs text-gray-600 mb-1">{lien.company}</div>
                    <div className="text-xs text-gray-500 mb-1">{lien.user}</div>
                    {lien.validUntil && (
                      <div className="text-xs text-gray-400">PPSA search valid until <span className="font-semibold">{lien.validUntil}</span></div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* VIN Entry Drawer */}  
      <VinEntryDrawer
        isOpen={isDrawerOpen}
        onClose={handleDrawerClose}
        onSuccess={handleVinSubmitSuccess}
        title="New VIN Search"
        width="w-[45%]"
        customSubmitHandler={handleVinSubmit}
       // customSuccessMessage={DASHBOARD_MESSAGES.VIN_RECORD_CREATED_SUCCESS}
      />
    </div>
  );
}