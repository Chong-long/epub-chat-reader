



# 📖 EPUB Twitch Chat Reader

An EPUB reader that displays the book text **line by line**, simulating the experience of a Twitch chat.

https://github.com/user-attachments/assets/1a14724e-bc6b-4f74-87c0-462c75b466aa

## ✨ Features

- 📚 **EPUB loading**: extracts the text from all chapters in reading order, preserving paragraph boundaries.
- 💬 **Chat-style display**: each line appears as a message, with the "first word" randomly colored (Twitch chat style).
- 🎨 **Smart coloring**: if the first word is short (≤ 5 characters), the second is also colored; if the second is very short (≤ 2 characters), the third joins in. You can also disable word coloring.
- 🧱 **Paragraph-aware segmentation**: each paragraph becomes its own message (or a sequence of messages if it exceeds the maximum). Long paragraphs break preferably at punctuation — avoiding orphan lines like "1." or "Yes." — while short paragraphs are never merged with the next one, so dialogue lines from different characters stay separate.
- 🔗 **Continuation grouping**: when a long paragraph is split across multiple messages, the continuation lines reuse the first word's color from the paragraph start — visually marking them as the same speaker/turn, like consecutive messages from the same Twitch user.
- ⏱️ **Adaptive timing**: the time each line stays on screen is proportional to its length. Full lines wait for the configured interval; short lines pass faster.
- 🔍 **Search with jump**: search for a word and jump straight to the corresponding line.
- 👁️‍🗨️ **Theme customization**: choose from preset themes, or customize a theme according to your preferences.

some prints:

![theme muted](prints/themeParagraph.png)

![customize theme](prints/customize.png)

![color pallet](prints/color.png)

## 🛠️ Technologies

- **Frontend**: HTML, CSS, and JavaScript
- **Packaging**: [Tauri v2](https://v2.tauri.app/) (Rust + native WebView)
- **Libraries**:
  - [`epub.js`](https://github.com/futurepress/epub.js) — EPUB parsing
  - [`JSZip`](https://stuk.github.io/jszip/) — reading the `.epub` file (which is a ZIP)
