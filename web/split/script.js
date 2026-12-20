import * as pdfjsLib from "../vendor/pdfjs/build/pdf.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
    "/arm6pdf/vendor/pdfjs/build/pdf.worker.mjs";

const { PDFDocument } = window.PDFLib;

const fileInput = document.getElementById("pdf-input");
const documentInfo = document.getElementById("document-info");
const rangeInput = document.getElementById("page-ranges");
const splitButton = document.getElementById("split-button");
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
        splitButton.disabled = true;
        resultSection.hidden = true;

        originalBytes = await file.arrayBuffer();

        const loadingTask = pdfjsLib.getDocument({
            data: new Uint8Array(originalBytes.slice(0))
        });

        const pdf = await loadingTask.promise;
        pageCount = pdf.numPages;

        await pdf.destroy();

        documentInfo.textContent =
            `${file.name} - ${pageCount} pages`;

        splitButton.disabled = false;
        status.textContent = "";

    } catch (error) {
        console.error(error);
        status.textContent = "Failed to load PDF.";
    }
});

// Parse page ranges
function parsePageRanges(input) {
    const parts = input.split(",").map(part => part.trim());

    if (!input.trim() || parts.some(part => !part)) {
        throw new Error("Enter valid page numbers or ranges.");
    }

    const pages = [];

    for (const part of parts) {
        const match = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);

        if (!match) {
            throw new Error(`Invalid range: ${part}`);
        }

        const start = Number(match[1]);
        const end = match[2] ? Number(match[2]) : start;

        if (
            start < 1 ||
            end < start ||
            end > pageCount
        ) {
            throw new Error(`Invalid page range: ${part}`);
        }

        for (let page = start; page <= end; page++) {
            pages.push(page - 1);
        }
    }

    if (new Set(pages).size !== pages.length) {
        throw new Error("Duplicate pages or overlapping ranges.");
    }

    return pages;
}

// Create PDF
splitButton.addEventListener("click", async () => {
    try {
        splitButton.disabled = true;
        splitButton.textContent = "Processing...";

        const selectedPages = parsePageRanges(rangeInput.value);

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
            `Created a PDF containing ${selectedPages.length} pages.`;

        resultSection.hidden = false;
        status.textContent = "";

    } catch (error) {
        console.error(error);
        status.textContent = error.message || "Failed to create PDF.";
    } finally {
        splitButton.disabled = false;
        splitButton.textContent = "Create PDF";
    }
});

// Download PDF
downloadButton.addEventListener("click", () => {
    if (!outputBlob) return;

    const url = URL.createObjectURL(outputBlob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "split.pdf";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
});
