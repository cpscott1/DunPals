#!/bin/bash
cd "$(dirname "$0")"
python3 music/upgrade_lyria4.py
read -n 1 -s -r -p "Press any key to close..."
