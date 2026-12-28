# Sift B

Sift B adds a topic feed to the sidebar on desktop YouTube. Choose topics, switch between videos and Shorts, and sort YouTube's loaded results by views or upload date. You can create your own topics or start with AI and startups.

## Try it in Chrome

1. Choose **Code → Download ZIP** on GitHub and extract the archive, or clone this repository.
2. Open `chrome://extensions` in desktop Chrome and enable **Developer mode**.
3. Click **Load unpacked** and select the inner [Sift-B](Sift-B/) folder containing `manifest.json`.
4. Refresh YouTube and click **Sift feed** under Home. Choose topics and click **Search selected topics**.

Keep the folder in place and Developer mode enabled while testing. Only load code you trust. For updates, replace the files or pull the latest changes, then reload the extension in Chrome and refresh YouTube.

Sift runs on `www.youtube.com` and stores preferences locally. YouTube receives search terms and may save them to your account history. Sift uses the labels shown on the page, so filters depend on the loaded results, language and YouTube layout.

See the [usage and privacy guide](Sift-B/README.md) for filter details, limitations and troubleshooting.

## Tests

Run `node --test tests/siftB-model.cjs` from the repository root to check search links, label parsing, filters and sorting. The extension itself needs no build step.

The optional live browser test requires Playwright and its Chromium browser. Run `node tests/siftB-browser.cjs` with those installed. It uses a temporary browser profile and writes screenshots to a temporary folder. Results can vary with YouTube availability.
