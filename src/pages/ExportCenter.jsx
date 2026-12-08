import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  exportAttendanceExcel,
  exportGuestDatabaseExcel,
  exportLabelMergeExcel,
  exportRecognitionWord,
  EXPORT_FILTERS,
} from '../utils/export';
import {
  WORD_LABEL_VENDORS,
  LABEL_CONTENT_FIELDS,
  getWordLabelProductsByVendor,
  getWordLabelProduct,
  formatWordLabelProductOption,
  formatWordLabelProductSummary,
  exportGuestLabelsWord,
} from '../utils/wordLabels';
import { exportBackup } from '../data/storage';
import { downloadText } from '../utils/helpers';
import {
  findGuestsWithStalePhotoSource,
  formatStalePhotoSourceMessage,
} from '../utils/photoSource';
import ActionDialog from '../components/ui/ActionDialog';
import { FormField, EventSelect, Select } from '../components/ui/FormFields';

const EXPORT_ITEMS = [
  { key: 'all', type: 'attendance' },
  { key: 'draft', type: 'attendance' },
  { key: 'pending_invite', type: 'attendance' },
  { key: 'invited', type: 'attendance' },
  { key: 'pending_reply', type: 'attendance' },
  { key: 'attending', type: 'attendance' },
  { key: 'declined', type: 'attendance' },
  { key: 'checked_in', type: 'attendance' },
];

const DEFAULT_LABEL_FIELDS = ['name', 'organization', 'title'];

export default function ExportCenter() {
  const { events, guests, attendance, seatingPlans, settings, showToast, guestCategories } = useApp();
  const [eventId, setEventId] = useState(events[0]?.id || '');
  const [stalePhotoDialog, setStalePhotoDialog] = useState(null);
  const [labelFields, setLabelFields] = useState(DEFAULT_LABEL_FIELDS);
  const [labelVendor, setLabelVendor] = useState('avery_a4');
  const [labelProductId, setLabelProductId] = useState('L7160');

  const event = events.find((e) => e.id === eventId);
  const prefix = settings.exportPrefix || 'EventFlow';

  const labelProducts = useMemo(
    () => getWordLabelProductsByVendor(labelVendor),
    [labelVendor]
  );
  const labelProduct = getWordLabelProduct(labelProductId);

  const recognitionGuestIds = (ev) => (attendance || [])
    .filter((a) => a.eventId === ev?.id && ['attending', 'checked_in'].includes(a.status))
    .map((a) => a.guestId);

  const runRecognitionExport = async () => {
    showToast('正在產生 Word 檔案…', 'info');
    await exportRecognitionWord(event, guests, attendance);
    showToast('認人名單已匯出', 'success');
  };

  const handleAttendanceExport = (key) => {
    if (!event) { showToast('請先選擇活動', 'warning'); return; }
    const cfg = EXPORT_FILTERS[key];
    if (!cfg) return;
    try {
      exportAttendanceExcel(event, guests, attendance, cfg.filter, cfg.label, prefix, guestCategories, settings);
      showToast(`${cfg.label}已匯出`, 'success');
    } catch (e) {
      showToast(e.message || '匯出失敗', 'error');
    }
  };

  const handleLabelExport = () => {
    if (!event) { showToast('請先選擇活動', 'warning'); return; }
    try {
      exportLabelMergeExcel(event, guests, attendance, prefix, guestCategories, settings);
      showToast('標籤合併列印檔案已匯出', 'success');
    } catch (e) {
      showToast(e.message || '匯出失敗', 'error');
    }
  };

  const handleWordExport = async () => {
    if (!event) { showToast('請先選擇活動', 'warning'); return; }
    try {
      const guestIds = recognitionGuestIds(event);
      const stale = findGuestsWithStalePhotoSource(guests, { guestIds });
      if (stale.length) {
        setStalePhotoDialog({ stale });
        return;
      }
      await runRecognitionExport();
    } catch (e) {
      showToast(e.message || '匯出失敗', 'error');
    }
  };

  const handleGuestExport = () => {
    try {
      exportGuestDatabaseExcel(guests, prefix, guestCategories, settings);
      showToast('嘉賓資料庫已匯出', 'success');
    } catch (e) {
      showToast(e.message || '匯出失敗', 'error');
    }
  };

  const handleJsonBackup = () => {
    const json = exportBackup({ guests, events, attendance, seatingPlans, settings });
    downloadText(json, `${prefix}_備份_${new Date().toISOString().split('T')[0]}.json`, 'application/json');
    showToast('備份已下載', 'success');
  };

  const toggleLabelField = (fieldId) => {
    setLabelFields((prev) => (
      prev.includes(fieldId)
        ? prev.filter((f) => f !== fieldId)
        : [...prev, fieldId]
    ));
  };

  const handleLabelVendorChange = (vendorId) => {
    setLabelVendor(vendorId);
    const next = getWordLabelProductsByVendor(vendorId);
    if (!next.some((p) => p.id === labelProductId)) {
      setLabelProductId(next[0]?.id || '');
    }
  };

  const handleGuestLabelsWordExport = () => {
    if (!event) { showToast('請先選擇活動', 'warning'); return; }
    try {
      exportGuestLabelsWord(event, guests, attendance, {
        fields: labelFields,
        productId: labelProductId,
        prefix,
      });
      showToast('嘉賓標籤 Word 已匯出', 'success');
    } catch (e) {
      showToast(e.message || '匯出失敗', 'error');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">匯出中心</h1>
          <p className="page-subtitle">匯出各類名單、認人表與資料備份</p>
        </div>
      </div>

      <div className="mb-8 max-w-md">
        <FormField label="選擇活動（活動相關匯出）">
          <EventSelect events={events} value={eventId} onChange={setEventId} allowEmpty emptyLabel="請選擇活動" />
        </FormField>
        {event && <p className="text-sm text-muted mt-1">{event.name} · {event.date}</p>}
      </div>

      <section className="mb-8">
        <h2 className="section-title mb-4">活動名單匯出（Excel）</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {EXPORT_ITEMS.map(({ key }) => (
            <button key={key} onClick={() => handleAttendanceExport(key)} className="card p-4 text-left hover:border-accent/40 transition-all group">
              <p className="text-primary font-medium group-hover:text-accent transition-colors">{EXPORT_FILTERS[key].label}</p>
              <p className="text-xs text-muted mt-1">.xlsx 格式</p>
            </button>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="section-title mb-4">嘉賓標籤（Word）</h2>
        <div className="card p-5 max-w-2xl space-y-1">
          <p className="text-sm text-muted mb-4">
            匯出確認出席嘉賓的標籤檔，對應 Word「郵件 → 標籤 → 選項」的廠商與型號尺寸。開啟後直接列印至對應標籤紙。
          </p>

          <FormField label="每個標籤格的內容（可多選）">
            <div className="flex flex-wrap gap-4">
              {LABEL_CONTENT_FIELDS.map((field) => (
                <label key={field.id} className="inline-flex items-center gap-2 text-sm text-secondary cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-accent"
                    checked={labelFields.includes(field.id)}
                    onChange={() => toggleLabelField(field.id)}
                  />
                  {field.label}
                </label>
              ))}
            </div>
          </FormField>

          <FormField label="標籤廠商（對應 Word「標籤廠商」）">
            <Select value={labelVendor} onChange={(e) => handleLabelVendorChange(e.target.value)}>
              {WORD_LABEL_VENDORS.map((v) => (
                <option key={v.id} value={v.id}>{v.label}</option>
              ))}
            </Select>
          </FormField>

          <FormField label="標籤型號／尺寸（對應 Word「產品編號」）">
            <Select value={labelProductId} onChange={(e) => setLabelProductId(e.target.value)}>
              {labelProducts.map((p) => (
                <option key={p.id} value={p.id}>{formatWordLabelProductOption(p)}</option>
              ))}
            </Select>
            {labelProduct && (
              <p className="text-xs text-muted mt-2">{formatWordLabelProductSummary(labelProduct)}</p>
            )}
          </FormField>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleGuestLabelsWordExport}
              className="btn btn-primary"
              disabled={!labelFields.length || !labelProductId}
            >
              匯出嘉賓標籤 Word
            </button>
          </div>
        </div>
      </section>

      <section className="mb-8">
        <h2 className="section-title mb-4">其他匯出</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <button onClick={handleLabelExport} className="card p-4 text-left hover:border-accent/40 transition-all">
            <p className="text-primary font-medium">標籤合併列印</p>
            <p className="text-xs text-muted mt-1">Excel 格式，適合郵寄標籤</p>
          </button>
          <button onClick={handleWordExport} className="card p-4 text-left hover:border-accent/40 transition-all">
            <p className="text-primary font-medium">Word 認人名單</p>
            <p className="text-xs text-muted mt-1">每行 3 位嘉賓，含相片</p>
          </button>
          <button onClick={handleGuestExport} className="card p-4 text-left hover:border-accent/40 transition-all">
            <p className="text-primary font-medium">完整嘉賓資料庫</p>
            <p className="text-xs text-muted mt-1">匯出所有嘉賓資料</p>
          </button>
          <button onClick={handleJsonBackup} className="card p-4 text-left hover:border-accent/40 transition-all">
            <p className="text-primary font-medium">JSON 完整備份</p>
            <p className="text-xs text-muted mt-1">包含所有系統資料</p>
          </button>
        </div>
      </section>

      <ActionDialog
        open={!!stalePhotoDialog}
        onClose={() => setStalePhotoDialog(null)}
        title="相片來源日期提醒"
        message={stalePhotoDialog ? formatStalePhotoSourceMessage(stalePhotoDialog.stale) : ''}
        actions={[
          {
            label: '仍要匯出',
            variant: 'primary',
            onClick: async () => {
              try {
                await runRecognitionExport();
              } catch (e) {
                showToast(e.message || '匯出失敗', 'error');
              }
            },
          },
          { label: '取消', variant: 'secondary', onClick: () => {} },
        ]}
      />
    </div>
  );
}
