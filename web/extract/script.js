import * as pdfjsLib from "../vendor/pdfjs/build/pdf.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
    "/arm6pdf/vendor/pdfjs/build/pdf.worker.mjs";

const { PDFDocument } = window.PDFLib;

const fileInput = document.getElementById("pdf-input");
const documentInfo = document.getElementById("document-info");
const pageSection = document.getElementById("page-section");
const pageList = document.getElementById("page-list");
const extractButton = document.getElementById("extract-button");
const resultSection = document.getElementById("result-section");
const resultInfo = document.getElementById("result-info");
const downloadButton = document.getElementById("download-button");
const status = document.getElementById("status");

let originalBytes = null;
let pageCount = 0;
let outputBlob = null;

// Load PDF
fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];

    if (!file) return;

    try {
        status.textContent = "Loading PDF...";
        pageSection.hidden = true;
        resultSection.hidden = true;
        extractButton.disabled = true;

        originalBytes = await file.arrayBuffer();

        const loadingTask = pdfjsLib.getDocument({
            data: new Uint8Array(originalBytes.slice(0))
        });

        const pdf = await loadingTask.promise;
        pageCount = pdf.numPages;

        await pdf.destroy();

        documentInfo.textContent =
            `${file.name} - ${pageCount} pages`;

        createPageList();

        pageSection.hidden = false;
        status.textContent = "";

    } catch (error) {
        console.error(error);
        status.textContent = "Failed to load PDF.";
    }
});

// Create page checkboxes
function createPageList() {
    pageList.innerHTML = "";

    for (let i = 1; i <= pageCount; i++) {
        const label = document.createElement("label");
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.value = i;
        checkbox.checked = true;

        checkbox.addEventListener("change", updateButton);

        label.className = "page-option";
        label.append(checkbox, ` Page ${i}`);

        pageList.appendChild(label);
    }

    updateButton();
}

// Enable button if at least one page is selected
function updateButton() {
    const selected = pageList.querySelectorAll("input:checked");
    extractButton.disabled = selected.length === 0;
}

// Extract selected pages
extractButton.addEventListener("click", async () => {
    try {
        extractButton.disabled = true;
        extractButton.textContent = "Extracting...";

        const selectedPages = Array.from(
            pageList.querySelectorAll("input:checked")
        ).map(input => Number(input.value) - 1);

        const sourcePdf = await PDFDocument.load(originalBytes);
        const newPdf = await PDFDocument.create();

        const copiedPages = await newPdf.copyPages(
            sourcePdf,
            selectedPages
        );

        copiedPages.forEach(page => newPdf.addPage(page));

        const pdfBytes = await newPdf.save();

        outputBlob = new Blob([pdfBytes], {
            type: "application/pdf"
        });

        resultInfo.textContent =
            `Extracted ${selectedPages.length} pages.`;

        resultSection.hidden = false;
        status.textContent = "";

    } catch (error) {
        console.error(error);
        status.textContent = "Failed to extract pages.";
    } finally {
        extractButton.textContent = "Extract selected pages";
        updateButton();
    }
});

// Download PDF
downloadButton.addEventListener("click", () => {
    if (!outputBlob) return;

    downloadBlob(outputBlob, "extracted.pdf");
});

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
