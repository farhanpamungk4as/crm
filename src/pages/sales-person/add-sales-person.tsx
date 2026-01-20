import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, User, Building2, Briefcase, Network, Target } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Select, ConfigProvider, theme, Table, Space, Button, Popconfirm, InputNumber, AutoComplete } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { createSalesPerson } from '../../store/slices/salesPersonSlice';
import { fetchDivisions } from '../../store/slices/divisionsSlice';
import { fetchBranches } from '../../store/slices/branchSlice';
import { fetchItems } from '../../store/slices/itemSlice';
import type { SalesPersonRequest, SalesPersonDivision, SalesPersonTarget } from '../../types/salesPerson';
import type { Division } from '../../types/division';
import type { Branch } from '../../types/branch';
import Modal from '../../components/Modal';
import FormModal from '../../components/FormModal';

const AddSalesPersonPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { loading, error } = useAppSelector((state) => state.salesPerson);
  const { divisions, loading: divisionsLoading } = useAppSelector((state) => state.division);
  const { branches, loading: branchesLoading } = useAppSelector((state) => state.branch);
  const { items, loading: itemsLoading } = useAppSelector((state) => state.item);
  
  const [isSaving, setIsSaving] = useState(false);
  const [salesPersonDivisions, setSalesPersonDivisions] = useState<SalesPersonDivision[]>([]);
  const [salesPersonTargets, setSalesPersonTargets] = useState<SalesPersonTarget[]>([]);
  
  const [isEditingDivision, setIsEditingDivision] = useState(false);
  const [editingDivisionIndex, setEditingDivisionIndex] = useState<number | null>(null);
  const [divisionForm] = Form.useForm();
  
  const [isEditingTarget, setIsEditingTarget] = useState(false);
  const [editingTargetIndex, setEditingTargetIndex] = useState<number | null>(null);
  const [targetForm] = Form.useForm();
  
  // Item Group autocomplete
  const [itemGroupOptions, setItemGroupOptions] = useState<{ value: string }[]>([]);
  const [itemGroupSearchValue, setItemGroupSearchValue] = useState('');
  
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
    // Fetch all required data
    dispatch(fetchDivisions({ limit: 1000 }));
    dispatch(fetchBranches({ limit: 1000 }));
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // Handle item group search
  const handleItemGroupSearch = async (searchText: string) => {
    setItemGroupSearchValue(searchText);
    
    if (searchText && searchText.length >= 2) {
      try {
        await dispatch(fetchItems({ 
          item_group: searchText,
          limit: 20 
        })).unwrap();
      } catch (error) {
        console.error('Failed to fetch items:', error);
      }
    }
  };

  // Update item group options when items change
  useEffect(() => {
    if (items && items.length > 0) {
      // Extract unique item groups
      const uniqueItemGroups = Array.from(
        new Set(items.map(item => item.item_group).filter(Boolean))
      ).map(group => ({ value: group as string }));
      
      setItemGroupOptions(uniqueItemGroups);
    }
  }, [items]);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const payload: Partial<SalesPersonRequest> = {
        name: values.name,
        sales_person: values.sales_person,
        parent_sales_person: values.parent_sales_person || '',
        old_parent: values.old_parent || '',
        branch_code: values.branch_code,
        employee_code: values.employee_code,
        department: values.department,
        divisions: salesPersonDivisions,
        target: salesPersonTargets,
      };
      
      await dispatch(createSalesPerson(payload)).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Sales Person Created Successfully',
        message: `Sales Person "${values.sales_person}" has been created successfully.`,
      });
      
      message.success('Sales person created successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Creation Failed',
        message: 'Failed to create sales person data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during creation.',
      });
      message.error(err?.message || 'Failed to create sales person');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/sales-person/sales-person-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      window.location.reload();
    }
  };

  // Division handlers
  const handleAddDivision = () => {
    divisionForm.resetFields();
    setEditingDivisionIndex(null);
    setIsEditingDivision(true);
  };

  const handleEditDivision = (index: number) => {
    const division = salesPersonDivisions[index];
    divisionForm.setFieldsValue(division);
    setEditingDivisionIndex(index);
    setIsEditingDivision(true);
  };

  const handleDeleteDivision = (index: number) => {
    const newDivisions = salesPersonDivisions.filter((_, i) => i !== index);
    setSalesPersonDivisions(newDivisions);
    message.success('Division deleted successfully');
  };

  const handleSaveDivision = async () => {
    try {
      const values = await divisionForm.validateFields();
      
      const salesPersonRef = form.getFieldValue('name');
      
      const divisionData: SalesPersonDivision = {
        ...values,
        sales_person_ref: salesPersonRef || '',
      };
      
      if (editingDivisionIndex !== null) {
        const newDivisions = [...salesPersonDivisions];
        newDivisions[editingDivisionIndex] = divisionData;
        setSalesPersonDivisions(newDivisions);
        message.success('Division updated successfully');
      } else {
        setSalesPersonDivisions([...salesPersonDivisions, divisionData]);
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

  // Target handlers
  const handleAddTarget = () => {
    targetForm.resetFields();
    setEditingTargetIndex(null);
    setIsEditingTarget(true);
    setItemGroupSearchValue('');
    setItemGroupOptions([]);
  };

  const handleEditTarget = (index: number) => {
    const target = salesPersonTargets[index];
    targetForm.setFieldsValue(target);
    setEditingTargetIndex(index);
    setIsEditingTarget(true);
    setItemGroupSearchValue(target.item_group || '');
  };

  const handleDeleteTarget = (index: number) => {
    const newTargets = salesPersonTargets.filter((_, i) => i !== index);
    setSalesPersonTargets(newTargets);
    message.success('Target deleted successfully');
  };

  const handleSaveTarget = async () => {
    try {
      const values = await targetForm.validateFields();
      
      const salesPersonRef = form.getFieldValue('name');
      
      const targetData: SalesPersonTarget = {
        ...values,
        sales_person_ref: salesPersonRef || '',
      };
      
      if (editingTargetIndex !== null) {
        const newTargets = [...salesPersonTargets];
        newTargets[editingTargetIndex] = targetData;
        setSalesPersonTargets(newTargets);
        message.success('Target updated successfully');
      } else {
        setSalesPersonTargets([...salesPersonTargets, targetData]);
        message.success('Target added successfully');
      }
      
      setIsEditingTarget(false);
      targetForm.resetFields();
      setEditingTargetIndex(null);
      setItemGroupSearchValue('');
      setItemGroupOptions([]);
    } catch (error) {
      console.error('Validation error:', error);
    }
  };

  const handleCancelTarget = () => {
    setIsEditingTarget(false);
    targetForm.resetFields();
    setEditingTargetIndex(null);
    setItemGroupSearchValue('');
    setItemGroupOptions([]);
  };

  const divisionColumns = [
    {
      title: 'Division',
      dataIndex: 'division_ref',
      key: 'division_ref',
      render: (divisionRef: string) => {
        const division = divisions.find((d: Division) => d.name === divisionRef);
        return division ? `${division.division_name || division.name} (${division.division_code})` : divisionRef;
      },
    },
    {
      title: 'Principle Mapping',
      dataIndex: 'principle_mapping',
      key: 'principle_mapping',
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

  const targetColumns = [
    {
      title: 'No.',
      key: 'index',
      width: 60,
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: 'Item Group',
      dataIndex: 'item_group',
      key: 'item_group',
      render: (value: string) => value || '-',
    },
    {
      title: 'Fiscal Year',
      dataIndex: 'fiscal_year',
      key: 'fiscal_year',
    },
    {
      title: 'Month',
      dataIndex: 'month',
      key: 'month',
      render: (month: number) => {
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return monthNames[month - 1] || month;
      },
    },
    {
      title: 'Division',
      dataIndex: 'division_ref',
      key: 'division_ref',
      render: (divisionRef: string) => {
        const division = divisions.find((d: Division) => d.name === divisionRef);
        return division ? `${division.division_name || division.name}` : divisionRef;
      },
    },
    {
      title: 'Target Qty',
      dataIndex: 'target_qty',
      key: 'target_qty',
      render: (value: number) => value?.toLocaleString() || 0,
    },
    {
      title: 'Target Amount',
      dataIndex: 'target_amount',
      key: 'target_amount',
      render: (value: number) => `Rp ${value?.toLocaleString() || 0}`,
    },
    {
      title: 'Target Distribution',
      dataIndex: 'target_distribution',
      key: 'target_distribution',
      render: (value: number) => `${value || 0}%`,
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, __: any, index: number) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => handleEditTarget(index)}
            size="small"
          />
          <Popconfirm
            title="Delete target"
            description="Are you sure to delete this target?"
            onConfirm={() => handleDeleteTarget(index)}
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

  if (loading) {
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
                        Add New Sales Person
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Create a new sales person with division assignments and targets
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
                      {isSaving ? 'Creating...' : 'Create Sales Person'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div style={{ padding: '24px' }}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '2fr 1fr',
                gap: '24px',
                width: '100%',
                margin: '0 auto'
              }}>
                {/* Main Form Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <Form form={form} layout="vertical">
                    {/* Basic Information */}
                    <Card 
                      title={<span><User className="w-5 h-5 inline mr-2" />Basic Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Sales Person Name (System ID)"
                            name="name"
                            rules={[{ required: true, message: 'Please input sales person name!' }]}
                          >
                            <Input placeholder="e.g., SP-001" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Sales Person Display Name" 
                            name="sales_person"
                            rules={[{ required: true, message: 'Please input sales person display name!' }]}
                          >
                            <Input placeholder="Enter sales person name" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Employee Code"
                            name="employee_code"
                            rules={[{ required: true, message: 'Please input employee code!' }]}
                          >
                            <Input placeholder="Enter employee code" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Department" 
                            name="department"
                            rules={[{ required: true, message: 'Please input department!' }]}
                          >
                            <Input placeholder="Enter department" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Branch & Hierarchy */}
                    <Card 
                      title={<span><Building2 className="w-5 h-5 inline mr-2" />Branch & Hierarchy</span>}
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
                              filterOption={(input, option) =>
                                (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
                              }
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
                            label="Parent Sales Person" 
                            name="parent_sales_person"
                          >
                            <Input placeholder="Enter parent sales person" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Old Parent" 
                            name="old_parent"
                          >
                            <Input placeholder="Enter old parent" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Form>

                  {/* Divisions Section */}
                  <Card 
                    title={<span><Network className="w-5 h-5 inline mr-2" />Sales Person Divisions</span>}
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
                      dataSource={salesPersonDivisions}
                      rowKey={(_, index) => index?.toString() || '0'}
                      pagination={false}
                      locale={{ emptyText: 'No divisions added yet. Click "Add Division" to create one.' }}
                    />
                  </Card>

                  {/* Targets Section */}
                  <Card 
                    title={<span><Target className="w-5 h-5 inline mr-2" />Sales Person Targets</span>}
                    style={{ borderRadius: '12px', marginTop: '25px' }}
                    extra={
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />} 
                        onClick={handleAddTarget}
                      >
                        Add Target
                      </Button>
                    }
                  >
                    <Table 
                      columns={targetColumns} 
                      dataSource={salesPersonTargets}
                      rowKey={(_, index) => index?.toString() || '0'}
                      pagination={false}
                      scroll={{ x: 1000 }}
                      locale={{ emptyText: 'No targets added yet. Click "Add Target" to create one.' }}
                    />
                  </Card>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Quick Info Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Quick Info
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '12px' }}>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>Status:</strong>
                        <div style={{ marginTop: '4px' }}>
                          New sales person will be created as active by default
                        </div>
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>Divisions:</strong>
                        <div style={{ marginTop: '4px' }}>
                          {salesPersonDivisions.length} division(s) configured
                        </div>
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>Targets:</strong>
                        <div style={{ marginTop: '4px' }}>
                          {salesPersonTargets.length} target(s) configured
                        </div>
                      </div>
                    </div>
                  </Card>

                  {/* Required Fields Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Required Fields
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <ul style={{ paddingLeft: '20px', margin: 0 }}>
                        <li>Sales Person Name (System ID)</li>
                        <li>Sales Person Display Name</li>
                        <li>Employee Code</li>
                        <li>Department</li>
                        <li>Branch</li>
                      </ul>
                    </div>
                  </Card>

                  {/* Help Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      Fill in all required fields. You can add divisions and targets after creating the basic sales person information.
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

        {/* Success/Error Modal */}
        <Modal
          isOpen={modalConfig.isOpen}
          onClose={handleModalClose}
          type={modalConfig.type}
          title={modalConfig.title}
          message={modalConfig.message}
          confirmText="OK"
          error={modalConfig.error}
        />

        {/* Division Form Modal */}
        <FormModal     
          isOpen={isEditingDivision}
          onClose={handleCancelDivision}
          onSave={handleSaveDivision}
          title={editingDivisionIndex !== null ? 'Edit Division' : 'Add Division'}
          saveButtonText={editingDivisionIndex !== null ? 'Update Division' : 'Add Division'}
          width={600}
          loading={false}
          isDark={isDark}
        >
          <Form form={divisionForm} layout="vertical">
            <Form.Item
              label="Division"
              name="division_ref"
              rules={[{ required: true, message: 'Please select division!' }]}
            >
              <Select
                placeholder="Select division"
                showSearch
                optionFilterProp="children"
                loading={divisionsLoading}
                filterOption={(input, option) =>
                  (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
                }
              >
                {divisions.map((division: Division) => (
                  <Select.Option key={division.name} value={division.name}>
                    {division.division_name || division.name} ({division.division_code})
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label="Principle Mapping"
              name="principle_mapping"
              rules={[{ required: true, message: 'Please input principle mapping!' }]}
            >
              <Input placeholder="Enter principle mapping code" />
            </Form.Item>
          </Form>
        </FormModal>

        {/* Target Form Modal */}
        <FormModal     
          isOpen={isEditingTarget}
          onClose={handleCancelTarget}
          onSave={handleSaveTarget}
          title={editingTargetIndex !== null ? 'Edit Target' : 'Add Target'}
          saveButtonText={editingTargetIndex !== null ? 'Update Target' : 'Add Target'}
          width={700}
          loading={false}
          isDark={isDark}
        >
          <Form form={targetForm} layout="vertical">
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Item Group"
                  name="item_group"
                  tooltip="Search for item group by typing at least 2 characters"
                >
                  <AutoComplete
                    placeholder="Search item group"
                    options={itemGroupOptions}
                    value={itemGroupSearchValue}
                    onSearch={handleItemGroupSearch}
                    onChange={setItemGroupSearchValue}
                    onSelect={(value) => {
                      setItemGroupSearchValue(value);
                      targetForm.setFieldValue('item_group', value);
                    }}
                    notFoundContent={
                      itemsLoading ? (
                        <div style={{ textAlign: 'center', padding: '8px' }}>
                          <Spin size="small" />
                        </div>
                      ) : itemGroupSearchValue.length < 2 ? (
                        <div style={{ padding: '8px', color: 'var(--theme-text-secondary)' }}>
                          Type at least 2 characters to search
                        </div>
                      ) : (
                        <div style={{ padding: '8px', color: 'var(--theme-text-secondary)' }}>
                          No item groups found
                        </div>
                      )
                    }
                    filterOption={false}
                    allowClear
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Division"
                  name="division_ref"
                  rules={[{ required: true, message: 'Please select division!' }]}
                >
                  <Select
                    placeholder="Select division"
                    showSearch
                    optionFilterProp="children"
                    loading={divisionsLoading}
                    filterOption={(input, option) =>
                      (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {divisions.map((division: Division) => (
                      <Select.Option key={division.name} value={division.name}>
                        {division.division_name || division.name} ({division.division_code})
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Fiscal Year"
                  name="fiscal_year"
                  rules={[{ required: true, message: 'Please input fiscal year!' }]}
                >
                  <InputNumber 
                    placeholder="e.g., 2026" 
                    style={{ width: '100%' }}
                    min={2000}
                    max={2100}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Month"
                  name="month"
                  rules={[{ required: true, message: 'Please select month!' }]}
                >
                  <Select placeholder="Select month">
                    <Select.Option value={1}>January</Select.Option>
                    <Select.Option value={2}>February</Select.Option>
                    <Select.Option value={3}>March</Select.Option>
                    <Select.Option value={4}>April</Select.Option>
                    <Select.Option value={5}>May</Select.Option>
                    <Select.Option value={6}>June</Select.Option>
                    <Select.Option value={7}>July</Select.Option>
                    <Select.Option value={8}>August</Select.Option>
                    <Select.Option value={9}>September</Select.Option>
                    <Select.Option value={10}>October</Select.Option>
                    <Select.Option value={11}>November</Select.Option>
                    <Select.Option value={12}>December</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Target Qty"
                  name="target_qty"
                  rules={[{ required: true, message: 'Please input target quantity!' }]}
                >
                  <InputNumber 
                    placeholder="Enter target quantity" 
                    style={{ width: '100%' }}
                    min={0}
                    formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value: any) => value!.replace(/\$\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Target Amount"
                  name="target_amount"
                  rules={[{ required: true, message: 'Please input target amount!' }]}
                >
                  <InputNumber 
                    placeholder="Enter target amount" 
                    style={{ width: '100%' }}
                    min={0}
                    formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Target Distribution (%)"
                  name="target_distribution"
                  rules={[{ required: true, message: 'Please input target distribution!' }]}
                >
                  <InputNumber 
                    placeholder="Enter percentage" 
                    style={{ width: '100%' }}
                    min={0}
                    max={100}
                    formatter={value => `${value}%`}
                    parser={(value: any) => value!.replace('%', '')}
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

export default AddSalesPersonPage;