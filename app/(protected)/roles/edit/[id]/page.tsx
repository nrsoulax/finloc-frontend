'use client';
import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Formik, Form, Field, ErrorMessage } from "formik";
import { toast } from 'react-toastify';
import * as Yup from 'yup';
import Button from '@/components/common/Button/Button';
import { VALIDATION_MESSAGES } from './message';
import { roleValidationSchema } from './validation';
import actionsHandler from '@/store/actions/actionHandler';
import { AppThunkDispatch } from '@/store';
import { useDispatch } from 'react-redux';
import { SOMETHING_WENT_WRONG } from '@/constants/message';
import { handleApiResponse, setFormikFieldErrors } from '@/utils/apiErrorHandler';
import { useLanguage } from '@/contexts/useLanguage';

interface PermissionItem {
  id: number;
  name: string;
}

interface PermissionCategory {
  [category: string]: PermissionItem[];
}

interface Permission {
  category: string;
  permissions: {
    id: number;
    name: string;
    checked: boolean;
  }[];
}

interface FormValues {
  name: string;
  permissions: number[];
}

interface RoleData {
  id: number;
  name: string;
  permissions: {
    id: number;
    codename: string;
    name: string;
  }[];
}

export default function EditRolePage() {
  const router = useRouter();
  const params = useParams();
  const roleId = params.id as string;
  
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [roleData, setRoleData] = useState<RoleData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const dispatch = useDispatch<AppThunkDispatch>();
  const { t } = useLanguage();
  // Action handlers
  const { authenticatedCall: getRoleById } = actionsHandler("getRoleById");
  const { getAllDataWithoutPagination: fetchAllPermissions } = actionsHandler("fetchallpermissions");
  const { authenticatedCall: updateRole } = actionsHandler("updateRole");

  const initialValues: FormValues = {
    name: '',
    permissions: []
  };

  // Fetch role data by ID
  const fetchRoleData = async () => {
    try {
      const response = await dispatch(getRoleById(
        {
          formattingParams: { role_id: roleId },
          method: "get"
        }
      ));

      if (response?.ok && response?.data) {
        setRoleData(response.data);
      } else {
        toast.error(response.message);
        router.back();
      }
    } catch (error) {
      toast.error(t(SOMETHING_WENT_WRONG));
      router.back();
    }
  };

  // Fetch permissions from API
  const fetchPermissions = async () => {
    try {
      
      const response = await dispatch(fetchAllPermissions({
        method: "get"
      }));
      
      if (response?.ok && response?.data) {
        const apiPermissions = response.data;
      
        // Convert API data to our format
        const formattedPermissions: Permission[] = apiPermissions.map((categoryObj: any) => {
          // Get the category name and permissions array from the object
          const categoryName = Object.keys(categoryObj)[0];
          const permissionItems = categoryObj[categoryName];
          
          return {
            category: categoryName,
            permissions: permissionItems.map((item: any) => ({
              id: item.id,
              name: item.name,
              checked: roleData && roleData.permissions ? 
                roleData.permissions.some(p => 
                  // Handle both object and string permission structures
                  (typeof p === 'object' && p.id === item.id) || 
                  (typeof p === 'string' && p === item.name)
                ) : false
            }))
          };
        });
        
        setPermissions(formattedPermissions);
      }
    } catch (error) {
      toast.error(t(SOMETHING_WENT_WRONG));
    }
  };

  useEffect(() => {
    const initializeData = async () => {
      setIsLoading(true);
      await fetchRoleData();
      setIsLoading(false);
    };

    initializeData();
  }, [roleId]);

  useEffect(() => {
    if (roleData) {
      fetchPermissions();
    }
  }, [roleData]);

  const handleSelectAll = (categoryIndex: number, setFieldValue: (field: string, value: any) => void, values: FormValues) => {
    const newPermissions = [...permissions];
    const allChecked = newPermissions[categoryIndex].permissions.every(p => p.checked);
    
    newPermissions[categoryIndex] = {
      ...newPermissions[categoryIndex],
      permissions: newPermissions[categoryIndex].permissions.map(permission => ({
        ...permission,
        checked: !allChecked
      }))
    };
    
    setPermissions(newPermissions);
    
    // Update form values
    const selectedPermissionIds = newPermissions
      .flatMap(category => category.permissions)
      .filter(permission => permission.checked)
      .map(permission => permission.id);
    
    setFieldValue('permissions', selectedPermissionIds);
  };

  const handlePermissionChange = (categoryIndex: number, permissionIndex: number, setFieldValue: (field: string, value: any) => void, values: FormValues) => {
    const newPermissions = [...permissions];
    newPermissions[categoryIndex] = {
      ...newPermissions[categoryIndex],
      permissions: newPermissions[categoryIndex].permissions.map((permission, index) => {
        if (index === permissionIndex) {
          return {
            ...permission,
            checked: !permission.checked
          };
        }
        return permission;
      })
    };
    
    setPermissions(newPermissions);
    
    // Update form values
    const selectedPermissionIds = newPermissions
      .flatMap(category => category.permissions)
      .filter(permission => permission.checked)
      .map(permission => permission.id);
    
    setFieldValue('permissions', selectedPermissionIds);
  };

  const handleSubmit = async (values: FormValues, { setSubmitting, setFieldError }: { setSubmitting: (isSubmitting: boolean) => void; setFieldError: (field: string, message: string) => void }) => {
    try {
      const roleData = {
        name: values.name.trim(),
        permissions: values.permissions
      };

      const response = await dispatch(updateRole({
        payload: roleData,
        formattingParams: { role_id: roleId },
        method: "put"
      }));

      // Use generalized error handler
      const result = handleApiResponse(response);
      
      if (result.success) {
        toast.success(response.data.message);
        router.back();
      } else {
        // Handle field errors
        if (result.fieldErrors) {
          setFormikFieldErrors(setFieldError, result.fieldErrors);
        } else {
          // Handle general error
          toast.error(result.error);
        }
      }
    } catch (error: any) {
      toast.error(t(SOMETHING_WENT_WRONG));
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FE0000] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading role data...</p>
        </div>
      </div>
    );
  }

  if (!roleData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-gray-600">Role not found</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {permissions.length === 0 ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FE0000] mx-auto mb-4"></div>
            <p className="text-gray-600">Loading permissions...</p>
          </div>
        </div>
      ) : (
        <Formik
          initialValues={{
            name: roleData.name,
            permissions: roleData.permissions.map(p => p.id)
          }}
          validationSchema={roleValidationSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ values, handleChange, handleBlur, isSubmitting, errors, touched, setFieldValue }) => (
            <Form>
              <div className="rounded-[8px] bg-white p-4 border border-[#E5E7EB] mb-24">
                <div className="mb-8">
                  <h2 className="mb-2 text-base font-medium text-gray-700">Role Name</h2>
                  <Field
                    type="text"
                    name="name"
                    placeholder="Enter role name"
                    className={`w-full rounded-lg border px-4 py-2.5 focus:outline-none focus:ring-1 ${
                      errors.name && touched.name
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                        : "border-gray-300 focus:border-[#EC1415] focus:ring-[#EC1415]"
                    }`}
                  />
                  <ErrorMessage
                    name="name"
                    component="div"
                    className="text-red-600 text-sm mt-1"
                  />
                </div>

                <div>
                  <h2 className="mb-4 text-base font-medium text-gray-700">Select Permissions</h2>
                  {permissions.map((category, categoryIndex) => (
                    <div key={category.category} className="mb-4">
                      <div className="rounded-lg bg-[#FFF5F5]">
                        <div className="flex items-center justify-between px-4 py-3">
                          <h3 className="text-base font-medium text-gray-700">{category.category}</h3>
                          <label className="flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={category.permissions.every(p => p.checked)}
                              onChange={() => handleSelectAll(categoryIndex, setFieldValue, values)}
                              className="appearance-none relative w-[20px] h-[20px] rounded-[6px] border border-gray-300 bg-white checked:bg-[#EC1415] checked:border-[#EC1415] cursor-pointer transition-colors duration-200
                              before:content-[''] before:block before:w-[6px] before:h-[10px] before:border-white before:border-r-2 before:border-b-2 before:absolute before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-[60%] before:rotate-45 before:opacity-0 checked:before:opacity-100"
                            />
                            <span className="ml-2 text-sm text-gray-600">Select All</span>
                          </label>
                        </div>
                        <div className="grid grid-cols-1 gap-3 bg-white p-4 md:grid-cols-4">
                          {category.permissions.map((permission, permissionIndex) => (
                            <label key={permission.id} className="flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={permission.checked}
                                onChange={() => handlePermissionChange(categoryIndex, permissionIndex, setFieldValue, values)}
                                className="appearance-none relative w-[20px] h-[20px] rounded-[6px] border border-gray-300 bg-white checked:bg-[#EC1415] checked:border-[#EC1415] cursor-pointer transition-colors duration-200
                                before:content-[''] before:block before:w-[6px] before:h-[10px] before:border-white before:border-r-2 before:border-b-2 before:absolute before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-[60%] before:rotate-45 before:opacity-0 checked:before:opacity-100"
                              />
                              <span className="ml-2 text-sm text-gray-600">{permission.name}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                  {errors.permissions && touched.permissions && (
                    <div className="text-red-600 text-sm mt-1">
                      {errors.permissions}
                    </div>
                  )}
                </div>
              </div>

              <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E5E7EB] py-4 px-6">
                <div className="max-w-7xl ml-auto flex justify-end gap-4">
                  <Button
                    variant="outline"
                    color="white"
                    onClick={() => router.back()}
                    type="button"
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    color="red"
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Updating Role..." : "Update Role"}
                  </Button>
                </div>
              </div>
            </Form>
          )}
        </Formik>
      )}
    </div>
  );
} 