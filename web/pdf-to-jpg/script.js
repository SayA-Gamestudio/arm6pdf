import * as pdfjsLib from "../vendor/pdfjs/build/pdf.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
    "/arm6pdf/vendor/pdfjs/build/pdf.worker.mjs";

const input = document.getElementById("pdf-input");
const qualityInput = document.getElementById("quality");
const scaleInput = document.getElementById("scale");
const button = document.getElementById("convert-button");
const status = document.getElementById("status");

input.addEventListener("change", () => {
    button.disabled = !input.files[0];
    status.textContent = input.files[0]
        ? input.files[0].name
        : "";
});

button.addEventListener("click", async () => {
    const file = input.files[0];

    if (!file) return;

    button.disabled = true;

    let loadingTask;

    try {
        const zip = new JSZip();

        status.textContent = "Loading PDF...";

        loadingTask = pdfjsLib.getDocument({
            data: new Uint8Array(await file.arrayBuffer())
        });

        const pdf = await loadingTask.promise;

        const scale = Number(scaleInput.value);
        const quality = Number(qualityInput.value);

        for (let i = 1; i <= pdf.numPages; i++) {
            status.textContent =
                `Rendering page ${i} of ${pdf.numPages}...`;

            const page = await pdf.getPage(i);

            const viewport = page.getViewport({
                scale: scale
            });

            const canvas = document.createElement("canvas");

            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);

            const context = canvas.getContext("2d", {
                alpha: false
            });

            await page.render({
                canvasContext: context,
                viewport: viewport
            }).promise;

            const blob = await new Promise(resolve => {
                canvas.toBlob(resolve, "image/jpeg", quality);
            });

            if (!blob) {
                throw new Error(`Could not render page ${i}.`);
            }

            const filename =
                `page-${String(i).padStart(3, "0")}.jpg`;

            zip.file(filename, blob);

            canvas.width = 0;
            canvas.height = 0;

            page.cleanup();
        }

        status.textContent = "Creating ZIP...";

        const zipBlob = await zip.generateAsync({
            type: "blob"
        });

        downloadBlob(zipBlob, "pdf-pages.zip");

        status.textContent =
            `Exported ${pdf.numPages} pages successfully.`;

    } catch (error) {
        status.textContent = `Error: ${error.message}`;

    } finally {
        if (loadingTask) {
            try {
                await loadingTask.destroy();
            } catch (_) {}
        }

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
