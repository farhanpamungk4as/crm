import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, FileText, MapPin, User, Download, Upload as UploadIcon } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Select, ConfigProvider, theme, Table, Space, Button, Popconfirm, InputNumber, DatePicker, Statistic, Upload } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { createPJP } from '../../store/slices/pjpSlice';
import { fetchCustomers, fetchCustomerByName } from '../../store/slices/customerSlice';
import { fetchDivisions } from '../../store/slices/divisionsSlice';
import { fetchBranches } from '../../store/slices/branchSlice';
import { fetchSalesPersons, fetchSalesPersonByName } from '../../store/slices/salesPersonSlice';
import { fetchSalesInvoices, fetchSalesInvoiceByName } from '../../store/slices/salesInvoiceSlice';
import type { PJPRequest, CustomerStop } from '../../types/pjp';
import type { Customer } from '../../types/customer';
import type { Division } from '../../types/division';
import type { Branch } from '../../types/branch';
import type { SalesPerson } from '../../types/salesPerson';
import type { SalesInvoice } from '../../types/salesInvoice';
import Modal from '../../components/Modal';
import FormModal from '../../components/FormModal';
import dayjs from 'dayjs';
import * as XLSX from 'xlsx';

const AddPJPPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { loading, error } = useAppSelector((state) => state.pjp);
  const { customers, loading: customersLoading } = useAppSelector((state) => state.customer);
  const { divisions, loading: divisionsLoading } = useAppSelector((state) => state.division);
  const { branches, loading: branchesLoading } = useAppSelector((state) => state.branch);
  const { salesPersons, loading: salesPersonsLoading } = useAppSelector((state) => state.salesPerson);
  const { salesInvoices, loading: salesInvoicesLoading } = useAppSelector((state) => state.salesInvoice);
  
  const [isSaving, setIsSaving] = useState(false);
  const [customerStops, setCustomerStops] = useState<CustomerStop[]>([]);
  
  const [isEditingStop, setIsEditingStop] = useState(false);
  const [editingStopIndex, setEditingStopIndex] = useState<number | null>(null);
  const [stopForm] = Form.useForm();

  // ✅ PJP Type state
  const [pjpType, setPjpType] = useState<'Sales' | 'Collection'>('Sales');

  // ✅ Download & Upload loading states
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);

  // Separate search states
  const [divisionSearchValue, setDivisionSearchValue] = useState('');
  const [branchSearchValue, setBranchSearchValue] = useState('');
  const [customerSearchValue, setCustomerSearchValue] = useState('');
  const [stopCustomerSearchValue, setStopCustomerSearchValue] = useState('');
  const [salesPersonSearchValue, setSalesPersonSearchValue] = useState('');
  const [salesInvoiceSearchValue, setSalesInvoiceSearchValue] = useState('');
  const [stopCustomerDivisions, setStopCustomerDivisions] = useState<any[]>([]);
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
    dispatch(fetchCustomers({ limit: 1000 }));
    dispatch(fetchBranches({ limit: 1000 }));
    dispatch(fetchDivisions({ limit: 50 }));
    dispatch(fetchSalesInvoices({ limit: 1000 }));
    // Sales persons will be fetched based on PJP type
  }, [dispatch]);

  // ✅ Fetch sales persons when PJP type changes
  useEffect(() => {
    const department = pjpType === 'Sales' ? 'Sales - UDN' : 'Kolektor - UDN';
    dispatch(fetchSalesPersons({ limit: 1000, department }));
    
    // Reset salesman selection when type changes
    form.setFieldsValue({
      salesman_ref: undefined,
      salesman_name: undefined,
      branch_ref: undefined,
      branch_name: undefined,
    });
  }, [dispatch, pjpType, form]);

  // ✅ Handle PJP Type Change
  const handlePjpTypeChange = (value: 'Sales' | 'Collection') => {
    // If changing type and there are existing customer stops, show confirmation
    if (customerStops.length > 0 && value !== pjpType) {
      // Create confirmation handler
      const confirmChange = () => {
        setPjpType(value);
        setCustomerStops([]);
        message.info(`Switched to ${value === 'Sales' ? 'Sales' : 'Collection'} mode`);
        setModalConfig(prev => ({ ...prev, isOpen: false, onConfirm: undefined }));
      };

      // Create cancel handler to reset form value
      const cancelChange = () => {
        form.setFieldsValue({ type: pjpType }); // Reset to previous value
        setModalConfig(prev => ({ ...prev, isOpen: false, onConfirm: undefined }));
      };
      
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Change PJP Type',
        message: 'Changing PJP type will clear all customer stops. Do you want to continue?',
        error: 'All current customer stops will be removed.',
        onConfirm: confirmChange,
      });

      // Override handleModalClose temporarily
      (window as any)._tempModalCancel = cancelChange;
    } else {
      // No customer stops, just change the type
      setPjpType(value);
      message.info(`Switched to ${value === 'Sales' ? 'Sales' : 'Collection'} mode`);
    }
  };

  // ✅ Download Customer Stops Template (Updated for Sales/Collector)
  const handleDownloadTemplate = () => {
    try {
      setDownloadLoading(true);
      
      const isSales = pjpType === 'Sales';
      
      // Create template data with example
      const templateData = isSales ? [
        {
          'Customer Ref': 'CUST-001',
          'Customer Name': 'Example Customer',
          'Division Ref': 'DIV-001',
          'Branch Ref': 'BR-001',
          'Address Ref': 'ADDR-001',
          'Credit Limit': 1000000,
          'Latitude': '-6.200000',
          'Longitude': '106.816666',
          'Description': 'Example description',
          'Remark': 'Example remark',
        },
      ] : [
        {
          'Sales Invoice Ref': 'SI-2024-001',
          'Customer Ref': 'Auto-filled',
          'Customer Name': 'Auto-filled',
          'Division Ref': '00000 - D00',
          'Branch Ref': 'Auto-filled',
          'Address Ref': 'Auto-filled',
          'Credit Limit': 'Auto-filled',
          'Latitude': 'Auto-filled',
          'Longitude': 'Auto-filled',
          'Posting Date': 'Auto-filled',
          'Invoice Amount': 'Auto-filled',
          'Due Date': 'Auto-filled',
          'Description': 'Example description',
          'Delivery Note ID': 'DN-001',
          'Remark': 'Example remark',
        },
      ];

      // Create worksheet
      const ws = XLSX.utils.json_to_sheet(templateData);
      
      // Set column widths
      ws['!cols'] = isSales ? [
        { wch: 15 }, { wch: 25 }, { wch: 15 }, { wch: 15 }, 
        { wch: 15 }, { wch: 15 }, { wch: 12 }, { wch: 12 },
        { wch: 30 }, { wch: 30 },
      ] : [
        { wch: 20 }, { wch: 15 }, { wch: 25 }, { wch: 15 }, 
        { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 12 }, 
        { wch: 12 }, { wch: 15 }, { wch: 15 }, { wch: 15 },
        { wch: 30 }, { wch: 20 }, { wch: 30 },
      ];

      // Create workbook
      const wb = XLSX.utils.book_new();
      const sheetName = isSales ? 'Sales Customer Stops' : 'Collection Customer Stops';
      XLSX.utils.book_append_sheet(wb, ws, sheetName);

      // Add instructions sheet
      const instructions = isSales ? [
        ['PJP Sales Customer Stops Upload Template - Instructions'],
        [''],
        ['Required Fields (marked with *):'],
        ['- Customer Ref *'],
        ['- Division Ref *'],
        ['- Branch Ref *'],
        ['- Address Ref *'],
        [''],
        ['Optional Fields:'],
        ['- Customer Name (will be auto-filled if available)'],
        ['- Credit Limit'],
        ['- Latitude (auto-filled from customer data)'],
        ['- Longitude (auto-filled from customer data)'],
        ['- Description'],
        ['- Remark'],
        [''],
        ['Notes:'],
        ['1. Do not delete the header row'],
        ['2. Keep the column names exactly as shown'],
        ['3. Fill in at least the required fields'],
        ['4. For Sales PJP, you select customers manually'],
      ] : [
        ['PJP Collection Customer Stops Upload Template - Instructions'],
        [''],
        ['Required Fields (marked with *):'],
        ['- Sales Invoice Ref * (This is the ONLY field you need to fill)'],
        [''],
        ['Auto-filled Fields (DO NOT EDIT):'],
        ['- Customer Ref (auto-filled from invoice)'],
        ['- Customer Name (auto-filled from invoice)'],
        ['- Division Ref (auto-filled as "00000 - D00")'],
        ['- Branch Ref (auto-filled from invoice)'],
        ['- Address Ref (auto-filled from customer)'],
        ['- Credit Limit (auto-filled from customer)'],
        ['- Latitude (auto-filled from customer)'],
        ['- Longitude (auto-filled from customer)'],
        ['- Posting Date (auto-filled from invoice)'],
        ['- Invoice Amount (auto-filled from invoice)'],
        ['- Due Date (auto-filled from invoice)'],
        [''],
        ['Optional Fields:'],
        ['- Description'],
        ['- Delivery Note ID'],
        ['- Remark'],
        [''],
        ['Notes:'],
        ['1. Do not delete the header row'],
        ['2. For Collection PJP, ONLY fill Sales Invoice Ref'],
        ['3. All other fields will be auto-populated from the invoice'],
        ['4. Division is always "00000 - D00" for collection'],
      ];

      const wsInstructions = XLSX.utils.aoa_to_sheet(instructions);
      wsInstructions['!cols'] = [{ wch: 60 }];
      XLSX.utils.book_append_sheet(wb, wsInstructions, 'Instructions');

      // Generate file name with timestamp
      const typeLabel = isSales ? 'Sales' : 'Collection';
      const fileName = `PJP_${typeLabel}_Customer_Stops_Template_${dayjs().format('YYYYMMDD_HHmmss')}.xlsx`;

      // Download file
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

  // ✅ Download Current Customer Stops List
  const handleDownloadCurrentList = () => {
    try {
      setDownloadLoading(true);

      if (customerStops.length === 0) {
        message.warning('No customer stops to download');
        return;
      }

      const isSales = pjpType === 'Sales';

      // Transform data for export
      const exportData = customerStops.map(stop => {
        const baseData = {
          'Customer Ref': stop.customer_ref,
          'Customer Name': stop.customer_name,
          'Division Ref': stop.division_ref,
          'Branch Ref': stop.branch_ref,
          'Address Ref': stop.address_ref,
          'Credit Limit': stop.credit_limit,
          'Latitude': stop.latitude,
          'Longitude': stop.longitude,
          'Description': stop.description || '',
          'Remark': stop.remark || '',
        };

        if (!isSales) {
          return {
            'Sales Invoice Ref': stop.sales_invoice_ref || '',
            ...baseData,
            'Posting Date': stop.posting_date || '',
            'Invoice Amount': stop.invoice_amount || 0,
            'Due Date': stop.due_date || '',
            'Delivery Note ID': stop.delivery_note_id || '',
          };
        }

        return baseData;
      });

      // Create worksheet
      const ws = XLSX.utils.json_to_sheet(exportData);
      
      // Set column widths
      ws['!cols'] = isSales ? [
        { wch: 15 }, { wch: 25 }, { wch: 15 }, { wch: 15 }, 
        { wch: 15 }, { wch: 15 }, { wch: 12 }, { wch: 12 },
        { wch: 30 }, { wch: 30 },
      ] : [
        { wch: 20 }, { wch: 15 }, { wch: 25 }, { wch: 15 }, 
        { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 12 }, 
        { wch: 12 }, { wch: 15 }, { wch: 15 }, { wch: 15 },
        { wch: 30 }, { wch: 20 }, { wch: 30 },
      ];

      // Create workbook
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Customer Stops');

      // Generate file name
      const pjpName = form.getFieldValue('name') || 'Draft';
      const typeLabel = isSales ? 'Sales' : 'Collection';
      const fileName = `PJP_${typeLabel}_${pjpName}_Customer_Stops_${dayjs().format('YYYYMMDD_HHmmss')}.xlsx`;

      // Download file
      XLSX.writeFile(wb, fileName);

      message.success(`Downloaded ${customerStops.length} customer stop(s)`);
      console.log('✅ Customer stops downloaded:', fileName);
    } catch (error) {
      console.error('Error downloading customer stops:', error);
      message.error('Failed to download customer stops');
    } finally {
      setDownloadLoading(false);
    }
  };

  // Bulk delete handler
const handleBulkDelete = () => {
  if (selectedRowKeys.length === 0) {
    message.warning('Please select at least one customer stop to delete');
    return;
  }
  
  // selectedRowKeys berisi index sebagai number
  const indicesToDelete = selectedRowKeys.map(key => Number(key));
  
  // Sort descending agar delete dari index terbesar dulu
  indicesToDelete.sort((a, b) => b - a);
  
  let newStops = [...customerStops];
  indicesToDelete.forEach(index => {
    newStops.splice(index, 1);
  });
  
  const deletedCount = selectedRowKeys.length;
  setCustomerStops(newStops);
  setSelectedRowKeys([]);
  message.success(`${deletedCount} customer stop(s) deleted successfully`);
};

// Row selection config
const rowSelection = {
  selectedRowKeys,
  onChange: (newSelectedRowKeys: React.Key[]) => {
    setSelectedRowKeys(newSelectedRowKeys);
  },
};

  // ✅ Upload Customer Stops from Excel (Updated for Sales/Collector)
  const handleUploadFile = async (file: File) => {
    try {
      setUploadLoading(true);
      message.loading({ content: 'Processing file...', key: 'upload' });

      const isSales = pjpType === 'Sales';

      // Read file
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      
      // Get first sheet
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      
      // Convert to JSON
      const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet);

      if (jsonData.length === 0) {
        message.error({ content: 'File is empty', key: 'upload' });
        return;
      }

      // Validate and transform data
      const validStops: CustomerStop[] = [];
      const errors: string[] = [];

      for (let i = 0; i < jsonData.length; i++) {
        const row = jsonData[i];
        const rowNum = i + 2;

        if (isSales) {
          // ✅ SALES MODE: Manual customer selection
          if (!row['Customer Ref']) {
            errors.push(`Row ${rowNum}: Customer Ref is required`);
            continue;
          }
          if (!row['Division Ref']) {
            errors.push(`Row ${rowNum}: Division Ref is required`);
            continue;
          }
          if (!row['Branch Ref']) {
            errors.push(`Row ${rowNum}: Branch Ref is required`);
            continue;
          }
          if (!row['Address Ref']) {
            errors.push(`Row ${rowNum}: Address Ref is required`);
            continue;
          }

          const stop: CustomerStop = {
            pjp_ref: form.getFieldValue('name') || '',
            customer_ref: String(row['Customer Ref']).trim(),
            customer_name: row['Customer Name'] ? String(row['Customer Name']).trim() : '',
            division_ref: String(row['Division Ref']).trim(),
            branch_ref: String(row['Branch Ref']).trim(),
            address_ref: String(row['Address Ref']).trim(),
            credit_limit: row['Credit Limit'] ? Number(row['Credit Limit']) : 0,
            latitude: row['Latitude'] ? String(row['Latitude']).trim() : '',
            longitude: row['Longitude'] ? String(row['Longitude']).trim() : '',
            sales_invoice_ref: '',
            posting_date: '',
            invoice_amount: 0,
            due_date: '',
            description: row['Description'] ? String(row['Description']).trim() : '',
            delivery_note_id: '',
            remark: row['Remark'] ? String(row['Remark']).trim() : '',
            outstanding_amount: 0
          };

          validStops.push(stop);
        } else {
          // ✅ COLLECTOR MODE: Auto-fill from Sales Invoice
          if (!row['Sales Invoice Ref']) {
            errors.push(`Row ${rowNum}: Sales Invoice Ref is required for Collection`);
            continue;
          }

          try {
            // Fetch sales invoice details
            const invoiceRef = String(row['Sales Invoice Ref']).trim();
            const invoice = await dispatch(fetchSalesInvoiceByName(invoiceRef)).unwrap();

            if (!invoice) {
              errors.push(`Row ${rowNum}: Sales Invoice "${invoiceRef}" not found`);
              continue;
            }

            // Fetch customer details
            const customer = await dispatch(fetchCustomerByName(invoice.customer)).unwrap();

            if (!customer) {
              errors.push(`Row ${rowNum}: Customer "${invoice.customer}" not found`);
              continue;
            }

            const stop: CustomerStop = {
              pjp_ref: form.getFieldValue('name') || '',
              customer_ref: invoice.customer,
              customer_name: invoice.customer_name,
              division_ref: '', // ✅ Always this for collector
              branch_ref: invoice.branch,
              address_ref: customer.address_ref || '',
              credit_limit: customer.credit_limit || 0,
              latitude: customer.latitude || '',
              longitude: customer.longitude || '',
              sales_invoice_ref: invoice.name,
             posting_date: invoice.posting_date 
                 ? dayjs(invoice.posting_date).format('YYYY-MM-DD')
                 : '',
               invoice_amount: invoice.grand_total || 0,
               // ✅ FORMAT: Convert ke YYYY-MM-DD jika ada
               due_date: invoice.due_date 
                 ? dayjs(invoice.due_date).format('YYYY-MM-DD')
                 : '', 
              description: row['Description'] ? String(row['Description']).trim() : '',
              delivery_note_id: row['Delivery Note ID'] ? String(row['Delivery Note ID']).trim() : '',
              remark: row['Remark'] ? String(row['Remark']).trim() : '',
              outstanding_amount:  invoice.outstanding_amount || 0
            };

            validStops.push(stop);
          } catch (err: any) {
            errors.push(`Row ${rowNum}: Failed to fetch data - ${err.message}`);
            continue;
          }
        }
      }

      // Show errors if any
   // Show errors if any
if (errors.length > 0) {
  message.error({
    content: `Failed to process ${errors.length} row(s). Check console for details.`,
    key: 'upload',
    duration: 5,
  });
  console.error('❌ Upload errors:', errors);
  
  // Still add valid stops (REPLACE mode)
  if (validStops.length > 0) {
    setCustomerStops(validStops); // Replace, bukan append
    setSelectedRowKeys([]); // Clear selection
    message.success(`Successfully replaced with ${validStops.length} customer stop(s)`);
  }
} else {
  // All rows valid (REPLACE mode)
  setCustomerStops(validStops); // Replace, bukan append
  setSelectedRowKeys([]); // Clear selection
  message.success({
    content: `Successfully replaced with ${validStops.length} customer stop(s)`,
    key: 'upload',
    duration: 3,
  });
}

      console.log('✅ Uploaded customer stops:', validStops);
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

  // ✅ Upload props configuration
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

  // Search handlers
  const handleDivisionSearch = (value: string) => {
    setDivisionSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchDivisions({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchDivisions({ limit: 50 }));
    }
  };

  const handleBranchSearch = (value: string) => {
    setBranchSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchBranches({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchBranches({ limit: 1000 }));
    }
  };

  const handleCustomerSearch = (value: string) => {
    setCustomerSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchCustomers({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchCustomers({ limit: 1000 }));
    }
  };

  const handleStopCustomerSearch = (value: string) => {
    setStopCustomerSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchCustomers({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchCustomers({ limit: 1000 }));
    }
  };

  const handleSalesPersonSearch = (value: string) => {
    setSalesPersonSearchValue(value);
    const department = pjpType === 'Sales' ? 'Sales - UDN' : 'Kolektor - UDN';
    if (value && value.length >= 2) {
      dispatch(fetchSalesPersons({ limit: 50, name: value}));
    } else if (!value) {
      dispatch(fetchSalesPersons({ limit: 1000 }));
    }
  };

  const handleSalesInvoiceSearch = (value: string) => {
    setSalesInvoiceSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchSalesInvoices({ limit: 50, search: value }));
    } else if (!value) {
      dispatch(fetchSalesInvoices({ limit: 1000 }));
    }
  };

  useEffect(() => {
    form.setFieldsValue({
      date: dayjs(),
      type: 'Sales',
      appending_status: 'pending',
    });
  }, [form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      
      if (customerStops.length === 0) {
        message.error('Please add at least one customer stop');
        return;
      }
      
      setIsSaving(true);
      
      const payload: Partial<PJPRequest> = {
        name: values.name,
        salesman_ref: values.salesman_ref,
        salesman_name: values.salesman_name,
        branch_ref: values.branch_ref,
        branch_name: values.branch_name,
        date: values.date ? dayjs(values.date).format('YYYY-MM-DD') : '',
        type: values.type,
        appending_status: values.appending_status,
        customer_stop: customerStops,
      };
      
      await dispatch(createPJP(payload)).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'PJP Created Successfully',
        message: `PJP "${values.name}" has been created successfully.`,
        payload: JSON.stringify(payload, null, 2),
      });
      
      message.success('PJP created successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Creation Failed',
        message: 'Failed to create PJP data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during creation.',
      });
      message.error(err?.message || 'Failed to create PJP');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/pjp/pjp-list');
  };

  const handleModalClose = () => {
    // Check if there's a temporary cancel handler (for type change)
    if ((window as any)._tempModalCancel) {
      (window as any)._tempModalCancel();
      (window as any)._tempModalCancel = undefined;
      return;
    }

    setModalConfig(prev => ({ ...prev, isOpen: false, onConfirm: undefined }));
    if (modalConfig.type === 'success') {
      window.location.reload();
    }
  };

  // ✅ Handle Sales Person Change - Auto-fill branch
  const handleSalesPersonChange = async (salesPersonName: string) => {
    try {
      message.loading({ content: 'Loading salesman details...', key: 'salesPersonLoad' });
      
      const salesPerson = await dispatch(fetchSalesPersonByName(salesPersonName)).unwrap();
      console.log(salesPerson.branch_code)
      
      if (salesPerson) {
        // ✅ Fetch branch by code to get branch details
        const branchResponse = await dispatch(fetchBranches({ 
          limit: 1, 
          code: salesPerson.branch_code 
        })).unwrap();
        
        const branch = branchResponse?.data?.[0] 
        
        form.setFieldsValue({
          salesman_ref: salesPerson.name,
          salesman_name: salesPerson.sales_person,
          branch_ref: branch.name,
        });
        
        message.success({ 
          content: 'Salesman and branch details loaded successfully', 
          key: 'salesPersonLoad',
          duration: 2
        });
      }
    } catch (error: any) {
      console.error('Error fetching sales person details:', error);
      message.error({ 
        content: 'Failed to load salesman details', 
        key: 'salesPersonLoad',
        duration: 3
      });
    }
  };

  const handleBranchChange = (branchCode: string) => {
    const branch = branches.find((b: Branch) => b.code === branchCode);
    if (branch) {
      form.setFieldsValue({
        branch_name: branch.name,
      });
    }
  };

  const handleAddStop = () => {
    stopForm.resetFields();
    
    const isSales = pjpType === 'Sales';
    
    if (isSales) {
      stopForm.setFieldsValue({
        credit_limit: 0,
        invoice_amount: 0,
        longitude: '',
        latitude: '',
      });
    } else {
      // Collector mode - set division automatically
      stopForm.setFieldsValue({
        credit_limit: 0,
        invoice_amount: 0,
        longitude: '',
        latitude: '',
      });
    }
    
    setEditingStopIndex(null);
    setIsEditingStop(true);
    setStopCustomerSearchValue('');
    setSalesInvoiceSearchValue('');
    setStopCustomerDivisions([]);
    
    if (isSales) {
      dispatch(fetchCustomers({ limit: 10 }));
    } else {
      dispatch(fetchSalesInvoices({ limit: 10 }));
    }
  };

  const handleEditStop = (index: number) => {
    const stop = customerStops[index];
    stopForm.setFieldsValue({
      ...stop,
      posting_date: stop.posting_date ? dayjs(stop.posting_date) : null,
      due_date: stop.due_date ? dayjs(stop.due_date) : null,
    });
    setEditingStopIndex(index);
    setIsEditingStop(true);
    
    if (pjpType === 'Sales' && stop.customer_ref) {
      handleCustomerStopSelect(stop.customer_ref);
    } else if (pjpType === 'Collection' && stop.sales_invoice_ref) {
      handleSalesInvoiceSelect(stop.sales_invoice_ref);
    }
  };

  const handleDeleteStop = (index: number) => {
    const newStops = customerStops.filter((_, i) => i !== index);
    setCustomerStops(newStops);
    message.success('Customer stop deleted successfully');
  };

  // ✅ Handle Sales Invoice Selection (for Collector)
  // ✅ Handle Sales Invoice Selection (for Collector) - Updated with error handling
const handleSalesInvoiceSelect = async (invoiceRef: string) => {
  try {
    message.loading({ content: 'Loading invoice details...', key: 'invoiceLoad' });
    
    const invoice = await dispatch(fetchSalesInvoiceByName(invoiceRef)).unwrap();

    if (!invoice) {
      message.error({ 
        content: 'Sales invoice not found', 
        key: 'invoiceLoad',
        duration: 3
      });
      return;
    }

    // Fetch customer details with error handling
    try {
      const customerDetail = await dispatch(fetchCustomerByName(invoice.customer)).unwrap();

      if (!customerDetail) {
        // Show error modal when customer not found
        setModalConfig({
          isOpen: true,
          type: 'error',
          title: 'Customer Not Found',
          message: `Customer "${invoice.customer}" from invoice "${invoiceRef}" is not found in the system.`,
          error: 'Please check if the customer exists in the customer master data.',
        });
        
        message.error({ 
          content: 'Customer not found', 
          key: 'invoiceLoad',
          duration: 3
        });
        
        // Clear the sales invoice selection
        stopForm.setFieldsValue({
          sales_invoice_ref: undefined,
        });
        return;
      }

      // Success - fill the form
      stopForm.setFieldsValue({
        customer_ref: invoice.customer,
        customer_name: invoice.customer_name,
        division_ref: '', // ✅ Always this for collector
        branch_ref: invoice.branch,
        address_ref: customerDetail.address_ref || '',
        credit_limit: customerDetail.credit_limit || 0,
        latitude: customerDetail.latitude || '',
        longitude: customerDetail.longitude || '',
        posting_date: invoice.posting_date ? dayjs(invoice.posting_date) : null,
        invoice_amount: invoice.grand_total || 0,
        due_date: invoice.due_date ? dayjs(invoice.due_date) : null,
        delivery_note_id: invoice.delivery_note_reference || 0,
        outstanding_amount: invoice.outstanding_amount || 0,
      });

      message.success({ 
        content: 'Invoice and customer details loaded successfully', 
        key: 'invoiceLoad',
        duration: 2
      });
    } catch (customerError: any) {
      // Handle customer fetch error
      const backendError = customerError?.response?.data || customerError;
      
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Failed to Load Customer',
        message: `Unable to load customer "${invoice.customer}" for invoice "${invoiceRef}".`,
        error: backendError?.error || backendError?.message || 'Customer data could not be retrieved from the system.',
      });
      
      message.error({ 
        content: 'Failed to load customer details', 
        key: 'invoiceLoad',
        duration: 3
      });
      
      // Clear the sales invoice selection
      stopForm.setFieldsValue({
        sales_invoice_ref: undefined,
      });
    }
  } catch (error: any) {
    console.error('Error fetching invoice details:', error);
    
    const backendError = error?.response?.data || error;
    
    setModalConfig({
      isOpen: true,
      type: 'error',
      title: 'Failed to Load Invoice',
      message: `Unable to load invoice "${invoiceRef}".`,
      error: backendError?.error || backendError?.message || 'Invoice data could not be retrieved from the system.',
    });
    
    message.error({ 
      content: 'Failed to load invoice details', 
      key: 'invoiceLoad',
      duration: 3
    });
  }
};

const filterSalesInvoicesForCollector = (invoices: any[]) => {
  return invoices.filter((invoice) => {
    const invoiceName = invoice.name || '';
    // Ambil 2 karakter pertama
    const prefix = invoiceName.substring(0, 2).toUpperCase();
    // Hanya tampilkan jika prefix = "IN"
    return prefix === 'IN';
  });
};

  // ✅ Handle Customer Selection (for Sales)
  const handleCustomerStopSelect = async (customerRef: string) => {
    try {
      message.loading({ content: 'Loading customer details...', key: 'customerLoad' });
      
      const customerDetail = await dispatch(fetchCustomerByName(customerRef)).unwrap();

      if (customerDetail) {
        let divisions = customerDetail.divisions;
        if (typeof divisions === 'string') {
          try {
            divisions = JSON.parse(divisions);
          } catch (e) {
            divisions = [];
          }
        }

        setStopCustomerDivisions(Array.isArray(divisions) ? divisions : []);

        stopForm.setFieldsValue({
          customer_name: customerDetail.customer,
          address_ref: customerDetail.address_ref || '',
          latitude: customerDetail.latitude || '',
          longitude: customerDetail.longitude || '',
        });

        message.success({ 
          content: 'Customer details loaded successfully', 
          key: 'customerLoad',
          duration: 2
        });
      }
    } catch (error: any) {
      console.error('Error fetching customer details:', error);
      message.error({ 
        content: 'Failed to load customer details', 
        key: 'customerLoad',
        duration: 3
      });
      setStopCustomerDivisions([]);
    }
  };

  const handleStopDivisionChange = (divisionCode: string) => {
    const customerDivision = stopCustomerDivisions.find(
      (d: any) => d.division_ref === divisionCode
    );

    if (customerDivision) {
      stopForm.setFieldsValue({
        division_ref: customerDivision.division_ref,
      });
      message.success('Division selected from customer data');
    } else {
      const division = divisions.find((d: Division) => d.division_code === divisionCode);
      if (division) {
        stopForm.setFieldsValue({
          division_ref: divisionCode,
        });
      }
    }
  };

  const handleStopBranchChange = (branchCode: string) => {
    const branch = branches.find((b: Branch) => b.code === branchCode);
    if (branch) {
      stopForm.setFieldsValue({
        branch_ref: branchCode,
      });
    }
  };

  const handleSaveStop = async () => {
    try {
      const values = await stopForm.validateFields();
      
      const stopData: CustomerStop = {
        pjp_ref: form.getFieldValue('name') || '',
        customer_ref: values.customer_ref,
        customer_name: values.customer_name,
        division_ref: values.division_ref,
        branch_ref: values.branch_ref,
        address_ref: values.address_ref,
        credit_limit: values.credit_limit || 0,
        longitude: values.longitude || '',
        latitude: values.latitude || '',
        sales_invoice_ref: values.sales_invoice_ref || '',
        posting_date: values.posting_date ? dayjs(values.posting_date).format('YYYY-MM-DD') : '',
        invoice_amount: values.invoice_amount || 0,
        due_date: values.due_date ? dayjs(values.due_date).format('YYYY-MM-DD') : '',
        description: values.description || '',
        delivery_note_id: values.delivery_note_id || '',
        remark: values.remark || '',
        outstanding_amount:  values.outstanding_amount || 0
      };
      
      if (editingStopIndex !== null) {
        const newStops = [...customerStops];
        newStops[editingStopIndex] = stopData;
        setCustomerStops(newStops);
        message.success('Customer stop updated successfully');
      } else {
        setCustomerStops([...customerStops, stopData]);
        message.success('Customer stop added successfully');
      }
      
      setIsEditingStop(false);
      stopForm.resetFields();
      setEditingStopIndex(null);
      setStopCustomerDivisions([]);
      setSelectedRowKeys([]); // Tambahkan ini
    } catch (error) {
      console.error('Validation error:', error);
    }
  };

  const handleCancelStop = () => {
    setIsEditingStop(false);
    stopForm.resetFields();
    setEditingStopIndex(null);
    setStopCustomerDivisions([]);
  };

  // ✅ Updated columns to show/hide Sales Invoice based on type
  const stopColumns = [
    ...(pjpType === 'Collection' ? [{
      title: 'Sales Invoice',
      dataIndex: 'sales_invoice_ref',
      key: 'sales_invoice_ref',
    }] : []),
    {
      title: 'Customer',
      dataIndex: 'customer_name',
      key: 'customer_name',
    },
    {
      title: 'Division',
      dataIndex: 'division_ref',
      key: 'division_ref',
    },
    {
      title: 'Branch',
      dataIndex: 'branch_ref',
      key: 'branch_ref',
    },
    {
      title: 'Address',
      dataIndex: 'address_ref',
      key: 'address_ref',
    },
    {
      title: 'Location',
      key: 'location',
      render: (_: any, record: CustomerStop) => (
        <span>{record.latitude && record.longitude ? `${record.latitude}, ${record.longitude}` : '-'}</span>
      ),
    },
    ...(pjpType === 'Collection' ? [{
      title: 'Invoice Amount',
      dataIndex: 'invoice_amount',
      key: 'invoice_amount',
      render: (value: number) => `Rp ${value?.toLocaleString('id-ID') || 0}`,
    }] : []),
    {
      title: 'Credit Limit',
      dataIndex: 'credit_limit',
      key: 'credit_limit',
      render: (value: number) => `Rp ${value?.toLocaleString('id-ID') || 0}`,
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, __: any, index: number) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => handleEditStop(index)}
            size="small"
          />
          <Popconfirm
            title="Delete customer stop"
            description="Are you sure to delete this customer stop?"
            onConfirm={() => handleDeleteStop(index)}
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

  const isSales = pjpType === 'Sales';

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
                        Add New PJP
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Create a new PJP (Plan Journey Plan) with customer stops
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
                      {isSaving ? 'Creating...' : 'Create PJP'}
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
                      title={<span><FileText className="w-5 h-5 inline mr-2" />Basic Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="PJP Name"
                            name="name"
                          >
                            <Input placeholder="Auto Generated" size="large" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Date"
                            name="date"
                            rules={[{ required: true, message: 'Please select date!' }]}
                          >
                            <DatePicker style={{ width: '100%' }} size="large" format="DD/MM/YYYY" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Type" 
                            name="type"
                            rules={[{ required: true, message: 'Please select type!' }]}
                            tooltip="Sales: Manual customer selection | Collection: Auto-fill from invoice"
                          >
                            <Select 
                              placeholder="Select type" 
                              size="large"
                              onChange={handlePjpTypeChange}
                            >
                              <Select.Option value="Sales">Sales</Select.Option>
                              <Select.Option value="Collection">Collection</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Salesman & Branch Information */}
                    <Card 
                      title={<span><User className="w-5 h-5 inline mr-2" />Salesman & Branch Information</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Salesman"
                            name="salesman_ref"
                            rules={[{ required: true, message: 'Please select salesman!' }]}
                            tooltip={`Filtered by department: ${pjpType === 'Sales' ? 'Sales - UDN' : 'Kolektor - UDN'}`}
                          >
                            <Select
                              placeholder="Select salesman"
                              size="large"
                              showSearch
                              optionFilterProp="children"
                              loading={salesPersonsLoading}
                              onChange={handleSalesPersonChange}
                              onSearch={handleSalesPersonSearch}
                              filterOption={false}
                              notFoundContent={salesPersonsLoading ? <Spin size="small" /> : 'No salesman found'}
                            >
                              {salesPersons.map((sp: SalesPerson) => (
                                <Select.Option key={sp.name} value={sp.name}>
                                  {sp.sales_person} ({sp.name}) - {sp.department}
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Salesman Name"
                            name="salesman_name"
                            tooltip="Auto-filled from salesman selection"
                          >
                            <Input placeholder="Auto-filled salesman name" size="large" disabled />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Branch" 
                            name="branch_ref"
                            rules={[{ required: true, message: 'Please select branch!' }]}
                            tooltip="Auto-filled from salesman's branch"
                          >
                            <Input placeholder="Auto-filled from salesman" size="large" disabled />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* ✅ Customer Stops Section */}
                    <Card 
                      title={
                        <span>
                          <MapPin className="w-5 h-5 inline mr-2" />
                          Customer Stops {isSales ? '(Sales Mode)' : '(Collection Mode)'}
                        </span>
                      }
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                      extra={
                       <Space>
      {/* Bulk Delete Button - tampil jika ada yang diselect */}
      {selectedRowKeys.length > 0 && (
        <Popconfirm
          title="Delete selected customer stops"
          description={`Are you sure to delete ${selectedRowKeys.length} selected customer stop(s)?`}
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
      
      {customerStops.length > 0 && (
        <Button
          icon={<Download className="w-4 h-4" />}
          onClick={handleDownloadCurrentList}
          loading={downloadLoading}
        >
          Download List ({customerStops.length})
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
        onClick={handleAddStop}
      >
        Add Customer Stop
      </Button>
    </Space>
                      }
                    >
                      <Table 
                      rowSelection={rowSelection}
                        columns={stopColumns} 
                        dataSource={customerStops}
                        rowKey={(_, index) => index?.toString() || '0'}
                        pagination={false}
                        locale={{ 
                          emptyText: isSales 
                            ? 'No customer stops added yet. Click "Add Customer Stop" to create one or upload from Excel.' 
                            : 'No collection stops added yet. Select sales invoices to create stops or upload from Excel.'
                        }}
                        scroll={{ x: 'max-content' }}
                      />
                    </Card>
                  </Form>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Summary
                    </h3>
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Total Customer Stops</span>}
                      value={customerStops.length}
                      valueStyle={{ color: 'var(--theme-emerald-500)', fontSize: '24px', fontWeight: 600 }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>PJP Type</span>}
                      value={isSales ? 'Sales' : 'Collection'}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                      style={{ marginTop: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Department</span>}
                      value={isSales ? 'Sales - UDN' : 'Kolektor - UDN'}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '14px' }}
                      style={{ marginTop: '16px' }}
                    />
                  </Card>

                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Details
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Customer Stops:</strong> {customerStops.length}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Salesman:</strong> {form.getFieldValue('salesman_name') || 'Not selected'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Branch:</strong> {form.getFieldValue('branch_name') || 'Not selected'}
                      </div>
                      <div>
                        <strong>Date:</strong> {form.getFieldValue('date') ? dayjs(form.getFieldValue('date')).format('DD/MM/YYYY') : 'Not selected'}
                      </div>
                    </div>
                  </Card>

                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      {isSales ? 'Sales Mode' : 'Collection Mode'}
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      {isSales ? (
                        <>
                          <p style={{ marginBottom: '8px' }}>
                            <strong>Sales Mode:</strong> Manually select customers and their details.
                          </p>
                          <ol style={{ paddingLeft: '20px', margin: 0 }}>
                            <li>Select salesman (Sales - UDN)</li>
                            <li>Branch auto-filled</li>
                            <li>Add customer stops</li>
                          </ol>
                        </>
                    ) : (
                        <>
                          <p style={{ marginBottom: '8px' }}>
                            <strong>Collection Mode:</strong> Auto-fill from sales invoice.
                          </p>
                          <ol style={{ paddingLeft: '20px', margin: 0 }}>
                            <li>Select collector (Kolektor - UDN)</li>
                            <li>Branch auto-filled</li>
                            <li>Select invoices to collect</li>
                          </ol>
                        </>
                      )}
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

        {/* ✅ Customer Stop Form Modal - Updated for Sales/Collector */}
        <FormModal     
          isOpen={isEditingStop}
          onClose={handleCancelStop}
          onSave={handleSaveStop}
          title={editingStopIndex !== null ? 'Edit Customer Stop' : `Add Customer Stop (${isSales ? 'Sales' : 'Collection'})`}
          saveButtonText={editingStopIndex !== null ? 'Update Stop' : 'Add Stop'}
          width={900}
          loading={false}
          isDark={isDark}
        >
          <Form form={stopForm} layout="vertical">
            {/* ✅ COLLECTOR MODE: Sales Invoice Selection */}
            {!isSales && (
              <Row gutter={16}>
                <Col span={24}>
                  <Form.Item
                    label="Sales Invoice"
                    name="sales_invoice_ref"
                    rules={[{ required: true, message: 'Please select sales invoice!' }]}
                    tooltip="Select invoice to auto-fill customer details"
                  >
                    <Select
                      placeholder="Select sales invoice"
                      showSearch
                      optionFilterProp="children"
                      loading={salesInvoicesLoading}
                      onChange={handleSalesInvoiceSelect}
                      onSearch={handleSalesInvoiceSearch}
                      filterOption={false}
                      notFoundContent={salesInvoicesLoading ? <Spin size="small" /> : 'No invoices found'}
                    >
                      {salesInvoices.map((invoice: SalesInvoice) => (
                        <Select.Option key={invoice.name} value={invoice.name}>
                          {invoice.name} - {invoice.delivery_note_reference ?? "NO PI"} (Rp {invoice.grand_total?.toLocaleString('id-ID')})
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
            )}

            {/* ✅ SALES MODE: Customer Selection */}
            {isSales && (
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="Customer"
                    name="customer_ref"
                    rules={[{ required: true, message: 'Please select customer!' }]}
                  >
                    <Select
                      placeholder="Select customer"
                      showSearch
                      optionFilterProp="children"
                      loading={customersLoading}
                      onChange={handleCustomerStopSelect}
                      onSearch={handleStopCustomerSearch}
                      filterOption={false}
                      notFoundContent={customersLoading ? <Spin size="small" /> : 'No customers found'}
                    >
                      {customers.map((customer: Customer) => (
                        <Select.Option key={customer.name} value={customer.name}>
                          {customer.customer} ({customer.name})
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="Customer Name"
                    name="customer_name"
                    tooltip="Auto-filled from customer selection"
                  >
                    <Input placeholder="Auto-filled customer name" disabled />
                  </Form.Item>
                </Col>
              </Row>
            )}

            {/* ✅ COLLECTOR MODE: Auto-filled Customer Info */}
            {!isSales && (
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="Customer Ref"
                    name="customer_ref"
                    tooltip="Auto-filled from invoice"
                  >
                    <Input placeholder="Auto-filled from invoice" disabled />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="Customer Name"
                    name="customer_name"
                    tooltip="Auto-filled from invoice"
                  >
                    <Input placeholder="Auto-filled from invoice" disabled />
                  </Form.Item>
                </Col>
              </Row>
            )}

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item 
                  label="Division" 
                  name="division_ref"
                  tooltip={!isSales ? 'Always "00000 - D00" for Collection' : (stopCustomerDivisions.length > 0 ? 'Divisions from selected customer' : 'All available divisions')}
                >
                  <Select 
                    placeholder="Select division" 
                    size="large"
                    showSearch
                    optionFilterProp="children"
                    loading={divisionsLoading}
                    onChange={handleStopDivisionChange}
                    onSearch={handleDivisionSearch}
                    filterOption={false}
                    disabled={!isSales || !stopForm.getFieldValue('customer_ref')}
                  >
                    {!isSales ? (
                      <Select.Option value="">- (Collection)</Select.Option>
                    ) : stopCustomerDivisions.length > 0 ? (
                      stopCustomerDivisions.map((div: any, index: number) => (
                        <Select.Option key={`customer-div-${index}`} value={div.division_ref}>
                          {div.division_ref} (From Customer)
                        </Select.Option>
                      ))
                    ) : (
                      divisions.map((division: Division) => (
                        <Select.Option key={division.division_code} value={division.division_code}>
                          {division.division_name || division.name} ({division.division_code})
                        </Select.Option>
                      ))
                    )}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item 
                  label="Branch" 
                  name="branch_ref"
                  rules={[{ required: true, message: 'Please select branch!' }]}
                  tooltip={!isSales ? 'Auto-filled from invoice' : undefined}
                >
                  <Select 
                    placeholder="Select branch" 
                    size="large"
                    showSearch
                    optionFilterProp="children"
                    loading={branchesLoading}
                    onChange={handleStopBranchChange}
                    onSearch={handleBranchSearch}
                    filterOption={false}
                    disabled={!isSales}
                  >
                    {branches.map((branch: Branch) => (
                      <Select.Option key={branch.code} value={branch.code}>
                        {branch.name} ({branch.code})
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Address Reference"
                  name="address_ref"
                  rules={[{ required: true, message: 'Please input address reference!' }]}
                  tooltip="Auto-filled from customer selection"
                >
                  <Input placeholder="Auto-filled from customer" disabled />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Credit Limit"
                  name="credit_limit"
                  tooltip={!isSales ? 'Auto-filled from customer' : 'Optional'}
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                    formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value:  any)  => value!.replace(/Rp\s?|(,*)/g, '')}
                    disabled={!isSales}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Latitude"
                  name="latitude"
                  tooltip="Auto-filled from customer data"
                >
                  <Input placeholder="Auto-filled (e.g., -6.200000)" disabled />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Longitude"
                  name="longitude"
                  tooltip="Auto-filled from customer data"
                >
                  <Input placeholder="Auto-filled (e.g., 106.816666)" disabled />
                </Form.Item>
              </Col>
            </Row>

            {/* ✅ Show these fields ONLY for Collector */}
            {!isSales && (
              <>
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      label="Posting Date"
                      name="posting_date"
                      tooltip="Auto-filled from invoice"
                    >
                      <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" disabled />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      label="Invoice Amount"
                      name="invoice_amount"
                      tooltip="Auto-filled from invoice"
                    >
                      <InputNumber 
                        placeholder="0" 
                        min={0}
                        style={{ width: '100%' }}
                        formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        parser={(value:  any)  => value!.replace(/Rp\s?|(,*)/g, '')}
                        disabled
                      />
                    </Form.Item>
                      <Form.Item
                                          label="Outstanding Amount"
                                          name="outstanding_amount"
                                          tooltip="Auto-filled from invoice"
                                        >
                                          <InputNumber
                                            placeholder="0"
                                            min={0}
                                            style={{ width: '100%' }}
                                            formatter={(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                            parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, '')}
                            
                                          />
                                        </Form.Item>
                  </Col>
                </Row>

                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      label="Due Date"
                      name="due_date"
                      tooltip="Auto-filled from invoice"
                    >
                      <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" disabled />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      label="Delivery Note ID"
                      name="delivery_note_id"
                    >
                      <Input placeholder="Enter delivery note ID" />
                    </Form.Item>
                  </Col>
                </Row>
              </>
            )}

            <Row gutter={16}>
              <Col span={24}>
                <Form.Item
                  label="Description"
                  name="description"
                >
                  <Input.TextArea rows={2} placeholder="Enter description (optional)" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={24}>
                <Form.Item
                  label="Remark"
                  name="remark"
                >
                  <Input.TextArea rows={2} placeholder="Enter remark (optional)" />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </FormModal>
      </div>
    </ConfigProvider>
  );
};

export default AddPJPPage;