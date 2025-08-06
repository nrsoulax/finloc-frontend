"use client";

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { HeaderProvider } from '@/contexts/HeaderContext'
import Sidebar from '../Sidebar/Sidebar'
import Header from '../Header/Header'

interface LayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true)
  const [isMobile, setIsMobile] = useState(false)
  
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024) // 1024px is the 'lg' breakpoint in Tailwind
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed)
  }

  return (
    <HeaderProvider>
      <div className="flex min-h-screen bg-gray-50">
        {/* Sidebar and Overlay */}
        <>
          {/* Overlay for mobile */}
          {!isSidebarCollapsed && isMobile && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-gray-600 bg-opacity-50 z-20 lg:hidden"
              onClick={toggleSidebar}
            />
          )}

          {/* Sidebar */}
          <motion.aside 
            initial={false}
            animate={{
              x: isSidebarCollapsed ? (isMobile ? "-100%" : 0) : 0,
              width: isSidebarCollapsed ? (isMobile ? "256px" : "64px") : "256px"
            }}
            transition={{
              type: "spring",
              stiffness: 400,
              damping: 40
            }}
            className={`
              fixed lg:sticky top-0 left-0 h-screen z-30
              group/sidebar bg-white border-r border-gray-200
            `}
          >
            <Sidebar onToggle={toggleSidebar} isCollapsed={isSidebarCollapsed} />
          </motion.aside>
        </>

        {/* Main Content */}
        <motion.div 
          className="flex-1 flex flex-col min-w-0"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div 
            className="sticky top-0 z-10"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <Header 
              isSidebarCollapsed={isSidebarCollapsed}
              onToggleSidebar={toggleSidebar}
            />
          </motion.div>
          <motion.main 
            className="flex-1 p-4 md:p-4 w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </motion.main>
        </motion.div>
      </div>
    </HeaderProvider>
  )
}

export default Layout 