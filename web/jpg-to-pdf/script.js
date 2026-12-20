const input = document.getElementById("image-input");
const list = document.getElementById("file-list");
const button = document.getElementById("create-button");
const status = document.getElementById("status");

input.addEventListener("change", () => {
    list.replaceChildren();

    const files = [...input.files];

    files.forEach(file => {
        const item = document.createElement("li");
        item.textContent = file.name;
        list.appendChild(item);
    });

    button.disabled = files.length === 0;
    status.textContent = `${files.length} image(s) selected.`;
});

button.addEventListener("click", async () => {
    const files = [...input.files];

    if (!files.length) return;

    button.disabled = true;
    status.textContent = "Creating PDF...";

    try {
        const pdf = await PDFLib.PDFDocument.create();

        for (const file of files) {
            const bytes = await file.arrayBuffer();

            let image;

            if (file.type === "image/png") {
                image = await pdf.embedPng(bytes);
            } else if (file.type === "image/jpeg") {
                image = await pdf.embedJpg(bytes);
            } else {
                throw new Error(`Unsupported image: ${file.name}`);
            }

            const dimensions = image.scale(1);

            const page = pdf.addPage([
                dimensions.width,
                dimensions.height
            ]);

            page.drawImage(image, {
                x: 0,
                y: 0,
                width: dimensions.width,
                height: dimensions.height
            });
        }

        const bytes = await pdf.save();

        downloadPdf(bytes, "images.pdf");

        status.textContent = "PDF created successfully.";

    } catch (error) {
        status.textContent = `Error: ${error.message}`;
    }

    button.disabled = false;
});

function downloadPdf(bytes, filename) {
    const blob = new Blob([bytes], {
        type: "application/pdf"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
