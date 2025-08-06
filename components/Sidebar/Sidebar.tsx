"use client";

import { BellIcon, Bars3Icon } from '@heroicons/react/24/outline'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import logoImage from '@/assets/logo.png'
import trendingUpIcon from '@/assets/images/icons/sidebarIcons/trending-up.svg'
import userListIcon from '@/assets/images/icons/sidebarIcons/UserList.svg'
import { useAuth } from '@/hooks/useAuth'
import { Permissions } from '@/types/permissions'
import { useLanguage } from '@/contexts/useLanguage';

interface SidebarProps {
  onToggle: () => void;
  isCollapsed: boolean;
}

const Sidebar = ({ onToggle, isCollapsed }: SidebarProps) => {

  const pathname = usePathname()
  const router = useRouter()
  const { hasPermission } = useAuth()
  const { issuperUser } = useAuth()
  const { t } = useLanguage()

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return (
        pathname === '/' ||
        pathname === '/dashboard'
      );
    }
    if (path === '/lien-process') {
      return (
        pathname.startsWith('/lien-process') ||
        pathname.startsWith('/lien-summary-history')
      );
    }
    // Highlight for notifications settings and set new configuration
    if (path === '/notifications-settings') {
      return (
        pathname === '/notifications-settings' ||
        pathname === '/set-new-configuration'
      );
    }
    // Highlight Finloc/profile for notifications settings and set new configuration
    if (path === '/profile') {
      return (
        pathname === '/profile'
      );
    }
    return pathname === path;
  }

  const sidebarItemVariants = {
    hover: {
      scale: 1.02,
      transition: { duration: 0.2 }
    }
  }

  const textVariants = {
    collapsed: {
      opacity: 0,
      width: 0,
      transition: { duration: 0.2 }
    },
    expanded: {
      opacity: 1,
      width: "auto",
      transition: { duration: 0.2 }
    }
  }

  return (
    <motion.div 
      className="h-full flex flex-col overflow-hidden"
      initial={false}
    >
      <motion.div 
        className="h-16 px-4 flex items-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center gap-2">
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={onToggle}
            className="transition-colors mr-2"
            aria-label={isCollapsed ? "Open sidebar" : "Close sidebar"}
            aria-expanded={!isCollapsed}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onToggle();
              }
            }}
          >
            <Bars3Icon className="h-6 w-6 text-gray-700" />
          </motion.button>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
              >
                <Image 
                  src={logoImage} 
                  alt="Finloc" 
                  width={110}
                  height={24}
                  className="w-[110px] h-[24px]"
                  onClick={() => router.push('/dashboard')}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
      
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto overflow-x-hidden">
        {[
          { path: '/dashboard', icon: trendingUpIcon, label: t('sidebar.dashboard')},
          { path: '/user-management', icon: userListIcon, label: t('sidebar.userManagement'), permission: [Permissions.ROLES_VIEW, Permissions.STAFF_MEMBERS_VIEW] , issuperUser }
        ].filter(item => {
          return true;
        }).map((item) => (
          <motion.div
            key={item.path}
            variants={sidebarItemVariants}
            whileHover="hover"
          >
            <Link 
              href={item.path} 
              className={`
                flex items-center px-4 py-3 rounded-xl transition-colors whitespace-nowrap
                ${isActive(item.path) ? 'bg-[#EC1415] text-white' : 'text-gray-700 hover:bg-gray-100'}
                ${isCollapsed ? 'justify-center' : ''}
              `}
            >
              <motion.div
                whileHover={{ scale: 1.1 }}
                className="h-6 w-6 min-w-[24px] flex items-center justify-center"
              >
                <Image 
                  src={item.icon} 
                  alt={item.label}
                  width={24}
                  height={24}
                  className={`h-6 w-6 ${isActive(item.path) ? 'brightness-0 invert' : ''}`} 
                />
              </motion.div>
              <motion.span
                variants={textVariants}
                initial="collapsed"
                animate={isCollapsed ? "collapsed" : "expanded"}
                className="ml-3 text-[14px] font-normal"
              >
                {item.label}
              </motion.span>
            </Link>
          </motion.div>
        ))}
      </nav>

      <motion.div 
        className="mt-auto border-t border-gray-200"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {/* {hasPermission(Permissions.NOTIFICATIONS_VIEW) && (
          <motion.div
            variants={sidebarItemVariants}
            whileHover="hover"
          >
            <button
              type="button"
              onClick={() => router.push('/notifications-settings')}
              className={`flex items-center px-6 py-4 text-gray-700  whitespace-nowrap w-full text-left ${isActive('/notifications-settings') ? 'bg-[#EC1415] text-white' : ''}`}
            >
              <motion.span
                variants={textVariants}
                initial="collapsed"
                animate={isCollapsed ? "collapsed" : "expanded"}
                className="ml-3 text-[14px] font-normal"
              >
                Notifications Settings
              </motion.span>
              <AnimatePresence>
                {!isCollapsed && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="ml-auto flex-shrink-0"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M7 4L13 10L7 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          </motion.div>
        )} */}
      </motion.div>
    </motion.div>
  )
}

export default Sidebar 