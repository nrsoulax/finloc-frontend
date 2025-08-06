// Staff Members Interfaces
export interface StaffMember {
  id: number;
  name: string;
  email: string;
  mobile: string;
  role: string;
  status: 'Active' | 'Inactive';
  createdBy: string;
  createdOn: string;
  language: string;
}

export interface ApiStaffMember {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  mobile: string;
  language: string;
  groups: number[];
  is_active: boolean;
  group_name: string | null;
  created_by: string;
  created_ts: string;
}

export interface PaginatedStaffResponse {
  count: number;
  next: string | null;
  previous: string | null;
  permissions: any;
  results: ApiStaffMember[];
}

// Roles Interfaces
export interface UserManagementRole {
  id: number;
  name: string;
  permissions: number[];
  read_description: string;
  read_is_active: boolean;
  created_by: string;
  created_ts: string;
  read_permissions?: string[];
}

export interface PaginatedRoleResponse {
  results: UserManagementRole[];
  count: number;
  next: string | null;
  previous: string | null;
  permissions: {
    group: string[];
  };
}

// Modal Data Interfaces
export interface EditMemberData {
  id: number;
  name: string;
  email: string;
  mobile: string;
  role: string;
  status: 'Active' | 'Inactive';
  createdBy: string;
  createdOn: string;
  language: string;
}

export interface EditRoleData {
  id: number;
  name: string;
  status: 'Active' | 'Inactive';
  description: string;
  permissions: any[];
}

// Add Member Form Data
export interface AddMemberFormData {
  name: string;
  email: string;
  mobile: string;
  role: number;
  language: string;
}

// Status Styles Interface
export interface StatusStyles {
  bg: string;
  dot: string;
}

// Module Permission Interface
export interface ModulePermission {
  module: string;
  create: boolean;
  view: boolean;
  delete: boolean;
} 