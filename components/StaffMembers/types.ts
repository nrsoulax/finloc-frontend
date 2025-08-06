// Staff member interface for modal
export interface StaffMember {
  id: number;
  name: string;
  email: string;
  mobile: string;
  role: string;
  status: 'Active' | 'Inactive';
}

export interface AddMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    email: string;
    mobile: string;
    role: number;
    language: string;
  }) => Promise<{ success: boolean; fieldErrors?: any; error?: string }>;
  editData?: StaffMember | null;
  onEditSuccess?: () => void;
}

// For AddRoleModal
export interface ModulePermission {
  module: string;
  create: boolean;
  view: boolean;
  delete: boolean;
}

export interface Role {
  id: number;
  name: string;
  status: 'Active' | 'Inactive';
  description: string;
  permissions: ModulePermission[];
}

export interface AddRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  editData?: Role | null;
  onEditSuccess?: () => void;
  roleid?: number;
}

export interface Permission {
  id: number;
  name: string;
  code: string;
}

export interface Module {
  key: string;
  label: string;
  permissions: Permission[];
}

export type PermissionsResponse = {
  [group: string]: Module[];
}; 