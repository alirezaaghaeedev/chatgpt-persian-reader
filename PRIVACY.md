# Privacy policy — Persian Reader for ChatGPT

Effective: 2026-12-12 · Version 1.2.1

This independent extension changes the typography and direction of text on supported ChatGPT pages. It reads relevant page and composer text locally to determine language and direction. It does not record, transmit, sell, or share that text, or send analytics or telemetry. It does not access account credentials or authentication tokens.

The extension stores typography preferences, manually entered font names, and any font file you explicitly import in `chrome.storage.local` on your device. These are not synced by the extension or sent to its developer. Optional local font enumeration is invoked only when you request it and the browser permits it; the list is displayed locally. Diagnostics report detection counts, font names and computed styles, not message content. Copying a diagnostic report to the clipboard is an explicit user action; sharing it elsewhere is your choice.

The `storage` permission persists settings and custom fonts. Content scripts are limited to `https://chatgpt.com/*` and `https://chat.openai.com/*` to apply the requested styling and inspect supported text surfaces. The extension includes no remote executable code or background network service. The optional font download link opens a third-party website, governed by its own policies.

Delete an imported font using the popup's remove control. Uninstalling the extension removes its local extension storage; reset restores preferences but intentionally retains an imported font. ChatGPT itself is a separate service with its own privacy policy. The developer's use of user data is limited to the extension's stated functionality and is subject to the Chrome Web Store User Data Policy, including applicable Limited Use requirements.

Contact: open an issue at https://github.com/alirezaaghaeedev/chatgpt-persian-reader/issues once the repository is published. Do not post private conversation content, account identifiers or font file data.
