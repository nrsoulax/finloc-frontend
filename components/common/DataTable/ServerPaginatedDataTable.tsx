import React, { useState, useEffect, useCallback } from 'react';
import DataTable from 'react-data-table-component';
import type { TableColumn } from 'react-data-table-component';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import Image from 'next/image';
import filterIcon from '@/assets/images/icons/FiltersIcon.png';

interface ServerPaginatedDataTableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  showFilter?: boolean;
  onFilterClick?: () => void;
  actionButtons?: React.ReactNode;
  isLoading?: boolean;
  noDataMessage?: string;
  debounceMs?: number;
}

const ServerPaginatedDataTable = <T,>({
  columns,
  data,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  showFilter = false,
  onFilterClick = () => {},
  actionButtons,
  isLoading = false,
  noDataMessage = "No data found",
  debounceMs = 500,
}: ServerPaginatedDataTableProps<T>) => {
  const [localSearchValue, setLocalSearchValue] = useState(searchValue);

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearchValue !== searchValue) {
        onSearchChange(localSearchValue);
      }
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [localSearchValue, searchValue, onSearchChange, debounceMs]);

  // Sync local state with prop when it changes externally
  useEffect(() => {
    setLocalSearchValue(searchValue);
  }, [searchValue]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSearchValue(e.target.value);
  }, []);

  const customStyles = {
    table: {
      style: {
        backgroundColor: 'white',
        borderRadius: '0',
      },
    },
    headRow: {
      style: {
        backgroundColor: '#FAFAFA',
        borderBottomWidth: '1px',
        borderBottomColor: '#E5E7EB',
        minHeight: '56px',
      },
    },
    headCells: {
      style: {
        paddingLeft: '1rem',
        paddingRight: '1rem',
        paddingTop: '1rem',
        paddingBottom: '1rem',
        fontSize: '12px',
        color: '#6B7280',
        fontWeight: '500',
      },
    },
    cells: {
      style: {
        paddingLeft: '1rem',
        paddingRight: '1rem',
        fontSize: '0.875rem',
      },
    },
  };

  // Custom subtle loading component
  const SubtleLoader = () => (
    <div className="flex items-center justify-center py-12">
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-400"></div>
    </div>
  );

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-none">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder={searchPlaceholder}
                className="w-full sm:w-auto pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                value={localSearchValue}
                onChange={handleInputChange}
              />
            </div>
            {showFilter && (
              <button
                onClick={onFilterClick}
                className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <Image src={filterIcon} alt="Filter" width={20} height={20} className="h-5 w-5" />
              </button>
            )}
          </div>
          {actionButtons && (
            <div className="flex gap-2 sm:gap-4 w-full sm:w-auto justify-end">
              {actionButtons}
            </div>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <DataTable
          columns={columns}
          data={data}
          customStyles={customStyles}
          pagination={false}
          progressPending={isLoading}
          progressComponent={<SubtleLoader />}
          noDataComponent={
            <div className="text-center py-8">
              <p className="text-gray-500">{noDataMessage}</p>
            </div>
          }
        />
      </div>
    </div>
  );
};

export default ServerPaginatedDataTable; 