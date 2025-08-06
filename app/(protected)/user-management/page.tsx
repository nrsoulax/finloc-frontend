"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import type { TableColumn } from 'react-data-table-component';
import { PencilIcon } from '@heroicons/react/24/solid';
import Image from 'next/image';
import plusIcon from '@/assets/images/icons/plus.png';
import editGreyIcon from '@/assets/images/icons/edit-grey.png';
import deleteRedIcon from '@/assets/images/icons/delete-red.png';

import CommonButton from '@/components/common/Button/Button';
import {  ServerPaginatedDataTable } from '@/components/common/DataTable';
import { CustomPagination } from '@/components/common/Pagination';
import AddMemberModal from '@/components/StaffMembers/AddMemberModal';
import AddRoleModal from '@/components/StaffMembers/AddRoleModal';
import ConfirmationDialog from '@/components/common/ConfirmationDialog';
import { Permissions } from '@/types/permissions';
import { useAuth } from '@/hooks/useAuth';
import { SOMETHING_WENT_WRONG } from '@/constants/message';
import actionsHandler from '@/store/actions/actionHandler';
import { useDispatch } from 'react-redux';
import { AppThunkDispatch } from '@/store'; 
import { handleApiResponse } from '@/utils/apiErrorHandler';
import { USER_MANAGEMENT_MESSAGES } from './message';
import { useLanguage } from '@/contexts/useLanguage';
import { getPermissionNameById, populatePermissionMapping } from '@/utils/permissionMapper';
import { group } from 'console';
import shareIcon from '@/assets/images/icons/Share.png';
import { useAppSelector } from '@/store/hooks';
import { ApiPermissionsResponse, ApiPermission } from '@/types/permissions';
import { useHeader } from '@/contexts/HeaderContext';

// Import types
import {
  StaffMember,
  ApiStaffMember,
  PaginatedStaffResponse,
  UserManagementRole,
  PaginatedRoleResponse,
  EditMemberData,
  EditRoleData,
  AddMemberFormData,
  StatusStyles,
  ModulePermission
} from './types';

export default function UserManagementPage() {
  const router = useRouter();
  const { hasPermission } = useAuth();
  const dispatch = useDispatch<AppThunkDispatch>();
  const { t } = useLanguage();
  const { setBreadcrumb } = useHeader();

  // ==================== STATE VARIABLES ====================
  
  // Tab State
  const [activeTab, setActiveTab] = useState('staff');

  // Staff Members State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLoadingStaff, setIsLoadingStaff] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState<number | null>(null);
  const [editMemberId, setEditMemberId] = useState<number | null>(null);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [currentPageStaff, setCurrentPageStaff] = useState(1);
  const [totalCountStaff, setTotalCountStaff] = useState(0);
  const [itemsPerPageStaff] = useState(10);
  const [errorStaff, setErrorStaff] = useState<string | null>(null);
  const [searchQueryStaff, setSearchQueryStaff] = useState("");

  // Roles State
  const [roles, setRoles] = useState<UserManagementRole[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<UserManagementRole | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchQueryRoles, setSearchQueryRoles] = useState("");
  const [currentPageRoles, setCurrentPageRoles] = useState(1);
  const [totalCountRoles, setTotalCountRoles] = useState(0);
  const [itemsPerPageRoles] = useState(10);
  const [isAddRoleModalOpen, setIsAddRoleModalOpen] = useState(false);
  const [editRoleId, setEditRoleId] = useState<number | null>(null);

  // Add state for permissions
  const [permissionObjects, setPermissionObjects] = useState<any>({});
  const [permissionsLoading, setPermissionsLoading] = useState(true);

  // ==================== PERMISSION CHECKS ====================
  
  const hasStaffMembersViewPermission = useMemo(() => hasPermission(Permissions.STAFF_MEMBERS_VIEW), [hasPermission]);
  const hasStaffMembersCreatePermission = useMemo(() => hasPermission(Permissions.STAFF_MEMBERS_CREATE), [hasPermission]);
  const hasRolesViewPermission = useMemo(() => hasPermission(Permissions.ROLES_VIEW), [hasPermission]);
  const hasRolesCreatePermission = useMemo(() => hasPermission(Permissions.ROLES_CREATE), [hasPermission]);
  
  const hasAnyStaffPermission = hasStaffMembersViewPermission || hasStaffMembersCreatePermission;
  const hasAnyRolePermission = hasRolesViewPermission || hasRolesCreatePermission;

  // ==================== MEMOIZED VALUES ====================

  const modulePermissionMapping = useMemo(() => ({
    "System User": {
      create: "add_systemuser",
      view: "view_systemuser", 
      delete: "delete_systemuser"
    },
    "Group": {
      create: "add_group",
      view: "view_group",
      delete: "delete_group"
    }
  }), []);

  // ==================== HELPER FUNCTIONS ====================

  const getStatusStyles = useCallback((status: StaffMember['status']): StatusStyles => {
    const styles = {
      Active: { bg: 'bg-green-50 text-green-700', dot: 'bg-green-600' },
      Inactive: { bg: 'bg-red-50 text-red-700', dot: 'bg-red-600' },
    };
    return styles[status];
  }, []);

  // CSV Export Helper Functions
  const convertToCSV = useCallback((data: any[], headers: string[]): string => {
    const csvContent = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header.toLowerCase().replace(/\s+/g, '_')] || row[header] || '';
          // Escape quotes and wrap in quotes if contains comma, quote, or newline
          const escapedValue = String(value).replace(/"/g, '""');
          return escapedValue.includes(',') || escapedValue.includes('"') || escapedValue.includes('\n') 
            ? `"${escapedValue}"` 
            : escapedValue;
        }).join(',')
      )
    ].join('\n');
    
    return csvContent;
  }, []);

  const downloadCSV = useCallback((csvContent: string, filename: string) => {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  // Helper function for interpolating translation strings
  const interpolateMessage = useCallback((message: string, params: Record<string, any>): string => {
    let result = message;
    Object.entries(params).forEach(([key, value]) => {
      result = result.replace(new RegExp(`{${key}}`, 'g'), String(value));
    });
    return result;
  }, []);

  // Common CSV Export Function
  const exportCSV = useCallback((data: any[], headers: string[], filename: string, dataType: string) => {
    try {
      if (data.length === 0) {
        const message = interpolateMessage(t('usermanagement.noDataAvailableExport'), { dataType });
        toast.error(message);
        return;
      }
      
      const csvContent = convertToCSV(data, headers);
      downloadCSV(csvContent, filename);
      const message = interpolateMessage(t('usermanagement.exportSuccess'), { count: data.length, dataType });
      toast.success(message);
    } catch (error) {
      console.error('Export error:', error);
      toast.error(t('usermanagement.exportFailed'));
    }
  }, [convertToCSV, downloadCSV, t, interpolateMessage]);

  const transformStaffMember = useCallback((staff: ApiStaffMember): StaffMember => {
    const fullName = `${staff.first_name || ''} ${staff.last_name || ''}`.trim();
    const roleName = staff.group_name || 'No Role Assigned';
    
    return {
      id: staff.id,
      name: fullName || 'No Name',
      email: staff.email,
      mobile: staff.mobile || 'N/A',
      role: roleName,
      status: staff.is_active ? 'Active' : 'Inactive',
      createdBy: staff.created_by,
      createdOn: staff.created_ts,
      language: staff.language
    };
  }, []);


  const getPermissionGroupById = useCallback((permissionId: number): string => {
    if (permissionObjects && typeof permissionObjects === 'object') {
      for (const [groupKey, permissions] of Object.entries(permissionObjects)) {
        if (permissions && Array.isArray(permissions)) {
          const permission = permissions.find((p: ApiPermission) => p.id === permissionId);
          if (permission) {
            switch (groupKey) {
              case "systemuser": return "Staff Member";
              case "group": return "Roles";
              default: return "Unknown";
            }
          }
        }
      }
    }
    return 'Unknown';
  }, [permissionObjects]);

  const getUniquePermissionGroups = useCallback((permissionIds: number[]): string[] => {
    const groups = permissionIds.map(id => getPermissionGroupById(id));
    return [...new Set(groups)];
  }, [getPermissionGroupById]);

  // ==================== API FUNCTIONS ====================

  const fetchStaffMembers = useCallback(async (page: number = 1, query: string = "") => {
    const { getAllDataWithLimit: staffMembersData } = actionsHandler("staffMembers");
    
    try {
      setIsLoadingStaff(true);
      setErrorStaff(null);
      
      const response = await dispatch(staffMembersData({
        limit: itemsPerPageStaff,
        page: page,
        search: query,
        method: "get",
        payload: {}
      }));
      
      if (response && response.ok) {
        let staffData = response.data;
        let totalItems = 0;
        
        if (staffData && typeof staffData === 'object') {
          if ('results' in staffData && Array.isArray(staffData.results)) {
            const paginatedData = staffData as PaginatedStaffResponse;
            staffData = paginatedData.results;
            totalItems = paginatedData.count || 0;
          } else if (Array.isArray(staffData)) {
            totalItems = staffData.length;
          } else {
            setErrorStaff(USER_MANAGEMENT_MESSAGES.INVALID_RESPONSE_FORMAT);
            return;
          }
        }
        
        if (!Array.isArray(staffData)) {
          setErrorStaff(USER_MANAGEMENT_MESSAGES.INVALID_RESPONSE_ARRAY);
          return;
        }
        
        const transformedStaff = staffData.map(transformStaffMember);
        
        setStaffMembers(transformedStaff);
        setCurrentPageStaff(page);
        setTotalCountStaff(totalItems);
        
      } else {
        toast.error(response.message);
        setErrorStaff(response.message);
      }
      
    } catch (error) {
      setErrorStaff(SOMETHING_WENT_WRONG);
      toast.error(SOMETHING_WENT_WRONG);
    } finally {
      setIsLoadingStaff(false);
    }
  }, [dispatch, itemsPerPageStaff, transformStaffMember]);

  const fetchRoles = useCallback(async (page: number = 1, query: string = "") => {
    const { getAllDataWithLimit: fetchRolesAction } = actionsHandler("roles");
    
    try {
      setIsLoadingRoles(true);
      const response = await dispatch(fetchRolesAction({
        page: page,
        limit: itemsPerPageRoles,
        search: query,
        method: "get"
      }));

      if (response?.ok && response?.data) {
        let rolesData = response.data;
        let totalItems = 0;
        
        if (rolesData && typeof rolesData === 'object') {
          if ('results' in rolesData && Array.isArray(rolesData.results)) {
            const paginatedData = rolesData as PaginatedRoleResponse;
            rolesData = paginatedData.results;
            totalItems = paginatedData.count || 0;
          } else if (Array.isArray(rolesData)) {
            totalItems = rolesData.length;
          } else {
            toast.error(USER_MANAGEMENT_MESSAGES.INVALID_RESPONSE_FORMAT);
            return;
          }
        }
        
        if (!Array.isArray(rolesData)) {
          toast.error(USER_MANAGEMENT_MESSAGES.INVALID_RESPONSE_ARRAY);
          return;
        }
        
        setRoles(rolesData);
        setCurrentPageRoles(page);
        setTotalCountRoles(totalItems);
        
      } else {
        toast.error(t(SOMETHING_WENT_WRONG));
      }
    } catch (error) {
      toast.error(t(SOMETHING_WENT_WRONG));
    } finally {
      setIsLoadingRoles(false);
    }
  }, [dispatch, itemsPerPageRoles]);

  // ==================== EVENT HANDLERS ====================

  const handleExportCSV = useCallback(async () => {
    if (activeTab === 'staff') {
      // Export staff members data using API call
      const staffHeaders = [
        'Name',
        'Email', 
        'Contact Number',
        'Role',
        'Status',
        'Created By',
        'Created On',
        'Language'
      ];
      
      try {
        // Fetch all staff members for CSV export
        const { getAllDataWithLimit: staffMembersData } = actionsHandler("staffMembers");
        const response = await dispatch(staffMembersData({
          limit: 1000, // Large limit to get all data
          page: 1,
          search: searchQueryStaff, // Include current search term
          method: "get",
          payload: {}
        }));
        
        if (response && response.ok) {
          let staffData = response.data;
          
          if (staffData && typeof staffData === 'object') {
            if ('results' in staffData && Array.isArray(staffData.results)) {
              staffData = staffData.results;
            } else if (!Array.isArray(staffData)) {
              toast.error('Failed to export: Invalid data format');
              return;
            }
          }
          
          const transformedStaff = staffData.map(transformStaffMember);
          const csvData = transformedStaff.map((staff: StaffMember) => ({
            name: staff.name,
            email: staff.email,
            contact_number: staff.mobile,
            role: staff.role,
            status: staff.status,
            created_by: staff.createdBy,
            created_on: staff.createdOn,
            language: staff.language
          }));
          
          exportCSV(
            csvData, 
            staffHeaders, 
            `staff_members_${new Date().toISOString().split('T')[0]}.csv`,
            'staff members'
          );
        } else {
          toast.error('Failed to fetch staff members for CSV export');
        }
      } catch (error) {
        console.error('CSV export error:', error);
        toast.error('Failed to export CSV');
      }
      
    } else if (activeTab === 'roles') {
      // Export roles data using API call
      const rolesHeaders = [
        'Role Name',
        'Modules',
        'Created By',
        'Created On',
        'Status'
      ];
      
      try {
        // Fetch all roles for CSV export
        const { getAllDataWithLimit: fetchRolesAction } = actionsHandler("roles");
        const response = await dispatch(fetchRolesAction({
          limit: 1000, // Large limit to get all data
          page: 1,
          search: searchQueryRoles, // Include current search term
          method: "get"
        }));
        
        if (response?.ok && response?.data) {
          let rolesData = response.data;
          
          if (rolesData && typeof rolesData === 'object') {
            if ('results' in rolesData && Array.isArray(rolesData.results)) {
              rolesData = rolesData.results;
            } else if (!Array.isArray(rolesData)) {
              toast.error('Failed to export: Invalid data format');
              return;
            }
          }
          
          const csvData = rolesData.map((role: UserManagementRole) => ({
            role_name: role.name || '',
            modules: role.read_permissions?.join(','),
            created_by: role.created_by,
            created_on: role.created_ts,
            status: role.read_is_active ? 'Active' : 'Inactive'
          }));
          
          exportCSV(
            csvData, 
            rolesHeaders, 
            `roles_${new Date().toISOString().split('T')[0]}.csv`,
            'roles'
          );
        } else {
          toast.error('Failed to fetch roles for CSV export');
        }
      } catch (error) {
        console.error('CSV export error:', error);
        toast.error('Failed to export CSV');
      }
    }
  }, [activeTab, searchQueryStaff, searchQueryRoles, dispatch, transformStaffMember, exportCSV]);

  const handleTabClick = useCallback((tab: string) => {
    if (tab === 'staff' && !hasAnyStaffPermission) return;
    if (tab === 'roles' && !hasAnyRolePermission) return;
    setActiveTab(tab);
  }, [hasAnyStaffPermission, hasAnyRolePermission]);

  const handleSearchChangeStaff = useCallback((query: string) => {
    setSearchQueryStaff(query);
    setCurrentPageStaff(1);
    fetchStaffMembers(1, query);
  }, [fetchStaffMembers]);

  const handlePageChangeStaff = useCallback((page: number) => {
    setCurrentPageStaff(page);
    fetchStaffMembers(page, searchQueryStaff);
  }, [fetchStaffMembers, searchQueryStaff]);

  const handleStatusToggle = useCallback(async (memberId: number) => {
    try {
      setIsUpdatingStatus(memberId);
      
      const currentMember = staffMembers.find(member => member.id === memberId);
      if (!currentMember) return;
      
      const newStatus = currentMember.status === 'Active' ? false : true;
      
      const { authenticatedCall: updateStaffStatus } = actionsHandler("updateStaffStatus");

      const response = await dispatch(updateStaffStatus({
        payload: { is_active: newStatus },
        formattingParams: { id: memberId.toString() },
        method: "patch"
      }));

      if (response && response.ok) {
        setStaffMembers(prevMembers =>
          prevMembers.map(member =>
            member.id === memberId
              ? { ...member, status: newStatus ? 'Active' : 'Inactive' }
              : member
          )
        );
        
        toast.success(interpolateMessage(t('usermanagement.userStatusUpdated'), { status: newStatus ? 'Active' : 'Inactive' }));
      } else {
        const errorMessage = t('usermanagement.failedUpdateUserStatus') ||response?.message 
        toast.error(errorMessage);
      }
      
    } catch (error) {
      toast.error(t(SOMETHING_WENT_WRONG));
    } finally {
      setIsUpdatingStatus(null);
    }
  }, [dispatch, staffMembers, t, interpolateMessage]);

  const handleAddMember = useCallback(async (data: AddMemberFormData) => {
    const { authenticatedCall: createStaffMember } = actionsHandler("staffMembers");
    
    try {
      const nameParts = data.name.trim().split(' ');
      const first_name = nameParts[0] || '';
      const last_name = nameParts.slice(1).join(' ') || '';
      
      const payload = {
        first_name: first_name,
        last_name: last_name,
        email: data.email,
        mobile: data.mobile,
        language: data.language || "en",
        groups: [data.role],
        is_active: true
      };

      const response = await dispatch(createStaffMember({
        payload: payload,
        method: "post"
      }));

      if (response && response.ok) {
        fetchStaffMembers(currentPageStaff, searchQueryStaff);
        setIsAddModalOpen(false);
        toast.success(t('usermanagement.userAddedSuccess'));
        return { success: true };
      } else {
        if (response && response.data) {
          const fieldErrors = response.data;
          if (typeof fieldErrors === 'object' && !Array.isArray(fieldErrors)) {
            return { success: false, fieldErrors: fieldErrors };
          }
        }
        
        const errorMessage = response?.message || t('usermanagement.failedAddUser');
        toast.error(errorMessage);
        return { success: false, error: errorMessage };
      }
    } catch (error) {
      const errorMessage = t('usermanagement.failedAddUser');
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, [dispatch, fetchStaffMembers, currentPageStaff, searchQueryStaff, t]);

  const handleEditMember = (member: StaffMember) => {
    setEditMemberId(member.id);
    setIsAddModalOpen(true);
  };

  const handleCloseModal = useCallback(() => {
    setIsAddModalOpen(false);
    setEditMemberId(null);
  }, []);

  const handleEditSuccess = useCallback(() => {
    fetchStaffMembers(currentPageStaff, searchQueryStaff);
  }, [fetchStaffMembers, currentPageStaff, searchQueryStaff]);

  const handleSearchChangeRoles = useCallback((query: string) => {
    setSearchQueryRoles(query);
    setCurrentPageRoles(1);
    fetchRoles(1, query);
  }, [fetchRoles]);

  const handlePageChangeRoles = useCallback((page: number) => {
    setCurrentPageRoles(page);
    fetchRoles(page, searchQueryRoles);
  }, [fetchRoles, searchQueryRoles]);

  const handleDeleteClick = useCallback((role: UserManagementRole) => {
    setRoleToDelete(role);
    setShowDeleteDialog(true);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!roleToDelete) return;

    try {
      setIsDeleting(true);
      
      const { authenticatedCall: deleteRole } = actionsHandler("deleteRole");
      
      const response = await dispatch(deleteRole({
        formattingParams: { role_id: roleToDelete.id.toString() },
        method: "delete"
      }));

      if (response && response.ok) {
        setRoles(prev => prev.filter(role => role.id !== roleToDelete.id));
        setTotalCountRoles(prev => prev - 1);
        toast.success(t('usermanagement.roleDeletedSuccess'));
      } else {
        const errorMessage = t('usermanagement.failedDeleteRole') || response?.message
        toast.error(errorMessage);
      }
    } catch (error) {
      toast.error(t(SOMETHING_WENT_WRONG));
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
      setRoleToDelete(null);
    }
  }, [dispatch, roleToDelete, t]);

  const handleDeleteCancel = useCallback(() => {
    setShowDeleteDialog(false);
    setRoleToDelete(null);
  }, []);

  const handleEditRole = useCallback((role: UserManagementRole) => {
    setEditRoleId(role.id);
    setIsAddRoleModalOpen(true);
  }, []);

  const handleCloseRoleModal = useCallback(() => {
    setIsAddRoleModalOpen(false);
    setEditRoleId(null);
  }, []);

  const handleEditRoleSuccess = useCallback(() => {
    fetchRoles(currentPageRoles, searchQueryRoles);
  }, [fetchRoles, currentPageRoles, searchQueryRoles]);

  const fetchPermissions = useCallback(async () => {
    setPermissionsLoading(true);
    try {
      const { getAllDataWithoutPagination: fetchPermissionsAction } = actionsHandler("fetchallpermissions");
      const response = await dispatch(fetchPermissionsAction({ method: "get" }));
      if (response?.ok && response?.data && response.data.usermanagement) {
        // Transform API response to { systemuser: [...], group: [...] }
        const userManagement = response.data.usermanagement;
        const transformed: Record<string, any[]> = {};
        userManagement.forEach((module: any) => {
          if (module.key && Array.isArray(module.permissions)) {
            transformed[module.key] = module.permissions;
          }
        });
        setPermissionObjects(transformed);
      } else {
        setPermissionObjects({});
      }
    } catch (e) {
      setPermissionObjects({});
    } finally {
      setPermissionsLoading(false);
    }
  }, [dispatch]);

  // ==================== MEMOIZED TABLE COLUMNS ====================

  const staffColumns: TableColumn<StaffMember>[] = useMemo(() => [
    {
      name: t('usermanagement.name'),
      selector: (row: StaffMember) => row.name,
      sortable: true, 
    },
    {
      name: t('usermanagement.email'),
      selector: (row: StaffMember) => row.email,
      sortable: true,
    },
    {
      name: t('usermanagement.contactNumber'),
      selector: (row: StaffMember) => row.mobile,
      sortable: true,
    },
    {
      name: t('usermanagement.role'),
      selector: (row: StaffMember) => row.role,
      sortable: true,
    },
    {
      name: t('usermanagement.status'),
      selector: (row: StaffMember) => row.status,
      sortable: true,
      cell: (row: StaffMember) => {
        const styles = getStatusStyles(row.status);
        return (
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${styles.bg}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${styles.dot}`}></div>
            {row.status}
          </div>
        );
      },
    },
    {
      name: t('usermanagement.createdBy'),
      selector: (row: StaffMember) => row.createdBy,
      sortable: true,
    },
    {
      name: t('usermanagement.createdOn'),
      selector: (row: StaffMember) => row.createdOn,
      sortable: true,
    },
    ...(hasPermission(Permissions.STAFF_MEMBERS_EDIT) ? [{
      name: t('usermanagement.actions'),
      cell: (row: StaffMember) => (
        <div className="flex items-center gap-4">
          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              className="sr-only peer"
              checked={row.status === 'Active'}
              onChange={() => handleStatusToggle(row.id)}
              disabled={isUpdatingStatus === row.id}
            />
            <div className={`w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#EC1415] ${isUpdatingStatus === row.id ? 'opacity-50 cursor-not-allowed' : ''}`}></div>
          </label>
          <button 
            className="text-gray-600 hover:text-gray-800 transition-colors"
            onClick={() => handleEditMember(row)}
            title="Edit User"
          >
            <PencilIcon className="h-5 w-5" />
          </button>
        </div>
      ),
    }] : []),
  ], [t, getStatusStyles, hasPermission, handleStatusToggle, isUpdatingStatus, handleEditMember]);

  const rolesColumns: TableColumn<UserManagementRole>[] = useMemo(() => [
    {
      name: t('usermanagement.role'),
      selector: (row: UserManagementRole) => row.name || '',
      sortable: true,
    },
    {
      name: t('usermanagement.modules'),
      cell: (row: UserManagementRole) => {
        const uniqueGroups = row.read_permissions;
        return (
          <div className="flex flex-wrap gap-2 py-3">
             {uniqueGroups && uniqueGroups.length > 0 ? (
              uniqueGroups.map((group, index) => (
                <span
                  key={index}
                  className="inline-flex items-center rounded-md bg-green-100 px-3 py-1 text-sm font-medium text-green-800"
                >
                  {group}
                </span>
              ))
            ) : (
              <span className="text-gray-400 text-sm">No screens</span>
            )}
          </div>
        );
      },
      sortable: false,
    },
    {
      name: t('usermanagement.createdBy'),
      selector: (row: UserManagementRole) => row.created_by,
      sortable: true,
    },
    {
      name: t('usermanagement.createdOn'),
      selector: (row: UserManagementRole) => row.created_ts,
      sortable: true,
    },
    {
      name: t('usermanagement.status'),
      selector: (row: UserManagementRole) => row.read_is_active ? 'Active' : 'Inactive',
      sortable: true,
      cell: (row: UserManagementRole) => {
        const styles = row.read_is_active 
          ? { bg: 'bg-green-50 text-green-700', dot: 'bg-green-600' }
          : { bg: 'bg-red-50 text-red-700', dot: 'bg-red-600' };
        
        return (
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${styles.bg}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${styles.dot}`}></div>
            {row.read_is_active ? 'Active' : 'Inactive'}
          </div>
        );
      },
    },
    ...(hasPermission(Permissions.ROLES_EDIT) || hasPermission(Permissions.ROLES_DELETE) ? [{
      name: t('usermanagement.actions'),
      cell: (row: UserManagementRole) => (
        <div className="flex items-center justify-end gap-4">
          {hasPermission(Permissions.ROLES_EDIT) && (
            <button 
              className="p-2 text-gray-600 hover:text-gray-900"
              onClick={() => handleEditRole(row)}
            >
              <Image src={editGreyIcon} alt="Pencil" width={36} height={36} className="h-9 w-9 min-w-9 min-h-9" />
            </button>
          )}
          {hasPermission(Permissions.ROLES_DELETE) && (
            <button 
              className="text-red-600 hover:text-red-700"
              onClick={() => handleDeleteClick(row)}
            >
              <Image src={deleteRedIcon} alt="Trash" width={36} height={36} className="h-9 w-9 min-w-9 min-h-9" />
            </button>
          )}
        </div>
      ),
    }] : []),
  ], [t, hasPermission, handleEditRole, handleDeleteClick]);

  // ==================== MEMOIZED ACTION BUTTONS ====================

  const staffActionButtons = useMemo(() => (
    <>
      {hasPermission(Permissions.STAFF_MEMBERS_CREATE) && (
        <CommonButton
          variant="secondary"
          icon={<Image src={plusIcon} alt="Plus" width={20} height={20} className="w-5 h-5" />}
          className="flex-1 sm:flex-none justify-center"
          onClick={() => setIsAddModalOpen(true)}
        >
          <span>{t('usermanagement.addUser')}</span>
        </CommonButton>
      )}
      <CommonButton
        icon={<Image src={shareIcon} alt="Export" width={20} height={20} className="w-5 h-5" />}
        variant="secondary"
        className="flex-1 sm:flex-none justify-center"
        onClick={handleExportCSV}
      >
        <span>{t('usermanagement.exportCSV')}</span>
      </CommonButton>
    </>
  ), [hasPermission, t, handleExportCSV]);

  const rolesActionButtons = useMemo(() => (
    <>
      {hasPermission(Permissions.ROLES_CREATE) && (
        <CommonButton
          variant="secondary"
          icon={<Image src={plusIcon} alt="Plus" width={20} height={20} className="w-5 h-5" />}
          className="flex-1 sm:flex-none justify-center"
          onClick={() => setIsAddRoleModalOpen(true)}
        >
          <span>{t('usermanagement.addRole')}</span>
        </CommonButton>
      )}
      <CommonButton
        icon={<Image src={shareIcon} alt="Export" width={20} height={20} className="w-5 h-5" />}
        variant="secondary"
        className="flex-1 sm:flex-none justify-center"
        onClick={handleExportCSV}
      >
        <span>{t('usermanagement.exportCSV')}</span>
      </CommonButton>
    </>
  ), [hasPermission, t, handleExportCSV]);

  // ==================== EFFECTS ====================

  // Redirect if user has no access to either staff members or roles
  useEffect(() => {
    if (!hasAnyStaffPermission && !hasAnyRolePermission) {
      router.push('/dashboard');
      return;
    }

    // Set default active tab based on available permissions
    if (hasAnyStaffPermission && !hasAnyRolePermission) {
      setActiveTab('staff');
    } else if (hasAnyRolePermission && !hasAnyStaffPermission) {
      setActiveTab('roles');
    } else if (hasAnyStaffPermission && hasAnyRolePermission) {
      setActiveTab('staff'); // Default to staff tab if both permissions exist
    }
  }, [hasAnyStaffPermission, hasAnyRolePermission, router]);

  // Load data when tab changes
  useEffect(() => {
    if (activeTab === 'staff' && hasStaffMembersViewPermission) {
      fetchStaffMembers(currentPageStaff, searchQueryStaff);
    } else if (activeTab === 'roles' && hasRolesViewPermission) {
      fetchRoles(currentPageRoles, searchQueryRoles);
    }
  }, [activeTab, hasStaffMembersViewPermission, hasRolesViewPermission, fetchStaffMembers, fetchRoles, currentPageStaff, searchQueryStaff, currentPageRoles, searchQueryRoles]);

  // ==================== FETCH PERMISSIONS FROM API ====================
  useEffect(() => {
    if (hasAnyStaffPermission || hasAnyRolePermission) {
      fetchPermissions();
    }
  }, [hasAnyStaffPermission, hasAnyRolePermission]);

  // ==================== RENDER ====================

  // Show loading spinner while permissions are loading
  if (permissionsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading permissions...</p>
        </div>
      </div>
    );
  }

  // If user has no permissions, show loading or redirect
  if (!hasAnyStaffPermission && !hasAnyRolePermission) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Checking permissions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto">
      <div className="">
        {/* Tab Navigation - Only show if user has multiple permissions */}
        {(hasAnyStaffPermission && hasAnyRolePermission) && (
          <div className="border-b border-gray-200 mb-4">
            <nav className=" flex space-x-8">
              {hasAnyStaffPermission && (
                <button
                  onClick={() => handleTabClick('staff')}
                  className={`
                    py-2 px-1 border-b-2 font-medium text-sm
                    ${activeTab === 'staff'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <div className="flex items-center">
                    {t('usermanagement.users')}
                  </div>
                </button>
              )}
              {hasAnyRolePermission && (
                <button
                  onClick={() => handleTabClick('roles')}
                  className={`
                    py-2 px-1 border-b-2 font-medium text-sm
                    ${activeTab === 'roles'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <div className="flex items-center">
                    {t('usermanagement.roles')}
                  </div>
                </button>
              )}
            </nav>
          </div>
        )}

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow border border-gray-200">
          {activeTab === 'staff' && hasAnyStaffPermission && (
            <div className="p-6">
              {hasStaffMembersViewPermission ? (
                <>
                  <ServerPaginatedDataTable<StaffMember>
                    columns={staffColumns}
                    data={staffMembers}
                    searchValue={searchQueryStaff}
                    onSearchChange={handleSearchChangeStaff}
                    searchPlaceholder="Search User"
                    onFilterClick={() => {}}
                    actionButtons={staffActionButtons}
                    isLoading={isLoadingStaff}
                    noDataMessage={USER_MANAGEMENT_MESSAGES.NO_STAFF_MEMBERS_FOUND}
                  />
                  
                  {totalCountStaff > itemsPerPageStaff && (
                    <CustomPagination
                      currentPage={currentPageStaff}
                      totalCount={totalCountStaff}
                      itemsPerPage={itemsPerPageStaff}
                      onPageChange={handlePageChangeStaff}
                    />
                  )}
                </>
              ) : hasStaffMembersCreatePermission ? (
                <div className="text-center py-8">
                  <div className="mb-4 text-gray-600">
                    {t('usermanagement.noViewPermission')}
                  </div>
                  {staffActionButtons}
                </div>
              ) : hasAnyStaffPermission ? (
                <div className="text-center py-8">
                  <div className="mb-4 text-gray-600">
                    {t('usermanagement.noViewPermission')}
                  </div>
                  {staffActionButtons}
                </div>
              ) : null}
            </div>
          )}

          {activeTab === 'roles' && hasAnyRolePermission && (
            <div className="p-6">
              {hasRolesViewPermission ? (
                <>
                  <ServerPaginatedDataTable<UserManagementRole>
                    columns={rolesColumns}
                    data={roles}
                    searchValue={searchQueryRoles}
                    onSearchChange={handleSearchChangeRoles}
                    searchPlaceholder="Search Role"
                    showFilter={false}
                    onFilterClick={() => {}}
                    actionButtons={rolesActionButtons}
                    isLoading={isLoadingRoles}
                    noDataMessage={USER_MANAGEMENT_MESSAGES.NO_ROLES_FOUND}
                  />
                  
                  {totalCountRoles > itemsPerPageRoles && (
                    <CustomPagination
                      currentPage={currentPageRoles}
                      totalCount={totalCountRoles}
                      itemsPerPage={itemsPerPageRoles}
                      onPageChange={handlePageChangeRoles}
                    />
                  )}
                </>
              ) : hasRolesCreatePermission ? (
                <div className="text-center py-8">
                  <div className="mb-4 text-gray-600">
                    {t('usermanagement.noViewPermission')}
                  </div>
                  {rolesActionButtons}
                </div>
              ) : hasAnyRolePermission ? (
                <div className="text-center py-8">
                  <div className="mb-4 text-gray-600">
                    {t('usermanagement.noViewPermission')}
                  </div>
                  {rolesActionButtons}
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Staff Members Modal - Now passes only memberId */}
      <AddMemberModal
        isOpen={isAddModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleAddMember}
        editData={editMemberId ? staffMembers.find(m => m.id === editMemberId) ?? null : null}
        onEditSuccess={handleEditSuccess}
      />

      {/* Add/Edit Role Modal - Now passes only roleId */}
      <AddRoleModal
        isOpen={isAddRoleModalOpen}
        onClose={handleCloseRoleModal}
        roleid={editRoleId?editRoleId:undefined}
        onEditSuccess={handleEditRoleSuccess}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={showDeleteDialog}
        title="Delete Role"
        message={`Are you sure you want to delete the role "${roleToDelete?.name}"?`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isLoading={isDeleting}
        loadingText="Deleting..."
        variant="danger"
      />
    </div>
  );
}
