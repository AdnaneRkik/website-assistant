/* Opens the files a visitor adds to the request, so Claude can say what it sees and ask about it.
   Pictures and short PDFs go to Claude as they are. Everything else becomes text first (Cloudflare toMarkdown, free).
   Only the beginning of a long file is read, also when it hides in a PDF with few pages. Nothing is stored. */
export const READ = { bytes: 3e6, text: 8000, pages: 3, shown: 15000 };
const IMAGE = [["image/jpeg", [0xff, 0xd8, 0xff]], ["image/png", [0x89, 0x50, 0x4e, 0x47]], ["image/webp", [0x52, 0x49, 0x46, 0x46]]];
const within = (ms, job) => { let t; return Promise.race([job, new Promise((_, no) => { t = setTimeout(() => no(new Error("too slow")), ms); })]).finally(() => clearTimeout(t)); };
export function base64(bytes) {
  if (bytes.toBase64) return bytes.toBase64();
  let s = ""; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s);
}
// The beginning of the text. A workbook gets a part of every sheet.
export function beginning(text, max = READ.text) {
  text = text.replace(/\u0000/g, "").trim(); if (text.length <= max) return text;
  const parts = text.split(/\n(?=## )/).slice(0, 10), each = Math.floor(max / parts.length);
  return parts.map((p) => (p.length > each ? p.slice(0, each).replace(/\n[^\n]*$/, "") + "\n(only the beginning)" : p)).join("\n");
}

async function one(ai, { name, blob }) {
  const type = name.toLowerCase().match(/\.(\w+)$/)?.[1] || "", no = { name, unread: true }; if (!blob.size || blob.size > READ.bytes) return no;
  if (["csv", "txt"].includes(type)) { const text = beginning(await blob.text()); return text ? { name, text } : no; }
  if (["jpg", "jpeg", "png", "webp"].includes(type)) {
    const bytes = new Uint8Array(await blob.arrayBuffer()), kind = IMAGE.find(([, sign]) => sign.every((b, i) => bytes[i] === b)); // what it is, not what it is called
    return kind ? { name, block: { type: "image", source: { type: "base64", media_type: kind[0], data: base64(bytes) } } } : no;
  }
  if (!["pdf", "xlsx", "xls", "docx"].includes(type) || !ai?.toMarkdown) return no;
  const out = await within(15000, ai.toMarkdown([{ name, blob }])), r = Array.isArray(out) ? out[0] : out; if (!r?.data || r.format === "error") return no;
  if (type !== "pdf") { const text = beginning(r.data); return text.length > 20 ? { name, text } : no; }
  const at = r.data.indexOf("## Contents"), pages = (r.data.match(/^### Page \d+/gm) || []).length, text = r.data.slice(at < 0 ? 0 : at + 11).replace(/^### (Page \d+)/gm, "$1").trim();
  if (pages && pages <= READ.pages && text.length <= READ.shown) return { name, block: { type: "document", source: { type: "base64", media_type: "application/pdf", data: base64(new Uint8Array(await blob.arrayBuffer())) } } };
  return text.replace(/Page \d+|\s/g, "").length > 150 ? { name, text: `(${pages} pages)\n${beginning(text)}` } : no; // a long scan without text
}
export const opened = (ai, files) => Promise.all(files.map((f) => one(ai, f).catch((e) => { console.error("file:", e.message); return { name: f.name, unread: true }; })));
