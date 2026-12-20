import * as pdfjsLib from "../vendor/pdfjs/build/pdf.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  "/arm6pdf/vendor/pdfjs/build/pdf.worker.mjs";

const input = document.getElementById("pdf-input");
const list = document.getElementById("file-list");
const button = document.getElementById("merge-button");
const status = document.getElementById("status");

input.addEventListener("change", () => {
  list.replaceChildren();
  const files = [...input.files];
  files.forEach(file => {
    const item = document.createElement("li");
    item.textContent = file.name;
    list.append(item);
  });
  button.disabled = files.length < 2;
  status.textContent = files.length ? `${files.length} files selected.` : "";
});

button.addEventListener("click", async () => {
  const files = [...input.files];
  if (files.length < 2) return;
  button.disabled = true;
  status.textContent = "Merging...";
  try {
    const merged = await PDFLib.PDFDocument.create();
    for (const file of files) {
      const bytes = await file.arrayBuffer();
      // Validate and count pages with PDF.js before copying with pdf-lib.
      const check = await pdfjsLib.getDocument({ data: new Uint8Array(bytes.slice(0)) }).promise;
      const count = check.numPages;
      await check.destroy();
      const source = await PDFLib.PDFDocument.load(bytes);
      const pages = await merged.copyPages(source, Array.from({ length: count }, (_, i) => i));
      pages.forEach(page => merged.addPage(page));
    }
    const output = await merged.save();
    downloadPdf(output, "merged.pdf");
    status.textContent = `Merged ${files.length} PDFs.`;
  } catch (error) {
    status.textContent = `Merge failed: ${error.message}`;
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
