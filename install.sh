#!/bin/bash

if ! command -v apt >/dev/null 2>&1; then
    echo "ERROR: apt is not installed or unavailable. This install script currently only works for Debian based systems"
    exit 1
fi

install_path="/var/www/html/arm6pdf"

sudo mkdir -p "$install_path"

# Start install
sudo apt install -y lighttpd || exit 1

sudo sh ./install_vendor.sh

# Copy web pages
sudo cp -r ./web/* "$install_path/"

echo "Done. Navigate to http://localhost/arm6pdf to see the result"
