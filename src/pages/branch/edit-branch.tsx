import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, MapPin, Phone, Building2, FileText, Pill } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Statistic, Tag, Button, Table, InputNumber, Select, Space, Popconfirm, Switch, ConfigProvider, theme } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchBranchByName, clearSelectedBranch, updateBranch } from '../../store/slices/branchSlice';
import type { BranchDivision, BranchErrorResponse } from '../../types/branch';
import FormModal from '../../components/FormModal';
import Modal from '../../components/Modal';
import { fetchDivisions } from '../../store/slices/divisionsSlice';
import type { Division } from '../../types/division';

interface BranchFormData {
  name: string;
  code: string;
  regional: string;
  phone: string;
  address_code: string;
  no_pbf: string;
  no_cdob: string;
  no_sipa: string;
  pharmacist_name: string;
  assembly_warehouse: string;
  in_transit_warehouse: string;
  standard_warehouse: string;
  free_good_warehouse: string;
  bad_stock_warehouse: string;
  allocation_warehouse: string;
  customer_payment_bank_account: string;
  customer_giro_bank_account: string;
  use_principal_calculation: number;
  deleted_at: string | null;
  apply_calculation_queue: string | null;
  deleted_by?: string | null;
}

const EditBranchPage: React.FC = () => {
  const navigate = useNavigate();
  const { name } = useParams<{ name: string }>();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { selectedBranch, loading, error } = useAppSelector((state) => state.branch);
  const [isSaving, setIsSaving] = useState(false);
  const [branchDivisions, setBranchDivisions] = useState<BranchDivision[]>([]);
  const [isEditingDivision, setIsEditingDivision] = useState(false);
  const [editingDivisionIndex, setEditingDivisionIndex] = useState<number | null>(null);
  const [divisionForm] = Form.useForm();
  const { divisions, loading: divisionLoading } = useAppSelector((state) => state.division);
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
    error?: string;
  }>({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    error: '',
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
    dispatch(fetchDivisions());
  }, [dispatch]);

  useEffect(() => {
    if (name) {
      dispatch(fetchBranchByName(name));
    }
    return () => {
      dispatch(clearSelectedBranch());
    };
  }, [name, dispatch]);

  useEffect(() => {
    if (selectedBranch) {
      form.setFieldsValue({
        name: selectedBranch.name || '',
        code: selectedBranch.code || '',
        regional: selectedBranch.regional || '',
        phone: selectedBranch.phone || '',
        address_code: selectedBranch.address_code || '',
        no_pbf: selectedBranch.no_pbf || '',
        no_cdob: selectedBranch.no_cdob || '',
        no_sipa: selectedBranch.no_sipa || '',
        pharmacist_name: selectedBranch.pharmacist_name || '',
        assembly_warehouse: selectedBranch.assembly_warehouse || '',
        in_transit_warehouse: selectedBranch.in_transit_warehouse || '',
        standard_warehouse: selectedBranch.standard_warehouse || '',
        free_good_warehouse: selectedBranch.free_good_warehouse || '',
        bad_stock_warehouse: selectedBranch.bad_stock_warehouse || '',
        allocation_warehouse: selectedBranch.allocation_warehouse || '',
        customer_payment_bank_account: selectedBranch.customer_payment_bank_account || '',
        customer_giro_bank_account: selectedBranch.customer_giro_bank_account || '',
        use_principal_calculation: selectedBranch.use_principal_calculation || 0,
        apply_calculation_queue: selectedBranch.apply_calculation_queue || '',
      });
      
      if (selectedBranch.divisions && selectedBranch.divisions.length > 0) {
        setBranchDivisions(selectedBranch.divisions.map(div => ({
          name: div.name || '',
          branch_ref: div.branch_ref || '',
          division_ref: div.division_ref || '',
          principal_mapping: div.principal_mapping || '',
          principal_standard_warehouse_id: div.principal_standard_warehouse_id || '',
          principal_bad_stock_warehouse_id: div.principal_bad_stock_warehouse_id || '',
          margin: div.margin ?? 0,
          division_status: div.division_status || 'active',
          use_local_calculation: div.use_local_calculation ? 1 : 0,
          auto_submit_quotation: div.auto_submit_quotation ? 1 : 0,
          created_at: div.created_at || new Date().toISOString(),
          created_by: div.created_by || '',
          updated_at: div.updated_at || new Date().toISOString(),
          updated_by: div.updated_by || '',
          deleted_at: div.deleted_at || null,
          deleted_by: div.deleted_by || null,
        })));
      }
    }
  }, [selectedBranch, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const created_by = user?.username || 'admin';
      
      const payload = {
        name: values.name,
        code: values.code,
        regional: values.regional,
        phone: values.phone,
        address_code: values.address_code,
        no_pbf: values.no_pbf,
        no_cdob: values.no_cdob,
        no_sipa: values.no_sipa,
        pharmacist_name: values.pharmacist_name,
        assembly_warehouse: values.assembly_warehouse,
        in_transit_warehouse: values.in_transit_warehouse,
        standard_warehouse: values.standard_warehouse,
        free_good_warehouse: values.free_good_warehouse,
        bad_stock_warehouse: values.bad_stock_warehouse,
        allocation_warehouse: values.allocation_warehouse,
        customer_payment_bank_account: values.customer_payment_bank_account,
        customer_giro_bank_account: values.customer_giro_bank_account,
        use_principal_calculation: values.use_principal_calculation ? 1 : 0,
        apply_calculation_queue: values.apply_calculation_queue || null,
        created_by,
        divisions: branchDivisions.map(div => ({
          ...div,
          name: div.name,
          branch_ref: div.branch_ref || selectedBranch?.name,
          division_ref: div.division_ref,
          principal_mapping: div.principal_mapping,
          principal_standard_warehouse_id: div.principal_standard_warehouse_id,
          principal_bad_stock_warehouse_id: div.principal_bad_stock_warehouse_id,
          margin: div.margin,
          division_status: div.division_status,
          use_local_calculation: div.use_local_calculation,
          auto_submit_quotation: div.auto_submit_quotation,
          created_at: div.created_at || selectedBranch?.created_at || new Date().toISOString(),
          created_by: div.created_by || selectedBranch?.created_by || created_by,
          updated_at: new Date().toISOString(),
          updated_by: created_by,
          deleted_at: div.deleted_at || null,
          deleted_by: div.deleted_by || null,
        }))
      };
      
      await dispatch(updateBranch({ 
        name: selectedBranch?.name || name || '', 
        payload: payload 
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Branch Updated Successfully',
        message: `Branch "${values.name}" has been updated successfully.`,
      });
      
      message.success('Branch updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update branch data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update branch');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/branch/branch-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      window.location.reload();
    }
  };

  const handleAddDivision = () => {
    divisionForm.resetFields();
    setEditingDivisionIndex(null);
    setIsEditingDivision(true);
  };

  const handleEditDivision = (index: number) => {
    const division = branchDivisions[index];
    divisionForm.setFieldsValue(division);
    setEditingDivisionIndex(index);
    setIsEditingDivision(true);
  };

  const handleDeleteDivision = (index: number) => {
    const newDivisions = branchDivisions.filter((_, i) => i !== index);
    setBranchDivisions(newDivisions);
    message.success('Division deleted successfully');
  };

  const handleSaveDivision = async () => {
    try {
      const values = await divisionForm.validateFields();
      
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const username = user?.username || 'admin';
      
      const divisionData = {
        ...values,
        name: values.division_ref,
        branch_ref: selectedBranch?.name || '',
        created_at: editingDivisionIndex !== null ? branchDivisions[editingDivisionIndex].created_at : new Date().toISOString(),
        created_by: editingDivisionIndex !== null ? branchDivisions[editingDivisionIndex].created_by : username,
        updated_at: new Date().toISOString(),
        updated_by: username,
        deleted_at: null,
        deleted_by: null,
      };
      
      if (editingDivisionIndex !== null) {
        const newDivisions = [...branchDivisions];
        newDivisions[editingDivisionIndex] = divisionData;
        setBranchDivisions(newDivisions);
        message.success('Division updated successfully');
      } else {
        setBranchDivisions([...branchDivisions, divisionData]);
        message.success('Division added successfully');
      }
      
      setIsEditingDivision(false);
      divisionForm.resetFields();
      setEditingDivisionIndex(null);
    } catch (error) {
      console.error('Validation error:', error);
    }
  };

  const handleCancelDivision = () => {
    setIsEditingDivision(false);
    divisionForm.resetFields();
    setEditingDivisionIndex(null);
  };

  const warehouseCount = [
    form.getFieldValue('assembly_warehouse'),
    form.getFieldValue('in_transit_warehouse'),
    form.getFieldValue('standard_warehouse'),
    form.getFieldValue('free_good_warehouse'),
    form.getFieldValue('bad_stock_warehouse'),
    form.getFieldValue('allocation_warehouse')
  ].filter(Boolean).length;

  const divisionColumns = [
    {
      title: 'Division',
      dataIndex: 'division_ref',
      key: 'division',
    },
    {
      title: 'Principal Mapping',
      dataIndex: 'principal_mapping',
      key: 'principal_mapping',
    },
    {
      title: 'Margin (%)',
      dataIndex: 'margin',
      key: 'margin',
      render: (value: number) => `${value}%`,
    },
    {
      title: 'Status',
      dataIndex: 'division_status',
      key: 'division_status',
      render: (status: string) => (
        <Tag color={status === 'active' || status === 'Active' ? 'success' : 'default'}>
          {status}
        </Tag>
      ),
    },
    {
      title: 'Local Calc',
      dataIndex: 'use_local_calculation',
      key: 'use_local_calculation',
      render: (value: number) => value ? 'Yes' : 'No',
    },
    {
      title: 'Auto Submit',
      dataIndex: 'auto_submit_quotation',
      key: 'auto_submit_quotation',
      render: (value: number) => value ? 'Yes' : 'No',
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, __: any, index: number) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => handleEditDivision(index)}
            size="small"
          />
          <Popconfirm
            title="Delete division"
            description="Are you sure to delete this division?"
            onConfirm={() => handleDeleteDivision(index)}
            okText="Yes"
            cancelText="No"
          >
            <Button 
              type="text" 
              danger 
              icon={<DeleteOutlined />}
              size="small"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (loading && !selectedBranch) {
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
                        Edit Branch
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Update branch information and settings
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
                      title="Basic Information"
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Branch Name"
                            name="name"
                            rules={[{ required: true, message: 'Please input branch name!' }]}
                          >
                            <Input placeholder="Enter branch name" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item label="Branch Code" name="code">
                            <Input placeholder="e.g., BDG-001" size="large" disabled />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Regional"
                            name="regional"
                            rules={[{ required: true, message: 'Please input regional!' }]}
                          >
                            <Input placeholder="Enter regional" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item label={<span><Phone className="w-4 h-4 inline mr-2" />Phone Number</span>} name="phone">
                            <Input placeholder="+62 xxx-xxxx-xxxx" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      
                      <Form.Item label={<span><MapPin className="w-4 h-4 inline mr-2" />Address Code</span>} name="address_code">
                        <Input placeholder="Enter address code" size="large" />
                      </Form.Item>
                    </Card>

                    {/* Licensing Information */}
                    <Card 
                      title={<span><FileText className="w-5 h-5 inline mr-2" />Licensing Information</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item label="No. PBF" name="no_pbf">
                            <Input placeholder="Enter PBF number" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item label="No. CDOB" name="no_cdob">
                            <Input placeholder="Enter CDOB number" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item label={<span><Pill className="w-4 h-4 inline mr-2" />No. SIPA</span>} name="no_sipa">
                            <Input placeholder="Enter SIPA number" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item label="Pharmacist Name" name="pharmacist_name">
                            <Input placeholder="Enter pharmacist name" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Use Principal Calculation"
                            name="use_principal_calculation"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ use_principal_calculation: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Apply Calculation Queue"
                            name="apply_calculation_queue"
                          >
                            <Select placeholder="Select mode">
                              <Select.Option value="AUTO">AUTO</Select.Option>
                              <Select.Option value="MANUAL">MANUAL</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Warehouse Configuration */}
                    <Card 
                      title={<span><Building2 className="w-5 h-5 inline mr-2" />Warehouse Configuration</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item label="Assembly Warehouse" name="assembly_warehouse">
                            <Input placeholder="Enter warehouse code" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item label="In Transit Warehouse" name="in_transit_warehouse">
                            <Input placeholder="Enter warehouse code" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item label="Standard Warehouse" name="standard_warehouse">
                            <Input placeholder="Enter warehouse code" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item label="Free Good Warehouse" name="free_good_warehouse">
                            <Input placeholder="Enter warehouse code" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item label="Bad Stock Warehouse" name="bad_stock_warehouse">
                            <Input placeholder="Enter warehouse code" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item label="Allocation Warehouse" name="allocation_warehouse">
                            <Input placeholder="Enter warehouse code" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Bank Account Information */}
                    <Card 
                      title="Bank Account Information"
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item label="Customer Payment Bank Account" name="customer_payment_bank_account">
                            <Input placeholder="Enter bank account" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item label="Customer Giro Bank Account" name="customer_giro_bank_account">
                            <Input placeholder="Enter bank account" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Form>

                  {/* Branch Division Section */}
                  <Card 
                    title="Branch Division"
                    style={{ borderRadius: '12px', marginTop: '25px' }}
                    extra={
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />} 
                        onClick={handleAddDivision}
                      >
                        Add Division
                      </Button>
                    }
                  >
                    <Table 
                      columns={divisionColumns} 
                      dataSource={branchDivisions}
                      rowKey={(_, index) => index?.toString() || '0'}
                      pagination={false}
                      locale={{ emptyText: 'No divisions added yet. Click "Add Division" to create one.' }}
                    />
                  </Card>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Status Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Branch Status
                    </h3>
                    <Tag 
                      color={selectedBranch?.deleted_at === null ? 'success' : 'error'}
                      style={{ 
                        width: '100%', 
                        padding: '8px 12px',
                        fontSize: '14px',
                        fontWeight: 600,
                        textAlign: 'center'
                      }}
                    >
                      {selectedBranch?.deleted_at === null ? '● Active' : '● Inactive'}
                    </Tag>
                    <p style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', marginTop: '12px' }}>
                      {selectedBranch?.deleted_at === null ? 'Branch is operational and accepting orders' : 'Branch is currently inactive'}
                    </p>
                  </Card>

                  {/* Info Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Warehouses</span>}
                      value={warehouseCount} 
                      prefix={<Building2 className="w-4 h-4" />}
                      valueStyle={{ color: 'var(--theme-text-primary)' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Divisions</span>}
                      value={branchDivisions.length}
                      prefix={<FileText className="w-4 h-4" />}
                      valueStyle={{ color: 'var(--theme-text-primary)' }}
                      style={{ marginTop: '16px' }}
                    />
                  </Card>

                  {/* Help Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      Fields marked with * are required. Make sure all information is accurate before saving.
                    </p>
                    <button style={{
                      fontSize: '14px',
                      color: 'var(--theme-emerald-500)',
                      fontWeight: 500,
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 0
                    }}>
                      View Documentation →
                    </button>
                  </Card>
                </div>
              </div>
            </div>
            <Footer />
          </div>
        </div>
        
        <Modal
          isOpen={modalConfig.isOpen}
          onClose={handleModalClose}
          type={modalConfig.type}
          title={modalConfig.title}
          message={modalConfig.message}
          confirmText="OK"
          error={modalConfig.error}
        />
        
        <FormModal     
          isOpen={isEditingDivision}
          onClose={handleCancelDivision}
          onSave={handleSaveDivision}
          title={editingDivisionIndex !== null ? 'Edit Division' : 'Add Division'}
          saveButtonText={editingDivisionIndex !== null ? 'Update Division' : 'Add Division'}
          width={700}
          loading={false}
          isDark={isDark}
        >
          <Form form={divisionForm} layout="vertical">
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Division"
                  name="division_ref"
                  rules={[{ required: true, message: 'Please select a division!' }]}
                >
                  <Select
                    placeholder="Select division"
                    loading={divisionLoading}
                    showSearch
                    optionFilterProp="children"
                    filterOption={(input, option) =>
                      (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {divisions.map((div: Division) => (
                      <Select.Option key={div.name} value={div.name}>
                        {div.name}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Form.Item name="name" hidden>
  <Input />
</Form.Item>
              <Col span={12}>
                <Form.Item
                  label="Principal Mapping"
                  name="principal_mapping"
                  rules={[{ required: true, message: 'Please input principal mapping!' }]}
                >
                  <Input placeholder="Enter principal mapping code" />
                </Form.Item>
              </Col>
            </Row>
            
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Principal Standard Warehouse ID"
                  name="principal_standard_warehouse_id"
                >
                  <Input placeholder="e.g., a0XQE000001Jb272AC" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Principal Bad Stock Warehouse ID"
                  name="principal_bad_stock_warehouse_id"
                >
                  <Input placeholder="e.g., a0XQE000001Jb282AC" />
                </Form.Item>
              </Col>
            </Row>
            
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Margin (%)"
                  name="margin"
                  rules={[{ required: true, message: 'Please input margin!' }]}
                >
                  <InputNumber 
                    placeholder="0.0" 
                    min={0} 
                    max={100} 
                    step={0.1}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="Status"
                  name="division_status"
                  rules={[{ required: true, message: 'Please select status!' }]}
                  initialValue="Active"
                >
                  <Select>
                    <Select.Option value="Active">Active</Select.Option>
                    <Select.Option value="Inactive">Inactive</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="Use Local Calculation"
                  name="use_local_calculation"
                  valuePropName="checked"
                  initialValue={0}
                >
                  <Switch 
                    checkedChildren="Yes" 
                    unCheckedChildren="No"
                    onChange={(checked) => divisionForm.setFieldsValue({ use_local_calculation: checked ? 1 : 0 })}
                  />
                </Form.Item>
              </Col>
            </Row>
            
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Auto Submit Quotation"
                  name="auto_submit_quotation"
                  valuePropName="checked"
                  initialValue={0}
                >
                  <Switch 
                    checkedChildren="Yes" 
                    unCheckedChildren="No"
                    onChange={(checked) => divisionForm.setFieldsValue({ auto_submit_quotation: checked ? 1 : 0 })}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </FormModal>
      </div>
    </ConfigProvider>
  );
};

export default EditBranchPage;