---
name: ffmpeg-video-skill
description: >
  Use when the user shares or mentions a video file (.mp4, .mov, .mkv, .webm, .avi, .mpg/.mpeg,
  .ts, .flv, .wmv, .m4v or similar) and wants to know what is in it or to change it: inspecting
  streams and codecs, seeing what happens on screen by pulling out frames, getting the audio
  for transcription, converting, compressing, trimming, resizing or extracting audio. Covers
  older MPEG program-stream files that are otherwise hard to open.
license: "MIT"
compatibility: "Needs code execution with ffmpeg: Claude Code, or claude.ai chat with code execution turned on."
metadata:
  source: "original (Syrup-Simple)"
  format: v2
---

# FFmpeg Video Skill

Claude can't watch a video directly. This skill turns a video into things Claude can read:
- stream and codec details from `ffprobe`
- still frames Claude can look at
- an audio track that can be transcribed

The same tools also convert, compress, trim and resize.

## When invoked

1. **Find the file.**
   - In claude.ai chat, uploads are usually in `/mnt/user-data/uploads/`. List that folder if unsure.
   - In Claude Code, use the path the user gives, or look in the project folder.
2. **Check that ffmpeg is there:** `ffmpeg -version && ffprobe -version`.
   - In chat, if it's missing, say that this environment has no ffmpeg; don't guess at the contents.
   - In Claude Code, if it's missing, ask before installing anything on the user's computer. Suggest `winget install Gyan.FFmpeg` on Windows, `brew install ffmpeg` on macOS, or the system package manager on Linux.
3. **Probe the file** before anything else (see below) and summarize it in plain language.
4. **Pin down the task.** If it isn't clear, ask what they want: understand the contents, convert, compress, trim, resize, extract audio, or something else.
5. **Run the task.** Write outputs to a new file, never over the original.
   - In claude.ai, outputs go in `/mnt/user-data/outputs/`.
   - In Claude Code, they go next to the input or in a folder the user names.

## Probe the file

```bash
ffprobe -v error -show_format -show_streams -of json "INPUT"
```

Report, in plain language:
- **The file:** container, duration and size.
- **Video:** codec, resolution, frame rate and bitrate.
- **Audio:** codec, sample rate and channels.
- **Other streams:** subtitles, data, or a second audio track.

If `ffprobe` itself fails, the file may be truncated or damaged. Say so, and try `-err_detect ignore_err` before giving up.

## Understand what is in a video

- **Overview frames:** one every N seconds; pick N so you get about 10–20 frames in total. Then look at the images.
  ```bash
  ffmpeg -i "INPUT" -vf "fps=1/10,scale=640:-2" "OUT/frame_%03d.jpg"
  ```
- **Scene changes only:** one frame each time the picture changes noticeably.
  ```bash
  ffmpeg -i "INPUT" -vf "select='gt(scene,0.3)',scale=640:-2" -fps_mode vfr "OUT/scene_%03d.jpg"
  ```
- **Contact sheet:** a 4×4 grid of thumbnails in one image, which is quick to review.
  ```bash
  ffmpeg -i "INPUT" -vf "fps=1/10,scale=320:-2,tile=4x4" -frames:v 1 "OUT/contact_sheet.jpg"
  ```
- **Audio for transcription:** 16 kHz mono WAV, which most speech-to-text tools accept.
  ```bash
  ffmpeg -i "INPUT" -vn -ac 1 -ar 16000 "OUT/audio.wav"
  ```
- **Embedded subtitles:** if `ffprobe` lists a subtitle stream, extract it.
  ```bash
  ffmpeg -i "INPUT" -map 0:s:0 "OUT/subtitles.srt"
  ```

Describe only what the frames, audio and metadata actually show. Say where you sampled, for example "frames every 10 s", so the user knows what might have been missed between samples.

## Older .mpg / .mpeg files (MPEG-1/2 program streams)

These often carry MPEG-1 or MPEG-2 video with MP2 or AC-3 audio, and sometimes broken timestamps.
- **Probe first.** If timestamps are missing or garbled, add `-fflags +genpts` before `-i`.
- **Convert to a modern file:** re-encode rather than stream-copying, because MPEG-2 in MP4 plays poorly in many players.
  ```bash
  ffmpeg -fflags +genpts -i "INPUT.mpg" -c:v libx264 -crf 20 -preset medium -c:a aac -b:a 160k -movflags +faststart "OUT/converted.mp4"
  ```
- **Interlaced video** (common in DVD and TV captures) needs deinterlacing: add `-vf bwdif`.

## Common tasks

- **Convert to a widely playable MP4:**
  ```bash
  ffmpeg -i "INPUT" -c:v libx264 -crf 20 -preset medium -c:a aac -b:a 160k -movflags +faststart "OUT/output.mp4"
  ```
- **Compress:** CRF trades size against quality.
  ```bash
  ffmpeg -i "INPUT" -c:v libx264 -crf 23 -preset slow -c:a aac -b:a 128k -movflags +faststart "OUT/compressed.mp4"
  ```
  - About 18–20 looks visually lossless.
  - 23 is x264's default, a good balance.
  - 26–28 is visibly softer, but much smaller.
  - Each +6 roughly halves the file size.

  Tell the user the trade-off; don't call a high CRF "good quality". For a hard size limit, use two-pass encoding at a computed bitrate instead.
- **Trim:**
  - **Fast, but cuts snap to the nearest keyframe** (can be a few seconds off):
    ```bash
    ffmpeg -ss 00:00:10 -to 00:00:40 -i "INPUT" -c copy "OUT/clip.mp4"
    ```
  - **Frame-accurate** (re-encodes):
    ```bash
    ffmpeg -i "INPUT" -ss 00:00:10 -to 00:00:40 -c:v libx264 -crf 20 -c:a aac "OUT/clip.mp4"
    ```

  Say which one you used.
- **Resize to 720p,** keeping the aspect ratio:
  ```bash
  ffmpeg -i "INPUT" -vf scale=-2:720 -c:v libx264 -crf 22 -c:a copy "OUT/720p.mp4"
  ```
- **Extract audio:**
  - MP3: `ffmpeg -i "INPUT" -vn -q:a 2 "OUT/audio.mp3"`
  - The original stream unchanged: `ffmpeg -i "INPUT" -vn -c:a copy "OUT/audio.m4a"`. This works only if the codec fits the container; otherwise re-encode.
- **Remove audio:** `ffmpeg -i "INPUT" -an -c:v copy "OUT/silent.mp4"`
- **Change speed (2×):**
  ```bash
  ffmpeg -i "INPUT" -vf "setpts=0.5*PTS" -af "atempo=2.0" "OUT/fast.mp4"
  ```
  `atempo` accepts 0.5–2.0 per filter, so chain it for more.

## Troubleshooting

- **"Unknown encoder" or codec errors:** check `ffmpeg -encoders` for what this build supports, and fall back to `libx264` with `aac`.
- **Output won't play in a browser or on a phone:** use H.264 + AAC in MP4 with `-movflags +faststart` and `-pix_fmt yuv420p`.
- **Long files:** say up front that processing may take a while. For a quick look, sample frames first rather than converting the whole file.

## Final report

Give a plain-language summary:
- what the file contains
- what you did
- the before and after sizes, when that matters

Use only figures from the actual `ffprobe` output or the actual files. Show the exact command for technical users. In claude.ai chat, share the output files so the user can download them; in Claude Code, give their paths.

## Related skills

- `d3-viz`, for charting data extracted from video metadata.
