import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Drawer from '../common/Drawer/Drawer';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { toast } from 'react-toastify';
import { SOMETHING_WENT_WRONG } from '@/constants/message';
import { getRoleValidationSchema } from './validation';
import { useDispatch } from 'react-redux';
import { AppThunkDispatch } from '@/store';
import actionsHandler from '@/store/actions/actionHandler';
import { useLanguage } from '@/contexts/useLanguage';
import {
  ModulePermission,
  Role,
  AddRoleModalProps,
  Permission,
  Module,
  PermissionsResponse
} from './types';

const AddRoleModal: React.FC<AddRoleModalProps> = ({
  isOpen,
  onClose,
  editData,
  onEditSuccess,
  roleid
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [permissionsData, setPermissionsData] = useState<PermissionsResponse | null>(null);
  const [roleData, setRoleData] = useState<any>(null); // for edit mode
  const [isLoading, setIsLoading] = useState(false);
  const [rolePermissions, setRolePermissions] = useState<number[]>([]); // store permission IDs for edit
  const dispatch = useDispatch<AppThunkDispatch>();
  const { t } = useLanguage();

  const isEditMode = !!editData || !!roleid;

  // Fetch permissions and role data in order
  useEffect(() => {
    let isMounted = true;
    if (isOpen) {
      setIsLoading(true);
      const fetchAll = async () => {
        // 1. Fetch all permissions
        const { authenticatedCall: fetchPermissionsAction } = actionsHandler("fetchallpermissions");
        const permissionsRes = await dispatch(fetchPermissionsAction({ method: "get" }));
        if (permissionsRes && permissionsRes.ok) {
          if (isMounted) setPermissionsData(permissionsRes.data);
          // 2. If edit mode, fetch role data
          const roleIdToFetch = editData?.id || roleid;
          if (roleIdToFetch) {
            const { authenticatedCall: fetchRoleDataAction } = actionsHandler("getRoleById");
            const roleRes = await dispatch(fetchRoleDataAction({
              method: "get",
              formattingParams: { role_id: roleIdToFetch.toString() }
            }));
            if (roleRes && roleRes.ok) {
              if (isMounted) {
                setRoleData(roleRes.data);
                setRolePermissions(Array.isArray(roleRes.data.permissions) ? roleRes.data.permissions : []);
              }
            } else {
              if (isMounted) {
                setRoleData(null);
                setRolePermissions([]);
              }
            }
          } else {
            if (isMounted) {
              setRoleData(null);
              setRolePermissions([]);
            }
          }
        } else {
          if (isMounted) {
            setPermissionsData(null);
            setRoleData(null);
            setRolePermissions([]);
          }
        }
        if (isMounted) setIsLoading(false);
      };
      fetchAll();
    }
    return () => { isMounted = false; };
  }, [isOpen, editData?.id, roleid, dispatch]);

  // Helper to build Formik initial values
  const getInitialValues = useCallback(() => {
    if (!isEditMode || !roleData || !permissionsData) {
      return {
        roleName: editData?.name || "",
        status: editData?.status || "Active",
        description: editData?.description || "",
        permissions: [] as number[]
      };
    }
    return {
      roleName: roleData.name,
      status: roleData.read_is_active ? "Active" : "Inactive",
      description: roleData.read_description || "",
      permissions: rolePermissions // use the fetched permission IDs
    };
  }, [isEditMode, roleData, permissionsData, editData, rolePermissions]);

  const resetForm = useCallback(() => {
    setIsSubmitting(false);
  }, []);

  const handleClose = useCallback(() => {
    resetForm();
    onClose();
  }, [resetForm, onClose]);
  
  const handleSubmit = useCallback(async (values: any, { setSubmitting, setFieldError }: any) => {
    try {
      setIsSubmitting(true);
      setSubmitting(true);
      const payload = {
        name: values.roleName,
        description: values.description,
        is_active: values.status === 'Active',
        permissions: values.permissions // array of permission IDs
      };
      const roleIdToUpdate = editData?.id || roleid;
      if (isEditMode && roleIdToUpdate) {
        const { authenticatedCall: updateRole } = actionsHandler("updateRole");
        const response = await dispatch(updateRole({
          payload: payload,
          formattingParams: { role_id: roleIdToUpdate.toString() },
          method: "put"
        }));
        if (response && response.ok) {
          toast.success(t('role.roleUpdatedSuccessfully'));
          handleClose();
          onEditSuccess?.();
        } else {
          if (response && response.data) {
            const fieldErrors = response.data;
            if (typeof fieldErrors === 'object' && !Array.isArray(fieldErrors)) {
              Object.keys(fieldErrors).forEach(fieldName => {
                const errorMessage = fieldErrors[fieldName];
                // Map backend field names to form field names
                let formFieldName = fieldName;
                if (fieldName === 'name') formFieldName = 'roleName';
                
                if (Array.isArray(errorMessage)) {
                  setFieldError(formFieldName, errorMessage[0]);
                } else if (typeof errorMessage === 'string') {
                  setFieldError(formFieldName, errorMessage);
                }
              });
            }
          } else {
            const errorMessage = response?.message || 'Failed to update role';
            toast.error(errorMessage);
          }
        }
      } else {
        const { authenticatedCall: createRole } = actionsHandler("roles");
        const response = await dispatch(createRole({
          payload: payload,
          method: "post"
        }));
        if (response && response.ok) {
          toast.success(t('role.roleCreatedSuccessfully'));
          handleClose();
          onEditSuccess?.();
        } else {
          if (response && response.data) {
            const fieldErrors = response.data;
            if (typeof fieldErrors === 'object' && !Array.isArray(fieldErrors)) {
              Object.keys(fieldErrors).forEach(fieldName => {
                const errorMessage = fieldErrors[fieldName];
                // Map backend field names to form field names
                let formFieldName = fieldName;
                if (fieldName === 'name') formFieldName = 'roleName';
                
                if (Array.isArray(errorMessage)) {
                  setFieldError(formFieldName, errorMessage[0]);
                } else if (typeof errorMessage === 'string') {
                  setFieldError(formFieldName, errorMessage);
                }
              });
            }
          } else {
            const errorMessage = t('usermanagement.failedAddUser') || response?.message;
            toast.error(errorMessage);
          }
        }
      }
    } catch (error: any) {
      toast.error(t(SOMETHING_WENT_WRONG));
    } finally {
      setIsSubmitting(false);
      setSubmitting(false);
    }
  }, [dispatch, isEditMode, editData, onEditSuccess, handleClose, t]);

  const inputClasses = "w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-gray-200 text-gray-600 text-sm placeholder:text-gray-400";
  const labelClasses = "block text-gray-700 text-sm font-normal mb-2";
  const errorClasses = "text-red-500 text-xs mt-1";

  // ==================== DYNAMIC GROUP/MODULE TABLE RENDERING ====================
  // Get all group keys
  const groupKeys = useMemo(() => permissionsData ? Object.keys(permissionsData) : [], [permissionsData]);

  // For each group, determine all unique permission codes (e.g., create, view, delete)
  const groupPermissionTypes = useMemo(() => {
    if (!permissionsData) return {};
    const result: Record<string, string[]> = {};
    for (const groupKey of Object.keys(permissionsData)) {
      const modules = Array.isArray(permissionsData[groupKey]) ? permissionsData[groupKey] : [];
      const codes = new Set<string>();
      modules.forEach(module => {
        module.permissions.forEach((perm: Permission) => {
          // Extract the action from code, e.g., 'add_systemuser' -> 'create', 'view_group' -> 'view'
          let action = perm.code;
          if (action.startsWith('add_')) action = 'create';
          else if (action.startsWith('view_')) action = 'view';
          else if (action.startsWith('delete_')) action = 'delete';
          else if (action.startsWith('change_')) action = 'edit';
          codes.add(action);
        });
      });
      // Always show in order: create, view, edit, delete, then any others
      const order = ['create', 'view', 'edit', 'delete'];
      const sorted = Array.from(codes).sort((a, b) => {
        const ia = order.indexOf(a);
        const ib = order.indexOf(b);
        if (ia === -1 && ib === -1) return a.localeCompare(b);
        if (ia === -1) return 1;
        if (ib === -1) return -1;
        return ia - ib;
      });
      result[groupKey] = sorted;
    }
    return result;
  }, [permissionsData]);


  return (
    <Drawer
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditMode ? t('role.editRole') : t('role.addRole')}
      width="w-full sm:w-[90%] md:w-[600px] lg:w-[800px]"
    >
      <Formik
        initialValues={getInitialValues()}
        onSubmit={handleSubmit}
        enableReinitialize={true}
        validationSchema={getRoleValidationSchema(t)}
      >
        {({ values, errors, touched, setFieldValue }) => (
          <Form id="add-role-form" className="space-y-6 " >
            {/* Role Details Section */}
            <div className="space-y-4">
              {/* Role Name */}
              <div>
                <label htmlFor="roleName" className={labelClasses}>
                  {t('role.roleName')} <span className="text-red-500">*</span>
                </label>
                <Field
                  type="text"
                  name="roleName"
                  id="roleName"
                  placeholder={t('role.roleName')}
                  className={`${inputClasses} ${errors.roleName && touched.roleName ? 'border-red-500 focus:ring-red-500' : ''}`}
                />
                <ErrorMessage name="roleName" component="div" className={errorClasses} />
              </div>
              {/* Description */}
              <div>
                <label htmlFor="description" className={labelClasses}>
                  {t('role.description')}
                </label>
                <Field
                  as="textarea"
                  name="description"
                  id="description"
                  placeholder={t('role.description')}
                  rows={3}
                  className={`${inputClasses} ${errors.description && touched.description ? 'border-red-500 focus:ring-red-500' : ''}`}
                />
                <ErrorMessage name="description" component="div" className={errorClasses} />
              </div>
            </div>
            {/* Status Toggle */}
            <div>
              <label htmlFor="status" className={labelClasses}>
                {t('role.status')} <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-4 items-center">
                <button
                  type="button"
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg border-2 transition-colors text-sm font-medium ${values.status === 'Active' ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 bg-white text-gray-700'}`}
                  onClick={() => setFieldValue('status', 'Active')}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${values.status === 'Active' ? 'border-green-500' : 'border-gray-300'}`}>
                    <div className={`w-3 h-3 rounded-full ${values.status === 'Active' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                  </div>
                  {t('role.active')}
                </button>
                <button
                  type="button"
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg border-2 transition-colors text-sm font-medium ${values.status === 'Inactive' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-200 bg-white text-gray-700'}`}
                  onClick={() => setFieldValue('status', 'Inactive')}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${values.status === 'Inactive' ? 'border-red-500' : 'border-gray-300'}`}>
                    <div className={`w-3 h-3 rounded-full ${values.status === 'Inactive' ? 'bg-red-500' : 'bg-gray-400'}`}></div>
                  </div>
                  {t('role.inactive')}
                </button>
              </div>
              <ErrorMessage name="status" component="div" className={errorClasses} />
            </div>
            {/* Module Permissions Section */}
            <div className="space-y-8">
              <h3 className="text-lg font-semibold text-gray-900">{t('role.modulePermissions')}</h3>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
                  <span className="ml-2 text-gray-600">Loading permissions...</span>
                </div>
              ) : permissionsData ? (
                <div className="space-y-8">
                  {groupKeys.length === 0 ? (
                    <div className="text-gray-500 text-sm italic">{t('role.noModules')}</div>
                  ) : (
                    groupKeys.map(groupKey => {
                      const modules = Array.isArray(permissionsData[groupKey]) ? permissionsData[groupKey] : [];
                      const permTypes = groupPermissionTypes[groupKey] || [];
                      return (
                        <div key={groupKey} className="mb-8">
                          <div className="text-lg font-bold text-gray-800 mb-2 capitalize">{groupKey.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ')}</div>
                          <table className="w-full border border-gray-200 rounded-lg mb-2">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b border-gray-200">
                                  {t('role.module') || 'Module'}
                                </th>
                                {permTypes.map(type => (
                                  <th key={type} className="px-4 py-3 text-center text-sm font-medium text-gray-700 border-b border-gray-200 capitalize">
                                    {type}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {modules.map(module => (
                                <tr key={module.key} className="border-b border-gray-100 last:border-b-0">
                                  <td className="px-4 py-3 text-sm text-gray-900 font-medium">{module.label}</td>
                                  {permTypes.map(type => {
                                    // Find the permission for this module and type
                                    let perm: Permission | undefined = undefined;
                                    if (type === 'create') perm = module.permissions.find((p: Permission) => p.code.startsWith('add_'));
                                    else if (type === 'view') perm = module.permissions.find((p: Permission) => p.code.startsWith('view_'));
                                    else if (type === 'delete') perm = module.permissions.find((p: Permission) => p.code.startsWith('delete_'));
                                    else if (type === 'edit') perm = module.permissions.find((p: Permission) => p.code.startsWith('change_'));
                                    else perm = module.permissions.find((p: Permission) => p.code.includes(type));
                                    return (
                                      <td key={type} className="px-4 py-3 text-center">
                                        {perm ? (
                                          <label className="relative inline-flex items-center cursor-pointer">
                                            <input 
                                              type="checkbox" 
                                              className="sr-only peer"
                                              checked={values.permissions.includes(perm.id)}
                                              onChange={e => {
                                                const checked = e.target.checked;
                                                let newPermissions = [...values.permissions];
                                                if (checked) {
                                                  newPermissions.push(perm.id);
                                                } else {
                                                  newPermissions = newPermissions.filter(id => id !== perm.id);
                                                }
                                                setFieldValue('permissions', newPermissions);
                                              }}
                                            />
                                            <div className={`w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#EC1415]`}></div>
                                          </label>
                                        ) : null}
                                      </td>
                                    );
                                  })}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    })
                  )}
                  {errors.permissions && typeof errors.permissions === 'string' && (
                    <div className={errorClasses}>{errors.permissions}</div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  {t('role.failedToLoadPermissions')}
                </div>
              )}
            </div>
            <div className="flex gap-3 pt-6">
      <button
        type="button"
        onClick={handleClose}
        className="flex-1 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        disabled={isSubmitting}
      >
        {t('role.close')}
      </button>
      <button
        type="submit"
        className="flex-1 rounded-lg bg-[#EC1415] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#D31314] disabled:opacity-50  transition-colors"
        disabled={isSubmitting}
      >
        {isSubmitting 
          ? (isEditMode ? t('role.updatingRole') : t('role.addingRole')) 
          : (isEditMode ? t('role.updateRoleBtn') : t('role.addRoleBtn'))
        }
      </button>
    </div>
          </Form>
        )}
      </Formik>
    </Drawer>
  );
};

export default AddRoleModal; 