# Persian Reader for ChatGPT · فارسی‌خوان

![Manifest V3](https://img.shields.io/badge/Manifest-V3-17654f) ![Version](https://img.shields.io/badge/version-1.2.1-17654f) ![License](https://img.shields.io/badge/license-MIT-blue)

A privacy-conscious, independent Chrome extension that makes Persian and mixed Persian/English conversations easier to read and write in ChatGPT. Built around a real problem: inconsistent bidirectional text, cramped spacing, and fonts that do not suit Persian script.

![Typography and RTL demo](assets/screenshot-01-reader.png)

## Features

- Smart paragraph direction with dedicated left-to-right code styling.
- Separate Persian, English, and monospace font choices, local font probing and custom font import (WOFF/WOFF2/TTF/OTF).
- Adjustable font size, weight, line height, paragraph/list spacing and supported message width.
- Independent controls for the message composer and sidebar conversation/project titles.
- Live settings, local persistence, and diagnostics with font loading status and detected surface counts.
- Scoped styling: no global right-to-left layout change; English settings and navigation controls are not targeted.

## Install locally

1. Clone or download this repository.
2. Open `chrome://extensions`, enable Developer mode, and choose **Load unpacked**.
3. Select the `extension/` folder, refresh ChatGPT, and open the extension popup.
4. If the desired font is unavailable, install it locally or import your licensed font file. [Vazirmatn downloads](https://github.com/rastikerdar/vazirmatn/releases).

No font files are bundled. On Windows or other systems, available fonts and glyph coverage may differ. The popup is currently in Persian.

## Architecture

| Module | Responsibility |
| --- | --- |
| `settings.js` | Defaults, validation and language/direction heuristics |
| `fonts.js` | Local FontFace probing, custom font loading and fallbacks |
| `content.js` | DOM detection, surface markers, mutation handling and diagnostics |
| `reader.css` | Scoped typography and direction rules |
| `popup.*` | Settings, local preview, font import and diagnostics |

Content scripts operate on `chatgpt.com` and `chat.openai.com`. Settings are stored via `chrome.storage.local`. No build step, backend, or runtime dependency is needed. The site DOM may change; fallback detection is best effort. Font load success is not a guarantee of actual glyph coverage.

## Screenshots and testing

The images use a synthetic, non-personal conversation fixture rendered using the extension's actual scripts and CSS. They are demonstration captures, not live ChatGPT screenshots. No private conversation or account identifier is included. See `demo/` and `tests/`. To reproduce the graphics with Playwright, Chromium, Pillow and locally installed demo fonts, run `python scripts/capture_demo.py` followed by `python scripts/create_graphics.py` (font availability and paths vary by OS). The public package has not been reviewed by the Chrome Web Store; live browser behavior should be checked before submitting.

![Settings demonstration](assets/screenshot-02-controls.png)

Run `node --test tests/settings.test.cjs` to check core settings and direction rules. Run `python scripts/package.py` to generate the store ZIP. See [release checklist](RELEASING.md) and [privacy policy](PRIVACY.md).

## فارسی

فارسی‌خوان افزونه‌ای مستقل برای بهبود خوانایی متن فارسی و ترکیبی در ChatGPT است. فونت، اندازه و فاصله‌ها قابل تنظیم‌اند؛ کادر تایپ و عنوان گفتگوها نیز تنظیمات جداگانه دارند. برای نصب، پوشهٔ `extension` را در حالت Developer mode کروم بارگذاری کنید. متن گفتگوها برای تشخیص جهت فقط در مرورگر پردازش می‌شود. هیچ فایل فونتی همراه افزونه نیست.

## License and affiliation

MIT (see [LICENSE](LICENSE)). An independent community project, not affiliated with, endorsed by, or sponsored by OpenAI. ChatGPT is a product of OpenAI. Third-party fonts have their own licenses.
