# Sift B · Integrated desktop YouTube feed

## Install in Chrome

1. Keep the **Sift-B** folder somewhere permanent. Unzip first if you received the ZIP.
2. Open **chrome://extensions**. If you installed the older standalone Sift, turn it off so its optional homepage redirect does not get in the way.
3. Enable **Developer mode**, click **Load unpacked**, and select the **Sift-B** folder containing manifest.json.
4. Refresh any YouTube tabs that were already open. Select **Sift feed** below Home on www.youtube.com. If the sidebar is collapsed, the shortcut says **Sift**. The toolbar extension icon also opens the feed.

Sift B is a separate personal extension. It has its own settings. No account, server, API key, payment or build step is required.

## Using the feed

- Sift starts with **AI & Agents** and **Startups**. Select or deselect topics. Sift runs a search half a second after your last click. When you deselect every topic, the feed waits for a new selection. A title matching any chosen topic can appear.
- **Add topic** creates a personal search. For example, use the name **First million** with the terms **first million, $1M ARR, 1 crore**. **Add & search** opens that topic immediately. Reopen Add topic to remove a custom topic.
- **All** mixes videos and Shorts. **Long videos** shows standard uploads, including some short regular videos. Set a minimum length in **Filters** for a true runtime threshold. **Shorts** shows YouTube Shorts. When available, **Show YouTube controls** exposes YouTube’s own Shorts chip for additional results.
- **Top picks** preserves YouTube relevance within each format. The menu also offers **Most viewed**, **Newest first** and **Oldest first**. These sorts and the minimums work on cards YouTube has loaded so far. Scroll down for more.
- **Filters** sets limits on views, upload age and standard video length. Changes apply immediately and the match count updates while the panel is open. **Done** closes it. Exclude terms from titles or channel names. Disable **Match topics in titles** if you want broader matches. YouTube rounds counts and dates, so limits are approximate. A video with missing metadata drops out if that field is required.
- Watch with YouTube’s regular controls. Use YouTube’s own menu for Watch later. Click **Home** for your normal homepage or **YouTube search** for an unfiltered version of the same search.

## Release notifications

Starting with 1.1.0, Sift checks the public [GitHub Releases](https://github.com/Swarit172/sift-youtube-feed-filter/releases) feed while your Sift feed is visible. Successful checks are cached for 12 hours. If a request fails, Sift waits at least an hour before trying again. The request omits cookies and sends no searches or video data. GitHub receives standard network information such as your IP address. Sift stores release details and reminder times locally.

Choose **Download update** to get the ZIP or **Remind me later** to hide that version for 24 hours. Unzip the download, copy the files inside the new Sift-B folder into your existing folder, and replace matching files. Click the reload icon on Sift B at `chrome://extensions`, then refresh YouTube. Updates always require manual installation.

## Scope and privacy

This version works on desktop www.youtube.com. The search is open to channels across YouTube. Results depend on YouTube ranking, region, availability, and your account. Sift is a local presentation filter, not a complete historical index. Combining topics may bring up videos at their intersection. Search one topic alone for a broader set within that topic.

YouTube sees the terms you search and may save them to your YouTube history. Sift keeps topic and filter preferences in Chrome local extension storage. It evaluates the titles and labels in the current tab, without saving a video database, accessing account credentials, sending analytics, or making separate YouTube API requests. The Chrome permission to read and change YouTube pages lets Sift display the sidebar shortcut, format the opt-in results grid and filter it locally. YouTube’s native ads and non-video notices may still appear.

The current parser is designed for English YouTube labels, including common Indian numeric units. Other languages and YouTube layout changes may affect results. If the feed appears empty, reset filters, try one topic or return to YouTube search. Reload Sift B on chrome://extensions and refresh YouTube after installing updated files. Disable or remove the extension there and reload the site to undo its changes.

The artwork includes Lucide icons. See icons/Lucide-license.txt. Sift is independent of YouTube.
