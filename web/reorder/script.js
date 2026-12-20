import * as pdfjsLib from "../vendor/pdfjs/build/pdf.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  "/arm6pdf/vendor/pdfjs/build/pdf.worker.mjs";

const input = document.getElementById("pdf-input");
const orderInput = document.getElementById("page-order");
const button = document.getElementById("reorder-button");
const status = document.getElementById("status");
let pageCount = 0;

input.addEventListener("change", async () => {
  pageCount = 0;
  orderInput.disabled = button.disabled = true;
  const file = input.files[0];
  if (!file) return;
  try {
    const pdf = await pdfjsLib.getDocument({
      data: new Uint8Array(await file.arrayBuffer())
    }).promise;
    pageCount = pdf.numPages;
    await pdf.destroy();
    orderInput.value = Array.from({ length: pageCount }, (_, i) => i + 1).join(",");
    orderInput.disabled = button.disabled = false;
    status.textContent = `Loaded ${pageCount} pages. Edit the sequence to reorder them.`;
  } catch (error) {
    status.textContent = `Could not read PDF: ${error.message}`;
  }
});

function parseOrder(value, total) {
  const parts = value.split(",").map(part => part.trim());
  if (parts.length !== total || parts.some(part => !/^\d+$/.test(part)))
    throw new Error(`Enter exactly ${total} page numbers, separated by commas.`);
  const pages = parts.map(Number);
  if (pages.some(page => page < 1 || page > total))
    throw new Error(`Page numbers must be between 1 and ${total}.`);
  if (new Set(pages).size !== total)
    throw new Error("Each page must appear exactly once.");
  return pages.map(page => page - 1);
}

button.addEventListener("click", async () => {
  const file = input.files[0];
  if (!file) return;
  button.disabled = true;
  try {
    const order = parseOrder(orderInput.value, pageCount);
    const source = await PDFLib.PDFDocument.load(await file.arrayBuffer());
    const output = await PDFLib.PDFDocument.create();
    const pages = await output.copyPages(source, order);
    pages.forEach(page => output.addPage(page));
    downloadPdf(await output.save(), "reordered.pdf");
    status.textContent = "Created reordered PDF.";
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
