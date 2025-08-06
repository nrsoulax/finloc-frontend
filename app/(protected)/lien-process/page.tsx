"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { CommonDataTable, ServerPaginatedDataTable } from '@/components/common/DataTable';
import { CustomPagination } from '@/components/common/Pagination';
import CommonButton from '@/components/common/Button/Button';
import VinEntryDrawer from '@/components/VinEntryDrawer';
import type { TableColumn } from 'react-data-table-component';
import Image from 'next/image';
import { useHeader } from '@/contexts/HeaderContext';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import eyeGreyIcon from '@/assets/images/icons/eye-grey.png';
import shareIcon from '@/assets/images/icons/Share.png';
import plusIcon from '@/assets/images/icons/plus.png';
import filterIcon from '@/assets/images/icons/FiltersIcon.png';
import { useDispatch } from 'react-redux';
import { AppThunkDispatch } from '@/store';
import actionsHandler from '@/store/actions/actionHandler';
import PermissionWrapper from '@/components/common/PermissionWrapper/PermissionWrapper';
import { Permissions } from '@/types/permissions';
import { useAuth } from '@/hooks/useAuth';

interface LienRecord {
  vin: string;
  summaryCount: number;
  lienStatus: string;
  createdBy: string;
  lastActivityDateTime: string;
}

interface ApiLienRecord {
  id: number;
  vin: string;
  summary_count: number;
  status: string;
  created_by: number;
  created_by_user: string;
  created_ts: string;
  updated_ts: string;
  updated_by: number;
  api_enable: boolean;
  document: string | null;
  province: string | null;
  ref_opportunity: string | null;
  registration_document: string | null;
}

interface PaginatedResponse {
  results: ApiLienRecord[];
  count: number;
  next: string | null;
  previous: string | null;
}

const getStatusStyles = (status: string) => {
  const styles = {
    Active: { bg: 'bg-green-100 text-green-800', dot: 'bg-green-600' },
    Discharged: { bg: 'bg-red-100 text-red-800', dot: 'bg-red-600' },
    None: { bg: 'bg-gray-100 text-gray-800', dot: 'bg-gray-600' },
    Inactive: { bg: 'bg-gray-100 text-gray-800', dot: 'bg-gray-600' },
    Pending: { bg: 'bg-yellow-100 text-yellow-800', dot: 'bg-yellow-600' },
  };
  
  // Return style or fallback to gray for unknown statuses
  return styles[status as keyof typeof styles] || { bg: 'bg-gray-100 text-gray-800', dot: 'bg-gray-600' };
};

const LienProcess: React.FC = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lienRecords, setLienRecords] = useState<LienRecord[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [itemsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  
  const router = useRouter();
  const { setBreadcrumb } = useHeader();
  const dispatch = useDispatch<AppThunkDispatch>();
  const { hasPermission } = useAuth();

  // Data transformation function
  const transformLienRecord = (record: ApiLienRecord): LienRecord => ({
    vin: record.vin,
    summaryCount: record.summary_count,
    lienStatus: record.status,
    createdBy: record.created_by_user,
    lastActivityDateTime: record.updated_ts,
  });

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
    fetchLienRecords(1, query);
  };

  // Fetch lien records from API
  const fetchLienRecords = async (page: number = 1, query: string = "") => {
    const { getAllDataWithLimit: getLienRecords } = actionsHandler("lienProcess");
    
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await dispatch(getLienRecords({
        limit: itemsPerPage,
        page: page,
        search: query,
        method: "get",
        payload: {}
      }));

      if (response && response.ok) {
        let recordsData = response.data;
        let totalItems = 0;
        
        // Handle paginated response structure
        if (recordsData && typeof recordsData === 'object') {
          if ('results' in recordsData && Array.isArray(recordsData.results)) {
            const paginatedData = recordsData as PaginatedResponse;
            recordsData = paginatedData.results;
            totalItems = paginatedData.count || 0;
          } else if (Array.isArray(recordsData)) {
            totalItems = recordsData.length;
          } else {
            setError('Invalid response format');
            return;
          }
        }
        
        if (!Array.isArray(recordsData)) {
          setError('Invalid response format - expected array');
          return;
        }
        
        // Transform the data
        const transformedRecords = recordsData.map(transformLienRecord);
        
        // Update state
        setLienRecords(transformedRecords);
        setCurrentPage(page);
        setTotalCount(totalItems);
        
        // Show success message for search
         
      } else {
        const errorMessage = response?.message || 'Failed to fetch lien records';
        toast.error(errorMessage);
        setError(errorMessage);
      }
      
    } catch (error) {
      setError('Failed to fetch lien records');
      toast.error('Failed to fetch lien records');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle pagination
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchLienRecords(page, searchQuery);
  };

  // Load lien records on component mount
  useEffect(() => {
    fetchLienRecords(currentPage, searchQuery);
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
        toast.success('VIN record created successfully');
        setIsDrawerOpen(false);
        // Refresh the list
        fetchLienRecords(currentPage, searchQuery);
  };

  const handleExportCSV = async () => {
    try {
      const { authenticatedCall: exportLienRecords } = actionsHandler("exportLien");
      
      const response = await dispatch(exportLienRecords({
        payload: { search: searchQuery },
        method: "get"
      }));
      
      if (response && response.ok) {
        // Handle CSV download
        toast.success('CSV export initiated');
      } else {
        toast.error('Failed to export CSV');
      }
    } catch (error) {
      toast.error('Failed to export CSV');
    }
  };

  const columns: TableColumn<LienRecord>[] = [
    {
      name: 'VIN',
      selector: (row: LienRecord) => row.vin,
      sortable: true,
      width: '280px',
    },
    {
      name: 'Summary Count',
      selector: (row: LienRecord) => row.summaryCount,
      sortable: true,
      width: '180px',
    },
    {
      name: 'Lien Status',
      selector: (row: LienRecord) => row.lienStatus,
      sortable: true,
      width: '180px',
      cell: (row: LienRecord) => {
        const styles = getStatusStyles(row.lienStatus);
        return (
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${styles.bg}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${styles.dot}`}></div>
            {row.lienStatus}
          </div>
        );
      },
    },
    {
      name: 'Created By',
      selector: (row: LienRecord) => row.createdBy,
      sortable: true,
    },
    {
      name: 'Last Activity Date/Time',
      selector: (row: LienRecord) => row.lastActivityDateTime,
      sortable: true,
    },
    {
      name: 'Actions',
      cell: (row: LienRecord) => (
        <button 
          className="p-2 text-gray-600 hover:text-gray-900"
         onClick ={() => router.push(`/lien-summary-history/${row.vin}`)}
        >
          <Image src={eyeGreyIcon} alt="View" width={36} height={36} className="w-9 h-9 min-w-9 min-h-9" />
        </button>
      ),
    },
  ];

  const actionButtons = (
    <>
      <CommonButton
        icon={<Image src={shareIcon} alt="Export" width={20} height={20} className="w-5 h-5" />}
        variant="secondary"
        className="flex-1 sm:flex-none justify-center"
        onClick={handleExportCSV}
      >
        <span>Export CSV</span>
      </CommonButton>
      {hasPermission(Permissions.LIEN_PROCESS_CREATE) && (
      <CommonButton
        variant="secondary"
        icon={<Image src={plusIcon} alt="Plus" width={20} height={20} className="w-5 h-5" />}
        onClick={() => setIsDrawerOpen(true)}
        className="flex-1 sm:flex-none justify-center"
      >
        <span>Add VIN</span>
      </CommonButton>
      )}
    </>
  );

  return (
    <div>
      <div>
        <ServerPaginatedDataTable<LienRecord>
          columns={columns}
          data={lienRecords}
          searchValue={searchQuery}
          onSearchChange={handleSearchChange}
          searchPlaceholder="Search VIN..."
          showFilter={true}
          onFilterClick={() => {}}
          actionButtons={actionButtons}
          isLoading={isLoading}
          noDataMessage="No lien records found"
        />
        
        {/* Custom Server-side Pagination */}
        {totalCount > itemsPerPage && (
          <CustomPagination
            currentPage={currentPage}
            totalCount={totalCount}
            itemsPerPage={itemsPerPage}
            onPageChange={handlePageChange}
          />
        )}
      </div>

      <VinEntryDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onSuccess={handleVinSubmitSuccess}
        title="VIN Entry & Document Upload"
        customSubmitHandler={handleVinSubmit}
        customSuccessMessage="VIN record created successfully"
        submitButtonText="Generate Lien Summary"
      />
    </div>
  );
};

export default LienProcess;
