<p align="center">
  <img src="docs/banner.svg" width="100%" alt="Sift for YouTube — A topic-based feed for desktop Chrome">
</p>

<p align="center">
  <a href="https://github.com/Swarit172/sift-youtube-feed-filter/archive/refs/heads/main.zip"><strong>Download ZIP</strong></a> &nbsp; · &nbsp;
  <a href="#install-in-chrome">Install in Chrome</a> &nbsp; · &nbsp;
  <a href="#feeds-to-try">Feeds to try</a> &nbsp; · &nbsp;
  <a href="#privacy-and-permissions">Privacy</a>
</p>

**Sift adds a personal feed just below Home in YouTube’s sidebar.** Pick a topic, discover videos from across YouTube, and narrow the results by format, views, upload date, or length. Click **Home** whenever you want your usual recommendations.

![Sift inside YouTube with AI & Agents and Startups selected and the All format active](docs/feed.png)

## Install in Chrome

You’ll need **desktop Chrome 116 or later**. Sift runs directly from the downloaded files, with no build step, API key, or Sift account.

1. [Download the ZIP](https://github.com/Swarit172/sift-youtube-feed-filter/archive/refs/heads/main.zip) and extract it somewhere you’ll keep it.
2. Paste `chrome://extensions` into Chrome’s address bar and turn on **Developer mode**.
3. Click **Load unpacked** and select the inner [`Sift-B`](Sift-B/) folder. It contains [`manifest.json`](Sift-B/manifest.json).
4. Open or refresh [YouTube](https://www.youtube.com/). Click **Sift feed** below **Home**, then select or deselect a topic. Sift searches automatically once you pause for half a second.

> [!TIP]
> If the sidebar is collapsed, look for **Sift** or click the extension icon in Chrome’s toolbar.

## Feeds to try

| What you want to watch | Topic | Format | Filters and sort |
| --- | --- | --- | --- |
| This week’s AI demos | AI & Agents | All | Past week · Newest first |
| Popular founder stories | Startups | Long videos | 10K+ views · Most viewed |
| In-depth conversations | Interviews | Long videos | 30+ minutes · Top picks |
| Quick marketing ideas | Marketing | Shorts | Newest first |

| Shorts only | Long videos · 10K+ views · Most viewed |
| :---: | :---: |
| [![AI and startup Shorts in Sift](docs/shorts.png)](docs/shorts.png) | [![Standard videos sorted by views with the 10K+ filter enabled](docs/most-viewed.png)](docs/most-viewed.png) |

**Create your own topic.** Want to know how founders reached their first million in revenue? Click **Add topic**, name it **First million**, enter `first million, $1M ARR, 1 crore`, and choose **Add & search**. You can also exclude words from titles or channel names under **Filters**.

**Filter as you go.** Switch between All, Long videos, and Shorts, or open **Filters**. The match count changes as you edit. **Done** closes the panel.

**Fine-tune your feed.** A title can match any selected topic. Turn off **Match topics in titles** for broader results. **Long videos** includes all standard uploads, so set a minimum length if you want a specific runtime.

## How discovery works

Sift sends your chosen topics to YouTube search, so you can discover channels beyond your subscriptions. It reads the video cards YouTube loads in your tab and filters them locally. Choose **YouTube search** to see the original results for the same query.

**Most viewed**, **Newest first**, and **Oldest first** sort the results loaded so far. Scroll to include more videos. YouTube rounds view counts and dates, and cards with missing labels can drop out when a filter needs that information. Sift works best with English labels.

## Privacy and permissions

| Access | What Sift does |
| --- | --- |
| Read and change pages on `www.youtube.com` | Adds the sidebar shortcut and feed controls, then reads and rearranges video cards in the feed. |
| Chrome local storage | Saves your topics, filters, last release check, and update reminder in this browser profile. |

While the feed is open and visible, Sift checks [GitHub Releases](https://github.com/Swarit172/sift-youtube-feed-filter/releases) for updates every 12 hours. The public request sends no cookies, topics, or YouTube data. GitHub receives standard network information such as your IP address. Sift runs without a backend or analytics. YouTube receives your searches and may save them in your account history. [Review the extension manifest](Sift-B/manifest.json).

## Getting updates

Starting with **1.1.0**, a banner in the Sift feed announces new stable GitHub releases. Choose **Download update** or **Remind me later** to snooze that version for 24 hours. Installation stays manual.

1. Download and unzip the update. If you’re on 1.0.0, [get the latest release here](https://github.com/Swarit172/sift-youtube-feed-filter/releases/latest).
2. Copy the contents of the new `Sift-B` folder into your existing `Sift-B` folder, replacing files with the same names.
3. Open `chrome://extensions`, click the reload icon on **Sift B**, and refresh YouTube.

<details>
<summary><strong>Troubleshooting and removal</strong></summary>

- **Empty feed?** Clear your filters and search one topic. If YouTube’s layout or language affects the results, try **YouTube search**.
- **Remove** or disable **Sift B** in `chrome://extensions`, then refresh YouTube.

[Read the full usage guide](Sift-B/README.md)

</details>

<details>
<summary><strong>Developer checks</strong></summary>

Run the model and update tests from the repository root with Node.js. They cover search links, label parsing, filters, sorting, release checks, and reminders.

```sh
node --test tests/siftB-model.cjs tests/siftB-releases.cjs
```

With Playwright and its Chromium browser installed, run the control tests with sample cards and the live YouTube check. Both use temporary browser profiles. The live check saves screenshots in a temporary directory.

```sh
node tests/siftB-controls.cjs
node tests/siftB-browser.cjs
```

</details>

---

Sift is an independent Chrome extension and is unaffiliated with YouTube. Icons by [Lucide](Sift-B/icons/Lucide-license.txt).
