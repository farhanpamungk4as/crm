import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, Users } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Select, ConfigProvider, theme, DatePicker } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchEmployeeById, clearSelectedEmployee, updateEmployee } from '../../store/slices/employeeSlice';
import { fetchBranches } from '../../store/slices/branchSlice';
import type { Employee } from '../../types/employee';
import type { Branch } from '../../types/branch';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';

const EditEmployeePage: React.FC = () => {
  const navigate = useNavigate();
  const { name } = useParams<{ name: string }>(); // ✅ Ganti id ke name
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { selectedEmployee, loading, error } = useAppSelector((state) => state.employee);
  const { branches, loading: branchesLoading } = useAppSelector((state: any) => state.branch);
  
  const [isSaving, setIsSaving] = useState(false);
  const [branchSearchValue, setBranchSearchValue] = useState('');
  
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
    error?: string;
    payload?: string;
  }>({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    error: '',
    payload: undefined,
  });

  // Detect dark mode
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    
    checkDarkMode();
    
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Fetch branches
    dispatch(fetchBranches({ limit: 1000 }));
  }, [dispatch]);

  useEffect(() => {
    if (name) { // ✅ Ganti id ke name
      dispatch(fetchEmployeeById(name)); // ✅ Ganti id ke name
    }
    return () => {
      dispatch(clearSelectedEmployee());
    };
  }, [name, dispatch]); // ✅ Ganti id ke name

  useEffect(() => {
    if (selectedEmployee) {
      form.setFieldsValue({
        name: selectedEmployee.name || '',
        user_code: selectedEmployee.user_code || '',
        first_name: selectedEmployee.first_name || '',
        middle_name: selectedEmployee.middle_name || '',
        last_name: selectedEmployee.last_name || '',
        phone: selectedEmployee.phone || '',
        gender: selectedEmployee.gender ?? 0,
        join_date: selectedEmployee.join_date ? dayjs(selectedEmployee.join_date) : null,
        birth_date: selectedEmployee.birth_date ? dayjs(selectedEmployee.birth_date) : null,
        address_name: selectedEmployee.address_name || '',
        branch_code: selectedEmployee.branch_code || '',
        branch_name: selectedEmployee.branch_name || '',
        designation: selectedEmployee.designation || '',
        department: selectedEmployee.department || '',
        sub_department: selectedEmployee.sub_department || '',
      });
    }
  }, [selectedEmployee, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleBranchSearch = (value: string) => {
    setBranchSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchBranches({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchBranches({ limit: 1000 }));
    }
  };

  // Handle branch change
  const handleBranchChange = (branchCode: string) => {
    const branch = branches.find((b: Branch) => b.code === branchCode);
    if (branch) {
      form.setFieldsValue({
        branch_name: branch.name,
      });
    }
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const payload: Partial<Employee> = {
        name: values.name,
        user_code: values.user_code,
        first_name: values.first_name,
        middle_name: values.middle_name,
        last_name: values.last_name,
        full_name: `${values.first_name} ${values.middle_name || ''} ${values.last_name || ''}`.trim(),
        phone: values.phone,
        gender: values.gender,
        join_date: values.join_date ? dayjs(values.join_date).format('YYYY-MM-DD') : undefined,
        birth_date: values.birth_date ? dayjs(values.birth_date).format('YYYY-MM-DD') : undefined,
        address_name: values.address_name,
        branch_code: values.branch_code,
        branch_name: values.branch_name,
        designation: values.designation,
        department: values.department,
        sub_department: values.sub_department,
      };
      
      await dispatch(updateEmployee({ 
        id: name || '', // ✅ Ganti id ke name
        payload: payload 
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Employee Updated Successfully',
        message: `Employee "${values.full_name || values.name}" has been updated successfully.`,
        payload: JSON.stringify(payload, null, 2),
      });
      
      message.success('Employee updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update employee data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update employee');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/employee/employee-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      window.location.reload();

    }
  };

  if (loading && !selectedEmployee) {
    return (
      <div className="flex h-screen theme-bg-primary">
        <Sidebar />
        <div className="flex-1 overflow-auto flex flex-col">
          <Navbar />
          <div style={{ 
            flex: 1, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            background: 'var(--theme-bg-primary)'
          }}>
            <Spin size="large" />
          </div>
          <Footer />
        </div>
      </div>
    );
  }

  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: isDark ? {
          colorPrimary: '#3fb950',
          colorBgContainer: '#161b22',
          colorBgElevated: '#161b22',
          colorBorder: '#30363d',
          colorText: '#e6edf3',
          colorTextSecondary: '#8b949e',
          colorTextTertiary: '#6e7681',
          colorBgLayout: '#0d1117',
        } : undefined,
      }}
    >
      <div className="flex h-screen theme-bg-primary">
        <Sidebar />

        <div className="flex-1 overflow-auto flex flex-col">
          <Navbar />

          <div style={{ flex: 1, background: 'var(--theme-bg-primary)' }}>
            {/* Header */}
            <div className="theme-bg-secondary border-b theme-border sticky top-0 z-10">
              <div style={{ padding: '16px 24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <button 
                      onClick={handleCancel}
                      className="p-2 theme-hover rounded-lg theme-text-secondary hover:theme-text-primary"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                      <h1 style={{ 
                        fontSize: '24px', 
                        fontWeight: 600,
                        color: 'var(--theme-text-primary)',
                        marginBottom: '4px'
                      }}>
                        Edit Employee
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Update employee information
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <button
                      onClick={handleCancel}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        color: 'var(--theme-text-secondary)',
                        border: '1px solid var(--theme-border-primary)',
                        background: 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer'
                      }}
                      className="theme-hover"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={isSaving}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        background: 'var(--theme-emerald-500)',
                        color: 'white',
                        border: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        opacity: isSaving ? 0.5 : 1
                      }}
                    >
                      <Save className="w-4 h-4" />
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div style={{ padding: '24px' }}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '4fr 1fr',
                gap: '24px',
                width: '100%',
                margin: '0 auto'
              }}>
                {/* Main Form Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <Form form={form} layout="vertical">
                    {/* Basic Information */}
                    <Card 
                      title={<span><Users className="w-5 h-5 inline mr-2" />Basic Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Employee ID (Name)"
                            name="name"
                            rules={[{ required: true, message: 'Please input employee ID!' }]}
                          >
                            <Input placeholder="Enter employee ID" size="large" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="User Code"
                            name="user_code"
                            rules={[{ required: true, message: 'Please input user code!' }]}
                          >
                            <Input placeholder="Enter user code" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item
                            label="First Name"
                            name="first_name"
                            rules={[{ required: true, message: 'Please input first name!' }]}
                          >
                            <Input placeholder="Enter first name" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Middle Name"
                            name="middle_name"
                          >
                            <Input placeholder="Enter middle name (optional)" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Last Name"
                            name="last_name"
                          >
                            <Input placeholder="Enter last name (optional)" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Phone"
                            name="phone"
                          >
                            <Input placeholder="Enter phone number" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Gender"
                            name="gender"
                            rules={[{ required: true, message: 'Please select gender!' }]}
                          >
                            <Select placeholder="Select gender" size="large">
                              <Select.Option value={0}>Male</Select.Option>
                              <Select.Option value={1}>Female</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Birth Date"
                            name="birth_date"
                          >
                            <DatePicker style={{ width: '100%' }} size="large" format="DD/MM/YYYY" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Join Date"
                            name="join_date"
                          >
                            <DatePicker style={{ width: '100%' }} size="large" format="DD/MM/YYYY" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item
                            label="Address"
                            name="address_name"
                          >
                            <Input.TextArea rows={3} placeholder="Enter address (optional)" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Work Information */}
                    <Card 
                      title={<span><Users className="w-5 h-5 inline mr-2" />Work Information</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Branch"
                            name="branch_code"
                            rules={[{ required: true, message: 'Please select branch!' }]}
                          >
                            <Select 
                              placeholder="Select branch" 
                              size="large"
                              showSearch
                              optionFilterProp="children"
                              loading={branchesLoading}
                              onChange={handleBranchChange}
                              onSearch={handleBranchSearch}
                              filterOption={false}
                            >
                              {branches.map((branch: Branch) => (
                                <Select.Option key={branch.code} value={branch.code}>
                                  {branch.name} ({branch.code})
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Branch Name"
                            name="branch_name"
                          >
                            <Input placeholder="Auto-filled branch name" size="large" disabled />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Department"
                            name="department"
                            rules={[{ required: true, message: 'Please input department!' }]}
                          >
                            <Select placeholder="Select department" size="large">
                              <Select.Option value="Sales">Sales</Select.Option>
                              <Select.Option value="Marketing">Marketing</Select.Option>
                              <Select.Option value="Finance">Finance</Select.Option>
                              <Select.Option value="HR">Human Resources</Select.Option>
                              <Select.Option value="IT">Information Technology</Select.Option>
                              <Select.Option value="Operations">Operations</Select.Option>
                              <Select.Option value="Logistics">Logistics</Select.Option>
                              <Select.Option value="Warehouse">Warehouse</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Sub Department"
                            name="sub_department"
                          >
                            <Input placeholder="Enter sub department (optional)" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item
                            label="Designation"
                            name="designation"
                          >
                            <Select placeholder="Select designation" size="large">
                              <Select.Option value="Manager">Manager</Select.Option>
                              <Select.Option value="Supervisor">Supervisor</Select.Option>
                              <Select.Option value="Team Leader">Team Leader</Select.Option>
                              <Select.Option value="Senior Staff">Senior Staff</Select.Option>
                              <Select.Option value="Staff">Staff</Select.Option>
                              <Select.Option value="Junior Staff">Junior Staff</Select.Option>
                              <Select.Option value="Intern">Intern</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Form>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Summary Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Summary
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Full Name:</strong> {
                          `${form.getFieldValue('first_name') || ''} ${form.getFieldValue('middle_name') || ''} ${form.getFieldValue('last_name') || ''}`.trim() || 'N/A'
                        }
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>User Code:</strong> {form.getFieldValue('user_code') || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Branch:</strong> {form.getFieldValue('branch_name') || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Department:</strong> {form.getFieldValue('department') || 'N/A'}
                      </div>
                      <div>
                        <strong>Designation:</strong> {form.getFieldValue('designation') || 'N/A'}
                      </div>
                    </div>
                  </Card>

                  {/* Metadata Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Metadata
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Created:</strong> {selectedEmployee?.created_at ? new Date(selectedEmployee.created_at).toLocaleString() : 'N/A'}
                      </div>
                      <div>
                        <strong>Last Updated:</strong> {selectedEmployee?.updated_at ? new Date(selectedEmployee.updated_at).toLocaleString() : 'N/A'}
                      </div>
                    </div>
                  </Card>

                  {/* Personal Info Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Personal Information
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Gender:</strong> {form.getFieldValue('gender') === 0 ? 'Male' : form.getFieldValue('gender') === 1 ? 'Female' : 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Birth Date:</strong> {form.getFieldValue('birth_date') ? dayjs(form.getFieldValue('birth_date')).format('DD/MM/YYYY') : 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Join Date:</strong> {form.getFieldValue('join_date') ? dayjs(form.getFieldValue('join_date')).format('DD/MM/YYYY') : 'N/A'}
                      </div>
                      <div>
                        <strong>Phone:</strong> {form.getFieldValue('phone') || 'N/A'}
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
            </div>
            <Footer />
          </div>
        </div>

        {/* Success/Error Modal */}
        <Modal
          isOpen={modalConfig.isOpen}
          onClose={handleModalClose}
          type={modalConfig.type}
          title={modalConfig.title}
          message={modalConfig.message}
          confirmText="OK"
          error={modalConfig.error}
          payload={modalConfig.payload}
        />
      </div>
    </ConfigProvider>
  );
};

export default EditEmployeePage;