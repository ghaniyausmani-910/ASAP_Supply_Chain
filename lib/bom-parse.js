// BOM / parts-list parsing (§3 Flow E) — delimiter auto-detect, header-alias
// map, qty normalise. Lives outside the component because two surfaces read the
// same files: the full BOM RFQ flow (/instant-rfq#bom, which submits the list as
// its own request) and the cart importer (which turns the same rows into cart
// lines). One parser, so a file that works on one works on the other.

const ALIASES = {
  partNumber: ["part", "partnumber", "part number", "part no", "part_no", "pn", "mpn", "number"],
  manufacturer: ["manufacturer", "mfr", "mfg", "brand", "make", "cage"],
  quantity: ["qty", "quantity", "qnty", "count", "req qty"],
  description: ["description", "desc", "nomenclature", "name"],
};

// Formats a browser can't read as text — they attach for manual handling
// instead of parsing.
export const ATTACHMENT_EXTS = ["xls", "xlsx", "pdf"];

export const isAttachment = (fileName) =>
  ATTACHMENT_EXTS.includes(String(fileName).split(".").pop().toLowerCase());

function detectDelimiter(line) {
  const counts = [",", "\t", ";", "|"].map((d) => [d, line.split(d).length]);
  counts.sort((a, b) => b[1] - a[1]);
  return counts[0][1] > 1 ? counts[0][0] : ",";
}

function mapHeaders(headers) {
  const map = {};
  headers.forEach((h, i) => {
    const norm = h.trim().toLowerCase();
    for (const [key, alist] of Object.entries(ALIASES)) {
      if (alist.includes(norm)) map[key] = i;
    }
  });
  return map;
}

export function parseBom(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return [];
  const delim = detectDelimiter(lines[0]);
  const headers = lines[0].split(delim).map((h) => h.trim());
  const map = mapHeaders(headers);
  const hasHeader = Object.keys(map).length > 0;
  const bodyLines = hasHeader ? lines.slice(1) : lines;
  const idx = hasHeader ? map : { partNumber: 0, quantity: 1 };
  return bodyLines.map((line) => {
    const cells = line.split(delim).map((c) => c.trim());
    const qtyRaw = idx.quantity != null ? cells[idx.quantity] : "";
    const qty = parseInt(String(qtyRaw).replace(/[^\d]/g, ""), 10);
    const partNumber = idx.partNumber != null ? cells[idx.partNumber] : cells[0];
    return {
      partNumber: partNumber || "",
      manufacturer: idx.manufacturer != null ? cells[idx.manufacturer] || "" : "",
      quantity: Number.isFinite(qty) && qty > 0 ? qty : 1,
      description: idx.description != null ? cells[idx.description] || "" : "",
    };
  });
}

export const SAMPLE_CSV =
  "Part Number,Manufacturer,Quantity,Description\nMS27473T10B35S,Amphenol,25,Circular Connector\nNAS1352N08-16,Boeing,100,Socket Cap Screw\nAN960-10L,SPS,500,Flat Washer\n";

export function downloadSampleCsv() {
  const blob = new Blob([SAMPLE_CSV], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "asap-bom-sample.csv";
  a.click();
  URL.revokeObjectURL(url);
}
