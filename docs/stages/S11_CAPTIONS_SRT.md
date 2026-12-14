# S11 · Multi-Language Captions & SRT Alignment

> **MUST (read every time)**
> - **Visual Look (Non-Intrusive Standard):** Never cover the artwork with a bulky opaque card box. Use floating bold typography (`fontSize ~36–38` at 1080×1920, max 2 lines, lower ~82% safe zone) over a feathered bottom gradient scrim, with an 8-way dark outline shadow (`#070a10`) and amber/cyan keyword glow so character legs, props, and backgrounds stay visible.
> - Support the episode's target `lang` (`en`, `hi`) cleanly in `src/episodes/<episode>/data.ts` (`CAPS`) and `src/chrome.tsx`:
>   - **English (`en`):** Bold condensed/sans typography, `<= 42` chars/line, max 2 lines, amber/cyan keyword glow.
>   - **Hindi (`hi`):** Devanagari script ONLY (`Mukta` / `Hind` / `Noto Sans Devanagari`), `lineHeight >= 1.38`, golden keyword highlights.
> - In **Audio Mode**, generate word/cue timings from `audio/vo.mp3` + `script_v1.md` (`make_rms.py` for lip-sync + Whisper/SRT alignment so names match `script_v1.md` spelling).
> - In **Video-Only Mode**, time `CAPS` smoothly to visual scene beats (`1.8–4.0 s` per card) with elastic `BOUNCE` entrance and clean fade-out.
> - Run `python -I tools/gate.py srt projects/<series>/<episode>`.
