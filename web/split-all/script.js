const input = document.getElementById("pdf-input");
const button = document.getElementById("split-button");
const statusEl = document.getElementById("status");

input.addEventListener("change", () => {
    button.disabled = !input.files[0];

    statusEl.textContent = input.files[0]
        ? input.files[0].name
        : "";
});

button.addEventListener("click", async () => {
    const file = input.files[0];

    if (!file) return;

    button.disabled = true;

    try {
        statusEl.textContent = "Loading PDF...";

        const source = await PDFLib.PDFDocument.load(
            await file.arrayBuffer()
        );

        const pageCount = source.getPageCount();

        const zip = new JSZip();

        for (let i = 0; i < pageCount; i++) {
            statusEl.textContent =
                `Extracting page ${i + 1} of ${pageCount}...`;

            const output = await PDFLib.PDFDocument.create();

            const [page] = await output.copyPages(source, [i]);

            output.addPage(page);

            const bytes = await output.save();

            const filename =
                `page-${String(i + 1).padStart(3, "0")}.pdf`;

            zip.file(filename, bytes);
        }

        statusEl.textContent = "Creating ZIP...";

        const zipBlob = await zip.generateAsync({
            type: "blob"
        });

        downloadBlob(zipBlob, "split-pages.zip");

        statusEl.textContent =
            `Created ${pageCount} individual PDFs.`;

    } catch (error) {
        statusEl.textContent = `Error: ${error.message}`;

    } finally {
        button.disabled = false;
    }
});

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
