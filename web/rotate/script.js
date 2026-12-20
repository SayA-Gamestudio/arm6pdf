import * as pdfjsLib from "../vendor/pdfjs/build/pdf.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  "/arm6pdf/vendor/pdfjs/build/pdf.worker.mjs";

const input = document.getElementById("pdf-input");
const rangesInput = document.getElementById("page-ranges");
const degreesInput = document.getElementById("degrees");
const button = document.getElementById("rotate-button");
const status = document.getElementById("status");
let pageCount = 0;

input.addEventListener("change", async () => {
  pageCount = 0;
  rangesInput.disabled = degreesInput.disabled = button.disabled = true;
  const file = input.files[0];
  if (!file) return;
  try {
    const pdf = await pdfjsLib.getDocument({
      data: new Uint8Array(await file.arrayBuffer())
    }).promise;
    pageCount = pdf.numPages;
    await pdf.destroy();
    rangesInput.disabled = degreesInput.disabled = button.disabled = false;
    status.textContent = `Loaded ${pageCount} pages.`;
  } catch (error) {
    status.textContent = `Could not read PDF: ${error.message}`;
  }
});

function parseRanges(value, total) {
  if (!value.trim()) return Array.from({ length: total }, (_, i) => i);
  const result = new Set();
  for (const part of value.split(",")) {
    const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) throw new Error(`Invalid page range: ${part}`);
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    if (start < 1 || end < start || end > total)
      throw new Error(`Invalid range: ${part}. This PDF has ${total} pages.`);
    for (let page = start; page <= end; page++) result.add(page - 1);
  }
  return [...result];
}

button.addEventListener("click", async () => {
  const file = input.files[0];
  if (!file) return;
  button.disabled = true;
  try {
    const indices = parseRanges(rangesInput.value, pageCount);
    const degrees = Number(degreesInput.value);
    const pdf = await PDFLib.PDFDocument.load(await file.arrayBuffer());
    for (const index of indices) {
      const page = pdf.getPage(index);
      const current = page.getRotation().angle;
      page.setRotation(PDFLib.degrees((current + degrees) % 360));
    }
    downloadPdf(await pdf.save(), "rotated.pdf");
    status.textContent = `Rotated ${indices.length} page(s).`;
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
