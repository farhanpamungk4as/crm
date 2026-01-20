// components/ExcelExport.tsx
import React, { useState } from 'react';
import { Modal, Button, Checkbox, Row, Col, message, Switch, Tooltip } from 'antd';
import { DownloadOutlined, FileExcelOutlined, InfoCircleOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';

export interface ExportField {
  key: string;
  label: string;
  defaultSelected?: boolean;
  render?: (value: any, record: any) => string | number;
}

export interface ExportFieldGroup {
  groupName: string;
  groupKey?: string;
  isNestedArray?: boolean;
  fields: ExportField[];
}

export interface ExcelExportProps<T> {
  data: T[];
  fieldGroups: ExportFieldGroup[];
  filename?: string;
  sheetName?: string;
  disabled?: boolean;
  buttonText?: string;
  buttonStyle?: React.CSSProperties;
  modalTitle?: string;
  loading?: boolean; // ✅ TAMBAHKAN INI
  onBeforeExport?: () => Promise<T[]>; // ✅ TAMBAHKAN INI - Callback untuk fetch data sebelum export
  onExportStart?: () => void;
  onExportComplete?: (success: boolean) => void;
}

const ExcelExport = <T extends Record<string, any>>({
  data,
  fieldGroups,
  filename = 'export',
  sheetName = 'Sheet1',
  disabled = false,
  buttonText = 'Export Excel',
  buttonStyle,
  modalTitle = 'Select Fields to Export',
  loading = false, // ✅ TAMBAHKAN INI
  onBeforeExport, // ✅ TAMBAHKAN INI
  onExportStart,
  onExportComplete,
}: ExcelExportProps<T>) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFetchingData, setIsFetchingData] = useState(false); // ✅ TAMBAHKAN INI - State untuk tracking fetch data
  const [fetchedData, setFetchedData] = useState<T[]>([]); // ✅ TAMBAHKAN INI - State untuk menyimpan data yang di-fetch

  const allFields = fieldGroups.flatMap(group =>
    group.fields.map(field => ({
      ...field,
      groupKey: group.groupKey,
      isNestedArray: group.isNestedArray,
    }))
  );

  const [selectedFields, setSelectedFields] = useState<string[]>(
    allFields.filter(f => f.defaultSelected !== false).map(f => f.key)
  );
  const [expandNestedRows, setExpandNestedRows] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  // ✅ MODIFIKASI handleOpenModal untuk fetch data jika onBeforeExport ada
  const handleOpenModal = async () => {
    // Jika ada onBeforeExport, fetch data dulu
    if (onBeforeExport) {
      try {
        setIsFetchingData(true);
        message.loading('Fetching data for export...', 0);
        
        const allData = await onBeforeExport();
        
        message.destroy();
        
        if (!allData || allData.length === 0) {
          message.warning('No data available for export');
          return;
        }
        
        setFetchedData(allData);
        message.success(`Loaded ${allData.length} records`);
        setIsModalOpen(true);
      } catch (error) {
        message.destroy();
        console.error('Error fetching data:', error);
        message.error('Failed to fetch data for export');
      } finally {
        setIsFetchingData(false);
      }
    } else {
      // Jika tidak ada onBeforeExport, gunakan data yang sudah ada
      if (data.length === 0) {
        message.warning('No data selected for export');
        return;
      }
      setIsModalOpen(true);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    // ✅ Reset fetched data saat modal ditutup
    setFetchedData([]);
  };

  const handleSelectAllGroup = (groupFields: ExportField[]) => {
    const groupKeys = groupFields.map(f => f.key);
    setSelectedFields(prev => [...new Set([...prev, ...groupKeys])]);
  };

  const handleDeselectAllGroup = (groupFields: ExportField[]) => {
    const groupKeys = groupFields.map(f => f.key);
    setSelectedFields(prev => prev.filter(k => !groupKeys.includes(k)));
  };

  const handleSelectAll = () => {
    setSelectedFields(allFields.map(f => f.key));
  };

  const handleDeselectAll = () => {
    setSelectedFields([]);
  };

  const handleFieldChange = (key: string, checked: boolean) => {
    if (checked) {
      setSelectedFields(prev => [...prev, key]);
    } else {
      setSelectedFields(prev => prev.filter(k => k !== key));
    }
  };

  // ✅ MODIFIKASI handleExport untuk menggunakan fetchedData jika ada
  const handleExport = async () => {
    if (selectedFields.length === 0) {
      message.warning('Please select at least one field to export');
      return;
    }

    try {
      setIsExporting(true);
      onExportStart?.();

      // ✅ Gunakan fetchedData jika ada, jika tidak gunakan data props
      const exportSource = fetchedData.length > 0 ? fetchedData : data;

      const selectedMainFields = allFields.filter(
        f => selectedFields.includes(f.key) && !f.isNestedArray
      );
      const selectedNestedFields = allFields.filter(
        f => selectedFields.includes(f.key) && f.isNestedArray
      );

      const hasNestedFields = selectedNestedFields.length > 0;
      const nestedArrayKey = selectedNestedFields[0]?.groupKey;

      let exportData: Record<string, any>[] = [];

      if (hasNestedFields && expandNestedRows && nestedArrayKey) {
        exportSource.forEach(record => {
          const nestedArray = record[nestedArrayKey] || [];

          if (nestedArray.length === 0) {
            const row: Record<string, any> = {};
            selectedMainFields.forEach(field => {
              let value = record[field.key];
              if (field.render) {
                value = field.render(value, record);
              }
              row[field.label] = value ?? '';
            });

            if (selectedNestedFields.length > 0) {
              row['Stop #'] = '-';
            }

            selectedNestedFields.forEach(field => {
              row[field.label] = '';
            });

            exportData.push(row);
          } else {
            nestedArray.forEach((nestedItem: any, index: number) => {
              const row: Record<string, any> = {};

              selectedMainFields.forEach(field => {
                let value = record[field.key];
                if (field.render) {
                  value = field.render(value, record);
                }
                row[field.label] = value ?? '';
              });

              row['Stop #'] = index + 1;

              selectedNestedFields.forEach(field => {
                let value = nestedItem[field.key];
                if (field.render) {
                  value = field.render(value, nestedItem);
                }
                row[field.label] = value ?? '';
              });

              exportData.push(row);
            });
          }
        });
      } else {
        exportData = exportSource.map(record => {
          const row: Record<string, any> = {};
          selectedMainFields.forEach(field => {
            let value = record[field.key];
            if (field.render) {
              value = field.render(value, record);
            }
            row[field.label] = value ?? '';
          });
          return row;
        });
      }

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(exportData);

      if (exportData.length > 0) {
        const colWidths = Object.keys(exportData[0]).map(key => ({
          wch: Math.min(
            50,
            Math.max(
              key.length,
              ...exportData.map(row => String(row[key] || '').length)
            ) + 2
          )
        }));
        ws['!cols'] = colWidths;
      }

      XLSX.utils.book_append_sheet(wb, ws, sheetName);

      const timestamp = new Date().toISOString().slice(0, 10);
      const fullFilename = `${filename}_${timestamp}.xlsx`;

      XLSX.writeFile(wb, fullFilename);

      message.success(`Successfully exported ${exportData.length} rows to ${fullFilename}`);
      onExportComplete?.(true);
      handleCloseModal();
    } catch (error) {
      console.error('Export error:', error);
      message.error('Failed to export data');
      onExportComplete?.(false);
    } finally {
      setIsExporting(false);
    }
  };

  const defaultButtonStyle: React.CSSProperties = {
    border: '1px solid var(--theme-border-primary)',
    background: 'var(--theme-bg-secondary)',
    color: 'var(--theme-text-primary)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  };

  const hasNestedFieldsSelected = allFields.some(
    f => selectedFields.includes(f.key) && f.isNestedArray
  );

  // ✅ Gunakan fetchedData atau data untuk display count
  const displayDataCount = fetchedData.length > 0 ? fetchedData.length : data.length;

  return (
    <>
      <Button
        icon={<FileExcelOutlined />}
        onClick={handleOpenModal}
        disabled={disabled}
        loading={loading || isFetchingData} // ✅ TAMBAHKAN loading state
        style={buttonStyle || defaultButtonStyle}
      >
        {isFetchingData ? 'Fetching Data...' : buttonText} {/* ✅ TAMBAHKAN text saat fetching */}
      </Button>

      <Modal
        title={
          <div style={{ 
            color: 'var(--theme-text-primary)',
            fontSize: '18px',
            fontWeight: 600 
          }}>
            {modalTitle}
          </div>
        }
        open={isModalOpen}
        onCancel={handleCloseModal}
        width={700}
        styles={{
          mask: { backgroundColor: 'rgba(0, 0, 0, 0.45)' },
          content: {
            backgroundColor: 'var(--theme-bg-secondary)',
            border: '1px solid var(--theme-border-primary)',
          },
          header: {
            backgroundColor: 'var(--theme-bg-secondary)',
            borderBottom: '1px solid var(--theme-border-primary)',
          },
          body: {
            backgroundColor: 'var(--theme-bg-secondary)',
            maxHeight: '70vh',
            overflowY: 'auto',
          },
          footer: {
            backgroundColor: 'var(--theme-bg-secondary)',
            borderTop: '1px solid var(--theme-border-primary)',
          }
        }}
        footer={[
          <Button 
            key="cancel" 
            onClick={handleCloseModal}
            style={{
              border: '1px solid var(--theme-border-primary)',
              background: 'var(--theme-bg-secondary)',
              color: 'var(--theme-text-primary)',
            }}
          >
            Cancel
          </Button>,
          <Button
            key="export"
            type="primary"
            icon={<DownloadOutlined />}
            onClick={handleExport}
            loading={isExporting}
            disabled={selectedFields.length === 0}
            style={{ 
              background: 'var(--theme-emerald-500)', 
              borderColor: 'var(--theme-emerald-500)',
              color: 'white'
            }}
          >
            Export ({selectedFields.length} fields)
          </Button>,
        ]}
      >
        <div style={{ marginBottom: '16px' }}>
          <div style={{ 
            marginBottom: '12px',
            padding: '12px',
            background: 'var(--theme-bg-tertiary)',
            borderRadius: '8px',
            border: '1px solid var(--theme-border-primary)',
            color: 'var(--theme-text-secondary)',
            fontSize: '13px'
          }}>
            <FileExcelOutlined style={{ marginRight: '8px', color: 'var(--theme-emerald-500)' }} />
            {displayDataCount} record(s) ready to export {/* ✅ UBAH text */}
          </div>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '12px' 
          }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button
                size="small"
                onClick={handleSelectAll}
                style={{
                  border: '1px solid var(--theme-border-primary)',
                  background: 'var(--theme-bg-tertiary)',
                  color: 'var(--theme-text-primary)',
                }}
              >
                Select All
              </Button>
              <Button
                size="small"
                onClick={handleDeselectAll}
                style={{
                  border: '1px solid var(--theme-border-primary)',
                  background: 'var(--theme-bg-tertiary)',
                  color: 'var(--theme-text-primary)',
                }}
              >
                Deselect All
              </Button>
            </div>

            {hasNestedFieldsSelected && (
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                color: 'var(--theme-text-secondary)',
                fontSize: '13px'
              }}>
                <span>Expand Rows:</span>
                <Switch
                  checked={expandNestedRows}
                  onChange={setExpandNestedRows}
                  size="small"
                  style={{
                    backgroundColor: expandNestedRows ? 'var(--theme-emerald-500)' : 'var(--theme-border-secondary)',
                  }}
                />
                <Tooltip title="When enabled, each nested item creates a separate row">
                  <InfoCircleOutlined style={{ color: 'var(--theme-text-tertiary)' }} />
                </Tooltip>
              </div>
            )}
          </div>

          <div style={{ 
            padding: '8px 12px',
            background: 'var(--theme-bg-tertiary)',
            borderRadius: '6px',
            marginBottom: '16px',
            fontSize: '13px',
            color: 'var(--theme-text-secondary)',
            border: '1px solid var(--theme-border-primary)',
          }}>
            <strong style={{ color: 'var(--theme-text-primary)' }}>Selected:</strong> {selectedFields.length} of {allFields.length} fields
            {hasNestedFieldsSelected && expandNestedRows && (
              <span style={{ marginLeft: '12px', color: 'var(--theme-emerald-500)' }}>
                • Rows will be expanded by Customer Stops
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {fieldGroups.map((group, groupIndex) => (
            <div 
              key={groupIndex}
              style={{
                border: '1px solid var(--theme-border-primary)',
                borderRadius: '8px',
                padding: '12px',
                background: 'var(--theme-bg-card)',
              }}
            >
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '12px',
                paddingBottom: '8px',
                borderBottom: '1px solid var(--theme-border-primary)',
              }}>
                <div style={{ 
                  fontWeight: 600, 
                  fontSize: '14px',
                  color: 'var(--theme-text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  {group.groupName}
                  {group.isNestedArray && (
                    <span style={{ 
                      fontSize: '11px',
                      padding: '2px 8px',
                      background: 'var(--theme-emerald-50)',
                      color: 'var(--theme-emerald-600)',
                      borderRadius: '4px',
                      fontWeight: 500
                    }}>
                      ARRAY
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <Button
                    size="small"
                    type="text"
                    onClick={() => handleSelectAllGroup(group.fields)}
                    style={{ 
                      padding: '0 8px', 
                      height: 'auto', 
                      fontSize: '12px',
                      color: 'var(--theme-emerald-500)',
                    }}
                  >
                    All
                  </Button>
                  <Button
                    size="small"
                    type="text"
                    onClick={() => handleDeselectAllGroup(group.fields)}
                    style={{ 
                      padding: '0 8px', 
                      height: 'auto', 
                      fontSize: '12px',
                      color: 'var(--theme-text-secondary)',
                    }}
                  >
                    None
                  </Button>
                </div>
              </div>

              <Row gutter={[8, 8]}>
                {group.fields.map(field => (
                  <Col span={12} key={field.key}>
                    <Checkbox
                      checked={selectedFields.includes(field.key)}
                      onChange={e => handleFieldChange(field.key, e.target.checked)}
                      style={{
                        padding: '6px 10px',
                        border: '1px solid var(--theme-border-primary)',
                        borderRadius: '6px',
                        width: '100%',
                        background: selectedFields.includes(field.key) 
                          ? 'rgba(16, 185, 129, 0.1)' 
                          : 'var(--theme-bg-secondary)',
                        color: 'var(--theme-text-primary)',
                      }}
                    >
                      {field.label}
                    </Checkbox>
                  </Col>
                ))}
              </Row>
            </div>
          ))}
        </div>
      </Modal>
    </>
  );
};

export default ExcelExport;