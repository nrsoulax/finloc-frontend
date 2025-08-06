"use client";

import React, { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Bars3Icon, ArrowLeftIcon, UserCircleIcon } from '@heroicons/react/24/outline'
import { useHeader } from '@/contexts/HeaderContext';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { selectUser } from '@/store/selectors';
import { useLanguage } from '@/contexts/useLanguage';
import actionsHandler from '@/store/actions/actionHandler';
import { toast } from 'react-toastify';
import { SOMETHING_WENT_WRONG } from '@/constants/message';

interface HeaderProps {
  isSidebarCollapsed: boolean;  
  onToggleSidebar: () => void;
}

const Header = ({
  isSidebarCollapsed,
  onToggleSidebar,
}: HeaderProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const { breadcrumb } = useHeader();
  const { t, language, setLanguage, isFrench } = useLanguage();
  // Get user data from Redux
  const user = useAppSelector(selectUser);
  const dispatch = useAppDispatch();
  const [isLangLoading, setIsLangLoading] = useState(false);
  const { authenticatedCall: updateLanguage } = actionsHandler('languageMe');
  const [headerTitle, setHeaderTitle] = useState('');

  const headerMapping = [
    { match: (path: string) => path === '/dashboard', title: t('header.dashboard') },
    { match: (path: string) => path === '/user-management', title: t('header.userManagement') },
    { match: (path: string) => path === '/profile', title: t('header.myAccount') },
    { match: (path: string) => path === '/lien-summary-history', title: t('header.lienSummaryHistory') },
    { match: (path: string) => path === '/preview-pdf', title: t('header.generatedWaiver') },
    // Dynamic routes:
    { match: (path: string) => /^\/lien-summary-history\/[^/]+$/.test(path), title: t('header.lienSummaryHistory') },
    { match: (path: string) => /^\/lien-summary-history\/[^/]+\/edit-waiver$/.test(path), title: t('header.editWaiver') },
    { match: (path: string) => /^\/lien-summary-history\/[^/]+\/generate-waiver$/.test(path), title: t('header.generatedWaiver') },
    { match: (path: string) => /^\/lien-summary-history\/[^/]+\/audit-logs$/.test(path), title: t('header.auditLogsLienSummary') },
    { match: (path: string) => /^\/lien-summary-history\/[^/]+\/details$/.test(path), title: t('header.lienSummaryDetails') },
    { match: (path: string) => /^\/lien-summary-history\/[^/]+\/edit$/.test(path), title: t('header.lienSummaryEdit') },
  ];

  const isActive = (path: string) => {
    if (path === '/profile') {
      return pathname === '/profile';
    }
    return pathname === path;
  };

  const isFirstPage =
    pathname === '/' ||
    pathname === '/lien-process' ||
    pathname === '/roles-permissions' ||
    pathname === '/staff-members' ||
    pathname === '/user-management' ||
    pathname === '/dashboard';

  const isLienSummaryHistory = pathname.startsWith('/lien-summary-history/');
  isFirstPage || isLienSummaryHistory || pathname.startsWith('/lien-process') || pathname.startsWith('/staff-members') || pathname.startsWith('/roles-permissions');

  // Extracted function to render breadcrumb item
  const renderBreadcrumbItem = (item: { label: string; link?: string }, index: number, itemsLength: number) => {
    if (index !== itemsLength - 1) {
      return item.link ? (
        <span
          className="text-[#818181] text-[10px] sm:text-[12px] truncate cursor-default">
          {item.label}
        </span>
      ) : (
        <span className="text-[#818181] text-[10px] sm:text-[12px] truncate">
          {item.label}
        </span>
      );
    } else {
      return (
        <span className="text-[#E53935] text-[10px] sm:text-[12px] truncate font-medium">
          {item.label}
        </span>
      );
    }
  };

  const handleLanguageToggle = async () => {
    const newLang = isFrench ? 'en' : 'fr';
    setIsLangLoading(true);
    const response = await dispatch(updateLanguage({
      payload: { language: newLang },
      method: 'put',
    }));
    setIsLangLoading(false);
    if (response && response.ok) {
      setLanguage(newLang);
      
    } else {
      toast.error(t(SOMETHING_WENT_WRONG));
    }
  };

  useEffect(() => {
    const found = headerMapping.find(item => item.match(pathname));
    setHeaderTitle(found ? found.title : '');
  }, [pathname,t]);

  return (
    <header className="bg-[#eaeaea] border-b border-gray-200 w-full">
      <div className="flex flex-col px-4 sm:px-6 py-3">
        {/* Top Section */}
        <div className="flex items-start sm:items-center">
          {isSidebarCollapsed && (
            <div className="flex items-center mr-2 sm:mr-4 lg:hidden">
              <div className="flex items-center">
                <button
                  onClick={onToggleSidebar}
                  className="transition-colors"
                  aria-label="Open sidebar"
                >
                  <Bars3Icon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-700" />
                </button>
              </div>
            </div>
          )}

          <div className='flex flex-col flex-grow min-w-0'>
            {/* Breadcrumb */}
            {breadcrumb && (
              <div className="flex flex-col gap-1 sm:gap-2 mb-1 sm:mb-2">
                <div className="flex items-center flex-wrap gap-1 sm:gap-2">
                  {breadcrumb.items.map((item: { label: string; link?: string }, index: number) => (
                    <React.Fragment key={index}>
                      {index > 0 && <span className="text-[#818181] text-[10px] sm:text-[12px]">&gt;</span>}
                      {renderBreadcrumbItem(item, index, breadcrumb.items.length)}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}

            {/* Title Section */}
            <div className="flex items-center gap-2 sm:gap-3">
              {!isFirstPage && (
                <button
                  onClick={() => router.back()}
                  className="transition-colors p-0.5"
                >
                  <ArrowLeftIcon className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600" />
                </button>
              )}
              <h1 className="text-[16px] sm:text-[18px] font-medium text-[#222222] truncate">
                {headerTitle}
              </h1>
            </div>
          </div>

          {/* Language Toggle */}
          <div className="flex items-center gap-3 ml-4">
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer"
                checked={isFrench}
                onChange={handleLanguageToggle}
                disabled={isLangLoading}
              />
              <div className={`w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500 ${isLangLoading ? 'opacity-50' : ''}`}></div>
            </label>
            <span className="text-sm font-medium text-gray-700">
              {t('header.french')}
            </span>
          </div>

          {/* Right Section - Profile Button */}
          <div className="flex items-center gap-2 sm:gap-3 ml-2 sm:ml-4">
            <button
              type="button"
              onClick={() => router.push('/profile')}
              className={`
                flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors min-w-[120px] justify-center
                ${isActive('/profile') 
                  ? 'bg-[#EC1415] text-white' 
                  : 'text-gray-700 hover:bg-gray-100'
                }
              `}
              aria-label="Profile"
            >
              
              <div className="flex flex-col items-end mr-2">
                <span className={`text-[12px] font-medium ${isActive('/profile') ? 'text-white' : 'text-gray-900'}`}>
                  {user?.name || t('common.userName')}
                </span>
                <span className={`text-[12px] ${isActive('/profile') ? 'text-white' : 'text-gray-900'}`}>
                  {user?.email || t('common.userEmail')}
                </span>
              </div>
              <UserCircleIcon className="h-6 w-6 sm:h-7 sm:w-7" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header; 