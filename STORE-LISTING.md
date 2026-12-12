# Chrome Web Store listing draft

**Name:** Persian Reader for ChatGPT

**Short description:** Improve Persian and mixed-language readability in ChatGPT with custom typography, RTL layout, and local font controls.

**Category suggestion:** Accessibility (or Productivity, depending on dashboard options)

**Detailed description (English):**

Read and write Persian more comfortably in ChatGPT. Persian Reader is an independent browser extension that improves typography and bidirectional text presentation without rewriting your messages.

Choose Persian, English and code fonts, import your own licensed font file, and adjust size, weight, line height, paragraph spacing and supported message width. Smart direction keeps Persian paragraphs right-to-left and English text and code left-to-right. Separate composer and sidebar controls let you customize the reading and writing experience. Font diagnostics help identify unavailable fonts and fallbacks.

Settings and imported fonts remain in local browser storage. Message text is inspected locally for language/direction; the extension does not transmit it or collect analytics. Local font discovery is optional and depends on browser support. No font files are included. The popup is in Persian. DOM changes may affect compatibility.

Independent project; not affiliated with or endorsed by OpenAI.

**فارسی:** فارسی‌خوان برای خواندن و نوشتن متن‌های فارسی و ترکیبی در ChatGPT طراحی شده است. فونت، اندازه، فاصلهٔ خطوط و پاراگراف‌ها، جهت هوشمند متن و تنظیمات مستقل کادر تایپ و عنوان گفتگوها را تغییر دهید. فونت و تنظیمات در مرورگر ذخیره می‌شوند؛ متن گفتگوها به سرور افزونه ارسال نمی‌شود. این افزونه مستقل است.

## Privacy dashboard draft (verify before submission)

- Single purpose: customize the typography and bidirectional presentation of text on ChatGPT pages.
- `storage`: store user-selected settings and imported font bytes locally.
- Host match patterns: apply CSS and locally inspect language/direction only on supported ChatGPT pages.
- Remote code: none in the supplied package.
- Data handling: relevant website content and drafts are processed locally; settings/font bytes stored locally; no developer-side collection or external transfer. Answer the dashboard's specific data-category questions based on its current definitions, not merely on the absence of a server.
- Privacy policy URL (after publishing): https://github.com/alirezaaghaeedev/chatgpt-persian-reader/blob/main/PRIVACY.md
- Support URL (after publishing): https://github.com/alirezaaghaeedev/chatgpt-persian-reader/issues

Do not claim Chrome Web Store availability or approval before review. Demo screenshots are labeled as such; capture live screenshots with a synthetic chat before submission if necessary.
