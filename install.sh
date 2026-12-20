#!/bin/bash

install_path="/var/www/html/arm6pdf"

sudo mkdir -p "$install_path"

# Start install
sudo apt install -y lighttpd || exit 1

sudo sh ./install_vendor.sh

# Copy web pages
sudo cp -r "./web/*" "$install_path/"

echo "Done. Navigate to http://localhost/arm6pdf to see the result"
