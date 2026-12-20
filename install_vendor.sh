#!/bin/bash

# Installing the packages required for ARM6PDF

install_path="/var/www/html/arm6pdf"

# Verify/install required packages
sudo apt install -y wget unzip || exit 1

# Create vendor directories
sudo mkdir -p "$install_path/vendor/pdfjs"
sudo mkdir -p "$install_path/vendor/pdf-lib"
sudo mkdir -p "$install_path/vendor/jszip"

# Download PDF.js
cd /tmp || exit 1
wget -O pdfjs-dist.zip https://github.com/mozilla/pdf.js/releases/download/v6.5.438/pdfjs-6.5.438-dist.zip || exit 1
unzip -o pdfjs-dist.zip -d pdfjs || exit 1
sudo cp -r /tmp/pdfjs/build "$install_path/vendor/pdfjs/"

# Download pdf-lib
cd /tmp || exit 1
wget -O pdf-lib.min.js https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js || exit 1
sudo cp pdf-lib.min.js "$install_path/vendor/pdf-lib/"

# Download JSZip
cd /tmp || exit 1
wget -O jszip.min.js https://unpkg.com/jszip@3.10.1/dist/jszip.min.js || exit 1
sudo cp jszip.min.js "$install_path/vendor/jszip/"

echo "Dependencies installed successfully!"
