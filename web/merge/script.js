import * as pdfjsLib from "../vendor/pdfjs/build/pdf.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
    "/arm6pdf/vendor/pdfjs/build/pdf.worker.mjs";

const { PDFDocument } = window.PDFLib;

const fileInput = document.getElementById("pdf-input");
const documentInfo = document.getElementById("document-info");
const mergeButton = document.getElementById("merge-button");
const resultSection = document.getElementById("result-section");
const resultInfo = document.getElementById("result-info");
const downloadButton = document.getElementById("download-button");
const status = document.getElementById("status");

let files = [];
let outputBlob = null;

// Load selected files
fileInput.addEventListener("change", () => {
    files = Array.from(fileInput.files);

    resultSection.hidden = true;
    outputBlob = null;

    documentInfo.textContent =
        `${files.length} PDF files selected.`;

    mergeButton.disabled = files.length < 2;
    status.textContent = "";
});

// Merge PDFs
mergeButton.addEventListener("click", async () => {
    try {
        mergeButton.disabled = true;
        mergeButton.textContent = "Merging...";
        status.textContent = "Processing PDFs...";

        const mergedPdf = await PDFDocument.create();

        let totalPages = 0;

        for (const file of files) {
            const bytes = await file.arrayBuffer();

            // Validate and inspect with PDF.js
            const loadingTask = pdfjsLib.getDocument({
                data: new Uint8Array(bytes.slice(0))
            });

            const pdfjsDocument = await loadingTask.promise;
            totalPages += pdfjsDocument.numPages;
            await pdfjsDocument.destroy();

            // Copy pages with pdf-lib
            const sourcePdf = await PDFDocument.load(bytes);

            const pages = await mergedPdf.copyPages(
                sourcePdf,
                sourcePdf.getPageIndices()
            );

            pages.forEach(page => mergedPdf.addPage(page));
        }

        const pdfBytes = await mergedPdf.save();

        outputBlob = new Blob([pdfBytes], {
            type: "application/pdf"
        });

        resultInfo.textContent =
            `Merged ${files.length} PDFs into one document containing ${totalPages} pages.`;

        resultSection.hidden = false;
        status.textContent = "";

    } catch (error) {
        console.error(error);
        status.textContent = "Failed to merge PDFs.";
    } finally {
        mergeButton.disabled = files.length < 2;
        mergeButton.textContent = "Merge PDFs";
    }
});

// Download merged PDF
downloadButton.addEventListener("click", () => {
    if (!outputBlob) return;

    const url = URL.createObjectURL(outputBlob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "merged.pdf";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
});
