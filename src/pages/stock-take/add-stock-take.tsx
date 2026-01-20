// pages/StockTake/AddStockTake.tsx

import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, FileText, Package, Download, Upload as UploadIcon } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Select, ConfigProvider, theme, Table, Space, Button, Popconfirm, InputNumber, DatePicker, Statistic, Upload } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { createStockTake } from '../../store/slices/stockTakeSlice';
import { fetchDivisions } from '../../store/slices/divisionsSlice';
import { fetchItems, fetchItemByName } from '../../store/slices/itemSlice';
import type { StockTakeRequest, StockTakeDetail } from '../../types/stockTake';
import type { Division } from '../../types/division';
import type { Item } from '../../types/item';
import Modal from '../../components/Modal';
import FormModal from '../../components/FormModal';
import dayjs from 'dayjs';
import * as XLSX from 'xlsx';

const AddStockTakePage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { loading, error } = useAppSelector((state) => state.stockTake);
  const { divisions, loading: divisionsLoading } = useAppSelector((state) => state.division);
  const { items, loading: itemsLoading } = useAppSelector((state) => state.item);
  
  const [isSaving, setIsSaving] = useState(false);
  const [details, setDetails] = useState<StockTakeDetail[]>([]);
  
  const [isEditingDetail, setIsEditingDetail] = useState(false);
  const [editingDetailIndex, setEditingDetailIndex] = useState<number | null>(null);
  const [detailForm] = Form.useForm();

  const [downloadLoading, setDownloadLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);

  const [divisionSearchValue, setDivisionSearchValue] = useState('');
  const [itemSearchValue, setItemSearchValue] = useState('');
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
    error?: string;
    payload?: string;
    onConfirm?: () => void;
  }>({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    error: '',
    payload: undefined,
    onConfirm: undefined,
  });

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
    dispatch(fetchDivisions({ limit: 50 }));
    dispatch(fetchItems({ limit: 10 }));
  }, [dispatch]);

  const handleDivisionSearch = (value: string) => {
    setDivisionSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchDivisions({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchDivisions({ limit: 50 }));
    }
  };

  const handleItemSearch = (value: string) => {
    setItemSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchItems({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchItems({ limit: 10 }));
    }
  };

  useEffect(() => {
    form.setFieldsValue({
      transaction_date: dayjs(),
    });
  }, [form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleDownloadTemplate = () => {
    try {
      setDownloadLoading(true);
      
      const templateData = [
        {
          'Item Ref': 'ITEM-001',
          'UOM': 'PCS',
          'Physical Count': 10,
          'Remarks': 'Example remarks (optional)',
        },
      ];

      const ws = XLSX.utils.json_to_sheet(templateData);
      
      ws['!cols'] = [
        { wch: 20 }, { wch: 10 }, { wch: 15 }, { wch: 30 },
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Stock Take Details');

      const instructions = [
        ['Stock Take Details Upload Template - Instructions'],
        [''],
        ['Required Fields (marked with *):'],
        ['- Item Ref *'],
        ['- UOM *'],
        ['- Physical Count *'],
        [''],
        ['Optional Fields:'],
        ['- Remarks'],
        [''],
        ['Notes:'],
        ['1. Do not delete the header row'],
        ['2. Keep the column names exactly as shown'],
        ['3. Fill in at least the required fields'],
        ['4. System qty and variance will be calculated automatically'],
      ];

      const wsInstructions = XLSX.utils.aoa_to_sheet(instructions);
      wsInstructions['!cols'] = [{ wch: 60 }];
      XLSX.utils.book_append_sheet(wb, wsInstructions, 'Instructions');

      const fileName = `StockTake_Details_Template_${dayjs().format('YYYYMMDD_HHmmss')}.xlsx`;

      XLSX.writeFile(wb, fileName);

      message.success('Template downloaded successfully');
      console.log('✅ Template downloaded:', fileName);
    } catch (error) {
      console.error('Error downloading template:', error);
      message.error('Failed to download template');
    } finally {
      setDownloadLoading(false);
    }
  };

  const handleDownloadCurrentList = () => {
    try {
      setDownloadLoading(true);

      if (details.length === 0) {
        message.warning('No details to download');
        return;
      }

      const exportData = details.map(detail => ({
        'Item Ref': detail.item_ref,
        'Item Name': detail.item_name || '',
        'UOM': detail.uom,
        'System Qty': detail.system_qty || 0,
        'Physical Count': detail.physical_count,
        'Variance Qty': detail.variance_qty || 0,
        'Remarks': detail.remarks || '',
      }));

      const ws = XLSX.utils.json_to_sheet(exportData);
      
      ws['!cols'] = [
        { wch: 20 }, { wch: 30 }, { wch: 10 }, { wch: 12 },
        { wch: 15 }, { wch: 12 }, { wch: 30 },
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Stock Take Details');

      const stockTakeName = form.getFieldValue('name') || 'Draft';
      const fileName = `StockTake_${stockTakeName}_Details_${dayjs().format('YYYYMMDD_HHmmss')}.xlsx`;

      XLSX.writeFile(wb, fileName);

      message.success(`Downloaded ${details.length} detail(s)`);
      console.log('✅ Details downloaded:', fileName);
    } catch (error) {
      console.error('Error downloading details:', error);
      message.error('Failed to download details');
    } finally {
      setDownloadLoading(false);
    }
  };

  const handleBulkDelete = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('Please select at least one detail to delete');
      return;
    }
    
    const indicesToDelete = selectedRowKeys.map(key => Number(key));
    indicesToDelete.sort((a, b) => b - a);
    
    let newDetails = [...details];
    indicesToDelete.forEach(index => {
      newDetails.splice(index, 1);
    });
    
    const deletedCount = selectedRowKeys.length;
    setDetails(newDetails);
    setSelectedRowKeys([]);
    message.success(`${deletedCount} detail(s) deleted successfully`);
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
  };

  const handleUploadFile = async (file: File) => {
    try {
      setUploadLoading(true);
      message.loading({ content: 'Processing file...', key: 'upload' });

      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      
      const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet);

      if (jsonData.length === 0) {
        message.error({ content: 'File is empty', key: 'upload' });
        return;
      }

      const validDetails: StockTakeDetail[] = [];
      const errors: string[] = [];

      for (let i = 0; i < jsonData.length; i++) {
        const row = jsonData[i];
        const rowNum = i + 2;

        if (!row['Item Ref']) {
          errors.push(`Row ${rowNum}: Item Ref is required`);
          continue;
        }
        if (!row['UOM']) {
          errors.push(`Row ${rowNum}: UOM is required`);
          continue;
        }
        if (row['Physical Count'] === undefined || row['Physical Count'] === null) {
          errors.push(`Row ${rowNum}: Physical Count is required`);
          continue;
        }

        const detail: StockTakeDetail = {
          item_ref: String(row['Item Ref']).trim(),
          item_name: row['Item Name'] ? String(row['Item Name']).trim() : '',
          uom: String(row['UOM']).trim(),
          system_qty: row['System Qty'] ? Number(row['System Qty']) : 0,
          physical_count: Number(row['Physical Count']),
          variance_qty: row['Variance Qty'] ? Number(row['Variance Qty']) : 0,
          remarks: row['Remarks'] ? String(row['Remarks']).trim() : '',
        };

        validDetails.push(detail);
      }

      if (errors.length > 0) {
        message.error({
          content: `Failed to process ${errors.length} row(s). Check console for details.`,
          key: 'upload',
          duration: 5,
        });
        console.error('❌ Upload errors:', errors);
        
        if (validDetails.length > 0) {
          setDetails(validDetails);
          setSelectedRowKeys([]);
          message.success(`Successfully replaced with ${validDetails.length} detail(s)`);
        }
      } else {
        setDetails(validDetails);
        setSelectedRowKeys([]);
        message.success({
          content: `Successfully replaced with ${validDetails.length} detail(s)`,
          key: 'upload',
          duration: 3,
        });
      }

      console.log('✅ Uploaded details:', validDetails);
    } catch (error: any) {
      console.error('Error uploading file:', error);
      message.error({
        content: error?.message || 'Failed to upload file',
        key: 'upload',
        duration: 5,
      });
    } finally {
      setUploadLoading(false);
    }
  };

  const uploadProps: UploadProps = {
    name: 'file',
    accept: '.xlsx,.xls',
    beforeUpload: (file) => {
      const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');
      if (!isExcel) {
        message.error('Please upload Excel file (.xlsx or .xls)');
        return Upload.LIST_IGNORE;
      }

      const isLt10M = file.size / 1024 / 1024 < 10;
      if (!isLt10M) {
        message.error('File must be smaller than 10MB!');
        return Upload.LIST_IGNORE;
      }

      handleUploadFile(file);
      return false;
    },
    showUploadList: false,
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      
      if (details.length === 0) {
        message.error('Please add at least one item detail');
        return;
      }
      
      setIsSaving(true);
      
      const payload: Partial<StockTakeRequest> = {
        name: values.name,
        division_ref: values.division_ref,
        warehouse: values.warehouse,
        transaction_date: values.transaction_date ? dayjs(values.transaction_date).format('YYYY-MM-DD') : '',
        remarks: values.remarks,
        details: details,
      };
      
      await dispatch(createStockTake(payload)).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Stock Take Created Successfully',
        message: `Stock Take "${values.name || 'New'}" has been created successfully.`,
        payload: JSON.stringify(payload, null, 2),
      });
      
      message.success('Stock Take created successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Creation Failed',
        message: 'Failed to create Stock Take data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during creation.',
      });
      message.error(err?.message || 'Failed to create Stock Take');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/stock-take/stock-take-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false, onConfirm: undefined }));
    if (modalConfig.type === 'success') {
      window.location.reload();
    }
  };

  const handleAddDetail = () => {
    detailForm.resetFields();
    detailForm.setFieldsValue({
      system_qty: 0,
      physical_count: 0,
      variance_qty: 0,
      qty_lvl_1: 0,
      qty_lvl_3: 0,
      conv_lvl_1: 1,
      conv_lvl_3: 0,
      uom_lvl_1: '',
      uom_lvl_3: '',
    });
    
    setEditingDetailIndex(null);
    setIsEditingDetail(true);
    setItemSearchValue('');
    dispatch(fetchItems({ limit: 10 }));
  };

  const handleEditDetail = (index: number) => {
    const detail = details[index];
    detailForm.setFieldsValue({
      ...detail,
    });
    setEditingDetailIndex(index);
    setIsEditingDetail(true);
  };

  const handleDeleteDetail = (index: number) => {
    const newDetails = details.filter((_, i) => i !== index);
    setDetails(newDetails);
    message.success('Detail deleted successfully');
  };

  // Handle item selection and auto-fill
  const handleItemSelect = async (itemName: string) => {
    try {
      message.loading({ content: 'Loading item details...', key: 'itemLoad' });

      const item = await dispatch(fetchItemByName(itemName)).unwrap();

      message.success({
        content: 'Item loaded successfully',
        key: 'itemLoad',
        duration: 2,
      });

      if (item) {
        detailForm.setFieldsValue({
          item_name: item.item_name,
          item_ref: item.item_code,
        });

        console.log('Item loaded:', {
          item_code: item.item_code,
          item_name: item.item_name,
        });
      }
    } catch (error: any) {
      console.error('Error fetching item details:', error);
      message.error({
        content: error?.message || 'Failed to load item details',
        key: 'itemLoad',
        duration: 3,
      });
    }
  };

  // Handle quantity level changes (level 1 or 3)
  const handleQtyLevelChange = (value: number | null, level: number) => {
    if (value === null || value === undefined) {
      value = 0;
    }

    const conv_lvl_1 = detailForm.getFieldValue('conv_lvl_1') || 1;
    const conv_lvl_3 = detailForm.getFieldValue('conv_lvl_3') || 0;

    const uom_lvl_3 = detailForm.getFieldValue('uom_lvl_3');

    // Validasi level 3
    if (level === 3) {
      if (!uom_lvl_3 || conv_lvl_3 <= 0) {
        message.warning('Level 3 tidak tersedia atau tidak memiliki UOM/conversion factor yang valid');
        detailForm.setFieldsValue({ qty_lvl_3: 0 });
        return;
      }
    }

    // Get qty levels
    let qty_lvl_1 = level === 1 ? value : detailForm.getFieldValue('qty_lvl_1') || 0;
    let qty_lvl_3 = level === 3 ? value : detailForm.getFieldValue('qty_lvl_3') || 0;

    // Calculate total physical count
    const totalFromLevel1 = qty_lvl_1 * conv_lvl_1;
    const totalFromLevel3 = qty_lvl_3 * conv_lvl_3;
    const totalPhysicalCount = totalFromLevel1 + totalFromLevel3;

    // Calculate variance
    const systemQty = detailForm.getFieldValue('system_qty') || 0;
    const variance = totalPhysicalCount - systemQty;

    // Update form
    detailForm.setFieldsValue({
      physical_count: totalPhysicalCount,
      variance_qty: variance,
    });

    console.log('Qty level changed:', {
      level,
      inputValue: value,
      qty_lvl_1,
      qty_lvl_3,
      totalFromLevel1,
      totalFromLevel3,
      totalPhysicalCount,
      systemQty,
      variance,
      conversions: { conv_lvl_1, conv_lvl_3 },
    });
  };

  const handleSaveDetail = async () => {
    try {
      const values = await detailForm.validateFields();
      
      // Build final UOM from user input (simplified - only send what backend needs)
      const finalUom = values.uom_lvl_1 || values.uom || 'PCS';
      
      const detailData: StockTakeDetail = {
        item_ref: values.item_ref,
        item_name: values.item_name || '',
        uom: finalUom, // ✅ Single UOM untuk backend
        system_qty: values.system_qty || 0,
        physical_count: values.physical_count,
        variance_qty: values.variance_qty || 0,
        remarks: values.remarks || '',
      };
      
      if (editingDetailIndex !== null) {
        const newDetails = [...details];
        newDetails[editingDetailIndex] = detailData;
        setDetails(newDetails);
        message.success('Detail updated successfully');
      } else {
        setDetails([...details, detailData]);
        message.success('Detail added successfully');
      }
      
      setIsEditingDetail(false);
      detailForm.resetFields();
      setEditingDetailIndex(null);
      setSelectedRowKeys([]);
    } catch (error) {
      console.error('Validation error:', error);
    }
  };

  const handleCancelDetail = () => {
    setIsEditingDetail(false);
    detailForm.resetFields();
    setEditingDetailIndex(null);
  };

  const detailColumns = [
    {
      title: 'Item Ref',
      dataIndex: 'item_ref',
      key: 'item_ref',
      width: '20%',
    },
    {
      title: 'Item Name',
      dataIndex: 'item_name',
      key: 'item_name',
      width: '25%',
    },
    {
      title: 'UOM',
      dataIndex: 'uom',
      key: 'uom',
      width: '10%',
    },
    {
      title: 'System Qty',
      dataIndex: 'system_qty',
      key: 'system_qty',
      width: '12%',
      render: (value: number) => value?.toLocaleString() || 0,
    },
    {
      title: 'Physical Count',
      dataIndex: 'physical_count',
      key: 'physical_count',
      width: '12%',
      render: (value: number) => value?.toLocaleString() || 0,
    },
    {
      title: 'Variance',
      dataIndex: 'variance_qty',
      key: 'variance_qty',
      width: '12%',
      render: (value: number) => {
        const color = value > 0 ? 'var(--theme-emerald-500)' : value < 0 ? 'var(--theme-red-500)' : 'var(--theme-text-secondary)';
        return (
          <span style={{ color, fontWeight: 500 }}>
            {value > 0 ? '+' : ''}{value?.toLocaleString() || 0}
          </span>
        );
      },
    },
    {
      title: 'Action',
      key: 'action',
      width: '9%',
      render: (_: any, __: any, index: number) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => handleEditDetail(index)}
            size="small"
          />
          <Popconfirm
            title="Delete detail"
            description="Are you sure to delete this detail?"
            onConfirm={() => handleDeleteDetail(index)}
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

  const totalSystemQty = details.reduce((sum, d) => sum + (d.system_qty || 0), 0);
  const totalPhysicalQty = details.reduce((sum, d) => sum + (d.physical_count || 0), 0);
  const totalVariance = totalPhysicalQty - totalSystemQty;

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
                        Add New Stock Take
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Create a new stock take with item details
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
                      {isSaving ? 'Creating...' : 'Create Stock Take'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ padding: '24px' }}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '4fr 1fr',
                gap: '24px',
                width: '100%',
                margin: '0 auto'
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <Form form={form} layout="vertical">
                    <Card 
                      title={<span><FileText className="w-5 h-5 inline mr-2" />Basic Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Stock Take Name"
                            name="name"
                          >
                            <Input placeholder="Auto Generated" size="large" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Transaction Date"
                            name="transaction_date"
                            rules={[{ required: true, message: 'Please select transaction date!' }]}
                          >
                            <DatePicker style={{ width: '100%' }} size="large" format="DD/MM/YYYY" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Division" 
                            name="division_ref"
                          >
                            <Select 
                              placeholder="Select division (optional)" 
                              size="large"
                              showSearch
                              optionFilterProp="children"
                              loading={divisionsLoading}
                              onSearch={handleDivisionSearch}
                              filterOption={false}
                              allowClear
                            >
                              {divisions.map((division: Division) => (
                                <Select.Option key={division.division_code} value={division.division_code}>
                                  {division.division_name || division.name} ({division.division_code})
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Warehouse" 
                            name="warehouse"
                            rules={[{ required: true, message: 'Please input warehouse!' }]}
                          >
                            <Input placeholder="Enter warehouse code" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item
                            label="Remarks"
                            name="remarks"
                          >
                            <Input.TextArea rows={3} placeholder="Enter remarks (optional)" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    <Card 
                      title={
                        <span>
                          <Package className="w-5 h-5 inline mr-2" />
                          Stock Take Details
                        </span>
                      }
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                      extra={
                        <Space>
                          {selectedRowKeys.length > 0 && (
                            <Popconfirm
                              title="Delete selected details"
                              description={`Are you sure to delete ${selectedRowKeys.length} selected detail(s)?`}
                              onConfirm={handleBulkDelete}
                              okText="Yes"
                              cancelText="No"
                              okButtonProps={{ danger: true }}
                            >
                              <Button danger icon={<DeleteOutlined />}>
                                Delete Selected ({selectedRowKeys.length})
                              </Button>
                            </Popconfirm>
                          )}
                          
                          <Button
                            icon={<Download className="w-4 h-4" />}
                            onClick={handleDownloadTemplate}
                            loading={downloadLoading}
                          >
                            Download Template
                          </Button>
                          
                          {details.length > 0 && (
                            <Button
                              icon={<Download className="w-4 h-4" />}
                              onClick={handleDownloadCurrentList}
                              loading={downloadLoading}
                            >
                              Download List ({details.length})
                            </Button>
                          )}
                          
                          <Upload {...uploadProps}>
                            <Button
                              icon={<UploadIcon className="w-4 h-4" />}
                              loading={uploadLoading}
                            >
                              Upload Excel (Replace)
                            </Button>
                          </Upload>
                          
                          <Button 
                            type="primary" 
                            icon={<PlusOutlined />} 
                            onClick={handleAddDetail}
                          >
                            Add Detail
                          </Button>
                        </Space>
                      }
                    >
                      <Table 
                        rowSelection={rowSelection}
                        columns={detailColumns} 
                        dataSource={details}
                        rowKey={(_, index) => index?.toString() || '0'}
                        pagination={false}
                        locale={{ 
                          emptyText: 'No details added yet. Click "Add Detail" to create one or upload from Excel.'
                        }}
                        scroll={{ x: 'max-content' }}
                      />
                    </Card>
                  </Form>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Summary
                    </h3>
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Total Items</span>}
                      value={details.length}
                      valueStyle={{ color: 'var(--theme-emerald-500)', fontSize: '24px', fontWeight: 600 }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>System Qty</span>}
                      value={totalSystemQty.toLocaleString()}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                      style={{ marginTop: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Physical Qty</span>}
                      value={totalPhysicalQty.toLocaleString()}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                      style={{ marginTop: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Variance</span>}
                      value={totalVariance.toLocaleString()}
                      valueStyle={{ 
                        color: totalVariance > 0 ? 'var(--theme-emerald-500)' : totalVariance < 0 ? 'var(--theme-red-500)' : 'var(--theme-text-secondary)', 
                        fontSize: '16px',
                        fontWeight: 600
                      }}
                      prefix={totalVariance > 0 ? '+' : ''}
                      style={{ marginTop: '16px' }}
                    />
                  </Card>

                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Details
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Total Items:</strong> {details.length}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Warehouse:</strong> {form.getFieldValue('warehouse') || 'Not entered'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Division:</strong> {form.getFieldValue('division_ref') || 'Not selected'}
                      </div>
                      <div>
                        <strong>Date:</strong> {form.getFieldValue('transaction_date') ? dayjs(form.getFieldValue('transaction_date')).format('DD/MM/YYYY') : 'Not selected'}
                      </div>
                    </div>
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
          payload={modalConfig.payload}
          onConfirm={modalConfig.onConfirm}
        />

        <FormModal     
          isOpen={isEditingDetail}
          onClose={handleCancelDetail}
          onSave={handleSaveDetail}
          title={editingDetailIndex !== null ? 'Edit Stock Take Detail' : 'Add Stock Take Detail'}
          saveButtonText={editingDetailIndex !== null ? 'Update Detail' : 'Add Detail'}
          width={900}
          loading={false}
          isDark={isDark}
        >
          <Form form={detailForm} layout="vertical">
            {/* ===== ITEM SELECTION ===== */}
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Item"
                  name="item_name"
                  rules={[{ required: true, message: 'Please select item!' }]}
                >
                  <Select
                    placeholder="Select item"
                    showSearch
                    optionFilterProp="children"
                    loading={itemsLoading}
                    onChange={handleItemSelect}
                    onSearch={handleItemSearch}
                    filterOption={false}
                    notFoundContent={itemsLoading ? <Spin size="small" /> : 'No items found'}
                  >
                    {items.map((item: Item) => (
                      <Select.Option key={item.name} value={item.name}>
                        {item.item_name} ({item.item_code})
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item 
                  label="Item Ref" 
                  name="item_ref"
                  rules={[{ required: true, message: 'Item ref is required!' }]}
                >
                  <Input placeholder="Item ref (auto-filled)" disabled />
                </Form.Item>
              </Col>
            </Row>

            {/* ===== SYSTEM QTY ===== */}
            <Row gutter={16}>
              <Col span={24}>
                <Form.Item
                  label="System Qty"
                  name="system_qty"
                  tooltip="Current system quantity (optional)"
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
            </Row>

            {/* ===== LEVEL 3 - TERTIARY (TOP) ===== */}
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Qty Level 3 (Tertiary)"
                  name="qty_lvl_3"
                  tooltip="Enter quantity in tertiary unit (e.g., Box)"
                >
                  <InputNumber
                    placeholder="0"
                    min={0}
                    style={{ width: '100%' }}
                    onChange={(value) => handleQtyLevelChange(value, 3)}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="Conv Level 3"
                  name="conv_lvl_3"
                  tooltip="Conversion factor for level 3 (e.g., 1 Box = 12 PCS)"
                >
                  <InputNumber
                    placeholder="0"
                    min={0}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="UOM Level 3"
                  name="uom_lvl_3"
                  tooltip="Unit of measure for level 3 (e.g., BOX, CARTON)"
                >
                  <Input placeholder="e.g., BOX, CARTON" />
                </Form.Item>
              </Col>
            </Row>

            {/* ===== LEVEL 1 - BASE UNIT (BOTTOM) ===== */}
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Qty Level 1 (Base)"
                  name="qty_lvl_1"
                  tooltip="Enter quantity in base unit (e.g., PCS)"
                  rules={[
                    {
                      validator: async (_, value) => {
                        const qty3 = detailForm.getFieldValue('qty_lvl_3') || 0;
                        if (!value && !qty3) {
                          return Promise.reject('Please enter quantity in at least one level');
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber
                    placeholder="0"
                    min={0}
                    style={{ width: '100%' }}
                    onChange={(value) => handleQtyLevelChange(value, 1)}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="Conv Level 1"
                  name="conv_lvl_1"
                  tooltip="Conversion factor (base = 1)"
                >
                  <InputNumber
                    placeholder="1"
                    min={0}
                    style={{ width: '100%' }}
                    disabled
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="UOM Level 1 (Base)"
                  name="uom_lvl_1"
                  tooltip="Base unit of measure (e.g., PCS, KG)"
                  rules={[{ required: true, message: 'Base UOM is required!' }]}
                >
                  <Input placeholder="e.g., PCS, KG, LITER" />
                </Form.Item>
              </Col>
            </Row>

            {/* ===== PHYSICAL COUNT & VARIANCE (READ ONLY) ===== */}
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Physical Count"
                  name="physical_count"
                  rules={[{ required: true, message: 'Physical count is required!' }]}
                  tooltip="Auto-calculated from qty levels, or enter manually"
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Variance Qty"
                  name="variance_qty"
                  tooltip="Auto-calculated (Physical - System)"
                >
                  <InputNumber 
                    placeholder="0" 
                    style={{ width: '100%' }}
                    disabled
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={24}>
                <Form.Item
                  label="Remarks"
                  name="remarks"
                >
                  <Input.TextArea rows={2} placeholder="Enter remarks (optional)" />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </FormModal>
      </div>
    </ConfigProvider>
  );
};

export default AddStockTakePage;