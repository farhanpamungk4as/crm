import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  Save,
  X,
  FileText,
  ShoppingCart,
  Tag,
  DollarSign,
} from "lucide-react";
import {
  message,
  Spin,
  Form,
  Input,
  Row,
  Col,
  Card,
  Select,
  ConfigProvider,
  theme,
  Table,
  Space,
  Button,
  Popconfirm,
  InputNumber,
  DatePicker,
  Statistic,
  Switch,
} from "antd";
import { DeleteOutlined, EditOutlined, PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hook";
import { createQuotation } from "../../store/slices/quotationSlice";
import {
  fetchCustomers,
  fetchCustomerByName,
} from "../../store/slices/customerSlice";
import { fetchDivisions } from "../../store/slices/divisionsSlice";
import { fetchBranches } from "../../store/slices/branchSlice";
import { fetchItems, fetchItemByName } from "../../store/slices/itemSlice";
import type {
  QuotationRequest,
  QuotationItem,
  QuotationPromotion,
} from "../../types/quotation";
import type { Customer } from "../../types/customer";
import type { Division } from "../../types/division";
import type { Branch } from "../../types/branch";
import type { Item } from "../../types/item";
import Modal from "../../components/Modal";
import FormModal from "../../components/FormModal";
import EditableTableClickToEdit from "../../components/Editabletableadvanced";
import dayjs from "dayjs";
import { fetchSalesTaxesAndCharges } from '../../store/slices/salesTaxesAndChargesSlice';
import { fetchPJPs } from "../../store/slices/pjpSlice";
import { fetchAddresses } from "../../store/slices/addressSlice";
import type { PJP } from "../../types/pjp";
import type { Address } from "../../types/address";
import { fetchItemPrices, fetchItemPriceByName, getItemPriceRate } from "../../store/slices/itemPriceSlice";
import type { ItemPrice } from "../../types/itemPrice";

const AddQuotationPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();

  const { loading, error } = useAppSelector((state) => state.quotation);
  const { customers, loading: customersLoading } = useAppSelector(
    (state) => state.customer
  );
  const { divisions, loading: divisionsLoading } = useAppSelector(
    (state) => state.division
  );
  const { branches, loading: branchesLoading } = useAppSelector(
    (state) => state.branch
  );
  const { items, loading: itemsLoading } = useAppSelector(
    (state) => state.item
  );
  const { salesTaxesAndCharges, loading: salesTaxLoading } = useAppSelector(
    (state) => state.salesTaxesAndCharges
  );
  const { pjps, loading: pjpsLoading } = useAppSelector(
  (state) => state.pjp
);
const { addresses, loading: addressesLoading } = useAppSelector(
  (state) => state.address
);
const { itemPrices, loading: itemPricesLoading, rateLoading } = useAppSelector(
  (state) => state.itemPrice
);

  const [selectedPromotionKeys, setSelectedPromotionKeys] = useState<
    React.Key[]
  >([]);
  const [promoSyncStatus, setPromoSyncStatus] = useState("none");
  const [customerDivisions, setCustomerDivisions] = useState<any[]>([]);

  const [isSaving, setIsSaving] = useState(false);
  const [quotationItems, setQuotationItems] = useState<QuotationItem[]>([]);
  const [promotions, setPromotions] = useState<QuotationPromotion[]>([]);

  const [isEditingItem, setIsEditingItem] = useState(false);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [itemForm] = Form.useForm();

  const [isEditingPromotion, setIsEditingPromotion] = useState(false);
  const [editingPromotionIndex, setEditingPromotionIndex] = useState<
    number | null
  >(null);
  const [promotionForm] = Form.useForm();

  const [itemSearchValue, setItemSearchValue] = useState("");
  const [divisionSearchValue, setDivisionSearchValue] = useState("");
  const [branchSearchValue, setBranchSearchValue] = useState("");
  const [customerSearchValue, setCustomerSearchValue] = useState("");
  const [salesTaxSearchValue, setSalesTaxSearchValue] = useState('');
  const [pjpSearchValue, setPjpSearchValue] = useState("");
  const [addressSearchValue, setAddressSearchValue] = useState("");
  const [itemPriceSearchValue, setItemPriceSearchValue] = useState("");


// Tambahkan state untuk promotion_results
const [promotionResult, setPromotionResult] = useState("");

  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: "success" | "error";
    title: string;
    message: string;
    error?: string;
    payload?: string;
    quotationId?: number;
  }>({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
    error: "",
    payload: undefined,
    quotationId: undefined, 
  });

  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };

    checkDarkMode();

    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  // Monitor UOM change untuk auto-fetch rate
useEffect(() => {
  const uom = itemForm.getFieldValue("uom");
  const item_code = itemForm.getFieldValue("item_code");
  
  if (uom && item_code && isEditingItem) {
    handleAutoFillRate();
  }
}, [itemForm.getFieldValue("uom")]);

  useEffect(() => {
    dispatch(fetchCustomers({ limit: 1000 }));
    dispatch(fetchBranches({ limit: 1000 }));
    dispatch(fetchDivisions({ limit: 50 }));
    dispatch(fetchItems({ limit: 10 }));
    dispatch(fetchSalesTaxesAndCharges({ limit: 50 }));
    dispatch(fetchPJPs({ limit: 100 })); // Tambahkan ini
    dispatch(fetchAddresses({ limit: 100 })); // Tambahkan ini
    dispatch(fetchItemPrices({ limit: 100 })); // Tambahkan ini
  }, [dispatch]);


  // 🆕 AUTO-FILL PRICE LIST RATE berdasarkan 4 parameter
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

  const handleItemSearch = (value: string) => {
    setItemSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchItems({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchItems({ limit: 10 }));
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

  useEffect(() => {
    form.setFieldsValue({
      transaction_date: dayjs(),
      valid_till: dayjs().add(7, "days"),
      docstatus_id: 0,
      sync_status: "Draft", // ✅ UBAH dari "pending" ke "Draft"
      stock_status: "Fulfilled", // ✅ UBAH dari "available" ke "Fulfilled"
      sales_order_status: "Awaiting for PJP to Finish",
      sales_taxes_and_charges_rate: 0,
      discount_percentage: 0,
      discount_amount: 0,
      is_promotion_calculated_manually: 0,
      customer_service_level: 0,
      branch_ref: "",
      division_ref: "",
      sales_person_ref: "",
      price_list_ref: "",
      promo_sync_status: "",  // ✅ TAMBAH
    promotion_results: "",
    });
  }, [form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);  

  const calculateTotals = () => {
    const totalQuantity = quotationItems.reduce(
      (sum, item) => sum + (item.quantity || 0),
      0
    );
    const total = quotationItems.reduce(
      (sum, item) => sum + (item.amount || 0),
      0
    );
    const totalTaxes =
      (total * (form.getFieldValue("sales_taxes_and_charges_rate") || 0)) / 100;
    const discountAmount = form.getFieldValue("discount_amount") || 0;
    const discountPercentage = form.getFieldValue("discount_percentage") || 0;
    const totalAmountAfterDiscount =
      total - (discountAmount || (total * discountPercentage) / 100);
    const grandTotal = total + totalTaxes;
    const grandTotalAfterDiscount = totalAmountAfterDiscount + totalTaxes;

    return {
      totalQuantity,
      total,
      totalTaxes,
      totalAmountAfterDiscount,
      grandTotal,
      grandTotalAfterDiscount,
    };
  };

  const totals = calculateTotals();

  const handleSave = async () => {
  try {
    const values = await form.validateFields();
    setIsSaving(true);

    const payload: Partial<QuotationRequest> = {
      name: values.name,
        docstatus_id: values.docstatus_id,
        customer_ref: values.customer_ref,
        customer_name: values.customer_name,
        transaction_date: values.transaction_date
          ? dayjs(values.transaction_date).format("YYYY-MM-DD")
          : "",
        valid_till: values.valid_till
          ? dayjs(values.valid_till).format("YYYY-MM-DD")
          : "",
        branch_ref: values.branch_ref,
        branch_code: values.branch_code,
        branch_name: values.branch_name,
        branch_and_division_code: values.branch_and_division_code,
        branch_warehouse: values.branch_warehouse,
        division_ref: values.division_ref,
        division_code: values.division_ref.substring(0, 5),
        division_name: values.division_name,
        sales_person_ref: values.sales_person_ref,
        price_list_ref: values.price_list_ref,
        price_list_rate: values.price_list_rate,
        customer_po_number: values.customer_po_number,
        sfa_reference_number: values.sfa_reference_number,
        total_quantity: totals.totalQuantity,
        total: totals.total,
        sales_taxes_and_charges_ref: values.sales_taxes_and_charges_ref,
        sales_taxes_and_charges_code: values.sales_taxes_and_charges_code,
        sales_taxes_and_charges_rate: values.sales_taxes_and_charges_rate,
        promo_sync_status: values.promo_sync_status || '',
  promotion_results: values.promotion_results || '',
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
        is_promotion_calculated_manually:
          values.is_promotion_calculated_manually ? 1 : 0,
        sync_status: values.sync_status,
        stock_status: values.stock_status,
        sales_order_status: values.sales_order_status, // ✅ TAMBAH ini
        customer_service_level: values.customer_service_level,
        items: quotationItems,
        promotions: promotions,
        sales_order_id: values.sales_order_id,
    };

    const result = await dispatch(createQuotation(payload)).unwrap();
     setModalConfig({
      isOpen: true,
      type: "success",
      title: "Quotation Created Successfully",
      message: `Quotation "${values.name}" has been created successfully.`,
      payload: JSON.stringify(payload, null, 2),
      quotationId: result.id, // ✅ TAMBAH quotationId
    });

    message.success("Quotation created successfully!");
    
    // ✅ LANGSUNG REDIRECT TANPA MODAL
    
  } catch (err: any) {
    const backendError =
      err?.response?.data || (typeof err === "object" ? err : null);

    setModalConfig({
      isOpen: true,
      type: "error",
      title: backendError?.message || "Creation Failed",
      message: "Failed to create quotation data.",
      error:
        backendError?.error ||
        err?.message ||
        "Unexpected error occurred during creation.",
    });
    message.error(err?.message || "Failed to create quotation");
  } finally {
    setIsSaving(false);
  }
};

  const handleCancel = () => {
    navigate("/dashboard/quotation/quotation-list");
  };

  const handleModalClose = () => {
  setModalConfig((prev) => ({ ...prev, isOpen: false }));
  
  if (modalConfig.type === "success" && modalConfig.quotationId) {
    // ✅ REDIRECT ke edit page dengan ID
    navigate(`/dashboard/quotation/quotation-list/${modalConfig.quotationId}/edit-quotation`);
  } else if (modalConfig.type === "success") {
    // Fallback jika tidak ada ID
    window.location.reload();
  }
};

  const handleCustomerChange = async (customerRef: string) => {
    try {
      // Fetch full customer detail to get divisions
      const customerDetail = await dispatch(
        fetchCustomerByName(customerRef)
      ).unwrap();

      if (customerDetail) {
        form.setFieldsValue({
          customer_name: customerDetail.customer,
          address_code: customerDetail.address_ref,
          address_ref: customerDetail.address_ref,
        });

        // Parse divisions if it's a string
        let divisions = customerDetail.divisions;
        if (typeof divisions === "string") {
          try {
            divisions = JSON.parse(divisions);
          } catch (e) {
            divisions = [];
          }
        }

        // Set customer divisions for division dropdown
        setCustomerDivisions(Array.isArray(divisions) ? divisions : []);

        // Clear division-related fields when customer changes
        form.setFieldsValue({
          division_code: undefined,
          division_ref: "",
          division_name: "",
          price_list_ref: "",
          sales_person_ref: "",
        });
      }
    } catch (error: any) {
      console.error("Error fetching customer details:", error);
      message.error("Failed to load customer details");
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

      const divisionCode = form.getFieldValue("division_code");
      if (divisionCode) {
        form.setFieldsValue({
          branch_and_division_code: `${branchCode}-${divisionCode}`,
        });
      }
    }
  };

  // Di AddQuotationPage.tsx, ganti handleDivisionChange dengan ini:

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

  // ========================================
  // ITEM HANDLERS
  // ========================================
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
      uom_lvl_1: "",
      uom_lvl_2: null,
      uom_lvl_3: null,
      margin_type: "Percentage",
      item_reason: null,
    });
    setEditingItemIndex(null);
    setIsEditingItem(true);
    setItemSearchValue("");
    dispatch(fetchItems({ limit: 10 }));
    dispatch(fetchItemPrices({ limit: 100 }));
  };

  const handleEditItemFull = (index: number) => {
    const item = quotationItems[index];
    itemForm.setFieldsValue(item);
    setEditingItemIndex(index);
    setIsEditingItem(true);
  };

  // ✅ UPDATED: Auto-populate UOM levels dari API
  const handleItemSelect = async (itemName: string) => {
    try {
      // Show loading
      message.loading({ content: "Loading item details...", key: "itemLoad" });

      // ✅ FETCH ITEM DETAIL BY NAME untuk dapat uoms array
      const item = await dispatch(fetchItemByName(itemName)).unwrap();

      message.success({
        content: "Item loaded successfully",
        key: "itemLoad",
        duration: 2,
      });

      if (item) {
        // Parse UOMs dari item response
        const uoms = item.uoms || [];

        // Initialize default values
        let uom_lvl_1 = "",
          conv_lvl_1 = 1;
        let uom_lvl_2: string | null = null,
          conv_lvl_2 = 0;
        let uom_lvl_3: string | null = null,
          conv_lvl_3 = 0;

        // Map UOMs based on level
        uoms.forEach((uomItem: any) => {
          if (uomItem.level === "1") {
            uom_lvl_1 = uomItem.uom;
            conv_lvl_1 = uomItem.conversion_factor || 1;
          } else if (uomItem.level === "2") {
            uom_lvl_2 = uomItem.uom;
            conv_lvl_2 = uomItem.conversion_factor || 0;
          } else if (uomItem.level === "3") {
            uom_lvl_3 = uomItem.uom;
            conv_lvl_3 = uomItem.conversion_factor || 0;
          }
        });

        // Fallback to stock_uom if level 1 not found
        if (!uom_lvl_1) {
          uom_lvl_1 = item.stock_uom;
          conv_lvl_1 = 1;
        }

        itemForm.setFieldsValue({
          item_name: item.item_name,
          item_code: item.item_code,
          item_group: item.item_group,
          uom: item.stock_uom, // Set default UOM to stock_uom
          weight_per_unit: item.weight_per_unit,
          weight_uom: item.weight_uom,
          // ✅ AUTO-FILL UOM LEVELS dari API response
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

        console.log("Item loaded with UOMs:", {
          item_code: item.item_code,
          uom_lvl_1,
          uom_lvl_2,
          uom_lvl_3,
          conversions: { conv_lvl_1, conv_lvl_2, conv_lvl_3 },
        });
      }
      
    } catch (error: any) {
      console.error("Error fetching item details:", error);
      message.error({
        content: error?.message || "Failed to load item details",
        key: "itemLoad",
        duration: 3,
      });
    }
  };

  // Tambahkan di bagian handlers (setelah handleItemSelect)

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


// ✅ KODE BARU (lebih sederhana)
const handleItemPriceSelect = (rate: number) => {
  const selectedPrice = itemPrices.find((p: ItemPrice) => p.rate === rate);
  
  if (selectedPrice) {
    itemForm.setFieldsValue({
      price_list_rate: rate,
    });
    message.success(`Price selected: Rp ${rate.toLocaleString("id-ID")}`);
  }
};

  // ✅ FIXED: Total quantity = SUM dari SEMUA level yang diisi
  const handleQtyLevelChange = (value: number | null, level: number) => {
    if (value === null || value === undefined) {
      value = 0;
    }

    const conv_lvl_1 = itemForm.getFieldValue("conv_lvl_1") || 1;
    const conv_lvl_2 = itemForm.getFieldValue("conv_lvl_2") || 0;
    const conv_lvl_3 = itemForm.getFieldValue("conv_lvl_3") || 0;

    const uom_lvl_2 = itemForm.getFieldValue("uom_lvl_2");
    const uom_lvl_3 = itemForm.getFieldValue("uom_lvl_3");

    // ✅ VALIDASI: Cek apakah level tersebut punya UOM dan conversion factor
    if (level === 2) {
      if (
        !uom_lvl_2 ||
        uom_lvl_2 === "N/A if not available" ||
        conv_lvl_2 <= 0
      ) {
        message.warning(
          "Level 2 tidak tersedia atau tidak memiliki UOM/conversion factor yang valid"
        );
        itemForm.setFieldsValue({ qty_lvl_2: 0 });
        return;
      }
    }

    if (level === 3) {
      if (
        !uom_lvl_3 ||
        uom_lvl_3 === "N/A if not available" ||
        conv_lvl_3 <= 0
      ) {
        message.warning(
          "Level 3 tidak tersedia atau tidak memiliki UOM/conversion factor yang valid"
        );
        itemForm.setFieldsValue({ qty_lvl_3: 0 });
        return;
      }
    }

    // ✅ GET SEMUA QTY LEVEL (yang baru diupdate sudah include di parameter 'value')
    let qty_lvl_1 =
      level === 1 ? value : itemForm.getFieldValue("qty_lvl_1") || 0;
    let qty_lvl_2 =
      level === 2 ? value : itemForm.getFieldValue("qty_lvl_2") || 0;
    let qty_lvl_3 =
      level === 3 ? value : itemForm.getFieldValue("qty_lvl_3") || 0;

    // ✅ HITUNG TOTAL QUANTITY = SUM DARI SEMUA LEVEL (dalam base unit)
    const totalFromLevel1 = qty_lvl_1 * conv_lvl_1;
    const totalFromLevel2 = qty_lvl_2 * conv_lvl_2;
    const totalFromLevel3 = qty_lvl_3 * conv_lvl_3;

    const totalQuantity = totalFromLevel1 + totalFromLevel2 + totalFromLevel3;

    // ✅ UPDATE TOTAL QUANTITY
    itemForm.setFieldsValue({
      quantity: totalQuantity,
    });

    console.log("Qty level changed:", {
      level,
      inputValue: value,
      qty_lvl_1,
      qty_lvl_2,
      qty_lvl_3,
      totalFromLevel1,
      totalFromLevel2,
      totalFromLevel3,
      totalQuantity,
      conversions: { conv_lvl_1, conv_lvl_2, conv_lvl_3 },
    });
  };

  // ✅ NEW: Calculate qty levels based on selected UOM

  // ✅ UPDATED: Handle save item with UOM calculations
  const handleSaveItem = async () => {
    try {
      const values = await itemForm.validateFields();

      // ✅ Total quantity already calculated by handleQtyLevelChange
      const qty_lvl_1 = Number(values.qty_lvl_1) || 0;
      const qty_lvl_2 = Number(values.qty_lvl_2) || 0;
      const qty_lvl_3 = Number(values.qty_lvl_3) || 0;
      const conv_lvl_1 = Number(values.conv_lvl_1) || 1;
      const conv_lvl_2 = Number(values.conv_lvl_2) || 0;
      const conv_lvl_3 = Number(values.conv_lvl_3) || 0;

      const quantity = Number(values.quantity) || 0;
      const priceListRate = Number(values.price_list_rate) || 0;
      const discountPercentage = Number(values.discount_percentage) || 0;
      const discountAmount = Number(values.discount_amount) || 0;

      const priceBeforeDiscount = priceListRate;
      const totalDiscountAmount =
        discountAmount + (priceListRate * discountPercentage) / 100;
      const priceAfterDiscount = priceListRate - totalDiscountAmount;
      const amountBeforeDiscount = quantity * priceBeforeDiscount;
      const amountAfterDiscount = quantity * priceAfterDiscount;
      const amount = amountAfterDiscount;

      // Build uom_and_conversion string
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
        // ✅ Use values directly from form (already calculated)
        uom_and_conversion: uomAndConversion,
        item_hash_reference: `${values.item_code}-${Date.now()}`,
        item_ref: values.item_code,
        item_name: values.item_name,
        item_group: values.item_group,
        margin_type: values.margin_type || "Percentage",
        item_reason: values.item_reason || null,
        weight_per_unit: values.weight_per_unit || 0,
        weight_uom: values.weight_uom || "",
        available_quantity: values.available_quantity || 0,
        allocated_qty: values.allocated_qty || 0,
      };

      if (editingItemIndex !== null) {
        const newItems = [...quotationItems];
        newItems[editingItemIndex] = itemData;
        setQuotationItems(newItems);
        message.success("Item updated successfully");
      } else {
        setQuotationItems([...quotationItems, itemData]);
        message.success("Item added successfully");
      }

      setIsEditingItem(false);
      itemForm.resetFields();
      setEditingItemIndex(null);
    } catch (error) {
      console.error("Validation error:", error);
    }
  };

  const handleCancelItem = () => {
    setIsEditingItem(false);
    itemForm.resetFields();
    setEditingItemIndex(null);
  };

  // ✅ UPDATED: Auto calculate with UOM levels
  // ✅ FIXED: Auto calculate sama seperti handleQtyLevelChange
  const autoCalculateItem = (updatedItem: any) => {
    console.log("🚀 autoCalculateItem called with:", updatedItem);

    // ✅ GET CONVERSION FACTORS
    const conv_lvl_1 = Number(updatedItem.conv_lvl_1) || 1;
    const conv_lvl_2 = Number(updatedItem.conv_lvl_2) || 0;
    const conv_lvl_3 = Number(updatedItem.conv_lvl_3) || 0;

    const qty_lvl_1 = Number(updatedItem.qty_lvl_1) || 0;
    const qty_lvl_2 = Number(updatedItem.qty_lvl_2) || 0;
    const qty_lvl_3 = Number(updatedItem.qty_lvl_3) || 0;

    console.log("📊 Current values:", {
      qty_levels: { qty_lvl_1, qty_lvl_2, qty_lvl_3 },
      conversions: { conv_lvl_1, conv_lvl_2, conv_lvl_3 },
    });

    // ✅ HITUNG TOTAL QUANTITY = SUM DARI SEMUA LEVEL (sama seperti handleQtyLevelChange)
    const totalFromLevel1 = qty_lvl_1 * conv_lvl_1;
    const totalFromLevel2 = qty_lvl_2 * conv_lvl_2;
    const totalFromLevel3 = qty_lvl_3 * conv_lvl_3;

    const totalQuantity = totalFromLevel1 + totalFromLevel2 + totalFromLevel3;

    console.log("💯 Calculated:", {
      totalFromLevel1,
      totalFromLevel2,
      totalFromLevel3,
      totalQuantity,
    });

    // ✅ CALCULATE PRICING
    const quantity = totalQuantity;
    const priceListRate = updatedItem.price_list_rate || 0;
    const discountPercentage = updatedItem.discount_percentage || 0;
    const discountAmount = updatedItem.discount_amount || 0;

    const priceBeforeDiscount = priceListRate;
    const totalDiscountAmount =
      discountAmount + (priceListRate * discountPercentage) / 100;
    const priceAfterDiscount = priceListRate - totalDiscountAmount;
    const amountBeforeDiscount = quantity * priceBeforeDiscount;
    const amountAfterDiscount = quantity * priceAfterDiscount;
    const amount = amountAfterDiscount;

    // ✅ BUILD UOM AND CONVERSION STRING
    let uomAndConversion = `${updatedItem.uom_lvl_1}:${conv_lvl_1}`;
    if (
      updatedItem.uom_lvl_2 &&
      updatedItem.uom_lvl_2 !== "N/A if not available"
    ) {
      uomAndConversion += `,${updatedItem.uom_lvl_2}:${conv_lvl_2}`;
    }
    if (
      updatedItem.uom_lvl_3 &&
      updatedItem.uom_lvl_3 !== "N/A if not available"
    ) {
      uomAndConversion += `,${updatedItem.uom_lvl_3}:${conv_lvl_3}`;
    }

    const result = {
      ...updatedItem,
      // ✅ PASTIKAN SEMUA QTY LEVEL TETAP ADA
      qty_lvl_1: qty_lvl_1,
      qty_lvl_2: qty_lvl_2,
      qty_lvl_3: qty_lvl_3,
      // ✅ UPDATE TOTAL QUANTITY
      quantity: totalQuantity,
      // ✅ UPDATE PRICING
      price_before_discount: priceBeforeDiscount,
      price_after_discount: priceAfterDiscount,
      amount: amount,
      amount_before_discount: amountBeforeDiscount,
      amount_after_discount: amountAfterDiscount,
      total_discount_amount: totalDiscountAmount * quantity,
      // ✅ KEEP OTHER FIELDS
      is_free_item: updatedItem.is_free_item ? 1 : 0,
      uom_and_conversion: uomAndConversion,
    };

    console.log("✅ autoCalculateItem result:", result);

    return result;
  };

  const handleSaveItemInline = (updatedItem: any, index: number) => {
    const newItems = [...quotationItems];
    newItems[index] = {
      ...quotationItems[index],
      ...updatedItem,
    };
    setQuotationItems(newItems);
    message.success("Item updated successfully");
  };

  const handleDeleteItem = (index: number) => {
    const newItems = quotationItems.filter((_, i) => i !== index);
    setQuotationItems(newItems);
    message.success("Item deleted successfully");
  };

  const handleDuplicateItem = (index: number) => {
    const itemToDuplicate = quotationItems[index];
    const duplicatedItem = {
      ...itemToDuplicate,
      item_hash_reference: `${itemToDuplicate.item_code}-${Date.now()}`,
    };
    setQuotationItems([...quotationItems, duplicatedItem]);
    message.success("Item duplicated successfully");
  };

  const handleBulkDeleteItems = (indices: number[]) => {
    const newItems = quotationItems.filter((_, i) => !indices.includes(i));
    setQuotationItems(newItems);
    message.success(`${indices.length} items deleted successfully`);
  };

  const itemRowClassName = (record: any) => {
    return record.is_free_item ? "bg-green-50 dark:bg-green-900/20" : "";
  };

  const itemColumns = [
    {
      title: "Item Ref",
      dataIndex: "item_ref",
      key: "item_ref",
    },
    {
      title: "Item Name",
      dataIndex: "item_name",
      key: "item_name",
    },
    {
      title: "Qty Lvl 1",
      dataIndex: "qty_lvl_1",
      key: "qty_lvl_1",
      inputType: "number" as const,
      min: 0,
      editable: true,
    },
    {
      title: "Qty Lvl 2",
      dataIndex: "qty_lvl_2",
      key: "qty_lvl_2",
      inputType: "number" as const,
      min: 0,
      editable: true,
    },
    {
      title: "Qty Lvl 3",
      dataIndex: "qty_lvl_3",
      key: "qty_lvl_3",
      inputType: "number" as const,
      min: 0,
      editable: true,
    },
    {
      title: "UOM & Conversion",
      dataIndex: "uom_and_conversion",
      key: "uom_and_conversion",
      inputType: "select" as const,
    },
    {
      title: "Price List Rate",
      dataIndex: "price_list_rate",
      key: "price_list_rate",
      inputType: "number" as const,
      min: 0,
      formatter: (value: number) => `${value?.toLocaleString("id-ID") || 0}`,
      parser: (value: any) => value?.replace(/\D/g, ""),
      render: (value: number) => `Rp ${value?.toLocaleString("id-ID") || 0}`,
      editable: true,
    },
    {
      title: "Discount %",
      dataIndex: "discount",
      key: "discount",
      inputType: "number" as const,
      min: 0,
      formatter: (value: number) => `${value?.toLocaleString("id-ID") || 0}`,
      parser: (value: any) => value?.replace(/\D/g, ""),
      render: (value: number) => `Rp ${value?.toLocaleString("id-ID") || 0}`,
      editable: true,
    },
    {
      title: "Disc Amt",
      dataIndex: "discount_amount",
      key: "discount_amount",
      inputType: "number" as const,
      min: 0,
      formatter: (value: number) => `${value?.toLocaleString("id-ID") || 0}`,
      parser: (value: any) => value?.replace(/\D/g, ""),
      render: (value: number) => `Rp ${value?.toLocaleString("id-ID") || 0}`,
      editable: true,
    },
  ];

  // ========================================
  // PROMOTION HANDLERS
  // ========================================
  const [promotionAppliedOn, setPromotionAppliedOn] = useState<string>("");
  const [promotionItemSearchValue, setPromotionItemSearchValue] = useState("");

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
      rate_or_discount: "Discount Percentage",
      multiple_of_uom: "",
      quotation_item: "",
    });
    setEditingPromotionIndex(null);
    setIsEditingPromotion(true);
    setPromotionAppliedOn("");
    setPromotionItemSearchValue("");
  };

  const handlePromotionAppliedOnChange = (value: string) => {
    setPromotionAppliedOn(value);
    promotionForm.setFieldsValue({ item_code: undefined });

    if (value === "Item Code") {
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
    setPromotionAppliedOn(promotion.applied_on || "");
  };

  const handleDeletePromotion = (index: number) => {
    const newPromotions = promotions.filter((_, i) => i !== index);
    setPromotions(newPromotions);
    message.success("Promotion deleted successfully");
  };

  const handleSavePromotion = async () => {
    try {
      const values = await promotionForm.validateFields();

      const promotionData: QuotationPromotion = {
        ...values,
        same_item: values.same_item ? 1 : 0,
        allow_multiplication_for_price_discount:
          values.allow_multiplication_for_price_discount ? 1 : 0,
        allow_multiplication_for_product_discount:
          values.allow_multiplication_for_product_discount ? 1 : 0,
        calculate_on_previous_row: values.calculate_on_previous_row ? 1 : 0,
        is_auto_filled: values.is_auto_filled ? 1 : 0,
        is_recursive: values.is_recursive ? 1 : 0,
        is_bundle_promotion: values.is_bundle_promotion ? 1 : 0,
        compare_with_total_qty: values.compare_with_total_qty ? 1 : 0,
        rate_or_discount: values.rate_or_discount || "Discount Percentage",
        multiple_of_uom: values.multiple_of_uom || "",
        quotation_item: values.quotation_item || "",
        customer: values.customer || null,
        customer_name: values.customer_name || null,
        free_item: values.free_item || null,
        free_item_uom: values.free_item_uom || null,
      };

      if (editingPromotionIndex !== null) {
        const newPromotions = [...promotions];
        newPromotions[editingPromotionIndex] = promotionData;
        setPromotions(newPromotions);
        message.success("Promotion updated successfully");
      } else {
        setPromotions([...promotions, promotionData]);
        message.success("Promotion added successfully");
      }

      setIsEditingPromotion(false);
      promotionForm.resetFields();
      setEditingPromotionIndex(null);
    } catch (error) {
      console.error("Validation error:", error);
    }
  };

  const handleCancelPromotion = () => {
    setIsEditingPromotion(false);
    promotionForm.resetFields();
    setEditingPromotionIndex(null);
  };

  const promotionColumns = [
    {
      title: "Promotional Scheme",
      dataIndex: "promotional_scheme",
      key: "promotional_scheme",
    },
    {
      title: "Applied On",
      dataIndex: "applied_on",
      key: "applied_on",
    },
    {
      title: "Item Ref",
      dataIndex: "item_ref",
      key: "item_ref",
    },
    {
      title: "Discount Type",
      dataIndex: "rate_or_discount",
      key: "rate_or_discount",
    },
    {
      title: "Discount %",
      dataIndex: "discount_percentage",
      key: "discount_percentage",
      render: (value: number) => `${value || 0}%`,
    },
    {
      title: "Free Qty",
      dataIndex: "free_qty",
      key: "free_qty",
    },
    {
      title: "Action",
      key: "action",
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
            <Button type="text" danger icon={<DeleteOutlined />} size="small" />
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
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "var(--theme-bg-primary)",
            }}
          >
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
        token: isDark
          ? {
              colorPrimary: "#3fb950",
              colorBgContainer: "#161b22",
              colorBgElevated: "#161b22",
              colorBorder: "#30363d",
              colorText: "#e6edf3",
              colorTextSecondary: "#8b949e",
              colorTextTertiary: "#6e7681",
              colorBgLayout: "#0d1117",
            }
          : undefined,
      }}
    >
      <div className="flex h-screen theme-bg-primary">
        <Sidebar />

        <div className="flex-1 overflow-auto flex flex-col">
          <Navbar />

          <div style={{ flex: 1, background: "var(--theme-bg-primary)" }}>
            {/* Header */}
            <div className="theme-bg-secondary border-b theme-border sticky top-0 z-10">
              <div style={{ padding: "16px 24px" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                    }}
                  >
                    <button
                      onClick={handleCancel}
                      className="p-2 theme-hover rounded-lg theme-text-secondary hover:theme-text-primary"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                      <h1
                        style={{
                          fontSize: "24px",
                          fontWeight: 600,
                          color: "var(--theme-text-primary)",
                          marginBottom: "4px",
                        }}
                      >
                        Add New Quotation
                      </h1>
                      <p
                        style={{
                          fontSize: "14px",
                          color: "var(--theme-text-secondary)",
                        }}
                      >
                        Create a new quotation with items and promotions
                      </p>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                    }}
                  >
                    <button
                      onClick={handleCancel}
                      style={{
                        padding: "8px 16px",
                        borderRadius: "8px",
                        color: "var(--theme-text-secondary)",
                        border: "1px solid var(--theme-border-primary)",
                        background: "transparent",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        cursor: "pointer",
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
                        padding: "8px 16px",
                        borderRadius: "8px",
                        background: "var(--theme-emerald-500)",
                        color: "white",
                        border: "none",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        cursor: "pointer",
                        opacity: isSaving ? 0.5 : 1,
                      }}
                    >
                      <Save className="w-4 h-4" />
                      {isSaving ? "Creating..." : "Create Quotation"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
           <div style={{ 
  padding: "24px",
  overflow: 'hidden',  // ✅ CRITICAL: Prevent horizontal scroll
  position: 'relative'  // ✅ Create stacking context
}}>
  <div style={{
    display: "grid",
    gridTemplateColumns: "4fr 1fr",  // ✅ TETAP 4fr 1fr
    gap: "24px",
    width: "100%",
    maxWidth: "100%",  // ✅ CRITICAL: Prevent expansion
    margin: '0 auto',
    position: 'relative'  // ✅ Prevent zoom jump
  }}>
                {/* Main Form Column */}
                <div style={{
      display: "flex",
      flexDirection: "column",
      gap: "24px",
      minWidth: 0,  // ✅ CRITICAL: Allow shrinking below content size
      overflow: 'hidden',  // ✅ CRITICAL: Prevent overflow
      position: 'relative'  // ✅ Prevent zoom jump
    }}>
                  <Form form={form} layout="vertical">
                    {/* Basic Information */}
                    <Card
                      title={
                        <span>
                          <FileText className="w-5 h-5 inline mr-2" />
                          Basic Information
                        </span>
                      }
                      style={{ borderRadius: "12px" }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Quotation Name"
                            name="name"
                          >
                            <Input
                              placeholder="Auto-generated"
                              size="middle"
                              readOnly
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Customer (customer_ref)"
                            name="customer_ref"
                            rules={[
                              {
                                required: true,
                                message: "Please select customer!",
                              },
                            ]}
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
                            >
                              {customers.map((customer: Customer) => (
                                <Select.Option
                                  key={customer.name}
                                  value={customer.name}
                                >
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
                            rules={[
                              {
                                required: true,
                                message: "Customer name is required!",
                              },
                            ]}
                          >
                            <Input
                              placeholder="Auto-filled from customer selection"
                              size="middle"
                              disabled
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Document Status"
                            name="docstatus_id"
                          >
                            <Select placeholder="Select status" size="middle">
                              <Select.Option value={0}>Draft</Select.Option>
                              <Select.Option value={1}>Submitted</Select.Option>
                              <Select.Option value={2}>Cancelled</Select.Option>
                            </Select>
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
                        {/* // Di AddQuotationPage.tsx, ganti Form.Item untuk
                        division dengan ini: */}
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
                          <Form.Item name="division_ref" hidden>
                            <Input />
                          </Form.Item>
                          <Form.Item name="division_name" hidden>
                            <Input />
                          </Form.Item>
                          <Form.Item name="branch_and_division_code" hidden>
                            <Input />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Sales Person Ref"
                            name="sales_person_ref"
                          >
                            <Input
                              placeholder="Auto-filled from customer"
                              size="middle"
                              onChange={(e) => {
                                form.setFieldsValue({
                                  sales_person_ref: e.target.value,
                                });
                              }}
                              readOnly
                            />
                          </Form.Item>
                          <Form.Item name="sales_person_ref" hidden>
                            <Input />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Price List Ref"
                            name="price_list_ref"
                            rules={[
                              {
                                required: true,
                                message: "Please input price list code!",
                              },
                            ]}
                          >
                            <Input
                              placeholder="Auto-filled from division"
                              size="middle"
                              onChange={(e) => {
                                form.setFieldsValue({
                                  price_list_ref: e.target.value,
                                });
                              }}
                            />
                          </Form.Item>
                          <Form.Item name="price_list_ref" hidden>
                            <Input />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Customer PO Number"
                            name="customer_po_number"
                          >
                            <Input
                              placeholder="Enter PO number"
                              size="middle"
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="SFA Reference Number"
                            name="sfa_reference_number"
                          >
                            <Input
                              placeholder="Enter SFA reference"
                              size="middle"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>


                    {/* Additional Info */}
                    <Card
                      title={
                        <span>
                          <Tag className="w-5 h-5 inline mr-2" />
                          Additional Information
                        </span>
                      }
                      style={{ borderRadius: "12px", marginTop: "25px" }}
                    >
                      <Row gutter={16}>
                       <Col span={12}>
  <Form.Item 
    label="Address" 
    name="address_code"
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
</Col><Col span={8}>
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
    label="Sales Order Status" 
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
      tooltip="Status sinkronisasi promosi"
    >
      <Input 
        placeholder="Enter promo sync status" 
        size="middle"
        onChange={(e) => setPromoSyncStatus(e.target.value)}
      />
    </Form.Item>
  </Col>
</Row>

<Row gutter={16}>
  <Col span={24}>
    <Form.Item 
      label="Promotion Result" 
      name="promotion_results"
      tooltip="Result dari kalkulasi promosi"
    >
      <Input.TextArea
        rows={4}
        placeholder="Promotion calculation result (auto-filled by system)"
        onChange={(e) => setPromotionResult(e.target.value)}
      />
    </Form.Item>
  </Col>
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
        

                  {/* Items Section */}
                  <Card
                    title={
                      <span>
                        <ShoppingCart className="w-5 h-5 inline mr-2" />
                        Quotation Items
                      </span>
                    }
                    style={{ borderRadius: "12px", marginTop: "25px" }}
                    extra={
                      <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleAddItem}
                      >
                        Add Item
                      </Button>
                    }
                  >
                    <EditableTableClickToEdit
                      columns={itemColumns}
                      dataSource={quotationItems}
                      onSave={handleSaveItemInline}
                      onDelete={handleDeleteItem}
                      onAdd={handleAddItem}
                      onDuplicate={handleDuplicateItem}
                      onBulkDelete={handleBulkDeleteItems}
                      onEditFull={handleEditItemFull}
                      editableFields={[
                        "quantity",
                        "uom",
                        "price_list_rate",
                        "discount_percentage",
                        "discount_amount",
                        "is_free_item",
                      ]}
                      addButtonText="Add Item"
                      emptyText="No items added yet. Click 'Add Item' to create one."
                      showBulkActions={true}
                      showDuplicate={true}
                      autoCalculate={autoCalculateItem}
                      rowClassName={itemRowClassName}
                    />
                  </Card>

                  {/* Promotions Section */}
                  <Card
                    title={
                      <span>
                        <Tag className="w-5 h-5 inline mr-2" />
                        Promotions
                      </span>
                    }
                    style={{ borderRadius: "12px", marginTop: "25px" }}
                    extra={
                      <Space>
                        {selectedPromotionKeys.length > 0 && (
                          <Popconfirm
                            title={`Delete ${selectedPromotionKeys.length} promotion(s)?`}
                            description="Are you sure to delete selected promotions?"
                            onConfirm={() => {
                              const indices = selectedPromotionKeys.map((key) =>
                                Number(key)
                              );
                              const newPromotions = promotions.filter(
                                (_, i) => !indices.includes(i)
                              );
                              setPromotions(newPromotions);
                              setSelectedPromotionKeys([]);
                              message.success(
                                `${indices.length} promotion(s) deleted`
                              );
                            }}
                            okText="Yes"
                            cancelText="No"
                          >
                            <Button danger icon={<DeleteOutlined />}>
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
                      rowKey={(_, index) => index?.toString() || "0"}
                      pagination={false}
                      locale={{
                        emptyText:
                          'No promotions added yet. Click "Add Promotion" to create one.',
                      }}
                      scroll={{ x: "max-content" }}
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
                                            >
                                              <Select
                                                placeholder="Select discount type"
                                                size="middle"
                                              >
                                                <Select.Option value="Grand Total">
                                                  Grand Total
                                                </Select.Option>
                                                <Select.Option value="Net Total">
                                                  Net Total
                                                </Select.Option>
                                              </Select>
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
                                            <Form.Item 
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
                                            </Form.Item>
                                          </Col>
                                        </Row>
                                      </Card>
                  
                                      {/* Additional Info */}
                                    
                                                </Form>
                </div>

                {/* Right Sidebar */}
                 <div style={{
      display: "flex",
      flexDirection: "column",
      gap: "24px",
      minWidth: 0,  // ✅ CRITICAL: Allow shrinking
      overflow: 'hidden',  // ✅ Prevent overflow
      position: 'sticky',  // ✅ BONUS: Sticky sidebar
      alignSelf: 'flex-start',  // ✅ Prevent stretch
      maxHeight: 'calc(100vh - 100px)',  // ✅ BONUS: Limit height
    }}>
                  <Card style={{ borderRadius: "12px" }}>
                    <h3
                      style={{
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "var(--theme-text-primary)",
                        marginBottom: "16px",
                      }}
                    >
                      Summary
                    </h3>

                    <Statistic
                      title={
                        <span style={{ color: "var(--theme-text-secondary)" }}>
                          Total Quantity
                        </span>
                      }
                      value={Math.round(totals.totalQuantity)}
                      valueStyle={{
                        color: "var(--theme-text-primary)",
                        fontSize: "16px",
                      }}
                    />

                    <Statistic
                      title={
                        <span style={{ color: "var(--theme-text-secondary)" }}>
                          Subtotal
                        </span>
                      }
                      value={Math.round(totals.total)}
                      prefix="Rp"
                      valueStyle={{
                        color: "var(--theme-text-primary)",
                        fontSize: "16px",
                      }}
                      style={{ marginTop: "16px" }}
                    />

                    <Statistic
                      title={
                        <span style={{ color: "var(--theme-text-secondary)" }}>
                          Tax
                        </span>
                      }
                      value={Math.round(totals.totalTaxes)}
                      prefix="Rp"
                      valueStyle={{
                        color: "var(--theme-text-primary)",
                        fontSize: "16px",
                      }}
                      style={{ marginTop: "16px" }}
                    />

                    <Statistic
                      title={
                        <span style={{ color: "var(--theme-text-secondary)" }}>
                          Grand Total
                        </span>
                      }
                      value={Math.round(totals.grandTotal)}
                      prefix="Rp"
                      valueStyle={{
                        color: "var(--theme-emerald-500)",
                        fontSize: "16px",
                        fontWeight: 600,
                      }}
                      style={{ marginTop: "16px" }}
                    />

                    <Statistic
                      title={
                        <span style={{ color: "var(--theme-text-secondary)" }}>
                          After Discount
                        </span>
                      }
                      value={Math.round(totals.grandTotalAfterDiscount)}
                      prefix="Rp"
                      valueStyle={{
                        color: "var(--theme-emerald-500)",
                        fontSize: "16px",
                        fontWeight: 600,
                      }}
                      style={{ marginTop: "16px" }}
                    />
                  </Card>

                  <Card style={{ borderRadius: "12px" }}>
                    <h3
                      style={{
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "var(--theme-text-primary)",
                        marginBottom: "16px",
                      }}
                    >
                      Details
                    </h3>
                    <div
                      style={{
                        fontSize: "12px",
                        color: "var(--theme-text-secondary)",
                        lineHeight: "1.8",
                      }}
                    >
                      <div style={{ marginBottom: "8px" }}>
                        <strong>Items:</strong> {quotationItems.length}
                      </div>
                      <div style={{ marginBottom: "8px" }}>
                        <strong>Promotions:</strong> {promotions.length}
                      </div>
                      <div style={{ marginBottom: "8px" }}>
                        <strong>Customer:</strong>{" "}
                        {form.getFieldValue("customer_name") || "Not selected"}
                      </div>
                      <div style={{ marginBottom: "8px" }}>
                        <strong>Branch:</strong>{" "}
                        {form.getFieldValue("branch_ref") || "Not selected"}
                      </div>
                      <div>
                        <strong>Division:</strong>{" "}
                        {form.getFieldValue("division_ref") || "Not selected"}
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

        {/* Item Form Modal */}
        <FormModal
          isOpen={isEditingItem}
          onClose={handleCancelItem}
          onSave={handleSaveItem}
          title={editingItemIndex !== null ? "Edit Item" : "Add Item"}
          saveButtonText={
            editingItemIndex !== null ? "Update Item" : "Add Item"
          }
          width={900}
          loading={false}
          isDark={isDark}
        >
          <Form form={itemForm} layout="vertical">
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Item"
                  name="item_name"
                  rules={[{ required: true, message: "Please select item!" }]}
                >
                  <Select
                    placeholder="Select item"
                    showSearch
                    optionFilterProp="children"
                    loading={itemsLoading}
                    onChange={handleItemSelect}
                    onSearch={handleItemSearch}
                    filterOption={false}
                    notFoundContent={
                      itemsLoading ? <Spin size="small" /> : "No items found"
                    }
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
                <Form.Item label="Item Ref" name="item_code">
                  <Input placeholder="Item ref (auto-filled)" disabled />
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

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Total Quantity"
                  name="quantity"
                  tooltip="Auto-calculated from qty levels"
                >
                  <InputNumber
                    placeholder="0"
                    style={{ width: "100%" }}
                    disabled // ✅ READ ONLY
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="UOM"
                  name="uom"
                  tooltip="Unit of measure for display"
                >
                  <Select placeholder="Select UOM" disabled>
                    {itemForm.getFieldValue("uom_lvl_1") && (
                      <Select.Option
                        value={itemForm.getFieldValue("uom_lvl_1")}
                      >
                        {itemForm.getFieldValue("uom_lvl_1")}
                      </Select.Option>
                    )}
                    {itemForm.getFieldValue("uom_lvl_2") && (
                      <Select.Option
                        value={itemForm.getFieldValue("uom_lvl_2")}
                      >
                        {itemForm.getFieldValue("uom_lvl_2")}
                      </Select.Option>
                    )}
                    {itemForm.getFieldValue("uom_lvl_3") && (
                      <Select.Option
                        value={itemForm.getFieldValue("uom_lvl_3")}
                      >
                        {itemForm.getFieldValue("uom_lvl_3")}
                      </Select.Option>
                    )}
                  </Select>
                </Form.Item>
              </Col>

<Col span={8}>
  <Form.Item
    label="Price List Rate"
    name="price_list_rate"
    rules={[{ required: true, message: "Please select price!" }]}
    tooltip="Auto-filled based on price list, item, UOM, and transaction date"
  >
    <InputNumber
      placeholder="Auto-filled or enter manually"
      style={{ width: '100%' }}  // ✅ Full width
      min={0}
      formatter={(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
      parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, "")}
      addonAfter={  // ✅ Button jadi addon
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

            {/* ✅ UOM LEVEL 3 - TERTIARY (PALING ATAS) */}
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Qty Level 3"
                  name="qty_lvl_3"
                  tooltip="Enter quantity in tertiary unit"
                >
                  <Form.Item
                    shouldUpdate={(prevValues, curValues) =>
                      prevValues.uom_lvl_3 !== curValues.uom_lvl_3
                    }
                  >
                    {() => {
                      const hasUomLevel3 =
                        itemForm.getFieldValue("uom_lvl_3") &&
                        itemForm.getFieldValue("uom_lvl_3") !==
                          "N/A if not available" &&
                        itemForm.getFieldValue("uom_lvl_3") !== null;
                      return (
                        <InputNumber
                          placeholder="0"
                          min={0}
                          style={{ width: "100%" }}
                          onChange={(value) => handleQtyLevelChange(value, 3)}
                          disabled={!hasUomLevel3}
                        />
                      );
                    }}
                  </Form.Item>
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
                    style={{ width: "100%" }}
                    disabled
                  />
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
            </Row>

            {/* ✅ UOM LEVEL 2 - SECONDARY */}
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Qty Level 2"
                  name="qty_lvl_2"
                  tooltip="Enter quantity in secondary unit"
                >
                  <Form.Item
                    shouldUpdate={(prevValues, curValues) =>
                      prevValues.uom_lvl_2 !== curValues.uom_lvl_2
                    }
                  >
                    {() => {
                      const hasUomLevel2 =
                        itemForm.getFieldValue("uom_lvl_2") &&
                        itemForm.getFieldValue("uom_lvl_2") !==
                          "N/A if not available" &&
                        itemForm.getFieldValue("uom_lvl_2") !== null;
                      return (
                        <InputNumber
                          placeholder="0"
                          min={0}
                          style={{ width: "100%" }}
                          onChange={(value) => handleQtyLevelChange(value, 2)}
                          disabled={!hasUomLevel2}
                        />
                      );
                    }}
                  </Form.Item>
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
                    style={{ width: "100%" }}
                    disabled
                  />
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
            </Row>

            {/* ✅ UOM LEVEL 1 - BASE UNIT (PALING BAWAH) */}
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Qty Level 1"
                  name="qty_lvl_1"
                  tooltip="Enter quantity in base unit"
                  rules={[
                    {
                      validator: async (_, value) => {
                        const qty2 = itemForm.getFieldValue("qty_lvl_2") || 0;
                        const qty3 = itemForm.getFieldValue("qty_lvl_3") || 0;
                        if (!value && !qty2 && !qty3) {
                          return Promise.reject(
                            "Please enter quantity in at least one level"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber
                    placeholder="0"
                    min={0}
                    style={{ width: "100%" }}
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
                    style={{ width: "100%" }}
                    disabled
                  />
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
            </Row>

            {/* ✅ UOM AND CONVERSION - READ ONLY */}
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
          title={
            editingPromotionIndex !== null ? "Edit Promotion" : "Add Promotion"
          }
          saveButtonText={
            editingPromotionIndex !== null
              ? "Update Promotion"
              : "Add Promotion"
          }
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
                  rules={[
                    {
                      required: true,
                      message: "Please input promotional scheme!",
                    },
                  ]}
                >
                  <Input placeholder="Enter promotional scheme" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Promotion Name"
                  name="name"
                  rules={[
                    { required: true, message: "Please input promotion name!" },
                  ]}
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
                  rules={[
                    { required: true, message: "Please select applied on!" },
                  ]}
                >
                  <Select
                    placeholder="Select applied on"
                    onChange={handlePromotionAppliedOnChange}
                  >
                    <Select.Option value="Transaction">
                      Transaction
                    </Select.Option>
                    <Select.Option value="Item Code">Item Code</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Item Ref"
                  name="item_ref"
                  rules={[
                    {
                      required: promotionAppliedOn === "Item Code",
                      message: "Please select Item Code!",
                    },
                  ]}
                >
                  {promotionAppliedOn === "Item Code" ? (
                    <Select
                      placeholder="Select item"
                      showSearch
                      optionFilterProp="children"
                      loading={itemsLoading}
                      onSearch={handlePromotionItemSearch}
                      filterOption={false}
                      notFoundContent={
                        itemsLoading ? <Spin size="small" /> : "No items found"
                      }
                      disabled={
                        !promotionAppliedOn ||
                        promotionAppliedOn !== "Item Code"
                      }
                    >
                      {items.map((item: Item) => (
                        <Select.Option
                          key={item.item_code}
                          value={item.item_code}
                        >
                          {item.name} ({item.item_code})
                        </Select.Option>
                      ))}
                    </Select>
                  ) : (
                    <Input
                      placeholder="Enter Item Code"
                      disabled={
                        !promotionAppliedOn ||
                        promotionAppliedOn === "Transaction"
                      }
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
                  rules={[
                  ]}
                >
                  <Input placeholder="Enter item group" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Price or Product Discount"
                  name="price_or_product_discount"
                  rules={[
                    { required: true, message: "Please select discount type!" },
                  ]}
                >
                  <Select placeholder="Select discount type">
                    <Select.Option value="Price">Price</Select.Option>
                    <Select.Option value="Product">Product</Select.Option>
                    <Select.Option value="Price Discount">
                      Price Discount
                    </Select.Option>
                    <Select.Option value="Product Discount">
                      Product Discount
                    </Select.Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Min Quantity"
                  name="min_qty"
                  rules={[
                    { required: true, message: "Please input min quantity!" },
                  ]}
                >
                  <InputNumber
                    placeholder="0"
                    min={0}
                    style={{ width: "100%" }}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Max Quantity" name="max_qty">
                  <InputNumber
                    placeholder="0"
                    min={0}
                    style={{ width: "100%" }}
                  />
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
                    style={{ width: "100%" }}
                    formatter={(value) =>
                      `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                    }
                    parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, "")}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Max Amount" name="max_amount">
                  <InputNumber
                    placeholder="0"
                    min={0}
                    style={{ width: "100%" }}
                    formatter={(value) =>
                      `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                    }
                    parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, "")}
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
                    <Select.Option value="Discount Percentage">
                      Discount Percentage
                    </Select.Option>
                    <Select.Option value="Discount Amount">
                      Discount Amount
                    </Select.Option>
                    <Select.Option value="Rate">Rate</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Rate" name="rate">
                  <InputNumber
                    placeholder="0"
                    min={0}
                    style={{ width: "100%" }}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Discount Percentage (%)"
                  name="discount_percentage"
                >
                  <InputNumber
                    placeholder="0"
                    min={0}
                    max={100}
                    style={{ width: "100%" }}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Discount Amount" name="discount_amount">
                  <InputNumber
                    placeholder="0"
                    min={0}
                    style={{ width: "100%" }}
                    formatter={(value) =>
                      `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                    }
                    parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, "")}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Free Quantity" name="free_qty">
                  <InputNumber
                    placeholder="0"
                    min={0}
                    style={{ width: "100%" }}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item label="Multiple Of Qty" name="multiple_of_qty">
                  <InputNumber
                    placeholder="0"
                    min={0}
                    style={{ width: "100%" }}
                  />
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
                  rules={[
                  ]}
                >
                  <Input placeholder="e.g., IDR" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Quotation Item Reference"
                  name="quotation_item"
                >
                  <Select placeholder="Select item from quotation">
                    {quotationItems.map((item, index) => (
                      <Select.Option
                        key={index}
                        value={
                          item.item_hash_reference ||
                          `${item.item_code}-${index}`
                        }
                      >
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
                  rules={[
                  ]}
                >
                  <Input placeholder="Enter customer group" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Territory"
                  name="territory"
                  rules={[
                  ]}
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
                  rules={[
                  ]}
                >
                  <Select placeholder="Select applicable for">
                    <Select.Option value="Customer">Customer</Select.Option>
                    <Select.Option value="Customer Group">
                      Customer Group
                    </Select.Option>
                    <Select.Option value="Territory">Territory</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Promotion Expense Account"
                  name="promotion_expense_account"
                  rules={[

                  ]}
                >
                  <Input placeholder="Enter expense account" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Same Item"
                  name="same_item"
                  valuePropName="checked"
                >
                  <Switch checkedChildren="Yes" unCheckedChildren="No" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="Is Recursive"
                  name="is_recursive"
                  valuePropName="checked"
                >
                  <Switch checkedChildren="Yes" unCheckedChildren="No" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="Is Bundle"
                  name="is_bundle_promotion"
                  valuePropName="checked"
                >
                  <Switch checkedChildren="Yes" unCheckedChildren="No" />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </FormModal>
      </div>
    </ConfigProvider>
  );
};

export default AddQuotationPage;
