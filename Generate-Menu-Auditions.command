#!/bin/zsh
cd "${0:A:h}" || exit 1
python3 -B music/menu_trials.py
result=$?
if [[ -t 0 ]]; then
  echo "Press Return to close."
  read -r
fi
exit $result
