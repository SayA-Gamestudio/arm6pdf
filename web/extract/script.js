import * as pdfjsLib from "../vendor/pdfjs/build/pdf.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  "/arm6pdf/vendor/pdfjs/build/pdf.worker.mjs";

const input = document.getElementById("pdf-input");
const pagesContainer = document.getElementById("pages");
const button = document.getElementById("extract-button");
const status = document.getElementById("status");
let selectedFile = null;
let pageCount = 0;

input.addEventListener("change", async () => {
  selectedFile = input.files[0] || null;
  pagesContainer.replaceChildren();
  button.disabled = true;
  pageCount = 0;
  if (!selectedFile) return;

  try {
    const data = new Uint8Array(await selectedFile.arrayBuffer());
    const pdf = await pdfjsLib.getDocument({ data }).promise;
    pageCount = pdf.numPages;
    await pdf.destroy();

    const fragment = document.createDocumentFragment();
    for (let page = 1; page <= pageCount; page++) {
      const label = document.createElement("label");
      label.style.display = "inline-block";
      label.style.margin = "0.35em";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = String(page);
      checkbox.checked = true;
      label.append(checkbox, ` ${page}`);
      fragment.append(label);
    }
    pagesContainer.append(fragment);
    button.disabled = false;
    status.textContent = `${pageCount} pages loaded.`;
  } catch (error) {
    status.textContent = `Could not read PDF: ${error.message}`;
  }
});

button.addEventListener("click", async () => {
  if (!selectedFile) return;
  const pages = [...pagesContainer.querySelectorAll("input:checked")]
    .map(box => Number(box.value) - 1);
  if (!pages.length) {
    status.textContent = "Select at least one page.";
    return;
  }

  button.disabled = true;
  try {
    const source = await PDFLib.PDFDocument.load(await selectedFile.arrayBuffer());
    const output = await PDFLib.PDFDocument.create();
    const copied = await output.copyPages(source, pages);
    copied.forEach(page => output.addPage(page));
    const bytes = await output.save();
    downloadPdf(bytes, "extracted.pdf");
    status.textContent = `Created PDF with ${pages.length} pages.`;
  } catch (error) {
    status.textContent = `Extraction failed: ${error.message}`;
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
