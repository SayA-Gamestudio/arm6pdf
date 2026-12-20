import * as pdfjsLib from "../vendor/pdfjs/build/pdf.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  "/arm6pdf/vendor/pdfjs/build/pdf.worker.mjs";

const input = document.getElementById("pdf-input");
const rangesInput = document.getElementById("page-ranges");
const button = document.getElementById("split-button");
const status = document.getElementById("status");
let pageCount = 0;

input.addEventListener("change", async () => {
  pageCount = 0;
  rangesInput.disabled = true;
  button.disabled = true;
  status.textContent = "";
  const file = input.files[0];
  if (!file) return;
  try {
    const pdf = await pdfjsLib.getDocument({
      data: new Uint8Array(await file.arrayBuffer())
    }).promise;
    pageCount = pdf.numPages;
    await pdf.cleanup();
    rangesInput.disabled = false;
    button.disabled = false;
    status.textContent = `Loaded ${pageCount} pages.`;
  } catch (error) {
    status.textContent = `Could not read PDF: ${error.message}`;
  }
});

function parseRanges(value, total) {
  if (!value.trim()) throw new Error("Enter at least one page or range.");
  const result = [];
  const seen = new Set();
  for (const part of value.split(",")) {
    const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) throw new Error(`Invalid page range: ${part}`);
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    if (start < 1 || end < start || end > total)
      throw new Error(`Invalid range: ${part}. This PDF has ${total} pages.`);
    for (let page = start; page <= end; page++) {
      if (seen.has(page)) throw new Error(`Page ${page} is listed more than once.`);
      seen.add(page);
      result.push(page - 1);
    }
  }
  return result;
}

button.addEventListener("click", async () => {
  const file = input.files[0];
  if (!file) return;
  button.disabled = true;
  try {
    const indices = parseRanges(rangesInput.value, pageCount);
    const source = await PDFLib.PDFDocument.load(await file.arrayBuffer());
    const output = await PDFLib.PDFDocument.create();
    const pages = await output.copyPages(source, indices);
    pages.forEach(page => output.addPage(page));
    downloadPdf(await output.save(), "selected-pages.pdf");
    status.textContent = `Created PDF with ${indices.length} pages.`;
  } catch (error) {
    status.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

function downloadPdf(bytes, filename) {
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
