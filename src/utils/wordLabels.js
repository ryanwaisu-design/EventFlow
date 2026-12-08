import { getEventAffiliation, escapeHTML, downloadBlob, sanitizeFilename } from './helpers';

/** 1 mm ≈ 56.7 twips (Word). */
const MM_TO_TWIPS = 1440 / 25.4;

function mmToTwips(mm) {
  return Math.round(mm * MM_TO_TWIPS);
}

function mmToPt(mm) {
  return (mm * 72) / 25.4;
}

/**
 * Microsoft Word「郵件 > 標籤 > 選項」常見型號。
 * 尺寸單位：mm（對應 Word New Label 欄位）。
 */
export const WORD_LABEL_VENDORS = [
  { id: 'avery_a4', label: 'Avery A4/A5' },
  { id: 'avery_us', label: 'Avery US Letter' },
  { id: 'microsoft', label: 'Microsoft' },
];

export const WORD_LABEL_PRODUCTS = [
  // —— Avery A4/A5 ——
  {
    id: 'L7160',
    vendor: 'avery_a4',
    name: 'L7160',
    description: '地址標籤',
    pageWidth: 210,
    pageHeight: 297,
    pageSizeLabel: 'A4',
    topMargin: 15.1,
    sideMargin: 7.2,
    labelWidth: 63.5,
    labelHeight: 38.1,
    horizontalPitch: 66,
    verticalPitch: 38.1,
    columns: 3,
    rows: 7,
  },
  {
    id: 'L7161',
    vendor: 'avery_a4',
    name: 'L7161',
    description: '地址標籤',
    pageWidth: 210,
    pageHeight: 297,
    pageSizeLabel: 'A4',
    topMargin: 8.8,
    sideMargin: 7.2,
    labelWidth: 63.5,
    labelHeight: 46.6,
    horizontalPitch: 66,
    verticalPitch: 46.6,
    columns: 3,
    rows: 6,
  },
  {
    id: 'L7162',
    vendor: 'avery_a4',
    name: 'L7162',
    description: '地址標籤',
    pageWidth: 210,
    pageHeight: 297,
    pageSizeLabel: 'A4',
    topMargin: 13.0,
    sideMargin: 4.7,
    labelWidth: 99.1,
    labelHeight: 33.9,
    horizontalPitch: 101.6,
    verticalPitch: 33.9,
    columns: 2,
    rows: 8,
  },
  {
    id: 'L7163',
    vendor: 'avery_a4',
    name: 'L7163',
    description: '地址標籤',
    pageWidth: 210,
    pageHeight: 297,
    pageSizeLabel: 'A4',
    topMargin: 15.1,
    sideMargin: 4.7,
    labelWidth: 99.1,
    labelHeight: 38.1,
    horizontalPitch: 101.6,
    verticalPitch: 38.1,
    columns: 2,
    rows: 7,
  },
  {
    id: 'L7651',
    vendor: 'avery_a4',
    name: 'L7651',
    description: '迷你地址標籤',
    pageWidth: 210,
    pageHeight: 297,
    pageSizeLabel: 'A4',
    topMargin: 10.9,
    sideMargin: 4.7,
    labelWidth: 38.1,
    labelHeight: 21.2,
    horizontalPitch: 40.6,
    verticalPitch: 21.2,
    columns: 5,
    rows: 13,
  },
  // —— Avery US Letter ——
  {
    id: '5160',
    vendor: 'avery_us',
    name: '5160 / 8160',
    description: 'Address Labels',
    pageWidth: 215.9,
    pageHeight: 279.4,
    pageSizeLabel: 'Letter',
    topMargin: 12.7,
    sideMargin: 4.76,
    labelWidth: 66.675,
    labelHeight: 25.4,
    horizontalPitch: 69.85,
    verticalPitch: 25.4,
    columns: 3,
    rows: 10,
  },
  {
    id: '5161',
    vendor: 'avery_us',
    name: '5161 / 8161',
    description: 'Address Labels',
    pageWidth: 215.9,
    pageHeight: 279.4,
    pageSizeLabel: 'Letter',
    topMargin: 12.7,
    sideMargin: 3.97,
    labelWidth: 101.6,
    labelHeight: 25.4,
    horizontalPitch: 104.775,
    verticalPitch: 25.4,
    columns: 2,
    rows: 10,
  },
  {
    id: '5162',
    vendor: 'avery_us',
    name: '5162 / 8162',
    description: 'Address Labels',
    pageWidth: 215.9,
    pageHeight: 279.4,
    pageSizeLabel: 'Letter',
    topMargin: 12.7,
    sideMargin: 3.97,
    labelWidth: 101.6,
    labelHeight: 33.867,
    horizontalPitch: 104.775,
    verticalPitch: 33.867,
    columns: 2,
    rows: 7,
  },
  {
    id: '5163',
    vendor: 'avery_us',
    name: '5163 / 8163',
    description: 'Shipping Labels',
    pageWidth: 215.9,
    pageHeight: 279.4,
    pageSizeLabel: 'Letter',
    topMargin: 12.7,
    sideMargin: 3.97,
    labelWidth: 101.6,
    labelHeight: 50.8,
    horizontalPitch: 105.575,
    verticalPitch: 50.8,
    columns: 2,
    rows: 5,
  },
  {
    id: '5164',
    vendor: 'avery_us',
    name: '5164 / 8164',
    description: 'Shipping Labels',
    pageWidth: 215.9,
    pageHeight: 279.4,
    pageSizeLabel: 'Letter',
    topMargin: 12.7,
    sideMargin: 3.97,
    labelWidth: 101.6,
    labelHeight: 84.667,
    horizontalPitch: 105.575,
    verticalPitch: 84.667,
    columns: 2,
    rows: 3,
  },
  // —— Microsoft ——
  {
    id: 'MS30',
    vendor: 'microsoft',
    name: '30 Per Page',
    description: 'Address (等同 Avery 5160)',
    pageWidth: 215.9,
    pageHeight: 279.4,
    pageSizeLabel: 'Letter',
    topMargin: 12.7,
    sideMargin: 4.76,
    labelWidth: 66.675,
    labelHeight: 25.4,
    horizontalPitch: 69.85,
    verticalPitch: 25.4,
    columns: 3,
    rows: 10,
  },
  {
    id: 'MSA4_21',
    vendor: 'microsoft',
    name: 'A4 21 Per Page',
    description: '地址標籤（等同 Avery L7160）',
    pageWidth: 210,
    pageHeight: 297,
    pageSizeLabel: 'A4',
    topMargin: 15.1,
    sideMargin: 7.2,
    labelWidth: 63.5,
    labelHeight: 38.1,
    horizontalPitch: 66,
    verticalPitch: 38.1,
    columns: 3,
    rows: 7,
  },
];

export const LABEL_CONTENT_FIELDS = [
  { id: 'name', label: '姓名' },
  { id: 'organization', label: '單位' },
  { id: 'title', label: '職銜' },
];

export function getWordLabelProduct(id) {
  return WORD_LABEL_PRODUCTS.find((p) => p.id === id) || null;
}

export function getWordLabelProductsByVendor(vendorId) {
  return WORD_LABEL_PRODUCTS.filter((p) => p.vendor === vendorId);
}

export function formatWordLabelProductOption(product) {
  const perSheet = product.columns * product.rows;
  return `${product.name} — ${product.labelWidth}×${product.labelHeight} mm · ${product.columns}×${product.rows}（${perSheet}格）· ${product.pageSizeLabel}`;
}

export function formatWordLabelProductSummary(product) {
  if (!product) return '';
  const gapX = Math.max(0, +(product.horizontalPitch - product.labelWidth).toFixed(2));
  return [
    `${product.labelWidth} × ${product.labelHeight} mm`,
    `${product.columns} 欄 × ${product.rows} 列（每頁 ${product.columns * product.rows} 格）`,
    `紙張 ${product.pageSizeLabel}（${product.pageWidth}×${product.pageHeight} mm）`,
    gapX > 0.05 ? `欄距約 ${gapX} mm` : '欄與欄緊貼',
  ].join(' · ');
}

function pickFontSizes(labelHeightMm, fieldCount) {
  if (labelHeightMm < 24 || (fieldCount >= 3 && labelHeightMm < 30)) {
    return { name: 9, meta: 7, pad: 1.2 };
  }
  if (labelHeightMm < 40) {
    return { name: 11, meta: 9, pad: 1.6 };
  }
  return { name: 14, meta: 11, pad: 2.2 };
}

function buildLabelLines(guest, att, fields) {
  const aff = getEventAffiliation(guest, att);
  const lines = [];
  for (const field of fields) {
    if (field === 'name') {
      const v = (guest?.name || '').trim();
      if (v) lines.push({ text: v, kind: 'name' });
    } else if (field === 'organization') {
      const v = (aff.organization || '').trim();
      if (v) lines.push({ text: v, kind: 'meta' });
    } else if (field === 'title') {
      const v = (aff.title || '').trim();
      if (v) lines.push({ text: v, kind: 'meta' });
    }
  }
  return lines;
}

function labelCellHtml(lines, product, fonts) {
  const wTw = mmToTwips(product.labelWidth);
  const hTw = mmToTwips(product.labelHeight);
  const pad = fonts.pad;
  if (!lines.length) {
    return `<td width=${wTw} height=${hTw} valign=middle style='width:${product.labelWidth}mm;height:${product.labelHeight}mm;border:none;padding:${pad}mm;vertical-align:middle;'><p style='margin:0;'>&nbsp;</p></td>`;
  }
  const paras = lines.map((line) => {
    const size = line.kind === 'name' ? fonts.name : fonts.meta;
    const weight = line.kind === 'name' ? 'bold' : 'normal';
    return `<p align=center style='text-align:center;margin:0 0 1pt 0;font-size:${size}pt;font-weight:${weight};font-family:"Microsoft JhengHei","Noto Sans TC",sans-serif;line-height:${size + 2}pt;mso-line-height-rule:exactly;'>${escapeHTML(line.text)}</p>`;
  }).join('\n');
  return `<td width=${wTw} height=${hTw} valign=middle style='width:${product.labelWidth}mm;height:${product.labelHeight}mm;border:none;mso-border-alt:none;padding:${pad}mm;vertical-align:middle;'>${paras}</td>`;
}

function spacerCellHtml(gapMm, heightMm) {
  const wTw = mmToTwips(gapMm);
  const hTw = mmToTwips(heightMm);
  return `<td width=${wTw} height=${hTw} style='width:${gapMm}mm;height:${heightMm}mm;border:none;padding:0;font-size:1pt;mso-line-height-rule:exactly;'><p style='margin:0;font-size:1pt;'>&nbsp;</p></td>`;
}

function buildLabelPageTable(pageItems, product, fields, fonts) {
  const gapX = Math.max(0, product.horizontalPitch - product.labelWidth);
  const useSpacer = gapX > 0.15;
  const perPage = product.columns * product.rows;
  const cells = Array.from({ length: perPage }, (_, i) => pageItems[i] || null);

  let colgroup = '';
  for (let c = 0; c < product.columns; c++) {
    colgroup += `<col width=${mmToTwips(product.labelWidth)} style='width:${product.labelWidth}mm'>`;
    if (useSpacer && c < product.columns - 1) {
      colgroup += `<col width=${mmToTwips(gapX)} style='width:${gapX}mm'>`;
    }
  }

  let rowsHtml = '';
  for (let r = 0; r < product.rows; r++) {
    rowsHtml += `<tr style='height:${product.labelHeight}mm;mso-height-rule:exactly;'>`;
    for (let c = 0; c < product.columns; c++) {
      const item = cells[r * product.columns + c];
      const lines = item ? buildLabelLines(item.guest, item.att, fields) : [];
      rowsHtml += labelCellHtml(lines, product, fonts);
      if (useSpacer && c < product.columns - 1) {
        rowsHtml += spacerCellHtml(gapX, product.labelHeight);
      }
    }
    rowsHtml += '</tr>';
  }

  const tableWidth = product.labelWidth * product.columns + (useSpacer ? gapX * (product.columns - 1) : 0);
  return `<table border=0 cellspacing=0 cellpadding=0
 style='border-collapse:collapse;border:none;mso-table-layout-alt:fixed;
 mso-yfti-tbllook:1184;mso-padding-alt:0cm 0cm 0cm 0cm;width:${mmToTwips(tableWidth)};width:${tableWidth}mm;'>
 <colgroup>${colgroup}</colgroup>
 ${rowsHtml}
</table>`;
}

/**
 * @param {object} options
 * @param {string[]} options.fields - 'name' | 'organization' | 'title'
 * @param {string} options.productId - WORD_LABEL_PRODUCTS id
 * @param {string} [options.prefix]
 */
export function exportGuestLabelsWord(event, guests, attendance, options = {}) {
  const fields = (options.fields || []).filter((f) =>
    LABEL_CONTENT_FIELDS.some((x) => x.id === f)
  );
  if (!fields.length) throw new Error('請至少選擇一項標籤內容');

  const product = getWordLabelProduct(options.productId);
  if (!product) throw new Error('請選擇標籤型號／尺寸');

  const guestMap = Object.fromEntries((guests || []).map((g) => [g.id, g]));
  const items = (attendance || [])
    .filter((a) => a.eventId === event?.id && ['attending', 'checked_in'].includes(a.status))
    .map((a) => ({ att: a, guest: guestMap[a.guestId] }))
    .filter((x) => x.guest);

  if (!items.length) throw new Error('沒有可匯出的標籤資料（需有確認出席嘉賓）');

  const fonts = pickFontSizes(product.labelHeight, fields.length);
  const perPage = product.columns * product.rows;
  const bottomMargin = Math.max(
    0,
    product.pageHeight - product.topMargin - product.verticalPitch * product.rows
  );
  const pageWpt = mmToPt(product.pageWidth).toFixed(1);
  const pageHpt = mmToPt(product.pageHeight).toFixed(1);

  let pagesHtml = '';
  for (let i = 0; i < items.length; i += perPage) {
    const chunk = items.slice(i, i + perPage);
    if (i > 0) {
      pagesHtml += `<br clear=all style='page-break-before:always;mso-break-type:section-break'>`;
    }
    pagesHtml += buildLabelPageTable(chunk, product, fields, fonts);
  }

  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office"
xmlns:w="urn:schemas-microsoft-com:office:word"
xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<meta name=ProgId content=Word.Document>
<meta name=Generator content="EventFlow">
<!--[if gte mso 9]><xml>
<w:WordDocument>
<w:View>Print</w:View>
<w:Zoom>100</w:Zoom>
<w:DoNotOptimizeForBrowser/>
</w:WordDocument>
</xml><![endif]-->
<style>
@page Section1 {
  size: ${pageWpt}pt ${pageHpt}pt;
  margin: ${product.topMargin}mm ${product.sideMargin}mm ${bottomMargin}mm ${product.sideMargin}mm;
}
div.Section1 { page: Section1; }
</style>
</head>
<body lang=ZH-TW style='tab-interval:24.0pt'>
<div class=Section1>
${pagesHtml}
</div>
</body>
</html>`;

  const prefix = options.prefix || 'EventFlow';
  downloadBlob(
    new Blob(['\ufeff', html], { type: 'application/msword' }),
    `${prefix}_嘉賓標籤_${product.name.replace(/\s*\/\s*/g, '-')}_${sanitizeFilename(event.name)}.doc`
  );
}
