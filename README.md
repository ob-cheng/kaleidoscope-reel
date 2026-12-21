# Kaleido reel

A 15-second logo film. The logo stays in the middle while everything around it changes, on the beat.

Watch it in the [case study](https://ob-cheng.github.io/kaleidoscope-reel/), which also shows how it was made, or as a file, [kaleido-reel.mp4](kaleido-reel.mp4) (sound on). **Warning: it contains fast red flashing.**

![36 frames from the film in order. The logo stays in the same spot until the name appears in the last one.](images/contact-sheet.jpg)

## Inspiration

[This post by @manasvitiwarii](https://x.com/manasvitiwarii/status/2134290337019654242). The fixed logo, the fast cuts that slow down and the struck-chord sound are ideas from that film. No footage or audio from it is used. This version was made for learning, and the product screens and their text are invented.

## Design

The logo is eight cut-glass petals set 45° apart, drawn on three circles.

![The logo's construction, the logo in white on red, and the logo next to the name](images/logo.jpg)

Four of the ideas for the opening frame. In the chosen one, the logo stands in for the letter e.

![Four opening frames, with the last one marked as chosen](images/opening-frame.jpg)

Each scene below is as wide as it is long, over the film's own sound. The cuts slow down to one a beat, speed up again, and stop for half a beat before the kaleidoscope opens in bar 5.

![Timeline of the film: seven bars, every scene to scale, and the sound wave](images/rhythm.jpg)

## Tech stack

- Canvas 2D draws every frame, with no video editor or framework.
- three.js rendered the kaleidoscope and meadow footage.
- Web Audio synthesises all the sound, with no samples.
- Node drives headless Chrome over the DevTools protocol and saves the frames.
- Swift and AVFoundation encode the MP4.

Frameworks can do much of this for you. [Remotion](https://www.remotion.dev) makes videos from React components, and [HyperFrames](https://github.com/heygen-com/hyperframes) turns HTML, CSS and JavaScript into MP4.

## Problems and fixes

| Problem | Fix |
|---|---|
| Every cut needs its own note at the right moment | One cut list, `make/cuts.mjs`, drives both. |
| The rhythm stumbled because notes were rounded to video frames | Notes play at their exact time. Only the picture rounds to the nearest frame. |
| The second half had no pulse | At 112.5 BPM and 30 fps, a beat is exactly 16 frames, so half, quarter and eighth beats land on whole frames too. |
| Fast notes blurred into a drone | Each note is cut off 15 ms before the next one. |
| The 3D scenes ran in real time, so recording them could drop frames | Each frame was drawn at a set time and saved, then packed into `make/footage.mp4`. |

## Build it

Needs macOS, Xcode command line tools, Chrome and Node 22 or later. From the project root:

```bash
python3 -m http.server 5173 --bind 127.0.0.1
node make/render.mjs   # in a second terminal
```

## Credits

- [three.js](https://github.com/mrdoob/three.js) (MIT) rendered the 3D footage.
- [Quick_Grass](https://github.com/simondevyoutube/Quick_Grass) by simondevyoutube (MIT) is where the grass blade model comes from.
- [living-ascii](https://github.com/yusen-dev/living-ascii) by yusen-dev (MIT) is the source of the drawn stroke look in the meadow, adapted here.
- [Lenis](https://github.com/darkroomengineering/lenis) (MIT) smooths the scrolling on the case study page. Its licence is in `lib/`.
- [EB Garamond](https://github.com/octaviopardo/EBGaramond12) (SIL Open Font License 1.1) is the serif typeface. Its licence is in `fonts/`.
- The eye is [Pexels video 3545769](https://www.pexels.com/video/3545769/), used under the Pexels licence.
