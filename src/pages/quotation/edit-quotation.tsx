import React, { useState, useEffect, useRef } from 'react';
import { message, Spin, Form, Input, Row, Col, Card, Select, ConfigProvider,  theme, Table, Space, Button, Popconfirm, InputNumber, DatePicker, Statistic, Switch, type MenuProps  } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined,ReloadOutlined, CopyOutlined, SearchOutlined } from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchQuotationByName, clearSelectedQuotation, updateQuotation, submitQuotation,createQuotation, partialProceedQuotation } from '../../store/slices/quotationSlice';
import { fetchCustomers,fetchCustomerByName } from '../../store/slices/customerSlice';
import { fetchSalesTaxesAndCharges } from '../../store/slices/salesTaxesAndChargesSlice';
import { fetchDivisions } from '../../store/slices/divisionsSlice';
import { fetchBranches } from '../../store/slices/branchSlice';
import { fetchItems, fetchItemByName } from '../../store/slices/itemSlice';
import type { QuotationRequest, QuotationItem, QuotationPromotion } from '../../types/quotation';
import type { Customer } from '../../types/customer';
import type { Division } from '../../types/division';
import type { Branch } from '../../types/branch';
import type { Item } from '../../types/item';
import Modal from '../../components/Modal';
import FormModal from '../../components/FormModal';
import EditableTableClickToEdit from '../../components/Editabletableadvanced';
import dayjs from 'dayjs';
import { fetchPJPs } from "../../store/slices/pjpSlice";
import { fetchAddresses } from "../../store/slices/addressSlice";
import type { PJP } from "../../types/pjp";
import type { Address } from "../../types/address";
import { fetchItemPrices, fetchItemPriceByName, getItemPriceRate } from "../../store/slices/itemPriceSlice";
import type { ItemPrice } from "../../types/itemPrice";
import ActionDropdown from '../../components/ActionDropdown';
import { fetchComments, createComment } from '../../store/slices/commentSlice';
import type { Comment, CommentRequest } from '../../types/comment';
import { MessageOutlined } from '@ant-design/icons';
import { PrinterOutlined } from '@ant-design/icons';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import { ArrowLeft, Save, X, FileText, ShoppingCart, Tag, DollarSign, CheckCircle } from 'lucide-react';


const EditQuotationPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const numericId = Number(id);
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { selectedQuotation, loading, error } = useAppSelector((state: any) => state.quotation);
  const { customers, loading: customersLoading } = useAppSelector((state) => state.customer);
  const { divisions, loading: divisionsLoading } = useAppSelector((state) => state.division);
  const { branches, loading: branchesLoading } = useAppSelector((state) => state.branch);
  const { items, loading: itemsLoading } = useAppSelector((state) => state.item);
  const { salesTaxesAndCharges, loading: salesTaxLoading } = useAppSelector((state) => state.salesTaxesAndCharges);
  const { pjps, loading: pjpsLoading } = useAppSelector(
  (state) => state.pjp
);
const { itemPrices, loading: itemPricesLoading, rateLoading  } = useAppSelector(
  (state) => state.itemPrice
);
const { addresses, loading: addressesLoading } = useAppSelector(
  (state) => state.address
);
  const [ isSubmitted, setIsSubmitted] = useState(false);
  const [selectedPromotionKeys, setSelectedPromotionKeys] = useState<React.Key[]>([]);
  const [customerDivisions, setCustomerDivisions] = useState<any[]>([]);

  
  const [isSaving, setIsSaving] = useState(false);
  const [quotationItems, setQuotationItems] = useState<QuotationItem[]>([]);
  const [promotions, setPromotions] = useState<QuotationPromotion[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [isEditingItem, setIsEditingItem] = useState(false);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [itemForm] = Form.useForm();
  
  const [isEditingPromotion, setIsEditingPromotion] = useState(false);
  const [editingPromotionIndex, setEditingPromotionIndex] = useState<number | null>(null);
  const [promotionForm] = Form.useForm();

  const [itemSearchValue, setItemSearchValue] = useState('');
  const [divisionSearchValue, setDivisionSearchValue] = useState('');
  const [branchSearchValue, setBranchSearchValue] = useState('');
  const [customerSearchValue, setCustomerSearchValue] = useState('');
  const [salesTaxSearchValue, setSalesTaxSearchValue] = useState('');
  const [pjpSearchValue, setPjpSearchValue] = useState("");
  const [addressSearchValue, setAddressSearchValue] = useState("");
  const [itemPriceSearchValue, setItemPriceSearchValue] = useState("");
  const [isDuplicateMode, setIsDuplicateMode] = useState(false);
  const [originalQuotationName, setOriginalQuotationName] = useState('');
  const [promotionResult, setPromotionResult] = useState("");

  const { comments, loading: commentsLoading } = useAppSelector((state) => state.comment);
const [commentForm] = Form.useForm();
const [isAddingComment, setIsAddingComment] = useState(false);
   
const [isPromoSyncPending, setIsPromoSyncPending] = useState(false);
const [hasItemChanged, setHasItemChanged] = useState(false);

const [itemSearchFilter, setItemSearchFilter] = useState({
  itemRef: '',
  itemName: ''
});

  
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

  const [isDark, setIsDark] = useState(false);

  // ✅ FETCH DATA ON MOUNT
  useEffect(() => {
    dispatch(fetchCustomers({ limit: 1000 }));
    dispatch(fetchBranches({ limit: 1000 }));
    dispatch(fetchDivisions({ limit: 50 }));
    dispatch(fetchItems({ limit: 10 }));
    dispatch(fetchSalesTaxesAndCharges({ limit: 50 }));
    dispatch(fetchPJPs({ limit: 100 })); // Tambahkan ini
    dispatch(fetchAddresses({ limit: 100 })); // Tambahkan ini
  }, [dispatch]);

  // ✅ FETCH QUOTATION DATA
  useEffect(() => {
    if (numericId) {
      dispatch(fetchQuotationByName(numericId));
    }
    return () => {
      dispatch(clearSelectedQuotation());
    };
  }, [numericId, dispatch]);

  // ✅ CHECK DOCUMENT STATUS
  useEffect(() => {
    const docstatus = form.getFieldValue('docstatus_id');
    setIsSubmitted(docstatus === 1);
  }, [form]);

  

  

  // ✅ SET FORM VALUES FROM QUOTATION DATA
  useEffect(() => {
    if (selectedQuotation && salesTaxesAndCharges.length > 0) {
      const promotionResults = selectedQuotation.promotion_results;
    let promotionResultsString = '';
    
    if (typeof promotionResults === 'string') {
      promotionResultsString = promotionResults;
    } else if (promotionResults && typeof promotionResults === 'object') {
      promotionResultsString = JSON.stringify(promotionResults, null, 2);
    }

      form.setFieldsValue({
        name: selectedQuotation.name || '',
        customer_ref: selectedQuotation.customer_ref || '',
        customer_name: selectedQuotation.customer_name || '',
        transaction_date: selectedQuotation.transaction_date ? dayjs(selectedQuotation.transaction_date) : null,
        valid_till: selectedQuotation.valid_till ? dayjs(selectedQuotation.valid_till) : null,
        branch_ref: selectedQuotation.branch_ref || '',
        branch_name: selectedQuotation.branch_name || '',
        branch_code: selectedQuotation.branch_code || '',
        branch_warehouse: selectedQuotation.branch_warehouse || '',
        division_ref: selectedQuotation.division_ref || '',
        division_name: selectedQuotation.division_name || '',
        division_code: selectedQuotation.division_code || '',
        branch_and_division_code: selectedQuotation.branch_and_division_code || '',
        sales_person_ref: selectedQuotation.sales_person_ref || '',
        sales_person_code: selectedQuotation.sales_person_code || '',
        price_list_ref: selectedQuotation.price_list_ref || '',
        price_list_code: selectedQuotation.price_list_code || '',
        customer_po_number: selectedQuotation.customer_po_number || '',
        sfa_reference_number: selectedQuotation.sfa_reference_number || '',
        sales_taxes_and_charges_ref: selectedQuotation.sales_taxes_and_charges_ref || '',
        sales_taxes_and_charges_code: selectedQuotation.sales_taxes_and_charges_code || '',
        sales_taxes_and_charges_rate: selectedQuotation.sales_taxes_and_charges_rate || 0,
        apply_additional_discount_on: 'Net Total',
        discount_percentage: selectedQuotation.discount_percentage || 0,
        discount_amount: selectedQuotation.discount_amount || 0,
        address_ref: selectedQuotation.address_ref || '',
        address_code: selectedQuotation.address_code || '',
        sales_order_id:selectedQuotation.sales_order_id,
        pjp_id: selectedQuotation.pjp_id || 0,
        is_promotion_calculated_manually: selectedQuotation.is_promotion_calculated_manually || 0,
        sync_status: selectedQuotation.sync_status , 
      stock_status: selectedQuotation.stock_status ,
      sales_order_status: selectedQuotation.sales_order_status , // ✅ TAMBAH field baru
        customer_service_level: selectedQuotation.customer_service_level || 0,
        docstatus_id: selectedQuotation.docstatus_id || 0,
        total_quantity: selectedQuotation?.total_quantity || 0,
  total: selectedQuotation?.total || 0,
  total_taxes_and_charges: selectedQuotation?.total_taxes_and_charges || 0,
  total_amount_after_discount: selectedQuotation?.total_amount_after_discount || 0,
  grand_total: selectedQuotation?.grand_total || 0,
  grand_total_after_discount: selectedQuotation?.grand_total_after_discount || 0,
  promo_sync_status: selectedQuotation.promo_sync_status || '',
      promotion_results: promotionResultsString,
        
      });

      console.log("✅ Form values set from selectedQuotation:", { ...form.getFieldsValue() });

      if (selectedQuotation.items && Array.isArray(selectedQuotation.items)) {
        setQuotationItems(selectedQuotation.items);
      }
      
      if (selectedQuotation.promotions && Array.isArray(selectedQuotation.promotions)) {
        setPromotions(selectedQuotation.promotions);
      }
    }
  }, [selectedQuotation, salesTaxesAndCharges, form]);


  // ✅ FETCH COMMENTS
useEffect(() => {
  if (selectedQuotation?.name) {
    dispatch(fetchComments({
      entity_type: 'Quotation',
      entity_ref: selectedQuotation.name,
    }));
  }
}, [selectedQuotation?.name, dispatch]);




const watchedCustomerRef = Form.useWatch("customer_ref", form);

// flag biar "init edit page" ga berulang-ulang
const didInitCustomerDivision = useRef(false);

// ✅ TAMBAHKAN handler baru untuk Transaction Date 
const handleTransactionDateChange = (date: any) => {
  if (!date) return;
  
  const validTill = form.getFieldValue('valid_till');
  if (!validTill) return; // Kalau valid till belum diisi, skip validasi
  
  const transactionDate = dayjs(date).startOf('day');
  const validTillDate = dayjs(validTill).startOf('day');
  const tomorrow = transactionDate.add(1, 'day');
  const yesterday = transactionDate.subtract(1, 'day');
  const twoDaysAgo = transactionDate.subtract(2, 'day');
  
  // ❌ VALIDASI 1: Transaction date tidak boleh sama dengan Valid Till
  if (transactionDate.isSame(validTillDate, 'day')) {
    setModalConfig({
      isOpen: true,
      type: 'error',
      title: 'Invalid Transaction Date',
      message: 'Transaction Date cannot be the same as Valid Till.',
      error: `Transaction Date: ${transactionDate.format('DD/MM/YYYY')}\nValid Till: ${validTillDate.format('DD/MM/YYYY')}\n\nTransaction Date and Valid Till must be different dates.`,
    });
    return;
  }
  
  // ❌ VALIDASI 2: Transaction date tidak boleh lebih dari Valid Till
  if (transactionDate.isAfter(validTillDate)) {
    setModalConfig({
      isOpen: true,
      type: 'error',
      title: 'Invalid Transaction Date',
      message: 'Transaction Date cannot be after Valid Till.',
      error: `Transaction Date: ${transactionDate.format('DD/MM/YYYY')}\nValid Till: ${validTillDate.format('DD/MM/YYYY')}\n\nTransaction Date must be before Valid Till date.`,
    });
    return;
  }
  
  // ❌ VALIDASI 3: Valid Till harus minimal H+1 dari Transaction Date
  if (validTillDate.isBefore(tomorrow)) {
    setModalConfig({
      isOpen: true,
      type: 'error',
      title: 'Invalid Valid Till',
      message: 'Valid Till must be at least 1 day after the new Transaction Date.',
      error: `New Transaction Date: ${transactionDate.format('DD/MM/YYYY')}\nCurrent Valid Till: ${validTillDate.format('DD/MM/YYYY')}\nMinimum Valid Till: ${tomorrow.format('DD/MM/YYYY')}\n\nPlease adjust Valid Till to be at least 1 day after Transaction Date.`,
    });
    return;
  }
  
  // ✅ VALIDASI 4: Transaction date bisa H-1 atau H-2 (maksimal 2 hari ke belakang)
  const today = dayjs().startOf('day');
  if (transactionDate.isBefore(twoDaysAgo)) {
    setModalConfig({
      isOpen: true,
      type: 'error',
      title: 'Invalid Transaction Date',
      message: 'Transaction Date can only be today, yesterday (H-1), or 2 days ago (H-2).',
      error: `Your selection: ${transactionDate.format('DD/MM/YYYY')}\nToday: ${today.format('DD/MM/YYYY')}\nYesterday (H-1): ${yesterday.format('DD/MM/YYYY')}\n2 Days Ago (H-2): ${twoDaysAgo.format('DD/MM/YYYY')}\n\nPlease select a date within the allowed range.`,
    });
    return;
  }
};

const checkLastUpdateDuration = (updatedAt: string): boolean => {
  const lastUpdate = new Date(updatedAt);
  const now = new Date();
  const diffInMinutes = (now.getTime() - lastUpdate.getTime()) / (1000 * 60);
  return diffInMinutes > 5;
};

// ✅ UPDATE handler Valid Till (tambahkan validasi baru)
const handleValidTillChange = (date: any) => {
  if (!date) return;
  
  const transactionDate = form.getFieldValue('transaction_date');
  if (!transactionDate) {
    setModalConfig({
      isOpen: true,
      type: 'error',
      title: 'Transaction Date Required',
      message: 'Please select Transaction Date first before setting Valid Till.',
      error: 'You need to set the Transaction Date before you can set the Valid Till date.',
    });
    return;
  }
  
  const validTillDate = dayjs(date).startOf('day');
  const transactionDateOnly = dayjs(transactionDate).startOf('day');
  const tomorrow = transactionDateOnly.add(1, 'day');
  
  // ❌ VALIDASI 1: Valid Till tidak boleh sama dengan Transaction Date
  if (validTillDate.isSame(transactionDateOnly, 'day')) {
    setModalConfig({
      isOpen: true,
      type: 'error',
      title: 'Invalid Valid Till Date',
      message: 'Valid Till cannot be the same as Transaction Date.',
      error: `Transaction Date: ${transactionDateOnly.format('DD/MM/YYYY')}\nYour selection: ${validTillDate.format('DD/MM/YYYY')}\n\nValid Till and Transaction Date must be different dates.`,
    });
    return;
  }
  
  // ❌ VALIDASI 2: Valid Till harus minimal H+1
  if (validTillDate.isBefore(tomorrow)) {
    setModalConfig({
      isOpen: true,
      type: 'error',
      title: 'Invalid Valid Till Date',
      message: 'Valid Till must be at least 1 day after Transaction Date.',
      error: `Transaction Date: ${transactionDateOnly.format('DD/MM/YYYY')}\nMinimum Valid Till: ${tomorrow.format('DD/MM/YYYY')}\nYour selection: ${validTillDate.format('DD/MM/YYYY')}\n\nPlease select a date that is at least 1 day after the Transaction Date.`,
    });
    return;
  }
};


useEffect(() => {
  // kalau edit page kamu punya sumber customerRef dari data edit (misal editData.customer_id),
  // pastikan form sudah ke-set dulu (setFieldsValue) supaya watchedCustomerRef kebaca.

  const customerRef = watchedCustomerRef;
  if (!customerRef) {
    setCustomerDivisions([]);
    return;
  }

  let cancelled = false;

  (async () => {
    try {
      const customerDetail = await dispatch(fetchCustomerByName(customerRef)).unwrap();
      if (!customerDetail || cancelled) return;

      // set header info (opsional, tapi biasanya aman)
      form.setFieldsValue({
        customer_name: customerDetail.customer,
        address_code: customerDetail.address_ref,
        address_ref: customerDetail.address_ref,
      });

      // parse divisions (string JSON atau array)
      let divisions: any = customerDetail.divisions;
      if (typeof divisions === "string") {
        try {
          divisions = JSON.parse(divisions);
        } catch {
          divisions = [];
        }
      }

      const divArr = Array.isArray(divisions) ? divisions : [];
      setCustomerDivisions(divArr);

      // ✅ edit page: jangan reset field lain.
      // Kalau kamu mau "sekali aja" validasi apakah division yg sudah terisi masih ada di list:
      if (!didInitCustomerDivision.current) {
        didInitCustomerDivision.current = true;

        const currentDivisionRef = form.getFieldValue("division_ref");
        if (currentDivisionRef) {
          const stillExists = divArr.some((d: any) =>
            d?.division_ref === currentDivisionRef ||
            d?.division_code === form.getFieldValue("division_code") ||
            d?.name === currentDivisionRef
          );

          // kalau division yang tersimpan ternyata tidak ada di master divisions customer
          if (!stillExists) {
            form.setFieldsValue({
              division_code: undefined,
              division_ref: "",
              division_name: "",
              price_list_ref: "",
              sales_person_ref: "",
            });
          }
        }
      }
    } catch (error: any) {
      if (cancelled) return;
      console.error("Error fetching customer details:", error);
      message.error("Failed to load customer details");
      setCustomerDivisions([]);
    }
  })();

  return () => {
    cancelled = true;
  };
}, [watchedCustomerRef, dispatch, form]);

const watchedPromoSyncStatus = Form.useWatch('promo_sync_status', form);

useEffect(() => {
  setIsPromoSyncPending(watchedPromoSyncStatus === 'pending'); // ✅ CUMA PENDING
}, [watchedPromoSyncStatus]);


  // ✅ DARK MODE OBSERVER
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
    const uom = itemForm.getFieldValue("uom");
    const item_code = itemForm.getFieldValue("item_code");
    
    if (uom && item_code && isEditingItem) {
      handleAutoFillRate();
    }
  }, [itemForm.getFieldValue("uom")]);


  // ✅ ERROR HANDLER
  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleAddComment = async () => {
  try {
    const values = await commentForm.validateFields();
    
    const payload: CommentRequest = {
      comment_type: values.comment_type || 'Comment',
      comment_email: values.comment_email || '',
      entity_type: 'Quotation',
      entity_ref: selectedQuotation?.name || '',
      content: values.content,
    };
    
    await dispatch(createComment(payload)).unwrap();
    
    message.success('Comment added successfully');
    commentForm.resetFields();
    setIsAddingComment(false);
    
    // Refresh comments
    dispatch(fetchComments({
      entity_type: 'Quotation',
      entity_ref: selectedQuotation?.name || '',
    }));
  } catch (error: any) {
    message.error(error?.message || 'Failed to add comment');
  }
};

  const handleAutoFillRate = async () => {
  try {
    console.log("=".repeat(50));
    console.log("🚀 handleAutoFillRate START");
    console.log("=".repeat(50));
    
    // Ambil 4 parameter yang diperlukan
    const price_list = form.getFieldValue("price_list_ref");
    const item_ref = itemForm.getFieldValue("item_code");
    const uom = itemForm.getFieldValue("uom");
    const transaction_date = form.getFieldValue("transaction_date");
    
    console.log("📋 Step 1: Get Parameters");
    console.log("  - price_list:", price_list);
    console.log("  - item_ref:", item_ref);
    console.log("  - uom:", uom);
    console.log("  - transaction_date:", transaction_date);
    
    // Validasi parameter
   if (!price_list) {
      console.log("❌ Validation Failed: No price_list");
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Price List Required',
        message: 'Please select Price List in the main form first.',
        error: 'The price list is required to fetch item pricing. Please select a price list from the dropdown in the Basic Information section.',
      });
      return;
    }
    
    if (!item_ref) {
      console.log("❌ Validation Failed: No item_ref");
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Item Required',
        message: 'Please select an Item first.',
        error: 'You need to select an item before fetching its price. Please choose an item from the Item dropdown.',
      });
      return;
    }
    
    if (!uom) {
      console.log("❌ Validation Failed: No uom");
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'UOM Required',
        message: 'Please select a Unit of Measure (UOM) first.',
        error: 'The UOM is required to determine the correct price. It should be auto-filled when you select an item, or you can select it manually.',
      });
      return;
    }
    
    if (!transaction_date) {
      console.log("❌ Validation Failed: No transaction_date");
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Transaction Date Required',
        message: 'Please select a Transaction Date in the main form first.',
        error: 'The transaction date is required to fetch the correct price for that date. Please select a date in the Basic Information section.',
      });
      return;
    }

    console.log("✅ Step 2: All parameters validated");

    // Format as_of date
    const as_of = dayjs(transaction_date).format("YYYY-MM-DD");
    console.log("📅 Step 3: Format as_of date:", as_of);

    // Show loading
    message.loading({ content: "Fetching price...", key: "rateLoad" });
    console.log("⏳ Step 4: Loading message shown");

    // Call API get-rate
    console.log("🌐 Step 5: Calling API getItemPriceRate...");
    console.log("  API Params:", {
      price_list,
      item_ref,
      uom,
      as_of,
    });
    
    const result = await dispatch(
      getItemPriceRate({
        price_list,
        item_ref,
        uom,
        as_of,
      })
    ).unwrap();

    console.log("📦 Step 6: API Response received");
    console.log("  - Full result object:", result);
    console.log("  - Type of result:", typeof result);
    console.log("  - result.rate:", result.rate);
    console.log("  - result.data:", result.data);
    console.log("  - result.data?.rate:", result.data?.rate);

    // Extract rate value
    const rateValue = result.rate || result.data?.rate;
    
    console.log("💰 Step 7: Extract rate value");
    console.log("  - rateValue:", rateValue);
    console.log("  - Type of rateValue:", typeof rateValue);
    console.log("  - Is rateValue truthy?", !!rateValue);
    
    if (rateValue) {
      console.log("✅ Step 8: Rate value exists, setting to form...");
      
      // Get current value BEFORE set
      const currentValueBefore = itemForm.getFieldValue("price_list_rate");
      console.log("  - Current field value BEFORE set:", currentValueBefore);
      
      // Set the value
      itemForm.setFieldsValue({
        price_list_rate: rateValue,
      });
      
      console.log("  - setFieldsValue called with:", rateValue);
      
      // Verify AFTER set (immediate)
      const currentValueAfterImmediate = itemForm.getFieldValue("price_list_rate");
      console.log("  - Current field value AFTER set (immediate):", currentValueAfterImmediate);
      
      // Verify AFTER set (with delay)
      setTimeout(() => {
        const currentValueAfterDelay = itemForm.getFieldValue("price_list_rate");
        console.log("  - Current field value AFTER set (100ms delay):", currentValueAfterDelay);
        
        if (currentValueAfterDelay === rateValue) {
          console.log("✅✅✅ SUCCESS! Field value matches!");
        } else {
          console.error("❌❌❌ FAILED! Field value does NOT match!");
          console.error("    Expected:", rateValue);
          console.error("    Got:", currentValueAfterDelay);
          console.error("    Difference:", Math.abs((currentValueAfterDelay || 0) - rateValue));
          
          // Try alternative method
          console.log("🔄 Trying alternative: setFieldValue (singular)");
          itemForm.setFieldValue("price_list_rate", rateValue);
          
          setTimeout(() => {
            const retryValue = itemForm.getFieldValue("price_list_rate");
            console.log("    After retry:", retryValue);
            if (retryValue === rateValue) {
              console.log("✅ Retry successful!");
            } else {
              console.error("❌ Retry also failed!");
            }
          }, 100);
        }
      }, 100);
      
      // Show success message
      message.success({
        content: `Price auto-filled: Rp ${rateValue.toLocaleString("id-ID")}`,
        key: "rateLoad",
        duration: 3,
      });
      
      console.log("✅ Step 9: Success message shown");
      console.log("✅ Rate auto-filled:", {
        price_list,
        item_ref,
        uom,
        as_of,
        rate: rateValue,
      });
      
    } else {
      console.error("❌ Step 8: Rate value is falsy!");
      console.error("  - rateValue:", rateValue);
      console.error("  - result.rate:", result.rate);
      console.error("  - result.data?.rate:", result.data?.rate);

      message.destroy("rateLoad"); // Hapus loading message

          setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Price Not Found',
        message: `No price found for item "${item_ref}" with the selected criteria.`,
        error: `Price List: ${price_list}\nItem: ${item_ref}\nUOM: ${uom}\nDate: ${as_of}\n\nPlease check if:\n• The item exists in the selected price list\n• The UOM is valid for this item\n• The price is active on the transaction date\n\nYou can enter the price manually.`,
      });
      
      message.warning({
        content: "Price received but rate value is empty",
        key: "rateLoad",
      });
    }
    
    console.log("=".repeat(50));
    console.log("🎉 handleAutoFillRate END - Success");
    console.log("=".repeat(50));
    
  } catch (error: any) {
    console.log("=".repeat(50));
    console.error("💥 handleAutoFillRate CAUGHT ERROR");
    console.log("=".repeat(50));
    
    // ✅ PERBAIKAN: Extract backend error dengan benar
    console.error("Full error object:", error);
    console.error("Error type:", typeof error);
    
    message.destroy("rateLoad");
    
    // Extract error dari berbagai kemungkinan struktur
    let errorTitle = 'Failed to Fetch Price';
    let errorMessage = 'An error occurred while fetching the item price.';
    let errorDetail = 'Please try again or enter the price manually.';
    
    // ✅ Cek struktur error dari rejectWithValue
    if (error && typeof error === 'object') {
      console.error("Error is object, checking properties...");
      console.error("  - error.code:", error.code);
      console.error("  - error.status:", error.status);
      console.error("  - error.message:", error.message);
      console.error("  - error.error:", error.error);
      
      // Dari rejectWithValue (structure yang kita define)
      if (error.code === 404) {
        errorTitle = 'Price Not Found (404)';
        errorMessage = error.message || 'Item price not found in the system.';
        errorDetail = error.error || 'The requested price data does not exist.';
      } else if (error.message || error.error) {
        errorMessage = error.message || 'Failed to fetch item price.';
        errorDetail = error.error || error.message || 'Unknown error occurred.';
      }
    } else if (typeof error === 'string') {
      errorDetail = error;
    }
    
    console.error("Final error display:", {
      errorTitle,
      errorMessage,
      errorDetail,
    });
    
    setModalConfig({
      isOpen: true,
      type: 'error',
      title: errorTitle,
      message: errorMessage,
      error: errorDetail,
    });
  }
};

  const handleSalesTaxSearch = (value: string) => {
    setSalesTaxSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchSalesTaxesAndCharges({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchSalesTaxesAndCharges({ limit: 50 }));
    }
  };

  const handleSalesTaxChange = (taxName: string) => {
    const selectedTax = salesTaxesAndCharges.find(
      (tax: any) => tax.name === taxName
    );
    if (selectedTax) {
      form.setFieldsValue({
        sales_taxes_and_charges_ref: selectedTax.name,
        sales_taxes_and_charges_code: selectedTax.name,
        sales_taxes_and_charges_rate: selectedTax.rate || 0,
      });
    }
  };

  const handlePJPSearch = (value: string) => {
  setPjpSearchValue(value);
  if (value && value.length >= 2) {
    dispatch(fetchPJPs({ limit: 50, name: value }));
  } else if (!value) {
    dispatch(fetchPJPs({ limit: 100 }));
  }
};

const handleAddressSearch = (value: string) => {
  setAddressSearchValue(value);
  if (value && value.length >= 2) {
    dispatch(fetchAddresses({ limit: 50, name: value }));
  } else if (!value) {
    dispatch(fetchAddresses({ limit: 100 }));
  }
};

const handlePJPChange = (pjpId: number) => {
  const selectedPJP = pjps.find((p: PJP) => p.id === pjpId);
  if (selectedPJP) {
    form.setFieldsValue({
      pjp_id: pjpId,
    });
  }
};

const handleAddressChange = (addressName: string) => {
  const selectedAddress = addresses.find((a: Address) => a.name === addressName);
  if (selectedAddress) {
    form.setFieldsValue({
      address_code: addressName,
      address_ref: addressName,
    });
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

  // ✅ TAMBAHKAN SETELAH LINE ~365
const totals = {
  totalQuantity: selectedQuotation?.total_quantity || 0,
  total: selectedQuotation?.total || 0,
  totalTaxes: selectedQuotation?.total_taxes_and_charges || 0,
  totalAmountAfterDiscount: selectedQuotation?.total_amount_after_discount || 0,
  grandTotal: selectedQuotation?.grand_total || 0,
  grandTotalAfterDiscount: selectedQuotation?.grand_total_after_discount || 0,
};


useEffect(() => {
  if (selectedQuotation && salesTaxesAndCharges.length > 0) {
    form.setFieldsValue({
      // ... existing fields ...
      
      // ✅ TAMBAHKAN INI:
      total_quantity: selectedQuotation.total_quantity || 0,
      total: selectedQuotation.total || 0,
      total_taxes_and_charges: selectedQuotation.total_taxes_and_charges || 0,
      total_amount_after_discount: selectedQuotation.total_amount_after_discount || 0,
      grand_total: selectedQuotation.grand_total || 0,
      grand_total_after_discount: selectedQuotation.grand_total_after_discount || 0,
      
      // ... rest of existing fields ...
    });
    
    // ... rest of code ...
  }
}, [selectedQuotation, salesTaxesAndCharges, form]);

  // useEffect(() => {
  //   form.setFieldsValue({
  //     total_quantity: Math.round(totals.totalQuantity),
  //     total: Math.round(totals.total),
  //     total_taxes_and_charges: Math.round(totals.totalTaxes),
  //     total_amount_after_discount: Math.round(totals.totalAmountAfterDiscount),
  //     grand_total: Math.round(totals.grandTotal),
  //     grand_total_after_discount: Math.round(totals.grandTotalAfterDiscount),
  //   });
  // }, [totals, form]);

  // Update handleSubmit (sekitar line ~470):
const handleSubmit = async () => {
  try {
    const docstatus = form.getFieldValue('docstatus_id');
    const syncStatus = form.getFieldValue('sync_status');
    const salesOrderId = form.getFieldValue('sales_order_id');
    const lastUpdate = selectedQuotation?.updated_at;
    
    // ✅ VALIDASI 1: Cek jika sudah submitted
    if (docstatus === 1) {
      // ✅ VALIDASI 1A: Sync Status harus bukan "Quotation will not Proceed"
      if (syncStatus === 'Quotation will not Proceed') {
        setModalConfig({
          isOpen: true,
          type: 'error',
          title: 'Cannot Re-Submit Quotation',
          message: 'Quotation with status "Quotation will not Proceed" cannot be re-submitted',
          error: `Current Sync Status: "${syncStatus}"\n\nQuotations marked as "will not proceed" are final and cannot be resubmitted.`,
        });
        return;
      }
      
      // ✅ VALIDASI 1B: Sales Order ID harus kosong
      if (salesOrderId && salesOrderId !== 0) {
        setModalConfig({
          isOpen: true,
          type: 'error',
          title: 'Cannot Re-Submit Quotation',
          message: 'Quotation already has Sales Order ID',
          error: `Sales Order ID: ${salesOrderId}\n\nThis quotation is already linked to a sales order and cannot be resubmitted.`,
        });
        return;
      }
      
      // ✅ VALIDASI 1C: Last update harus tidak lebih dari 5 menit
      if (!lastUpdate || !checkLastUpdateDuration(lastUpdate)) {
        const lastUpdateTime = lastUpdate ? new Date(lastUpdate).toLocaleString() : 'Unknown';
        const timeSinceUpdate = lastUpdate 
          ? Math.round((new Date().getTime() - new Date(lastUpdate).getTime()) / (1000 * 60))
          : 'Unknown';
        
        setModalConfig({
          isOpen: true,
          type: 'error',
          title: 'Cannot Re-Submit Quotation',
          message: 'Re-submission window has expired',
          error: `Last Update: ${lastUpdateTime}\nTime Since Update: ${timeSinceUpdate} minutes\n\nQuotations can only be re-submitted within 5 minutes of the last update.\n\nIf you need to modify this quotation, please create a new one or contact support.`,
        });
        return;
      }
      
      // ✅ Jika semua validasi pass, izinkan re-submit
      message.info('Re-submitting quotation...');
    } else {
      // ✅ VALIDASI 2: Untuk submit pertama kali (docstatus = 0)
      const allowedSyncStatus = ['Ready to Sync', 'Quotation will not Proceed'];
      
      if (!syncStatus || !allowedSyncStatus.includes(syncStatus)) {
        setModalConfig({
          isOpen: true,
          type: 'error',
          title: 'Cannot Submit Quotation',
          message: 'Invalid Sync Status',
          error: `Sync Status must be either "Ready to Sync" or "Quotation will not Proceed".\n\nCurrent status: "${syncStatus || 'Not set'}"`,
        });
        return;
      }
    }
    
    setIsSubmitting(true);
    if (numericId) {
      await dispatch(submitQuotation(numericId)).unwrap();
    }
    
    const submitType = docstatus === 1 ? 're-submitted' : 'submitted';
    message.success(`Quotation ${id} ${submitType} successfully`);

    setModalConfig({
      isOpen: true,
      type: 'success',
      title: `Quotation ${docstatus === 1 ? 'Re-Submitted' : 'Submitted'} Successfully`,
      message: `Quotation "${id}" has been ${submitType} successfully.`,
    });
  } catch (err: any) {
    const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

    setModalConfig({
      isOpen: true,
      type: 'error',
      title: backendError?.message || 'Submit Failed',
      message: 'Failed to submit quotation data.',
      error: backendError?.error || err?.message || 'Unexpected error occurred during submit.',
    });
  } finally {
    setIsSubmitting(false);
  }
};

  const handlePartialProcess = async () => {
  try {
    setIsSubmitting(true);
    if (numericId) {
      await dispatch(partialProceedQuotation(numericId)).unwrap();
    }
    message.success(`Quotation ${id} partially processed successfully`);

    setModalConfig({
      isOpen: true,
      type: 'success',
      title: 'Quotation Partially Processed',
      message: `Quotation "${id}" has been partially processed successfully.`,
    });
  } catch (err: any) {
    const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

    setModalConfig({
      isOpen: true,
      type: 'error',
      title: backendError?.message || 'Partial Process Failed',
      message: 'Failed to partially process quotation.',
      error:
        backendError?.error || err?.message || 'Unexpected error occurred during partial process.',
    });
  } finally {
    setIsSubmitting(false);
  }
};

const handlePrintPreview = async () => {
  try {
    const doc = new jsPDF();

    const quotationName = form.getFieldValue('name') || 'N/A';
    
    // Company Header
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('PT UNIRAMA DUTA NIAGA', 14, 15);

    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Jalan Agung Timur II blok O4 / 9-11, Sunter Agung Podomoro, RT.10/RW.11', 14, 21);
    doc.text('Jakarta 14350 Telp. None, Fax. None', 14, 26);
    doc.text('NPWP 01.885.263.2-007.000', 14, 31);
    
    // Customer Info
    const customerRef = form.getFieldValue('customer_ref') || '';
    
    // ✅ Add validation before fetching
    if (!customerRef) {
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Customer Required',
        message: 'Please select a customer before generating PDF.',
        error: 'Customer reference is required to generate the document.',
      });
      
      message.error('Please select a customer');
      return; // Stop execution
    }

    let customerDetail;
    try {
      customerDetail = await dispatch(fetchCustomerByName(customerRef)).unwrap();
    } catch (fetchError: any) {
      // ✅ Handle fetch error
      const backendError = fetchError?.response?.data || fetchError;
      
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Failed to Load Customer',
        message: `Unable to load customer "${customerRef}" for quotation "${quotationName}".`,
        error: backendError?.error || backendError?.message || 'Customer data could not be retrieved from the system.',
      });
      
      message.error({ 
        content: 'Failed to load customer details', 
        key: 'customerLoad',
        duration: 3
      });
      
      return; // Stop execution
    }

    // ✅ Check if customer detail exists
    if (!customerDetail) {
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Customer Not Found',
        message: `Customer "${customerRef}" from quotation "${quotationName}" is not found in the system.`,
        error: 'Please check if the customer exists in the customer master data.',
      });
      
      message.error({ 
        content: 'Customer not found', 
        key: 'customerLoad',
        duration: 3
      });
      
      return; // Stop execution
    }

    const customerName = customerDetail.customer;
    const addressCode = customerDetail.address_name;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('Kepada Yth:', 14, 38);
    doc.setFont('helvetica', 'normal');
    doc.text(`${customerName} (${customerRef})`, 40, 38);
    
    // Address (if available)
    if (addressCode) {
      doc.setFontSize(9);
      doc.text(addressCode || '', 40, 43);
    }
    
    // Document Title & Info
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('CUSTOMER ORDER', 140, 15);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const transactionDate = form.getFieldValue('transaction_date');
    const validTill = form.getFieldValue('valid_till');
    const divisionCode = form.getFieldValue('division_code') || '';
    const salesPersonRef = form.getFieldValue('sales_person_ref') || '';
    
    doc.text(`No Faktur : ${quotationName}`, 140, 25);
    doc.text(`Tanggal : ${transactionDate ? dayjs(transactionDate).format('YYYY-MM-DD') : 'N/A'}`, 140, 30);
    doc.text(`Valid : ${validTill ? dayjs(validTill).format('YYYY-MM-DD') : 'N/A'}`, 140, 35);
    doc.text(`Division : ${divisionCode}`, 140, 40);
    doc.text(`Salesman : ${salesPersonRef}`, 140, 45);
    
    // Items Table
    const tableData = quotationItems.map((item) => [
      item.item_ref || '',
      item.item_name || '',
      `${item.qty_lvl_1 || 0} ${item.uom_lvl_1 || ''}`,
      item.is_free_item ? 'Yes' : '', // Bonus column
      (item.price_list_rate || 0).toLocaleString('id-ID'),
      (item.discount_percentage || 0).toFixed(3),
      (item.amount || 0).toLocaleString('id-ID'),
    ]);
    
    autoTable(doc, {
      startY: 55,
      head: [['Kode', 'Nama Produk', 'Jml Brg', 'Bonus', 'Harga Jual', 'Potongan', 'Jumlah Rp']],
      body: tableData,
      theme: 'grid',
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [255, 255, 255],
        textColor: [0, 0, 0],
        fontStyle: 'bold',
        lineWidth: 0.5,
        lineColor: [0, 0, 0],
      },
      columnStyles: {
        0: { cellWidth: 25 }, // Kode
        1: { cellWidth: 70 }, // Nama Produk
        2: { cellWidth: 20 }, // Jml Brg
        3: { cellWidth: 15 }, // Bonus
        4: { cellWidth: 25 }, // Harga Jual
        5: { cellWidth: 20 }, // Potongan
        6: { cellWidth: 25 }, // Jumlah Rp
      },
    });
    
    // Get final Y position after table
    const finalY = (doc as any).lastAutoTable.finalY || 100;
    
    // Footer Note
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.text('Dokumen ini bukan merupakan bukti pembayaran hanya sebagai bukti / alat penagihan', 14, finalY + 10);
    doc.text('Pembayaran akan dianggap sah jika giro / cek sudah dapat dicairkan', 14, finalY + 15);
    doc.text('dan atau TUNAI sesuai ke rekening PT UNIRAMA DUTA NIAGA', 14, finalY + 20);
    doc.text('Cap dan Tanda Tangan', 14, finalY + 25);
    
    // Summary Section
    const subtotal = totals.total || 0;
    const additionalDisc = 0; // Adjust if you have this field
    const dpp = totals.totalAmountAfterDiscount || 0;
    const taxRate = form.getFieldValue('sales_taxes_and_charges_rate') || 0;
    const ppn = totals.totalTaxes || 0;
    const total = totals.grandTotal;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('SUBTOTAL', 140, finalY + 10);
    doc.text('Additional Disc', 140, finalY + 15);
    doc.text('DPP', 140, finalY + 20);
    doc.text(`PPN ${taxRate}%`, 140, finalY + 25);
    doc.text('TOTAL', 140, finalY + 30);
    
    doc.setFont('helvetica', 'normal');
    doc.text(Math.round(subtotal).toLocaleString('id-ID'), 195, finalY + 10, { align: 'right' });
    doc.text(Math.round(additionalDisc).toLocaleString('id-ID'), 195, finalY + 15, { align: 'right' });
    doc.text(Math.round(dpp).toLocaleString('id-ID'), 195, finalY + 20, { align: 'right' });
    doc.text(Math.round(ppn).toLocaleString('id-ID'), 195, finalY + 25, { align: 'right' });
    
    doc.setFont('helvetica', 'bold');
    doc.text(Math.round(total).toLocaleString('id-ID'), 195, finalY + 30, { align: 'right' });
    
    // Summary Items Count
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    const totalItems = quotationItems.length;
    const totalQty = Math.round(totals.totalQuantity);
    
    doc.text(`#Karton`, 140, finalY + 40);
    doc.text(`#Items`, 155, finalY + 40);
    doc.text(`#Berat (Gram)`, 170, finalY + 40);
    doc.text(`#Volume (M3)`, 185, finalY + 40);
    
    doc.text(`0`, 140, finalY + 45);
    doc.text(`${totalItems}`, 155, finalY + 45);
    doc.text(`0`, 170, finalY + 45);
    doc.text(`0.0000`, 185, finalY + 45);
    
    // Signature Section
    doc.setFontSize(9);
    doc.text('Toko / Pembeli', 14, finalY + 45);
    doc.text('Otorisasi', 80, finalY + 45);
    doc.text('Pengiriman', 140, finalY + 45);
    
    // Print timestamp
    doc.setFontSize(7);
    const timestamp = new Date().toLocaleString('id-ID');
    doc.text(`Cetakan ke : 1, ${timestamp} - Seplian | Hal : Hal : 1 / 1`, 140, finalY + 55);
    
    // Open PDF in new window for preview
    const pdfBlob = doc.output('blob');
    const pdfUrl = URL.createObjectURL(pdfBlob);
    window.open(pdfUrl, '_blank');
    
    message.success('PDF preview generated successfully!');
  } catch (error: any) {
    console.error('Error generating PDF:', error);
    
    // ✅ Generic error handling
    const backendError = error?.response?.data || error;
    
    setModalConfig({
      isOpen: true,
      type: 'error',
      title: 'Failed to Generate PDF',
      message: 'An error occurred while generating the PDF preview.',
      error: backendError?.error || backendError?.message || error?.message || 'Unexpected error occurred.',
    });
    
    message.error('Failed to generate PDF preview');
  }
};

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const promoSyncStatus = values.promo_sync_status;
       if (promoSyncStatus === 'pending') {
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Cannot Save Quotation',
        message: 'Promo Sync is Pending',
        error: `Promo Sync Status is currently "pending".\n\nYou cannot modify the quotation while promotion synchronization is in progress.\n\nPlease wait for the sync process to finish before making changes.`,
      });
      return; // ✅ Stop execution
    }
      setIsSaving(true);
      
      const payload: Partial<QuotationRequest> = {
        name: values.name,
        docstatus_id: values.docstatus_id,
        customer_ref: values.customer_ref,
        customer_name: values.customer_name,
        transaction_date: values.transaction_date ? dayjs(values.transaction_date).format('YYYY-MM-DD') : '',
        valid_till: values.valid_till ? dayjs(values.valid_till).format('YYYY-MM-DD') : '',
        branch_ref: values.branch_ref,
        branch_code: values.branch_code,
        branch_name: values.branch_name,
        branch_and_division_code: values.branch_and_division_code,
        branch_warehouse: values.branch_warehouse,
        division_ref: values.division_ref,
        division_code: values.division_ref.substring(0, 5),
        division_name: values.division_name,
        sales_person_ref: values.sales_person_ref,
        sales_person_code: values.sales_person_code,
        price_list_ref: values.price_list_ref,
        price_list_code: values.price_list_code,
        customer_po_number: values.customer_po_number,
        sfa_reference_number: values.sfa_reference_number,
        total_quantity: totals.totalQuantity,
        total: totals.total,
        sales_taxes_and_charges_ref: values.sales_taxes_and_charges_ref,
        sales_taxes_and_charges_code: values.sales_taxes_and_charges_code,
        sales_taxes_and_charges_rate: values.sales_taxes_and_charges_rate,
        total_taxes_and_charges: totals.totalTaxes,
        apply_additional_discount_on: values.apply_additional_discount_on,
        discount_percentage: values.discount_percentage,
        discount_amount: values.discount_amount,
        total_amount_after_discount: totals.totalAmountAfterDiscount,
        grand_total: totals.grandTotal,
        grand_total_after_discount: totals.grandTotalAfterDiscount,
        address_ref: values.address_code,
        address_code: values.address_code,
        pjp_id: values.pjp_id,
        is_promotion_calculated_manually: values.is_promotion_calculated_manually ? 1 : 0,
        sync_status: values.sync_status,
        stock_status: values.stock_status,
        sales_order_status: values.sales_order_status,
        customer_service_level: values.customer_service_level ? 1 : 0,
        items: quotationItems,
        promotions: promotions,
        sales_order_id: values.sales_order_id,
        promo_sync_status: values.promo_sync_status || '',
  promotion_results: values.promotion_results || '',
      };
      
      await dispatch(updateQuotation({ 
        id: selectedQuotation?.id || id || '', 
        payload: payload 
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Quotation Updated Successfully',
        message: `Quotation "${values.name}" has been updated successfully.`,
        payload: JSON.stringify(payload, null, 2),
      });
      
      message.success('Quotation updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update quotation data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update quotation');
    } finally {
      setIsSaving(false);
    }
  };

  // ✅ TAMBAH 3 FUNGSI BARU INI

// ✅ NEW: Switch to Duplicate Mode (ubah form jadi create mode)
const handleSwitchToDuplicateMode = () => {
  try {
    // Save original name
    setOriginalQuotationName(form.getFieldValue('name'));
    
    // ✅ Update form fields untuk duplicate
    form.setFieldsValue({
      // ❌ CLEAR: name (akan auto-generate saat create)
      name: undefined,
      
      // ❌ CLEAR: sfa_reference_number
      sfa_reference_number: undefined,
      
      // ✅ RESET: docstatus_id to Draft
      docstatus_id: 0,
      
      // ✅ RESET: sync_status
      sync_status: 'Draft',
      
      // ✅ RESET: stock_status
      stock_status: 'Fulfilled',
      
      // ✅ RESET: sales_order_status
      sales_order_status: 'Awaiting for PJP to Finish',
    });
    
    // ✅ Switch to duplicate mode
    setIsDuplicateMode(true);
    setIsSubmitted(false); // Enable form editing
    
    message.success({
      content: 'Switched to duplicate mode. You can now edit and create a new quotation.',
      duration: 5,
    });
    
    console.log('✅ Duplicate mode activated');
    
  } catch (err: any) {
    console.error('Error switching to duplicate mode:', err);
    message.error('Failed to switch to duplicate mode');
  }
};

// ✅ NEW: Cancel Duplicate Mode (kembali ke edit mode)
const handleCancelDuplicateMode = () => {
  try {
    // Restore original data
    if (selectedQuotation) {
      form.setFieldsValue({
        name: selectedQuotation.name || originalQuotationName,
        sfa_reference_number: selectedQuotation.sfa_reference_number || '',
        docstatus_id: selectedQuotation.docstatus_id || 0,
        sync_status: selectedQuotation.sync_status || 'Draft',
        stock_status: selectedQuotation.stock_status || 'Fulfilled',
        sales_order_status: selectedQuotation.sales_order_status || 'Awaiting for PJP to Finish',
      });
    }
    
    setIsDuplicateMode(false);
    setIsSubmitted(selectedQuotation?.docstatus_id === 1);
    
    message.info('Cancelled duplicate mode. Returned to edit mode.');
    
  } catch (err: any) {
    console.error('Error cancelling duplicate mode:', err);
    message.error('Failed to cancel duplicate mode');
  }
};

// ✅ NEW: Create New Quotation (from duplicate mode)
const handleCreateFromDuplicate = async () => {
  try {
    const values = await form.validateFields();
    setIsSaving(true);
    
    const payload: Partial<QuotationRequest> = {
      name: undefined,
      sfa_reference_number: values.sfa_reference_number,
      docstatus_id: values.docstatus_id || 0,
      sync_status: values.sync_status || 'Draft',
      stock_status: values.stock_status || 'Fulfilled',
      sales_order_status: values.sales_order_status || 'Awaiting for PJP to Finish',
      customer_ref: values.customer_ref,
      customer_name: values.customer_name,
      transaction_date: values.transaction_date ? dayjs(values.transaction_date).format('YYYY-MM-DD') : '',
      valid_till: values.valid_till ? dayjs(values.valid_till).format('YYYY-MM-DD') : '',
      branch_ref: values.branch_ref,
      branch_code: values.branch_code,
      branch_name: values.branch_name,
      branch_and_division_code: values.branch_and_division_code,
      branch_warehouse: values.branch_warehouse,
      division_ref: values.division_ref,
      division_code: values.division_ref.substring(0, 5),
      division_name: values.division_name,
      sales_person_ref: values.sales_person_ref,
      sales_person_code: values.sales_person_code,
      price_list_ref: values.price_list_ref,
      price_list_code: values.price_list_code,
      customer_po_number: values.customer_po_number,
      total_quantity: totals.totalQuantity,
      total: totals.total,
      sales_taxes_and_charges_ref: values.sales_taxes_and_charges_ref,
      sales_taxes_and_charges_code: values.sales_taxes_and_charges_code,
      sales_taxes_and_charges_rate: values.sales_taxes_and_charges_rate,
      total_taxes_and_charges: totals.totalTaxes,
      apply_additional_discount_on: values.apply_additional_discount_on,
      discount_percentage: values.discount_percentage,
      discount_amount: values.discount_amount,
      total_amount_after_discount: totals.totalAmountAfterDiscount,
      grand_total: totals.grandTotal,
      grand_total_after_discount: totals.grandTotalAfterDiscount,
      address_ref: values.address_code,
      address_code: values.address_code,
      pjp_id: values.pjp_id,
      is_promotion_calculated_manually: values.is_promotion_calculated_manually ? 1 : 0,
      customer_service_level: values.customer_service_level ? 1 : 0,
      items: quotationItems,
      promotions: promotions,
      promo_sync_status: values.promo_sync_status || '',
  promotion_results: values.promotion_results || '',
    };

    const response = await dispatch(createQuotation(payload)).unwrap();
    
    const newQuotationId = response?.id || response?.id;

    if (newQuotationId) {
      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'New Quotation Created Successfully',
        message: `A new quotation has been created from "${originalQuotationName}".`,
        payload: JSON.stringify(payload, null, 2),
      });
      // ✅ TAMBAHAN: Redirect ke halaman edit quotation baru
      navigate(`/dashboard/quotation/quotation-list/${newQuotationId}/edit-quotation`);
    } 
    
    message.success('New quotation created successfully!');
  } catch (err: any) {
    const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

    setModalConfig({
      isOpen: true,
      type: 'error',
      title: backendError?.message || 'Creation Failed',
      message: 'Failed to create new quotation.',
      error: backendError?.error || err?.message || 'Unexpected error occurred during creation.',
    });
    message.error(err?.message || 'Failed to create new quotation');
  } finally {
    setIsSaving(false);
  }
};

  const handleCancel = () => {
    navigate('/dashboard/quotation/quotation-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      window.location.reload();
    }
  };

  const handleCustomerChange = async (customerRef: string) => {
    try {
      const customerDetail = await dispatch(fetchCustomerByName(customerRef)).unwrap();
      
      if (customerDetail) {
        form.setFieldsValue({
          customer_name: customerDetail.customer,
          address_code: customerDetail.address_ref,
          address_ref: customerDetail.address_ref,
        });
        
        let divisions = customerDetail.divisions;
        if (typeof divisions === 'string') {
          try {
            divisions = JSON.parse(divisions);
          } catch (e) {
            divisions = [];
          }
        }
        
        setCustomerDivisions(Array.isArray(divisions) ? divisions : []);
        
        form.setFieldsValue({
          division_code: undefined,
          division_ref: '',
          division_name: '',
          price_list_ref: '',
          sales_person_ref: '',
        });
      }
    } catch (error: any) {
      console.error('Error fetching customer details:', error);
      message.error('Failed to load customer details');
      setCustomerDivisions([]);
    }
  };

  const handleBranchChange = (branchCode: string) => {
    const branch = branches.find((b: Branch) => b.code === branchCode);
    if (branch) {
      form.setFieldsValue({
        branch_code: branchCode,
        branch_ref: branch.name,
        branch_name: branch.name,
        branch_warehouse: branch.standard_warehouse,
      });
      
      const divisionCode = form.getFieldValue('division_code');
      if (divisionCode) {
        form.setFieldsValue({
          branch_and_division_code: `${branchCode}-${divisionCode}`,
        });
      }
    }
  };

  const handleDivisionChange = (divisionCode: string) => {
      console.log("🔍 Division selected:", divisionCode);
      // Find division from customer divisions
      const customerDivision = customerDivisions.find(
        (d: any) => d.division_ref === divisionCode
      );
  
      console.log("🔍 Customer division data:", customerDivision);
  
      if (customerDivision) {
        // Auto-fill price_list_ref and sales_person_ref from customer division
        form.setFieldsValue({
          division_code: customerDivision.division_ref.substring(0, 5),
          division_ref: customerDivision.division_ref,
          division_name: customerDivision.division_ref,
          price_list_ref: customerDivision.price_list_ref || "",
          sales_person_ref: customerDivision.sales_person_ref || "",
        });
  
        console.log("✅ Auto-filled from customer division:", {
          division_code: customerDivision.division_ref.substring(0, 5),
          division_ref: customerDivision.division_ref,
          price_list_ref: customerDivision.price_list_ref || "",
          sales_person_ref: customerDivision.sales_person_ref || "",
        });
  
        const branchCode = form.getFieldValue("branch_code");
        if (branchCode) {
          form.setFieldsValue({
            branch_and_division_code: `${branchCode}-${divisionCode}`,
          });
        }
  
        message.success("Division and price list auto-filled from customer data");
      } else {
        // Fallback to division master data
        const division = divisions.find(
          (d: Division) => d.division_code === divisionCode
        );
        console.log("🔍 Division master data:", division);
        if (division) {
          form.setFieldsValue({
            division_code: divisionCode,
            division_ref: division.division_name || division.name,
            division_name: division.division_name || division.name,
          });
  
          const branchCode = form.getFieldValue("branch_code");
          if (branchCode) {
            form.setFieldsValue({
              branch_and_division_code: `${branchCode}-${divisionCode}`,
            });
          }
        }
      }
    };

  // ITEM HANDLERS
  const handleAddItem = () => {
    itemForm.resetFields();
    itemForm.setFieldsValue({
      quantity: 1,
      is_free_item: 0,
      discount_percentage: 0,
      discount_amount: 0,
      allocated_qty: 0,
      available_quantity: 0,
      qty_lvl_1: 0,
      qty_lvl_2: 0,
      qty_lvl_3: 0,
      conv_lvl_1: 1,
      conv_lvl_2: 0,
      conv_lvl_3: 0,
      uom_lvl_1: '',
      uom_lvl_2: null,
      uom_lvl_3: null,
      margin_type: 'Percentage',
      item_reason: null,
    });
    setEditingItemIndex(null);
    setIsEditingItem(true);
    setItemSearchValue('');
    dispatch(fetchItems({ limit: 10 }));
  };

  const handleEditItemFull = (index: number) => {
  const item = quotationItems[index];
  itemForm.setFieldsValue(item);  // ✅ Ini set semua field
  setEditingItemIndex(index);
  setIsEditingItem(true);
};

  const handleItemSelect = async (itemName: string) => {
    try {
      message.loading({ content: 'Loading item details...', key: 'itemLoad' });
      
      const item = await dispatch(fetchItemByName(itemName)).unwrap();
      
      message.success({ content: 'Item loaded successfully', key: 'itemLoad', duration: 2 });
      
      if (item) {
        const uoms = item.uoms || [];
        
        let uom_lvl_1 = '', conv_lvl_1 = 1;
        let uom_lvl_2: string | null = null, conv_lvl_2 = 0;
        let uom_lvl_3: string | null = null, conv_lvl_3 = 0;
        
        uoms.forEach((uomItem: any) => {
          if (uomItem.level === '1') {
            uom_lvl_1 = uomItem.uom;
            conv_lvl_1 = uomItem.conversion_factor || 1;
          } else if (uomItem.level === '2') {
            uom_lvl_2 = uomItem.uom;
            conv_lvl_2 = uomItem.conversion_factor || 0;
          } else if (uomItem.level === '3') {
            uom_lvl_3 = uomItem.uom;
            conv_lvl_3 = uomItem.conversion_factor || 0;
          }
        });
        
        if (!uom_lvl_1) {
          uom_lvl_1 = item.stock_uom;
          conv_lvl_1 = 1;
        }
        
        itemForm.setFieldsValue({
          item_name: item.item_name,
          item_ref: item.name,
          item_group: item.item_group,
          item_code: item.item_code,
          uom: item.stock_uom,
          weight_per_unit: item.weight_per_unit,
          weight_uom: item.weight_uom,
          uom_lvl_1: uom_lvl_1,
          conv_lvl_1: conv_lvl_1,
          qty_lvl_1: 0,
          uom_lvl_2: uom_lvl_2,
          conv_lvl_2: conv_lvl_2,
          qty_lvl_2: 0,
          uom_lvl_3: uom_lvl_3,
          conv_lvl_3: conv_lvl_3,
          qty_lvl_3: 0,
        });

        setTimeout(() => {
  handleAutoFillRate();
}, 300);
      }
    } catch (error: any) {
      console.error('Error fetching item details:', error);
      message.error({ 
        content: error?.message || 'Failed to load item details', 
        key: 'itemLoad',
        duration: 3
      });
    }
  };

  const handleItemPriceSearch = (value: string) => {
    setItemPriceSearchValue(value);
    
    const params: any = {
      limit: 50,
    };
    
    if (value && value.length >= 2) {
      params.name = value;
    }
    
    dispatch(fetchItemPrices(params));
  };
  


  const handleQtyLevelChange = (value: number | null, level: number) => {
    if (value === null || value === undefined) {
      value = 0;
    }
    
    const conv_lvl_1 = itemForm.getFieldValue('conv_lvl_1') || 1;
    const conv_lvl_2 = itemForm.getFieldValue('conv_lvl_2') || 0;
    const conv_lvl_3 = itemForm.getFieldValue('conv_lvl_3') || 0;
    
    const uom_lvl_2 = itemForm.getFieldValue('uom_lvl_2');
    const uom_lvl_3 = itemForm.getFieldValue('uom_lvl_3');
    
    if (level === 2) {
      if (!uom_lvl_2 || uom_lvl_2 === 'N/A if not available' || conv_lvl_2 <= 0) {
        message.warning('Level 2 tidak tersedia atau tidak memiliki UOM/conversion factor yang valid');
        itemForm.setFieldsValue({ qty_lvl_2: 0 });
        return;
      }
    }
    
    if (level === 3) {
      if (!uom_lvl_3 || uom_lvl_3 === 'N/A if not available' || conv_lvl_3 <= 0) {
        message.warning('Level 3 tidak tersedia atau tidak memiliki UOM/conversion factor yang valid');
        itemForm.setFieldsValue({ qty_lvl_3: 0 });
        return;
      }
    }
    
    let qty_lvl_1 = level === 1 ? value : (itemForm.getFieldValue('qty_lvl_1') || 0);
    let qty_lvl_2 = level === 2 ? value : (itemForm.getFieldValue('qty_lvl_2') || 0);
    let qty_lvl_3 = level === 3 ? value : (itemForm.getFieldValue('qty_lvl_3') || 0);
    
    const totalFromLevel1 = qty_lvl_1 * conv_lvl_1;
    const totalFromLevel2 = qty_lvl_2 * conv_lvl_2;
    const totalFromLevel3 = qty_lvl_3 * conv_lvl_3;
    
    const totalQuantity = totalFromLevel1 + totalFromLevel2 + totalFromLevel3;
    
    itemForm.setFieldsValue({
      quantity: totalQuantity,
    });
  };

  const handleSaveItem = async () => {
    try {
      const values = await itemForm.validateFields();
      
      const qty_lvl_1 = Number(values.qty_lvl_1) || 0;
      const qty_lvl_2 = Number(values.qty_lvl_2) || 0;
      const qty_lvl_3 = Number(values.qty_lvl_3) || 0;
      const conv_lvl_1 = Number(values.conv_lvl_1) || 1;
      const conv_lvl_2 = Number(values.conv_lvl_2) || 0;
      const conv_lvl_3 = Number(values.conv_lvl_3) || 0;

      const quantity = values.quantity || 0;
      const priceListRate = values.price_list_rate || 0;
      const discountPercentage = values.discount_percentage || 0;
      const discountAmount = values.discount_amount || 0;
      
      const priceBeforeDiscount = priceListRate;
      const totalDiscountAmount = discountAmount + (priceListRate * discountPercentage / 100);
      const priceAfterDiscount = priceListRate - totalDiscountAmount;
      const amountBeforeDiscount = quantity * priceBeforeDiscount;
      const amountAfterDiscount = quantity * priceAfterDiscount;
      const amount = amountAfterDiscount;
      
      let uomAndConversion = `${values.uom_lvl_1}:${values.conv_lvl_1 || 1}`;
      if (values.uom_lvl_2) {
        uomAndConversion += `,${values.uom_lvl_2}:${values.conv_lvl_2}`;
      }
      if (values.uom_lvl_3) {
        uomAndConversion += `,${values.uom_lvl_3}:${values.conv_lvl_3}`;
      }
      
      const itemData: QuotationItem = {
        ...values,
        
        price_before_discount: priceBeforeDiscount,
        price_after_discount: priceAfterDiscount,
        amount: amount,
        amount_before_discount: amountBeforeDiscount,
        amount_after_discount: amountAfterDiscount,
        total_discount_amount: totalDiscountAmount * quantity,
        is_free_item: values.is_free_item ? 1 : 0,
        quantity: quantity,
        qty_lvl_1: qty_lvl_1,
        qty_lvl_2: qty_lvl_2,
        qty_lvl_3: qty_lvl_3,
        conv_lvl_1: conv_lvl_1,
        conv_lvl_2: conv_lvl_2,
        conv_lvl_3: conv_lvl_3,
        uom_lvl_1: values.uom_lvl_1,
        uom_lvl_2: values.uom_lvl_2 || null,
        uom_lvl_3: values.uom_lvl_3 || null,
        price_list_rate: priceListRate,
        discount_percentage: discountPercentage,
        discount_amount: discountAmount,
        uom_and_conversion: uomAndConversion,
        item_hash_reference: `${values.item_code}-${Date.now()}`,
        item_ref: values.item_ref || '',
        item_name: values.item_name,
        item_group: values.item_group,
        margin_type: values.margin_type || 'Percentage',
        item_reason: values.item_reason || null,
        weight_per_unit: values.weight_per_unit || 0,
        weight_uom: values.weight_uom || '',
        available_quantity: values.available_quantity || 0,
        allocated_qty: values.allocated_qty || 0,
      };
      
      if (editingItemIndex !== null) {
        const newItems = [...quotationItems];
        newItems[editingItemIndex] = itemData;
        setQuotationItems(newItems);
        message.success('Item updated successfully');
      } else {
        setQuotationItems([...quotationItems, itemData]);
        message.success('Item added successfully');
      }
      form.setFieldsValue({ promo_sync_status: null });
    setHasItemChanged(true);
      
      setIsEditingItem(false);
      itemForm.resetFields();
      setEditingItemIndex(null);
    } catch (error) {
      console.error('Validation error:', error);
    }
  };

  const handleCancelItem = () => {
    setIsEditingItem(false);
    itemForm.resetFields();
    setEditingItemIndex(null);
  };

  const autoCalculateItem = (updatedItem: any) => {
    const conv_lvl_1 = Number(updatedItem.conv_lvl_1) || 1;
    const conv_lvl_2 = Number(updatedItem.conv_lvl_2) || 0;
    const conv_lvl_3 = Number(updatedItem.conv_lvl_3) || 0;

    const qty_lvl_1 = Number(updatedItem.qty_lvl_1) || 0;
    const qty_lvl_2 = Number(updatedItem.qty_lvl_2) || 0;
    const qty_lvl_3 = Number(updatedItem.qty_lvl_3) || 0;
    
    const totalFromLevel1 = qty_lvl_1 * conv_lvl_1;
    const totalFromLevel2 = qty_lvl_2 * conv_lvl_2;
    const totalFromLevel3 = qty_lvl_3 * conv_lvl_3;
    
    const totalQuantity = totalFromLevel1 + totalFromLevel2 + totalFromLevel3;
    
    const quantity = totalQuantity;
    const priceListRate = updatedItem.price_list_rate || 0;
    const discountPercentage = updatedItem.discount_percentage || 0;
    const discountAmount = updatedItem.discount_amount || 0;
    
    const priceBeforeDiscount = priceListRate;
    const totalDiscountAmount = discountAmount + (priceListRate * discountPercentage / 100);
    const priceAfterDiscount = priceListRate - totalDiscountAmount;
    const amountBeforeDiscount = quantity * priceBeforeDiscount;
    const amountAfterDiscount = quantity * priceAfterDiscount;
    const amount = amountAfterDiscount;
    
    let uomAndConversion = `${updatedItem.uom_lvl_1}:${conv_lvl_1}`;
    if (updatedItem.uom_lvl_2 && updatedItem.uom_lvl_2 !== 'N/A if not available') {
      uomAndConversion += `,${updatedItem.uom_lvl_2}:${conv_lvl_2}`;
    }
    if (updatedItem.uom_lvl_3 && updatedItem.uom_lvl_3 !== 'N/A if not available') {
      uomAndConversion += `,${updatedItem.uom_lvl_3}:${conv_lvl_3}`;
    }
    
    return {
      ...updatedItem,
      qty_lvl_1: qty_lvl_1,
      qty_lvl_2: qty_lvl_2,
      qty_lvl_3: qty_lvl_3,
      quantity: totalQuantity,
      price_before_discount: priceBeforeDiscount,
      price_after_discount: priceAfterDiscount,
      amount: amount,
      amount_before_discount: amountBeforeDiscount,
      amount_after_discount: amountAfterDiscount,
      total_discount_amount: totalDiscountAmount * quantity,
      is_free_item: updatedItem.is_free_item ? 1 : 0,
      uom_and_conversion: uomAndConversion,
    };
  };

  const handleSaveItemInline = (updatedItem: any, index: number) => {
    const newItems = [...quotationItems];
    newItems[index] = {
      ...quotationItems[index],
      ...updatedItem,
    };
    setQuotationItems(newItems);
    form.setFieldsValue({ promo_sync_status: null });
    setHasItemChanged(true);
    message.success('Item updated successfully');
  };

  const handleDeleteItem = (index: number) => {
    const newItems = quotationItems.filter((_, i) => i !== index);
    setQuotationItems(newItems);
    form.setFieldsValue({ promo_sync_status: null });
  setHasItemChanged(true);
    message.success('Item deleted successfully');
  };

  const handleDuplicateItem = (index: number) => {
    const itemToDuplicate = quotationItems[index];
    const duplicatedItem = {
      ...itemToDuplicate,
      item_hash_reference: `${itemToDuplicate.item_ref ||itemToDuplicate.item_code}-${Date.now()}`,

    };
    setQuotationItems([...quotationItems, duplicatedItem]);
    form.setFieldsValue({ promo_sync_status: null });
  setHasItemChanged(true);
    message.success('Item duplicated successfully');
  };

  // ✅ NEW: Prepare duplicate data (tidak langsung POST)


// ✅ NEW: Actually create the duplicate


// ✅ Cancel duplicate


  const handleDuplicate = async () => {
  try {
    const values = await form.validateFields();
    setIsSaving(true);
    
    // Generate new name (hapus/kosongkan)
    const payload: Partial<QuotationRequest> = {
      // name dikosongkan agar auto-generate di backend
      name: undefined,
      docstatus_id: 0, // ✅ Set to Draft
      customer_ref: values.customer_ref,
      customer_name: values.customer_name,
      transaction_date: values.transaction_date ? dayjs(values.transaction_date).format('YYYY-MM-DD') : '',
      valid_till: values.valid_till ? dayjs(values.valid_till).format('YYYY-MM-DD') : '',
      branch_ref: values.branch_ref,
      branch_code: values.branch_code,
      branch_name: values.branch_name,
      branch_and_division_code: values.branch_and_division_code,
      branch_warehouse: values.branch_warehouse,
      division_ref: values.division_ref,
      division_code: values.division_code,
      division_name: values.division_name,
      sales_person_ref: values.sales_person_ref,
      sales_person_code: values.sales_person_code,
      price_list_ref: values.price_list_ref,
      price_list_code: values.price_list_code,
      customer_po_number: values.customer_po_number,
      sfa_reference_number: undefined, // ✅ Kosongkan SFA reference
      total_quantity: totals.totalQuantity,
      total: totals.total,
      sales_taxes_and_charges_ref: values.sales_taxes_and_charges_ref,
      sales_taxes_and_charges_code: values.sales_taxes_and_charges_code,
      sales_taxes_and_charges_rate: values.sales_taxes_and_charges_rate,
      total_taxes_and_charges: totals.totalTaxes,
      apply_additional_discount_on: values.apply_additional_discount_on,
      discount_percentage: values.discount_percentage,
      discount_amount: values.discount_amount,
      total_amount_after_discount: totals.totalAmountAfterDiscount,
      grand_total: totals.grandTotal,
      grand_total_after_discount: totals.grandTotalAfterDiscount,
      address_ref: values.address_code,
      address_code: values.address_code,
      pjp_id: values.pjp_id,
      is_promotion_calculated_manually: values.is_promotion_calculated_manually ? 1 : 0,
      sync_status: values.sync_status,
      stock_status: values.stock_status,
      sales_order_status: values.sales_order_status,
      customer_service_level: values.customer_service_level,
      items: quotationItems,
      promotions: promotions,
    };
    
    // ✅ POST request (bukan PUT)
    await dispatch(createQuotation(payload)).unwrap();

    setModalConfig({
      isOpen: true,
      type: 'success',
      title: 'Quotation Duplicated Successfully',
      message: `A copy of quotation "${values.name}" has been created successfully.`,
      payload: JSON.stringify(payload, null, 2),
    });
    
    message.success('Quotation duplicated successfully!');
  } catch (err: any) {
    const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

    setModalConfig({
      isOpen: true,
      type: 'error',
      title: backendError?.message || 'Duplicate Failed',
      message: 'Failed to duplicate quotation data.',
      error: backendError?.error || err?.message || 'Unexpected error occurred during duplication.',
    });
    message.error(err?.message || 'Failed to duplicate quotation');
  } finally {
    setIsSaving(false);
  }
};

  const handleBulkDeleteItems = (indices: number[]) => {
    const newItems = quotationItems.filter((_, i) => !indices.includes(i));
    setQuotationItems(newItems);
    form.setFieldsValue({ promo_sync_status: null });
  setHasItemChanged(true);
    message.success(`${indices.length} items deleted successfully`);
  };

  const itemRowClassName = (record: any) => {
    return record.is_free_item ? 'bg-green-50 dark:bg-green-900/20' : '';
  };

  // Filter quotation items based on search
const filteredQuotationItems = quotationItems.filter(item => {
  const matchItemRef = item.item_ref?.toLowerCase().includes(itemSearchFilter.itemRef.toLowerCase()) ?? true;
  const matchItemName = item.item_name?.toLowerCase().includes(itemSearchFilter.itemName.toLowerCase()) ?? true;
  
  return matchItemRef && matchItemName;
});

  const itemColumns = [
   {
    title: () => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <SearchOutlined style={{ fontSize: '16px', color: '#1890ff' }} />
          <span>Item Ref</span>
        </div>
        <Input
          placeholder="Search Item Ref..."
          value={itemSearchFilter.itemRef}
          onChange={(e) => {
            e.stopPropagation();
            setItemSearchFilter(prev => ({ ...prev, itemRef: e.target.value }));
          }}
          onClick={(e) => e.stopPropagation()}
          size="small"
          allowClear
          prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
          style={{ width: '100%' }}
        />
      </div>
    ),
    dataIndex: 'item_ref',
    key: 'item_ref',
    width: 200,
  },
  {
    title: () => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <SearchOutlined style={{ fontSize: '16px', color: '#1890ff' }} />
          <span>Item Name</span>
        </div>
        <Input
          placeholder="Search Item Name..."
          value={itemSearchFilter.itemName}
          onChange={(e) => {
            e.stopPropagation();
            setItemSearchFilter(prev => ({ ...prev, itemName: e.target.value }));
          }}
          onClick={(e) => e.stopPropagation()}
          size="small"
          allowClear
          prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
          style={{ width: '100%' }}
        />
      </div>
    ),
    dataIndex: 'item_name',
    key: 'item_name',
    width: 250,
  },
    {
      title: 'Qty Lvl 1',
      dataIndex: 'qty_lvl_1',
      key: 'qty_lvl_1',
      inputType: 'number' as const,
      min: 0,
      editable: true,
    },
    {
      title: 'Qty Lvl 2',
      dataIndex: 'qty_lvl_2',
      key: 'qty_lvl_2',
      inputType: 'number' as const,
      min: 0,
      editable: true,
    },
    {
      title: 'Qty Lvl 3',
      dataIndex: 'qty_lvl_3',
      key: 'qty_lvl_3',
      inputType: 'number' as const,
      min: 0,
      editable: true,
    },
    {
      title: 'UOM & Conversion',
      dataIndex: 'uom_and_conversion',
      key: 'uom_and_conversion',
      inputType: 'select' as const,
    },
    {
      title: 'Price List Rate',
      dataIndex: 'price_list_rate',
      key: 'price_list_rate',
      inputType: 'number' as const,
      min: 0,
      formatter: (value: number) => `${value?.toLocaleString('id-ID') || 0}`,
      parser: (value: any) => value?.replace(/\D/g, ''),
      render: (value: number) => `Rp ${value?.toLocaleString('id-ID') || 0}`,
      editable: true,
    },
    {
      title: 'Discount %',
      dataIndex: 'discount_percentage',
      key: 'discount',
      inputType: 'number' as const,
      min: 0,
      editable: true,
    },
    {
      title: 'Disc Amt',
      dataIndex: 'discount_amount',
      key: 'discount_amount',
      inputType: 'number' as const,
      min: 0,
      formatter: (value: number) => `${value?.toLocaleString('id-ID') || 0}`,
      parser: (value: any) => value?.replace(/\D/g, ''),
      render: (value: number) => `Rp ${value?.toLocaleString('id-ID') || 0}`,
      editable: true,
    },
  ];

  // PROMOTION HANDLERS
  const [promotionAppliedOn, setPromotionAppliedOn] = useState<string>('');
  const [promotionItemSearchValue, setPromotionItemSearchValue] = useState('');

  const handleAddPromotion = () => {
    promotionForm.resetFields();
    promotionForm.setFieldsValue({
      same_item: 0,
      allow_multiplication_for_price_discount: 0,
      allow_multiplication_for_product_discount: 0,
      calculate_on_previous_row: 0,
      is_auto_filled: 0,
      is_recursive: 0,
      is_bundle_promotion: 0,
      compare_with_total_qty: 0,
      min_qty: 0,
      max_qty: 0,
      min_amount: 0,
      max_amount: 0,
      rate: 0,
      discount_percentage: 0,
      discount_amount: 0,
      free_qty: 0,
      multiple_of_qty: 0,
      recurse_for: 0,
      rate_or_discount: 'Discount Percentage',
      multiple_of_uom: '',
      quotation_item: '',
    });
    setEditingPromotionIndex(null);
    setIsEditingPromotion(true);
    setPromotionAppliedOn('');
    setPromotionItemSearchValue('');
  };

  const handlePromotionAppliedOnChange = (value: string) => {
    setPromotionAppliedOn(value);
    promotionForm.setFieldsValue({ item_ref: undefined });
    
    if (value === 'Item Code') {
      dispatch(fetchItems({ limit: 10 }));
    }
  };

  const handlePromotionItemSearch = (value: string) => {
    setPromotionItemSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchItems({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchItems({ limit: 10 }));
    }
  };

  const handleEditPromotion = (index: number) => {
    const promotion = promotions[index];
    promotionForm.setFieldsValue(promotion);
    setEditingPromotionIndex(index);
    setIsEditingPromotion(true);
    setPromotionAppliedOn(promotion.applied_on || '');
  };

  const handleDeletePromotion = (index: number) => {
    const newPromotions = promotions.filter((_, i) => i !== index);
    setPromotions(newPromotions);
    message.success('Promotion deleted successfully');
  };

  const handleSavePromotion = async () => {
    try {
      const values = await promotionForm.validateFields();
      
      const promotionData: QuotationPromotion = {
        ...values,
        same_item: values.same_item ? 1 : 0,
        allow_multiplication_for_price_discount: values.allow_multiplication_for_price_discount ? 1 : 0,
        allow_multiplication_for_product_discount: values.allow_multiplication_for_product_discount ? 1 : 0,
        calculate_on_previous_row: values.calculate_on_previous_row ? 1 : 0,
        is_auto_filled: values.is_auto_filled ? 1 : 0,
        is_recursive: values.is_recursive ? 1 : 0,
        is_bundle_promotion: values.is_bundle_promotion ? 1 : 0,
        compare_with_total_qty: values.compare_with_total_qty ? 1 : 0,
        rate_or_discount: values.rate_or_discount || 'Discount Percentage',
        multiple_of_uom: values.multiple_of_uom || '',
        quotation_item: values.quotation_item || '',
        customer: values.customer || null,
        customer_name: values.customer_name || null,
        free_item: values.free_item || null,
        free_item_uom: values.free_item_uom || null,
      };
      
      if (editingPromotionIndex !== null) {
        const newPromotions = [...promotions];
        newPromotions[editingPromotionIndex] = promotionData;
        setPromotions(newPromotions);
        message.success('Promotion updated successfully');
      } else {
        setPromotions([...promotions, promotionData]);
        message.success('Promotion added successfully');
      }
      
      setIsEditingPromotion(false);
      promotionForm.resetFields();
      setEditingPromotionIndex(null);
    } catch (error) {
      console.error('Validation error:', error);
    }
  };

  const handleCancelPromotion = () => {
    setIsEditingPromotion(false);
    promotionForm.resetFields();
    setEditingPromotionIndex(null);
  };

  // ✅ GANTI SELURUH actionMenuItems dengan ini:
// ✅ GANTI SELURUH actionMenuItems dengan ini:
const actionMenuItems: MenuProps['items'] = isDuplicateMode ? [
  // ========================================
  // DUPLICATE MODE - Hanya bisa Create
  // ========================================
  {
    key: 'create',
    label: 'Create Quotation',
    icon: <Save className="w-4 h-4" />,
    onClick: handleCreateFromDuplicate,
    disabled: isSaving,
  },
  {
    type: 'divider',
  },
  {
    key: 'cancel-duplicate',
    label: 'Cancel Duplicate',
    icon: <X className="w-4 h-4" />,
    onClick: handleCancelDuplicateMode,
    danger: true,
  },
] : [
  // ========================================
  // EDIT MODE - Normal actions
  // ========================================
  {
    key: 'save',
    label: 'Save Changes',
    icon: <Save className="w-4 h-4" />,
    disabled: form.getFieldValue('docstatus_id') === 1 || isSubmitting || isPromoSyncPending,
    onClick: () => {
      const docstatus = form.getFieldValue('docstatus_id');


      if (docstatus !== 1) {
        handleSave();
      }
    },
  },
 {
  key: 'submit',
  label: (() => {
    const docstatus = form.getFieldValue('docstatus_id');
    const syncStatus = form.getFieldValue('sync_status');
    const salesOrderId = form.getFieldValue('sales_order_id');
    const lastUpdate = selectedQuotation?.updated_at;
    
    // Jika sudah submitted
    if (docstatus === 1) {
      // Cek kondisi re-submit
      const canResubmit = 
        syncStatus !== 'Quotation will not Proceed' &&
        (!salesOrderId || salesOrderId === 0) &&
        lastUpdate && checkLastUpdateDuration(lastUpdate);
      
      return canResubmit ? 'Re-Submit' : 'Submitted';
    }
    
    return 'Submit';
  })(),
  icon: (() => {
    const docstatus = form.getFieldValue('docstatus_id');
    const syncStatus = form.getFieldValue('sync_status');
    const salesOrderId = form.getFieldValue('sales_order_id');
    const lastUpdate = selectedQuotation?.updated_at;
    
    if (docstatus === 1) {
      const canResubmit = 
        syncStatus !== 'Quotation will not Proceed' &&
        (!salesOrderId || salesOrderId === 0) &&
        lastUpdate && checkLastUpdateDuration(lastUpdate);
      
      return canResubmit ? <ReloadOutlined className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />;
    }
    
    return <Save className="w-4 h-4" />;
  })(),
  disabled: (() => {
    const docstatus = form.getFieldValue('docstatus_id');
    const syncStatus = form.getFieldValue('sync_status');
    const salesOrderId = form.getFieldValue('sales_order_id');
    const lastUpdate = selectedQuotation?.updated_at;
    
    // Jika sudah submitted
    if (docstatus === 1) {
      // Cek apakah bisa re-submit
      const canResubmit = 
        syncStatus !== 'Quotation will not Proceed' &&
        (!salesOrderId || salesOrderId === 0) &&
        lastUpdate && checkLastUpdateDuration(lastUpdate);
      
      return !canResubmit; // Disable jika TIDAK bisa re-submit
    }
    
    // Validasi untuk submit pertama kali
    const allowedSyncStatus = ['Ready to Sync', 'Quotation will not Proceed'];
    if (!syncStatus || !allowedSyncStatus.includes(syncStatus)) {
      return true;
    }
    
    return false;
  })(),
  onClick: () => {
    const docstatus = form.getFieldValue('docstatus_id');
    const syncStatus = form.getFieldValue('sync_status');
    const allowedSyncStatus = ['Ready to Sync', 'Quotation will not Proceed'];
    
    // Validasi untuk submit pertama kali
    if (docstatus !== 1 && (!syncStatus || !allowedSyncStatus.includes(syncStatus))) {
      message.warning({
        content: `Cannot submit. Sync Status must be "Ready to Sync" or "Quotation will not Proceed"`,
        duration: 5,
      });
      return;
    }
    
    handleSubmit();
  },
},
  {
    type: 'divider',
  },
   {
    key: 'print',
    label: 'Print Preview',
    icon: <PrinterOutlined />,
    onClick: handlePrintPreview,
  },
{
  key: 'partial-process',
  label:
    form.getFieldValue('stock_status') === 'Awaiting for Stock' && isSubmitted
      ? 'Partial Processed'
      : 'Partial Process',
  icon: <ReloadOutlined />,
  disabled:
    form.getFieldValue('stock_status') !== 'Awaiting for Stock'
    && !isSubmitted,
  onClick: () => {
    const stockStatus = form.getFieldValue('stock_status');
    if (stockStatus === 'Awaiting for Stock') {
      handlePartialProcess();
    }
  },
},

  {
    type: 'divider',
  },
  {
    key: 'duplicate',
    label: 'Duplicate as New',
    icon: <CopyOutlined />,
    onClick: handleSwitchToDuplicateMode,
  },
];

  const promotionColumns = [
    {
      title: 'Promotional Scheme',
      dataIndex: 'promotional_scheme',
      key: 'promotional_scheme',
    },
    {
      title: 'Applied On',
      dataIndex: 'applied_on',
      key: 'applied_on',
    },
    {
      title: 'Item Ref',
      dataIndex: 'item_ref',
      key: 'item_ref',
    },
    {
      title: 'Discount Type',
      dataIndex: 'rate_or_discount',
      key: 'rate_or_discount',
    },
    {
      title: 'Discount %',
      dataIndex: 'discount_percentage',
      key: 'discount_percentage',
      render: (value: number) => `${value || 0}%`,
    },
    {
      title: 'Free Qty',
      dataIndex: 'free_qty',
      key: 'free_qty',
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, __: any, index: number) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => handleEditPromotion(index)}
            size="small"
          />
          <Popconfirm
            title="Delete promotion"
            description="Are you sure to delete this promotion?"
            onConfirm={() => handleDeletePromotion(index)}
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

  if (loading && !selectedQuotation) {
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
  {isDuplicateMode ? 'Create New Quotation (Duplicate)' : 'Edit Quotation'}
</h1>
<p style={{ 
  fontSize: '14px',
  color: 'var(--theme-text-secondary)'
}}>
  {isDuplicateMode 
    ? `Creating new quotation from "${originalQuotationName}"` 
    : 'Update quotation information and items'
  }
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
  
  <ActionDropdown
  // ✅ Save/Create Button
  showSaveButton={true}
  onSave={isDuplicateMode ? handleCreateFromDuplicate : handleSave}
  saveButtonText={isDuplicateMode ? 'Create' : 'Save'}
  saveButtonDisabled={isDuplicateMode 
    ? isSaving 
    : (isSaving || isSubmitting || selectedQuotation?.docstatus_id === 1)
  }
  saveButtonLoading={isSaving}
  
  // ✅ Cancel Button
  showCancelButton={true}
  
  // ✅ Dropdown (More Actions)
  items={actionMenuItems}
  buttonText="More"
  buttonType="default"
  loading={isSaving || isSubmitting}
/>


                 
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
                  <Form form={form} layout="vertical" disabled={isSubmitted && !isDuplicateMode}>
                    {/* Basic Information */}
                    <Card 
                      title={<span><FileText className="w-5 h-5 inline mr-2" />Basic Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Quotation Name"
                            name="name"
                          >
                            <Input placeholder="Auto-generated" size="middle" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Customer (customer_ref)" 
                            name="customer_ref"
                            rules={[{ required: true, message: 'Please select customer!' }]}
                          >
                            <Select 
                              placeholder="Select customer" 
                              size="middle"
                              showSearch
                              optionFilterProp="children"
                              loading={customersLoading}
                              onChange={handleCustomerChange}
                              onSearch={handleCustomerSearch}
                              filterOption={false}
                              disabled={isSubmitted}
                            >
                              {customers.map((customer: Customer) => (
                                <Select.Option key={customer.name} value={customer.name}>
                                  {customer.customer} ({customer.name})
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Customer Name" 
                            name="customer_name"
                            rules={[{ required: true, message: 'Customer name is required!' }]}
                          >
                            <Input placeholder="Auto-filled from customer selection" size="middle" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Document Status" 
                            name="docstatus_id"
                          >
                            <Form.Item noStyle shouldUpdate>
                              {({ getFieldValue }) => {
                                const status = getFieldValue('docstatus_id');
                                const isSubmitted = status === 1;
                                
                                return (
                                  <div style={{ 
                                    padding: '8px 12px',
                                    borderRadius: '6px',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    background: isSubmitted 
                                      ? 'var(--theme-emerald-50, #ecfdf5)'
                                      : 'var(--theme-bg-tertiary)',
                                    color: isSubmitted 
                                      ? 'var(--theme-emerald-900, #064e3b)'
                                      : 'var(--theme-text-primary)',
                                    border: `2px solid ${isSubmitted ? 'var(--theme-emerald-500)' : 'var(--theme-yellow-500)'}`,
                                    fontWeight: 600,
                                    fontSize: '14px'
                                  }}>
                                    <span style={{
                                      width: '8px',
                                      height: '8px',
                                      borderRadius: '50%',
                                      background: isSubmitted ? 'var(--theme-emerald-500)' : 'var(--theme-yellow-500)'
                                    }} />
                                    {isSubmitted ? 'Submitted' : 'Draft'}
                                  </div>
                                );
                              }}
                            </Form.Item>
                          </Form.Item>
                        </Col>
                      </Row>


<Row gutter={16}>
  <Col span={12}>
    <Form.Item
      label="Transaction Date"
      name="transaction_date"
      rules={[{ required: true, message: 'Please select transaction date!' }]}
    >
      {/* ✅ TAMBAHKAN onChange di sini */}
      <DatePicker 
        style={{ width: '100%' }} 
        size="middle" 
        format="DD/MM/YYYY"
        onChange={handleTransactionDateChange}
      />
    </Form.Item>
  </Col>
  <Col span={12}>
    <Form.Item 
      label="Valid Till" 
      name="valid_till"
      rules={[{ required: true, message: 'Please select valid till date!' }]}
    >
      <DatePicker 
        style={{ width: '100%' }} 
        size="middle" 
        format="DD/MM/YYYY"
        onChange={handleValidTillChange}
      />
    </Form.Item>
  </Col>
</Row>
                      <Row gutter={16}>
                        <Col span={12}>
                                                  <Form.Item
                                                    label="Branch"
                                                    name="branch_code"
                                                    rules={[
                                                      {
                                                        required: true,
                                                        message: "Please select branch!",
                                                      },
                                                    ]}
                                                  >
                                                    <Select
                                                      placeholder="Select branch"
                                                      size="middle"
                                                      showSearch
                                                      optionFilterProp="children"
                                                      loading={branchesLoading}
                                                      onChange={handleBranchChange}
                                                      onSearch={handleBranchSearch}
                                                      filterOption={false}
                                                    >
                                                      {branches.map((branch: Branch) => (
                                                        <Select.Option
                                                          key={branch.code}
                                                          value={branch.code}
                                                        >
                                                          {branch.name} ({branch.code})
                                                        </Select.Option>
                                                      ))}
                                                    </Select>
                                                  </Form.Item>
                                                  <Form.Item name="branch_ref" hidden>
                                                    <Input />
                                                  </Form.Item>
                                                  <Form.Item name="branch_name" hidden>
                                                    <Input />
                                                  </Form.Item>
                                                </Col>
                                                <Col span={12}>
                                                  <Form.Item
                                                    label="Branch Warehouse"
                                                    name="branch_warehouse"
                                                    tooltip="Auto-filled from selected branch"
                                                  >
                                                    <Input
                                                      placeholder="Auto-filled from branch"
                                                      size="middle"
                                                      disabled
                                                    />
                                                  </Form.Item>
                                                </Col>
                        <Col span={12}>
                          <Form.Item
                                                     label="Division"
                                                     name="division_code"
                         
                                                     tooltip={
                                                       customerDivisions.length > 0
                                                         ? "Divisions from selected customer"
                                                         : "All available divisions"
                                                     }
                                                   >
                                                     <Select
                                                       placeholder="Select division"
                                                       size="middle"
                                                       showSearch
                                                       optionFilterProp="children"
                                                       loading={divisionsLoading}
                                                       onChange={handleDivisionChange}
                                                       onSearch={handleDivisionSearch}
                                                       filterOption={false}
                                                       disabled={!form.getFieldValue("customer_ref")}
                                                     >
                                                       {/* Prioritize customer divisions */}
                                                       {customerDivisions.length > 0
                                                         ? customerDivisions.map(
                                                             (div: any, index: number) => (
                                                               <Select.Option
                                                                 key={`customer-div-${index}`}
                                                                 value={div.division_ref}
                                                               >
                                                                 {div.division_ref} (From Customer)
                                                               </Select.Option>
                                                             )
                                                           )
                                                         : /* Fallback to all divisions */
                                                           divisions.map((division: Division) => (
                                                             <Select.Option
                                                               key={division.division_code}
                                                               value={division.division_code}
                                                             >
                                                               {division.division_name || division.name}{" "}
                                                               ({division.division_code})
                                                             </Select.Option>
                                                           ))}
                                                     </Select>
                                                   </Form.Item>
                          <Form.Item name="division_ref" hidden><Input /></Form.Item>
                          <Form.Item name="division_name" hidden><Input /></Form.Item>
                          <Form.Item name="branch_and_division_code" hidden><Input /></Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Sales Person Ref" 
                            name="sales_person_ref"
                          >
                            <Input 
                              placeholder="Auto -filled from division" 
                              size="middle"
                              onChange={(e) => {
                                form.setFieldsValue({ sales_person_ref: e.target.value });
                              }}
                              readOnly
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Price List Ref" 
                            name="price_list_ref"
                          >
                            <Input 
                              placeholder="Auto-filled from division" 
                              size="middle"
                              onChange={(e) => {
                                form.setFieldsValue({ price_list_ref: e.target.value });
                              }}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Customer PO Number" 
                            name="customer_po_number"
                          >
                            <Input placeholder="Enter PO number" size="middle" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="SFA Reference Number" 
                            name="sfa_reference_number"
                          >
                            <Input placeholder="Enter SFA reference" size="middle" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    <Card 
                      title={<span><Tag className="w-5 h-5 inline mr-2" />Additional Information</span>}
                      style={{ borderRadius: '12px', marginTop: "25px" }}
                    >
                      <Row gutter={16}>
                       <Col span={12}>
  <Form.Item 
    label="Address" 
    name="address_ref"
    tooltip="Select address or auto-filled from customer"
  >
    <Select
      placeholder="Select address"
      size="middle"
      showSearch
      optionFilterProp="children"
      loading={addressesLoading}
      onChange={handleAddressChange}
      onSearch={handleAddressSearch}
      filterOption={false}
      allowClear
    >
      {addresses.map((address: Address) => (
        <Select.Option
          key={address.name}
          value={address.name}
        >
          {address.address_title} - {address.city} ({address.name})
        </Select.Option>
      ))}
    </Select>
  </Form.Item>
  <Form.Item name="address_ref" hidden>
    <Input />
  </Form.Item>
</Col>
<Col span={12}>
  <Form.Item 
    label="PJP (Plan Journey Plan)" 
    name="pjp_id"
    tooltip="Select Plan Journey Plan"
  >
    <Select
      placeholder="Select PJP"
      size="middle"
      showSearch
      optionFilterProp="children"
      loading={pjpsLoading}
      onChange={handlePJPChange}
      onSearch={handlePJPSearch}
      filterOption={false}
      allowClear
    >
      {pjps.map((pjp: PJP) => (
        <Select.Option
          key={pjp.id}
          value={pjp.id}
        >
          {pjp.name} - {pjp.salesman_name} ({pjp.date})
        </Select.Option>
      ))}
    </Select>
  </Form.Item>
</Col>
                      </Row>
                      <Row gutter={16}>
  <Col span={8}>
    <Form.Item label="Sync Status" name="sync_status">
      <Select placeholder="Select sync status" size="middle">
        <Select.Option value="Draft">Draft</Select.Option>
        <Select.Option value="Not Ready to Sync">Not Ready to Sync</Select.Option>
        <Select.Option value="Ready to Sync">Ready to Sync</Select.Option>
        <Select.Option value="Synchronized">Synchronized</Select.Option>
        <Select.Option value="Frozen or Disabled Customer">Frozen or Disabled Customer</Select.Option>
        <Select.Option value="Sync Error">Sync Error</Select.Option>
        <Select.Option value="Quotation will not Proceed">Quotation will not Proceed</Select.Option>
      </Select>
    </Form.Item>
  </Col>
  <Col span={8}>
    <Form.Item label="Stock Status" name="stock_status">
      <Select placeholder="Select stock status" size="middle">
        <Select.Option value="Fulfilled">Fulfilled</Select.Option>
        <Select.Option value="Waiting for Stock">Waiting for Stock</Select.Option>
        <Select.Option value="Partial Process">Partial Process</Select.Option>
        <Select.Option value="Awaiting for Stock">Awaiting for Stock</Select.Option>
      </Select>
    </Form.Item>
  </Col>
  <Col span={8}>
    <Form.Item 
      label="Sales Order Progress" 
      name="sales_order_status"
      tooltip="Track the progress status of sales order"
    >
      <Select placeholder="Select sales order progress" size="middle">
        <Select.Option value="Awaiting for PJP to Finish">Awaiting for PJP to Finish</Select.Option>
        <Select.Option value="Over Limit">Over Limit</Select.Option>
        <Select.Option value="Stock Approval">Stock Approval</Select.Option>
        <Select.Option value="Sales Order is for Delivery and Billing">Sales Order is for Delivery and Billing</Select.Option>
        <Select.Option value="Expired">Expired</Select.Option>
        <Select.Option value="Order Not Approved">Order Not Approved</Select.Option>
        <Select.Option value="Minimum Purchase Not Met">Minimum Purchase Not Met</Select.Option>
        <Select.Option value="Customer is Frozen or Disabled">Customer is Frozen or Disabled</Select.Option>
        <Select.Option value="Customer is Currently Blocked">Customer is Currently Blocked</Select.Option>
        <Select.Option value="Pending Other Quotations Submission">Customer is Currently Blocked</Select.Option>
      </Select>
    </Form.Item>
  </Col>

  <Col span={12}>
    <Form.Item
      label="Sales Order ID"
      name="sales_order_id"
      tooltip="ID of related Sales Order if converted"
    >
      <InputNumber
        placeholder="Enter Sales Order ID"
        size="middle"
        style={{ width: "100%" }}
        min={0}
      />
    </Form.Item>
  </Col>
  
                        <Col span={8}>
                           <Form.Item
                           label="Customer Service Level"
                           name="customer_service_level"
                           valuePropName="checked"
                           getValueFromEvent={(checked) => (checked ? 1 : 0)}
                         >
                           <Switch
                             checkedChildren="Yes"
                             unCheckedChildren="No"
                           />
                         </Form.Item>
                        </Col>
                      </Row>
                       <Row gutter={16}>
  <Col span={24}>
    <Form.Item 
      label="Promo Sync Status" 
      name="promo_sync_status"
      tooltip={hasItemChanged 
        ? "Status telah di-reset karena item berubah" 
        : "Status sinkronisasi promosi"
      }
    >
      <Input 
        placeholder={hasItemChanged ? "Reset - item telah berubah" : "Enter promo sync status"} 
        size="middle" 
        disabled={true}  // ✅ Selalu disabled
        style={{
          backgroundColor: hasItemChanged ? '#fff7e6' : undefined,
          borderColor: hasItemChanged ? '#faad14' : undefined,
        }}
      />
    </Form.Item>
    {hasItemChanged && (
      <div style={{ 
        color: '#faad14', 
        fontSize: '12px', 
        marginTop: '-20px',
        marginBottom: '16px'
      }}>
        ⚠️ Promo sync status telah di-reset karena ada perubahan pada item
      </div>
    )}
  </Col>
</Row>
<Row gutter={16}>

</Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Promotion Calculated Manually" 
                            name="is_promotion_calculated_manually"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                            />
                          </Form.Item>
                          
                        </Col>
                      </Row>
                    </Card>

                    

                    {/* Tax & Discount Card - PINDAH KE SINI (setelah Basic Information) */}
                    
           

                  {/* Items Section */}
                  {/* Items Section */}
<Card 
  title={<span><ShoppingCart className="w-5 h-5 inline mr-2" />Quotation Items</span>}
  style={{ borderRadius: '12px', marginTop: "25px" }}
  extra={
    <Space>
      {(itemSearchFilter.itemRef || itemSearchFilter.itemName) && (
        <div style={{ 
          padding: '4px 12px', 
          background: isDark ? '#1f2937' : '#e6f7ff',
          borderRadius: '6px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          border: `1px solid ${isDark ? '#374151' : '#91d5ff'}`
        }}>
          <SearchOutlined style={{ color: '#1890ff' }} />
          <span style={{ 
            fontSize: '14px', 
            color: 'var(--theme-text-primary)',
            fontWeight: 500
          }}>
            {filteredQuotationItems.length} / {quotationItems.length} items
          </span>
          <Button 
            type="link" 
            size="small"
            onClick={() => setItemSearchFilter({ itemRef: '', itemName: '' })}
            style={{ padding: '0 8px', height: '24px' }}
          >
            Clear
          </Button>
        </div>
      )}
      <Button 
        type="primary" 
        icon={<PlusOutlined />} 
        onClick={handleAddItem}
        disabled={isSubmitted && !isDuplicateMode}
      >
        Add Item
      </Button>
    </Space>
  }
>
  <EditableTableClickToEdit
    columns={itemColumns}
    dataSource={filteredQuotationItems}
    onSave={(updatedItem, index) => {
      // ⚠️ IMPORTANT: Cari index asli dari array yang belum difilter
      const actualIndex = quotationItems.findIndex(item => 
        item.item_hash_reference === filteredQuotationItems[index].item_hash_reference
      );
      handleSaveItemInline(updatedItem, actualIndex);
    }}
    onDelete={(index) => {
      const actualIndex = quotationItems.findIndex(item => 
        item.item_hash_reference === filteredQuotationItems[index].item_hash_reference
      );
      handleDeleteItem(actualIndex);
    }}
    onAdd={handleAddItem}
    onDuplicate={(index) => {
      const actualIndex = quotationItems.findIndex(item => 
        item.item_hash_reference === filteredQuotationItems[index].item_hash_reference
      );
      handleDuplicateItem(actualIndex);
    }}
    onBulkDelete={(indices) => {
      const actualIndices = indices.map(filteredIndex => 
        quotationItems.findIndex(item => 
          item.item_hash_reference === filteredQuotationItems[filteredIndex].item_hash_reference
        )
      );
      handleBulkDeleteItems(actualIndices);
    }}
    onEditFull={(index) => {
      const actualIndex = quotationItems.findIndex(item => 
        item.item_hash_reference === filteredQuotationItems[index].item_hash_reference
      );
      handleEditItemFull(actualIndex);
    }}
    editableFields={['qty_lvl_1', 'qty_lvl_2', 'qty_lvl_3', 'price_list_rate', 'discount_percentage', 'discount_amount']}
    addButtonText="Add Item"
    emptyText={
      itemSearchFilter.itemRef || itemSearchFilter.itemName
        ? (
            <div style={{ padding: '24px', textAlign: 'center' }}>
              <SearchOutlined style={{ fontSize: '48px', color: '#bfbfbf', marginBottom: '16px' }} />
              <div style={{ fontSize: '16px', color: 'var(--theme-text-secondary)', marginBottom: '8px' }}>
                No items found
              </div>
              <div style={{ fontSize: '14px', color: 'var(--theme-text-tertiary)' }}>
                Try adjusting your search filters
              </div>
              <Button 
                type="link" 
                onClick={() => setItemSearchFilter({ itemRef: '', itemName: '' })}
                style={{ marginTop: '12px' }}
              >
                Clear all filters
              </Button>
            </div>
          )
        : "No items added yet. Click 'Add Item' to create one."
    }
    showBulkActions={true}
    showDuplicate={true}
    autoCalculate={autoCalculateItem}
    rowClassName={itemRowClassName}
  />
</Card>

                  {/* Promotions Section */}
                  <Card 
                    title={<span><Tag className="w-5 h-5 inline mr-2" />Promotions</span>}
                    style={{ borderRadius: '12px', marginTop: "25px" }}
                    extra={
                      <Space>
                        {selectedPromotionKeys.length > 0 && (
                          <Popconfirm
                            title={`Delete ${selectedPromotionKeys.length} promotion(s)?`}
                            description="Are you sure to delete selected promotions?"
                            onConfirm={() => {
                              const indices = selectedPromotionKeys.map(key => Number(key));
                              const newPromotions = promotions.filter((_, i) => !indices.includes(i));
                              setPromotions(newPromotions);
                              setSelectedPromotionKeys([]);
                              message.success(`${indices.length} promotion(s) deleted`);
                            }}
                            okText="Yes"
                            cancelText="No"
                          >
                            <Button 
                              danger
                              icon={<DeleteOutlined />}
                            >
                              Delete Selected ({selectedPromotionKeys.length})
                            </Button>
                          </Popconfirm>
                        )}
                        <Button 
                          type="primary" 
                          icon={<PlusOutlined />} 
                          onClick={handleAddPromotion}
                        >
                          Add Promotion
                        </Button>
                      </Space>
                    }
                  >
                    <Table 
                      columns={promotionColumns} 
                      dataSource={promotions}
                      rowKey={(_, index) => index?.toString() || '0'}
                      pagination={false}
                      locale={{ emptyText: 'No promotions added yet. Click "Add Promotion" to create one.' }}
                      scroll={{ x: 'max-content' }}
                      rowSelection={{
                        selectedRowKeys: selectedPromotionKeys,
                        onChange: (selectedKeys: React.Key[]) => {
                          setSelectedPromotionKeys(selectedKeys);
                        },
                      }}
                    />
                  </Card>
                  <Card 
                      title={
                        <span>
                          <DollarSign className="w-5 h-5 inline mr-2" />
                          Tax & Discount
                        </span>
                      }
                      style={{ borderRadius: "12px", marginTop: "25px" }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Sales Tax and Charge" 
                            name="sales_taxes_and_charges_ref"
                          >
                            <Select 
                              placeholder="Select tax template"
                              size="middle"
                              showSearch
                              optionFilterProp="children"
                              loading={salesTaxLoading}
                              onChange={handleSalesTaxChange}
                              onSearch={handleSalesTaxSearch}
                              filterOption={false}
                              allowClear
                            >
                              {salesTaxesAndCharges.map((tax: any) => (
                                <Select.Option key={tax.name} value={tax.name}>
                                  {tax.title} - {tax.rate}% ({tax.name})
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>
                          <Form.Item name="sales_taxes_and_charges_code" hidden>
                            <Input />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Sales Tax Rate (%)" 
                            name="sales_taxes_and_charges_rate"
                            tooltip="Auto-filled from selected tax template"
                          >
                            <InputNumber 
                              placeholder="0" 
                              min={0}
                              max={100}
                              style={{ width: '100%' }}
                              size="middle"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      
                      <Row gutter={16}>
                        <Col span={12}>
<Form.Item
  label="Apply Discount On"
  name="apply_additional_discount_on"
  initialValue="Net Total"
>
  <Input readOnly />
</Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Discount Percentage (%)"
                            name="discount_percentage"
                          >
                            <InputNumber
                              placeholder="0"
                              min={0}
                              max={100}
                              style={{ width: "100%" }}
                              size="middle"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Discount Amount"
                            name="discount_amount"
                          >
                            <InputNumber
                              placeholder="0"
                              min={0}
                              style={{ width: "100%" }}
                              size="middle"
                              formatter={(value) =>
                                `Rp ${value}`.replace(
                                  /\B(?=(\d{3})+(?!\d))/g,
                                  ","
                                )
                              }
                              parser={(value: any) =>
                                value!.replace(/Rp\s?|(,*)/g, "")
                              }
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Total Taxes and Charges" 
                            name="total_taxes_and_charges"
                            tooltip="Auto-calculated from tax rate"
                          >
                            <InputNumber 
                              placeholder="0" 
                              style={{ width: '100%' }}
                              size="middle"
                              disabled
                              value={Math.round(totals.totalTaxes)}
                              formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      
                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item 
                            label="Total Quantity" 
                            tooltip="Auto-calculated from all items"
                          >
                            <InputNumber 
                              style={{ width: '100%' }}
                              size="middle"
                              disabled
                              value={Math.round(totals.totalQuantity)}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item 
                            label="Total" 
                            tooltip="Sum of all item amounts"
                          >
                            <InputNumber 
                              style={{ width: '100%' }}
                              size="middle"
                              disabled
                              value={Math.round(totals.total)}
                              formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item 
                            label="Total After Discount"
                            tooltip="Total after applying discount"
                          >
                            <InputNumber 
                              style={{ width: '100%' }}
                              size="middle"
                              disabled
                              value={Math.round(totals.totalAmountAfterDiscount)}
                              formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Grand Total"
                            tooltip="Total + Taxes (before discount)"
                          >
                            <InputNumber 
                              style={{ width: '100%' }}
                              size="middle"
                              disabled
                              value={Math.round(totals.grandTotal)}
                              formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          {/* <Form.Item 
                            label="Grand Total After Discount"
                            tooltip="Final total after discount and taxes"
                          >
                            <InputNumber 
                              style={{ width: '100%' }}
                              size="middle"
                              disabled
                              value={Math.round(totals.grandTotalAfterDiscount)}
                              formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            />
                          </Form.Item> */}
                        </Col>
                      </Row>
                    </Card>

                    <Card 
  title={
    <span>
      <Tag className="w-5 h-5 inline mr-2" />
      Promotion Information
    </span>
  }
  style={{ borderRadius: "12px", marginTop: "25px" }}
>

  
  <Row gutter={16}>
    <Col span={24}>
      <Form.Item 
        label="Promotion Result" 
        name="promotion_results"
        tooltip="Result dari kalkulasi promosi (JSON format)"
      >
        <Input.TextArea
          rows={10}
          placeholder="Promotion calculation result (auto-filled by system)"
          style={{ 
            fontFamily: 'monospace', 
            fontSize: '11px',
            background: 'var(--theme-bg-tertiary)',
          }}
          onChange={(e) => setPromotionResult(e.target.value)}
        />
      </Form.Item>
    </Col>
  </Row>
</Card>

                    {/* Activity Section */}
<Card 
  title={
    <span>
      <MessageOutlined className="w-5 h-5 inline mr-2" />
      Activity
    </span>
  }
  style={{ borderRadius: '12px', marginTop: "25px" }}
  extra={
    <Button 
      type="primary" 
      icon={<PlusOutlined />} 
      onClick={() => setIsAddingComment(true)}
    >
      Add Comment
    </Button>
  }
>
  {/* Add Comment Form */}
  {isAddingComment && (
    <div style={{ 
      marginBottom: '16px', 
      padding: '16px', 
      background: 'var(--theme-bg-tertiary)',
      borderRadius: '8px'
    }}>
      <Form form={commentForm} layout="vertical">
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Comment Type"
              name="comment_type"
              initialValue="Comment"
            >
              <Select placeholder="Select type">
                <Select.Option value="Comment">Comment</Select.Option>
                <Select.Option value="Info">Info</Select.Option>
                <Select.Option value="Warning">Warning</Select.Option>
                <Select.Option value="Note">Note</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Email (Optional)"
              name="comment_email"
            >
              <Input placeholder="Enter email" type="email" />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item
          label="Comment"
          name="content"
          rules={[{ required: true, message: 'Please enter comment!' }]}
        >
          <Input.TextArea 
            rows={4} 
            placeholder="Write your comment here..."
          />
        </Form.Item>
        <Space>
          <Button type="primary" onClick={handleAddComment}>
            Submit Comment
          </Button>
          <Button onClick={() => {
            setIsAddingComment(false);
            commentForm.resetFields();
          }}>
            Cancel
          </Button>
        </Space>
      </Form>
    </div>
  )}

  {/* Comments List */}
  <Spin spinning={commentsLoading}>
    {comments && comments.length > 0 ? (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {comments.map((comment: Comment) => (
          <div 
            key={comment.id}
            style={{
              padding: '12px',
              background: 'var(--theme-bg-tertiary)',
              borderRadius: '8px',
              borderLeft: `3px solid ${
                comment.comment_type === 'Warning' ? '#faad14' :
                comment.comment_type === 'Info' ? '#1890ff' :
                comment.comment_type === 'Note' ? '#52c41a' :
                '#8b949e'
              }`
            }}
          >
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              marginBottom: '8px'
            }}>
              <Space>
                <span style={{ 
                  fontWeight: 600,
                  color: 'var(--theme-text-primary)'
                }}>
                  {comment.created_by || 'Unknown User'}
                </span>
                <span style={{
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  background: comment.comment_type === 'Warning' ? '#fff7e6' :
                             comment.comment_type === 'Info' ? '#e6f7ff' :
                             comment.comment_type === 'Note' ? '#f6ffed' :
                             'var(--theme-bg-secondary)',
                  color: comment.comment_type === 'Warning' ? '#faad14' :
                         comment.comment_type === 'Info' ? '#1890ff' :
                         comment.comment_type === 'Note' ? '#52c41a' :
                         'var(--theme-text-secondary)'
                }}>
                  {comment.comment_type}
                </span>
              </Space>
              <span style={{ 
                fontSize: '12px',
                color: 'var(--theme-text-secondary)'
              }}>
                {new Date(comment.created_at).toLocaleString()}
              </span>
            </div>
            <div style={{ 
              color: 'var(--theme-text-primary)',
              whiteSpace: 'pre-wrap'
            }}>
              {comment.content}
            </div>
            {comment.comment_email && (
              <div style={{ 
                marginTop: '8px',
                fontSize: '12px',
                color: 'var(--theme-text-secondary)'
              }}>
                📧 {comment.comment_email}
              </div>
            )}
          </div>
        ))}
      </div>
    ) : (
      <div style={{ 
        textAlign: 'center',
        padding: '24px',
        color: 'var(--theme-text-secondary)'
      }}>
        No activity yet. Be the first to comment!
      </div>
    )}
  </Spin>
</Card>

                    {/* Additional Info */}
                    
                      </Form>
                         
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Summary
                    </h3>

                    <Statistic
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Total Quantity</span>}
                      value={Math.round(totals.totalQuantity)}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                    />

                    <Statistic
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Subtotal</span>}
                      value={Math.round(totals.total)}
                      prefix="Rp"
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                      style={{ marginTop: '16px' }}
                    />

                    <Statistic
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Tax</span>}
                      value={Math.round(totals.totalTaxes)}
                      prefix="Rp"
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                      style={{ marginTop: '16px' }}
                    />

                    <Statistic
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Grand Total</span>}
                      value={Math.round(totals.grandTotal)}
                      prefix="Rp"
                      valueStyle={{ color: 'var(--theme-emerald-500)', fontSize: '16px', fontWeight: 600 }}
                      style={{ marginTop: '16px' }}
                    />

                  </Card>

                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Details
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Items:</strong> {quotationItems.length}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Promotions:</strong> {promotions.length}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Customer:</strong> {form.getFieldValue('customer_name') || 'Not selected'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Branch:</strong> {form.getFieldValue('branch_ref') || 'Not selected'}
                      </div>
                      <div>
                        <strong>Division:</strong> {form.getFieldValue('division_ref') || 'Not selected'}
                      </div>
                    </div>
                  </Card>


                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Metadata
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Created:</strong> {selectedQuotation?.created_at ? new Date(selectedQuotation.created_at).toLocaleString() : 'N/A'}
                      </div>
                      <div>
                        <strong>Last Updated:</strong> {selectedQuotation?.updated_at ? new Date(selectedQuotation.updated_at).toLocaleString() : 'N/A'}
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
        />

        {/* Item Form Modal - REST OF THE CODE REMAINS SAME */}
        {/* ... (Item Form Modal code tidak berubah) ... */}
        
        {/* Promotion Form Modal - REST OF THE CODE REMAINS SAME */}
        {/* ... (Promotion Form Modal code tidak berubah) ... */}


        {/* Item Form Modal */}
  <FormModal     
  isOpen={isEditingItem}
  onClose={handleCancelItem}
  onSave={handleSaveItem}
  title={editingItemIndex !== null ? 'Edit Item' : 'Add Item'}
  saveButtonText={editingItemIndex !== null ? 'Update Item' : 'Add Item'}
  width={900}
  loading={false}
  isDark={isDark}
>
  <Form form={itemForm} layout="vertical">
    {/* ============ 1. ITEM SELECTION ============ */}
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
        <Form.Item label="Item Ref" name="item_ref">
          <Input placeholder="Item code (auto-filled)" disabled />
        </Form.Item>
      </Col>
    </Row>

    <Row gutter={16}>
      <Col span={12}>
        <Form.Item label="Item Group" name="item_group">
          <Input placeholder="Item group (auto-filled)" disabled />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item label="Margin Type" name="margin_type">
          <Select placeholder="Select margin type">
            <Select.Option value="Percentage">Percentage</Select.Option>
            <Select.Option value="Amount">Amount</Select.Option>
          </Select>
        </Form.Item>
      </Col>
    </Row>

    {/* ============ 2. UOM LEVELS (Input Quantity) ============ */}
    {/* UOM LEVEL 3 - TERTIARY (PALING ATAS) */}
    <Row gutter={16}>
      <Col span={8}>
        <Form.Item
          label="Qty Level 3"
          name="qty_lvl_3"
          tooltip="Enter quantity in tertiary unit"
        >
          <Form.Item 
            shouldUpdate={(prevValues, curValues) => 
              prevValues.uom_lvl_3 !== curValues.uom_lvl_3 || 
              prevValues.qty_lvl_3 !== curValues.qty_lvl_3
            }
          >
            {() => {
              const hasUomLevel3 = itemForm.getFieldValue('uom_lvl_3') && 
                                   itemForm.getFieldValue('uom_lvl_3') !== 'N/A if not available' &&
                                   itemForm.getFieldValue('uom_lvl_3') !== null;
              const currentQty = itemForm.getFieldValue('qty_lvl_3');
              
              return (
                <InputNumber 
                  placeholder="0" 
                  min={0}
                  style={{ width: '100%' }}
                  onChange={(value) => handleQtyLevelChange(value, 3)}
                  disabled={!hasUomLevel3}
                  value={currentQty}
                />
              );
            }}
          </Form.Item>
        </Form.Item>
      </Col>
      <Col span={8}>
        <Form.Item
          label="UOM Level 3"
          name="uom_lvl_3"
          tooltip="Tertiary UOM if available"
        >
          <Input placeholder="N/A if not available" disabled />
        </Form.Item>
      </Col>
      <Col span={8}>
        <Form.Item
          label="Conv Level 3"
          name="conv_lvl_3"
          tooltip="Conversion factor for level 3"
        >
          <InputNumber 
            placeholder="0" 
            min={0}
            style={{ width: '100%' }}
            disabled
          />
        </Form.Item>
      </Col>
    </Row>

    {/* UOM LEVEL 2 - SECONDARY */}
    <Row gutter={16}>
      <Col span={8}>
        <Form.Item
          label="Qty Level 2"
          name="qty_lvl_2"
          tooltip="Enter quantity in secondary unit"
        >
          <Form.Item 
            shouldUpdate={(prevValues, curValues) => 
              prevValues.uom_lvl_2 !== curValues.uom_lvl_2 || 
              prevValues.qty_lvl_2 !== curValues.qty_lvl_2
            }
          >
            {() => {
              const hasUomLevel2 = itemForm.getFieldValue('uom_lvl_2') && 
                                   itemForm.getFieldValue('uom_lvl_2') !== 'N/A if not available' &&
                                   itemForm.getFieldValue('uom_lvl_2') !== null;
              const currentQty = itemForm.getFieldValue('qty_lvl_2');
              
              return (
                <InputNumber 
                  placeholder="0" 
                  min={0}
                  style={{ width: '100%' }}
                  onChange={(value) => handleQtyLevelChange(value, 2)}
                  disabled={!hasUomLevel2}
                  value={currentQty}
                />
              );
            }}
          </Form.Item>
        </Form.Item>
      </Col>
      <Col span={8}>
        <Form.Item
          label="UOM Level 2"
          name="uom_lvl_2"
          tooltip="Secondary UOM if available"
        >
          <Input placeholder="N/A if not available" disabled />
        </Form.Item>
      </Col>
      <Col span={8}>
        <Form.Item
          label="Conv Level 2"
          name="conv_lvl_2"
          tooltip="Conversion factor for level 2"
        >
          <InputNumber 
            placeholder="0" 
            min={0}
            style={{ width: '100%' }}
            disabled
          />
        </Form.Item>
      </Col>
    </Row>

    {/* UOM LEVEL 1 - BASE UNIT (PALING BAWAH) */}
    <Row gutter={16}>
      <Col span={8}>
        <Form.Item
          label="Qty Level 1"
          name="qty_lvl_1"
          tooltip="Enter quantity in base unit"
          rules={[
            {
              validator: async (_, value) => {
                const qty2 = itemForm.getFieldValue('qty_lvl_2') || 0;
                const qty3 = itemForm.getFieldValue('qty_lvl_3') || 0;
                if (!value && !qty2 && !qty3) {
                  return Promise.reject('Please enter quantity in at least one level');
                }
                return Promise.resolve();
              }
            }
          ]}
        >
          <Form.Item 
            shouldUpdate={(prevValues, curValues) => 
              prevValues.qty_lvl_1 !== curValues.qty_lvl_1
            }
          >
            {() => {
              const currentQty = itemForm.getFieldValue('qty_lvl_1');
              
              return (
                <InputNumber 
                  placeholder="0" 
                  min={0}
                  style={{ width: '100%' }}
                  onChange={(value) => handleQtyLevelChange(value, 1)}
                  value={currentQty}
                />
              );
            }}
          </Form.Item>
        </Form.Item>
      </Col>
      <Col span={8}>
        <Form.Item
          label="UOM Level 1"
          name="uom_lvl_1"
          tooltip="Base UOM from item master"
        >
          <Input placeholder="Auto-filled" disabled />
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
    </Row>

    {/* UOM AND CONVERSION - READ ONLY */}
    <Row gutter={16}>
      <Col span={24}>
        <Form.Item
          label="UOM and Conversion"
          name="uom_and_conversion"
          tooltip="Format: UOM1:CONV1,UOM2:CONV2,UOM3:CONV3"
        >
          <Input 
            placeholder="Auto-generated (e.g., Pcs:1,Krt:30)" 
            disabled 
          />
        </Form.Item>
      </Col>
    </Row>

    {/* ============ 3. TOTAL QUANTITY & UOM DISPLAY ============ */}
    <Row gutter={16}>
      <Col span={12}>
        <Form.Item
          label="Total Quantity"
          name="quantity"
          tooltip="Auto-calculated from qty levels"
        >
          <InputNumber 
            placeholder="0" 
            style={{ width: '100%' }}
            disabled
          />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item
          label="UOM"
          name="uom"
          tooltip="Unit of measure for display"
        >
          <Select placeholder="Select UOM" disabled>
            {itemForm.getFieldValue('uom_lvl_1') && (
              <Select.Option value={itemForm.getFieldValue('uom_lvl_1')}>
                {itemForm.getFieldValue('uom_lvl_1')}
              </Select.Option>
            )}
            {itemForm.getFieldValue('uom_lvl_2') && (
              <Select.Option value={itemForm.getFieldValue('uom_lvl_2')}>
                {itemForm.getFieldValue('uom_lvl_2')}
              </Select.Option>
            )}
            {itemForm.getFieldValue('uom_lvl_3') && (
              <Select.Option value={itemForm.getFieldValue('uom_lvl_3')}>
                {itemForm.getFieldValue('uom_lvl_3')}
              </Select.Option>
            )}
          </Select>
        </Form.Item>
      </Col>
    </Row>

    {/* ============ 4. PRICE LIST RATE ============ */}
    <Row gutter={16}>
      <Col span={24}>
        <Form.Item
          label="Price List Rate"
          name="price_list_rate"
          rules={[{ required: true, message: "Please select price!" }]}
          tooltip="Auto-filled based on price list, item, UOM, and transaction date"
        >
          <InputNumber
            placeholder="Auto-filled or enter manually"
            style={{ width: '100%' }}
            min={0}
            formatter={(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
            parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, "")}
            addonAfter={
              <Button
                type="text"
                onClick={handleAutoFillRate}
                loading={rateLoading}
                icon={<ReloadOutlined />}
                title="Refresh price from system"
                style={{ 
                  border: 'none', 
                  background: 'transparent',
                  padding: '0 8px'
                }}
              >
                Auto
              </Button>
            }
          />
        </Form.Item>
      </Col>
    </Row>

    {/* ============ 5. DISCOUNT ============ */}
    <Row gutter={16}>
      <Col span={12}>
        <Form.Item label="Discount Percentage (%)" name="discount_percentage">
          <InputNumber placeholder="0" min={0} max={100} style={{ width: '100%' }} />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item label="Discount Amount" name="discount_amount">
          <InputNumber 
            placeholder="0" 
            min={0}
            style={{ width: '100%' }}
            formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, '')}
          />
        </Form.Item>
      </Col>
    </Row>

    {/* ============ 6. PRICE CALCULATIONS (READ ONLY) ============ */}
    <Row gutter={16}>
      <Col span={12}>
        <Form.Item 
          label="Price Before Discount" 
          name="price_before_discount"
          tooltip="Original price before any discount"
        >
          <InputNumber 
            placeholder="Auto-calculated" 
            style={{ width: '100%' }}
            disabled
            formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item 
          label="Price After Discount" 
          name="price_after_discount"
          tooltip="Final price after discount"
        >
          <InputNumber 
            placeholder="Auto-calculated" 
            style={{ width: '100%' }}
            disabled
            formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          />
        </Form.Item>
      </Col>
    </Row>

    {/* ============ 7. AMOUNT CALCULATIONS (READ ONLY) ============ */}
    <Row gutter={16}>
      <Col span={12}>
        <Form.Item 
          label="Amount Before Discount" 
          name="amount_before_discount"
          tooltip="Total amount before discount"
        >
          <InputNumber 
            placeholder="Auto-calculated" 
            style={{ width: '100%' }}
            disabled
            formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item 
          label="Total Discount Amount" 
          name="total_discount_amount"
          tooltip="Total discount applied to this item"
        >
          <InputNumber 
            placeholder="Auto-calculated" 
            style={{ width: '100%' }}
            disabled
            formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          />
        </Form.Item>
      </Col>
    </Row>

    <Row gutter={16}>
      <Col span={12}>
        <Form.Item 
          label="Amount After Discount" 
          name="amount_after_discount"
          tooltip="Final amount after discount"
        >
          <InputNumber 
            placeholder="Auto-calculated" 
            style={{ width: '100%' }}
            disabled
            formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item 
          label="Amount (Final)" 
          name="amount"
          tooltip="Final total amount"
        >
          <InputNumber 
            placeholder="Auto-calculated" 
            style={{ width: '100%' }}
            disabled
            formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          />
        </Form.Item>
      </Col>
    </Row>

    {/* ============ 8. ADDITIONAL INFORMATION ============ */}
    <Row gutter={16}>
      <Col span={8}>
        <Form.Item label="Weight per Unit" name="weight_per_unit">
          <InputNumber placeholder="0" min={0} style={{ width: '100%' }} />
        </Form.Item>
      </Col>
      <Col span={8}>
        <Form.Item label="Weight UOM" name="weight_uom">
          <Input placeholder="Enter weight UOM" />
        </Form.Item>
      </Col>
      <Col span={8}>
        <Form.Item label="Available Quantity" name="available_quantity">
          <InputNumber placeholder="0" min={0} style={{ width: '100%' }} />
        </Form.Item>
      </Col>
    </Row>

    <Row gutter={16}>
      <Col span={12}>
        <Form.Item label="Is Free Item" name="is_free_item" valuePropName="checked">
          <Switch checkedChildren="Yes" unCheckedChildren="No" />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item label="Allocated Qty" name="allocated_qty">
          <InputNumber placeholder="0" min={0} style={{ width: '100%' }} />
        </Form.Item>
      </Col>
    </Row>

    <Row gutter={16}>
      <Col span={24}>
        <Form.Item label="Item Reason" name="item_reason">
          <Input.TextArea rows={2} placeholder="Enter item reason (optional)" />
        </Form.Item>
      </Col>
    </Row>
  </Form>
</FormModal>

        {/* Promotion Form Modal */}
        <FormModal     
          isOpen={isEditingPromotion}
          onClose={handleCancelPromotion}
          onSave={handleSavePromotion}
          title={editingPromotionIndex !== null ? 'Edit Promotion' : 'Add Promotion'}
          saveButtonText={editingPromotionIndex !== null ? 'Update Promotion' : 'Add Promotion'}
          width={900}
          loading={false}
          isDark={isDark}
        >
          <Form form={promotionForm} layout="vertical">
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Promotional Scheme"
                  name="promotional_scheme"
                  rules={[{ required: true, message: 'Please input promotional scheme!' }]}
                >
                  <Input placeholder="Enter promotional scheme" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Promotion Name"
                  name="name"
                  rules={[{ required: true, message: 'Please input promotion name!' }]}
                >
                  <Input placeholder="Enter promotion name" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Applied On"
                  name="applied_on"
                  rules={[{ required: true, message: 'Please select applied on!' }]}
                >
                  <Select 
                    placeholder="Select applied on"
                    onChange={handlePromotionAppliedOnChange}
                  >
                    <Select.Option value="Transaction">Transaction</Select.Option>
                    <Select.Option value="Item Code">Item Code</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Item Code"
                  name="item_ref"
                  rules={[{ required: promotionAppliedOn === 'Item Code', message: 'Please select item code!' }]}
                >
                  {promotionAppliedOn === 'Item Code' ? (
                    <Select
                      placeholder="Select item"
                      showSearch
                      optionFilterProp="children"
                      loading={itemsLoading}
                      onSearch={handlePromotionItemSearch}
                      filterOption={false}
                      notFoundContent={itemsLoading ? <Spin size="small" /> : 'No items found'}
                      disabled={!promotionAppliedOn || promotionAppliedOn !== 'Item Code'}
                    >
                      {items.map((item: Item) => (
                        <Select.Option key={item.item_code} value={item.item_code}>
                          {item.name} ({item.item_code})
                        </Select.Option>
                      ))}
                    </Select>
                  ) : (
                    <Input 
                      placeholder="Enter item code" 
                      disabled={!promotionAppliedOn || promotionAppliedOn === 'Transaction'}
                    />
                  )}
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Item Group"
                  name="item_group"
                >
                  <Input placeholder="Enter item group" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Price or Product Discount"
                  name="price_or_product_discount"
                  rules={[{ required: true, message: 'Please select discount type!' }]}
                >
                  <Select placeholder="Select discount type">
                    <Select.Option value="Price">Price</Select.Option>
                    <Select.Option value="Product">Product</Select.Option>
                    <Select.Option value="Price Discount">Price Discount</Select.Option>
                    <Select.Option value="Product Discount">Product Discount</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Min Quantity"
                  name="min_qty"
                  rules={[{ required: true, message: 'Please input min quantity!' }]}
                >
                  <InputNumber placeholder="0" min={0} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Max Quantity" name="max_qty">
                  <InputNumber placeholder="0" min={0} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="UOM"
                  name="uom"
                >
                  <Input placeholder="Enter UOM" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="Min Amount" name="min_amount">
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                    formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Max Amount" name="max_amount">
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                    formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Rate or Discount"
                  name="rate_or_discount"
                >
                  <Select placeholder="Select type">
                    <Select.Option value="Discount Percentage">Discount Percentage</Select.Option>
                    <Select.Option value="Discount Amount">Discount Amount</Select.Option>
                    <Select.Option value="Rate">Rate</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Rate" name="rate">
                  <InputNumber placeholder="0" min={0} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item label="Discount Percentage (%)" name="discount_percentage">
                  <InputNumber placeholder="0" min={0} max={100} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Discount Amount" name="discount_amount">
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                    formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Free Quantity" name="free_qty">
                  <InputNumber placeholder="0" min={0} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item label="Multiple Of Qty" name="multiple_of_qty">
                  <InputNumber placeholder="0" min={0} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={8}>    
                <Form.Item label="Multiple Of UOM" name="multiple_of_uom">
                  <Input placeholder="e.g., BOTOL" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Priority" name="priority">
                  <Input placeholder="Enter priority" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Currency"
                  name="currency"
                >
                  <Input placeholder="e.g., IDR" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Quotation Item Reference" name="quotation_item">
                  <Select placeholder="Select item from quotation">
                    {quotationItems.map((item, index) => (
                      <Select.Option key={index} value={item.item_hash_reference || `${item.item_code}-${index}`}>
                        {item.item_ref} ({item.item_hash_reference})
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Customer Group"
                  name="customer_group"
                >
                  <Input placeholder="Enter customer group" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Territory"
                  name="territory"
                >
                  <Input placeholder="Enter territory" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Applicable For"
                  name="applicable_for"
                >
                  <Select placeholder="Select applicable for">
                    <Select.Option value="Customer">Customer</Select.Option>
                    <Select.Option value="Customer Group">Customer Group</Select.Option>
                    <Select.Option value="Territory">Territory</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Promotion Expense Account"
                  name="promotion_expense_account"
                >
                  <Input placeholder="Enter expense account" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item label="Same Item" name="same_item" valuePropName="checked">
                  <Switch checkedChildren="Yes" unCheckedChildren="No" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Is Recursive" name="is_recursive" valuePropName="checked">
                  <Switch checkedChildren="Yes" unCheckedChildren="No" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Is Bundle" name="is_bundle_promotion" valuePropName="checked">
                  <Switch checkedChildren="Yes" unCheckedChildren="No" />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </FormModal>
        {/* ✅ Duplicate Confirmation Modal */}

      </div>
    </ConfigProvider>
  );
};

export default EditQuotationPage;