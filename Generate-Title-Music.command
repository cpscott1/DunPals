#!/bin/zsh
cd "${0:A:h}" || exit 1
echo "DunPals • Generate active menu theme (menu_horizon) with Google Lyria 4"
echo 'One paid request (listed at US $0.10, 48 kHz stereo). Control-C cancels before sending.'
python3 music/lyria.py menu_horizon --duration "75 seconds" --generate
echo "Press Return to close."
read -r
