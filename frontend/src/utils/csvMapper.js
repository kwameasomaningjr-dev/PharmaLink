/**
 * Parses a single CSV line respecting quoted fields and escaped quotes ("").
 */
export function parseCsvLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

export function parseCsvPreview(csvText) {
  if (!csvText || !csvText.trim()) {
    return { headers: [], rows: [] };
  }
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };

  const headers = parseCsvLine(lines[0]);
  const rows = lines.slice(1).map(parseCsvLine);
  return { headers, rows };
}

const MATCHERS = {
  medicine_name: ['medicine_name', 'generic_name', 'product_name', 'item_name', 'drug_name', 'medicine', 'product', 'item', 'drug', 'name', 'description'],
  quantity: ['quantity', 'qty', 'stock', 'on_hand', 'available_quantity', 'available', 'balance', 'bal', 'count', 'units'],
  unit_price: ['unit_price', 'unit_price_ghs', 'selling_price', 'retail_price', 'price', 'amount', 'ghs', 'unit_cost', 'cost'],
  external_product_id: ['external_product_id', 'sku', 'barcode', 'item_code', 'product_code', 'code', 'product_id', 'id'],
};

export function autoDetectCsvMapping(headers) {
  const normalized = headers.map((h) => h.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''));
  const used = new Set();

  const pick = (candidates) => {
    for (const candidate of candidates) {
      const exactIdx = normalized.findIndex((h, idx) => !used.has(idx) && h === candidate);
      if (exactIdx !== -1) {
        used.add(exactIdx);
        return headers[exactIdx];
      }
    }
    for (const candidate of candidates) {
      const partialIdx = normalized.findIndex((h, idx) => !used.has(idx) && h.includes(candidate));
      if (partialIdx !== -1) {
        used.add(partialIdx);
        return headers[partialIdx];
      }
    }
    return '';
  };

  return {
    medicine_name: pick(MATCHERS.medicine_name),
    quantity: pick(MATCHERS.quantity),
    unit_price: pick(MATCHERS.unit_price),
    external_product_id: pick(MATCHERS.external_product_id),
  };
}

function escapeCsvField(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Rewrites arbitrary pharmacy CSV into canonical `medicine_name,quantity,unit_price,external_product_id`
 * using the selected column mapping.
 */
export function remapCsvToCanonical(csvText, mapping) {
  const { headers, rows } = parseCsvPreview(csvText);
  if (headers.length === 0 || rows.length === 0) return csvText;

  const nameIdx = headers.indexOf(mapping.medicine_name);
  const qtyIdx = headers.indexOf(mapping.quantity);
  const priceIdx = headers.indexOf(mapping.unit_price);
  const skuIdx = mapping.external_product_id ? headers.indexOf(mapping.external_product_id) : -1;

  if (nameIdx === -1 || qtyIdx === -1 || priceIdx === -1) {
    return csvText;
  }

  const outLines = ['medicine_name,quantity,unit_price,external_product_id'];
  for (const row of rows) {
    const name = row[nameIdx] ?? '';
    const qty = row[qtyIdx] ?? '';
    const price = row[priceIdx] ?? '';
    const sku = skuIdx !== -1 ? (row[skuIdx] ?? '') : '';
    if (!name && !qty && !price) continue;
    outLines.push([
      escapeCsvField(name),
      escapeCsvField(qty),
      escapeCsvField(price),
      escapeCsvField(sku),
    ].join(','));
  }

  return outLines.join('\n');
}
