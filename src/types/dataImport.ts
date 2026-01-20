// types/dataImport.ts

// ✅ Log item dari API
export interface DataImportLog {
  id: number;
  data_import_id: number;
  status: string;
  row_number: number;
  row_data: string;
  error_type: string;
  error_message: string;
  created_at: string;
}

// Keep existing for backward compatibility
export interface DataImportItem {
  id: number;
  row_number: number;
  source_data: any;
  status: string;
  error_message?: string;
  processed_at?: string;
}

export interface DataImport {
  id: number;
  import_type: string;
  file_name: string;
  file_path: string;
  status: string;
  total_rows: number;
  processed_rows: number;
  failed_rows: number;
  skipped_rows: number;
  progress: number;
  started_at?: string;
  completed_at?: string;
  created_by: string;
  created_at: string;
  updated_at?: string;
  items?: DataImportItem[];
}

export interface DataImportPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchDataImportParams {
  page?: number;
  limit?: number;
  import_type?: string;
  status?: string;
  created_by?: string;
  date_from?: string;
  date_to?: string;
}

export interface DataImportResponse {
  code: number;
  data: DataImport[];
  message: string;
  pagination: DataImportPagination;
  status: string;
}

export interface DataImportDetailResponse {
  code: number;
  status: string;
  message: string;
  data: DataImport;
}

export interface DataImportState {
  dataImports: DataImport[];
  pagination: DataImportPagination | null;
  selectedDataImport: DataImport | null;
  loading: boolean;
  error: string | null;
  uploadProgress: number;
  jobStatus: {
    [jobId: string]: DataImportJobStatus;
  };
  downloadingTemplate: boolean;
}

// ✅ Updated to match API response exactly
export interface DataImportJobStatus {
  job_id: number;
  status: string;
  file_name: string;
  file_size: number;
  import_type: string;
  created_at: string;
  created_by: string;
  started_at: string | null;
  completed_at: string | null;
  error_message?: string; // ✅ Added
  logs: DataImportLog[] | null; // ✅ Changed from any to DataImportLog[]
  progress: {
    percentage: number;
    total_rows: number;
    processed_rows: number;
    failed_rows: number;
    skipped_rows: number;
  };
}

export interface UploadDataImportRequest {
  file: File;
  import_type: 'quotation' | 'e-cash' | 'pjp';
}

export interface StartImportRequest {
  job_id: string;
}

export interface DataImportJobResponse {
  code: number;
  status: string;
  message: string;
  data: {
    job_id: string;
    import_id: number;
    status: string;
  };
}

export type DataImportType = 'quotation' | 'e-cash' | 'pjp';
export type DataImportStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'uploaded';