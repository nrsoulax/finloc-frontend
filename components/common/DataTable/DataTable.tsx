import React, { useState } from 'react';
import DataTable from 'react-data-table-component';
import type { TableColumn, PaginationComponentProps } from 'react-data-table-component';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import Image from 'next/image';
import filterIcon from '@/assets/images/icons/FiltersIcon.png';

interface CommonDataTableProps<T> {
  readonly columns: TableColumn<T>[];
  readonly data: T[];
  readonly searchField?: keyof T;
  readonly searchPlaceholder?: string;
  readonly showFilter?: boolean;
  readonly onFilterClick?: () => void;
  readonly actionButtons?: React.ReactNode;
  readonly hideSearchBar?: boolean;
  readonly onSearchChange?: (value: string) => void;
  readonly searchValue?: string;
}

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

const CustomPagination: React.FC<PaginationComponentProps> = ({
  currentPage,
  rowCount,
  rowsPerPage = 10,
  onChangePage,
}) => {
  const totalPages = Math.ceil(rowCount / rowsPerPage);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
  
  const renderPageNumbers = () => {
    const pagesToShow = pageNumbers.filter(num => {
      if (totalPages <= 3) return true;
      if (num === 1 || num === totalPages) return true;
      if (num >= currentPage - 1 && num <= currentPage + 1) return true;
      return false;
    });

    return pagesToShow.map((pageNum, index) => {
      if (index > 0 && pageNum > pagesToShow[index - 1] + 1) {
        return (
          <React.Fragment key={`ellipsis-${pageNum}`}>
            <span className="hidden sm:inline px-3 py-2 text-gray-400">...</span>
            <button
              key={pageNum}
              onClick={() => onChangePage(pageNum, totalPages)}
              className={`hidden sm:inline-block px-3 py-2 rounded-lg ${
                currentPage === pageNum
                  ? 'bg-red-50 text-red-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {pageNum}
            </button>
          </React.Fragment>
        );
      }
      return (
        <button
          key={pageNum}
          onClick={() => onChangePage(pageNum, totalPages)}
          className={`px-3 py-2 rounded-lg ${
            currentPage === pageNum
              ? 'bg-red-50 text-red-600'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          {pageNum}
        </button>
      );
    });
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3 border-t">
      <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
        <button
          onClick={() => onChangePage(currentPage - 1, totalPages)}
          disabled={currentPage === 1}
          className="flex items-center px-3 sm:px-4 py-2 text-gray-600 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <div className="sm:hidden text-sm text-gray-600">
          Page {currentPage} of {totalPages}
        </div>
        <button
          onClick={() => onChangePage(currentPage + 1, totalPages)}
          disabled={currentPage === totalPages}
          className="flex items-center px-3 sm:px-4 py-2 text-gray-600 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed sm:hidden"
        >
          Next
        </button>
      </div>
      <div className="hidden sm:flex items-center space-x-1">
        {renderPageNumbers()}
      </div>
      <button
        onClick={() => onChangePage(currentPage + 1, totalPages)}
        disabled={currentPage === totalPages}
        className="hidden sm:flex items-center px-4 py-2 text-gray-600 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Next
      </button>
    </div>
  );
};

export function CommonDataTable<T>({
  columns,
  data,
  searchField,
  searchPlaceholder = 'Search...',
  showFilter = false,
  onFilterClick,
  actionButtons,
  hideSearchBar = false,
  onSearchChange,
  searchValue,
}: CommonDataTableProps<T>) {
  const [internalFilterText, setInternalFilterText] = useState('');
  
  // Use external search value if provided, otherwise use internal state
  const filterText = searchValue !== undefined ? searchValue : internalFilterText;
  
  const handleSearchChange = (value: string) => {
    if (onSearchChange) {
      // Use external search handler
      onSearchChange(value);
    } else {
      // Use internal state
      setInternalFilterText(value);
    }
  };

  const [currentPage, setCurrentPage] = useState(1);
  const [perPage] = useState(10);

  const filteredItems = searchField
    ? data.filter(item =>
        String(item[searchField])
          .toLowerCase()
          .includes(filterText.toLowerCase())
      )
    : data;

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      {!hideSearchBar && (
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
                  value={filterText}
                  onChange={e => {
                    handleSearchChange(e.target.value);
                  }}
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
      )}

      <div className="overflow-x-auto">
        <DataTable
          columns={columns}
          data={filteredItems}
          customStyles={customStyles}
          pagination
          paginationComponent={CustomPagination}
          paginationPerPage={perPage}
          paginationDefaultPage={currentPage}
          onChangePage={setCurrentPage}
        />
      </div>
    </div>
  );
}

export type { CommonDataTableProps };