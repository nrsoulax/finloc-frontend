'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Formik, Form, Field, ErrorMessage } from "formik";
import { toast } from 'react-toastify';
import Button from '../../../../components/common/Button/Button';
import { SOMETHING_WENT_WRONG } from '@/constants/message';
import { roleValidationSchema } from './validation';
import { AppThunkDispatch } from '@/store';
import actionsHandler from '@/store/actions/actionHandler';
import { useDispatch } from 'react-redux';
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

export default function AddRolePage() {
  const router = useRouter();
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const dispatch = useDispatch<AppThunkDispatch>();
  const { getAllData : permissionsData } = actionsHandler("fetchallpermissions");
  const { authenticatedCall : createRole } = actionsHandler("createRole");
  const { t } = useLanguage();
  const initialValues: FormValues = {
    name: '',
    permissions: []
  };

  // Fetch permissions from API
  const fetchPermissions = async () => {
    try {
      setIsLoading(true);
      const response = await dispatch(permissionsData({
        method: "get"
      }));
  
      if (response?.ok) {
        const apiPermissions: PermissionCategory[] = response.data;
        
        // Convert API data to our format
        const formattedPermissions: Permission[] = apiPermissions.map(categoryObj => {
          const [categoryName, permissionItems] = Object.entries(categoryObj)[0];
          return {
            category: categoryName,
            permissions: permissionItems.map(item => ({
              id: item.id,
              name: item.name,
              checked: false
            }))
          };
        });
        
        setPermissions(formattedPermissions);
      }
    } catch (error) {
      toast.error(t(SOMETHING_WENT_WRONG));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPermissions();
  }, []);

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

      const response = await dispatch(createRole({
        payload: roleData,
        method: "post"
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

  return (
    <div>
      {isLoading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FE0000] mx-auto mb-4"></div>
            <p className="text-gray-600">Loading permissions...</p>
          </div>
        </div>
      ) : (
        <Formik
          initialValues={initialValues}
          validationSchema={roleValidationSchema}
          onSubmit={handleSubmit}
        >
          {({ values, handleChange, handleBlur, isSubmitting, errors, touched, setFieldValue }) => (
            <Form>
              <div className="rounded-[8px] bg-white p-4 border border-[#E5E7EB] mb-24">
                <div className="mb-8">
                  <h2 className="mb-2 text-base font-medium text-gray-700">Role Name</h2>
                  <Field
                    type="text"
                    name="name"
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
                    {isSubmitting ? "Adding Role..." : "Add Role"}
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