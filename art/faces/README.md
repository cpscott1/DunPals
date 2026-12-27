# Sharp faces for the people who talk

The ten talking characters share one picture between the whole body and the head, so faces used to get about 200 pixels.
Each now has a second area in its picture just for the head: straight on, both sides, and a layer for what sits behind hair.

- `flat.py`, `face2.py`: press Holly's and Nick's sculpted grins smooth and redraw the resting smile.
- `touch.py`: tidy stray paint, by position on the face.
- `kit.py`, `kitview.py`: new parts built from scratch (Mr. Cam's glasses, Holly's headphones, the apprentice's gear). Old parts fold inside the new ones, so nothing is cut open.
- `sr.py`: sharpens the original art with Real-ESRGAN's open anime model (BSD licence, run on our own machine, nothing generated or paid for). The model file is not stored here.
- `final.py`: puts it together. `patches.py`: the bare-skin pictures the talking mouths use (stored in `talking.js`).
- `embed.py`, `shipglb.py`: put the result in the page and in `art/strides/*-stride.glb`, and check both match.

These are the working scripts, kept for reference. Their folder paths point at the machine they ran on.
