# Doomsday Shield

<img src="assets/logo.jpg" alt="Doomsday Shield logo" width="240">

Hides likely *Avengers: Doomsday* spoilers on YouTube until you've watched the movie.
This is an unofficial fan project, not affiliated with Marvel or YouTube.

## What it does
- Hides videos whose visible text or labels contain blocked words or hashtags
- Covers and pauses a video page if its title or channel name matches (with a "Show anyway" button)
- Hides comments, live chat and end-screen suggestions, and blocks Shorts

## Computer (Chrome or Edge)
1. On this repository's GitHub page, choose **Code > Download ZIP**, then unzip it to a folder you will keep.
2. Open `chrome://extensions` (Edge: `edge://extensions`).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and choose the `extension` folder (the one containing `manifest.json`).
5. Refresh any open YouTube tabs. Click the extension icon to change blocked words and settings.

## Android (Firefox with Tampermonkey)
This works on the YouTube website only, **not in the YouTube app**.

1. Install **Firefox** from the Play Store.
2. In the Firefox menu, open **Extensions** and add **Tampermonkey**.
3. Download [`android/spoiler-shield.user.js`](android/spoiler-shield.user.js) to your phone.
4. In the Tampermonkey dashboard, go to **Utilities** and import the file. Or create a new script, replace its contents with the file's contents and save.
5. In Firefox settings, turn off opening links in apps.
6. Open `m.youtube.com` in Firefox and check that the script is enabled.

To change blocked words, edit `keywords` in the script. To blur thumbnails, set `blurThumbs: true`.
Until you've seen the movie, don't open the YouTube app (disable it if your phone allows) and turn off its notifications.

## Limitations
- It can't read text inside thumbnails or hear audio, and vague titles can get through.
- Words such as "doom" and "marvel" also hide unrelated videos. You can remove them.
- Testing used mock YouTube pages in Chromium. It hasn't been tested on live YouTube, in Firefox or with Tampermonkey.
  A settings toggle was checked in the extension popup. Shorts blocking is untested.

## After the movie
Turn off or remove the extension or script, and turn the YouTube app back on.

## Deploy the download page to Vercel
`index.html` is a static page that shares the tool. Deploying it doesn't install the blocker.

1. In Vercel, choose **Add New > Project** and import this repository.
2. Set **Framework Preset** to **Other**. Keep the root directory as the repository root.
3. Leave the build settings at their defaults (no build command is needed), then click **Deploy**.

## Watch page (`watch.html`)
Search and watch YouTube on this site with likely spoilers filtered out. It has no YouTube sign-in or personal feed.

### Setup on Vercel
1. In [Google Cloud Console](https://console.cloud.google.com/), create a project and enable **YouTube Data API v3**.
2. Under **APIs & Services > Credentials**, create an API key. Restrict it to **YouTube Data API v3**.
   Don't add a website (referrer) restriction, because the key is used by the server.
3. In your Vercel project, open **Settings > Environment Variables**. Add `YOUTUBE_API_KEY` with the key.
4. Redeploy, then open `/watch.html`.

Never put the key in this repository.

### Limits
- Google's default allows 100 searches a day, shared by all visitors. Identical requests are cached to save searches.
- The home list shows popular videos in India. Each batch has up to 50; **Load more** gets the next one. Loading more search results uses another search from the daily limit.
- Filtering checks titles, channel names, tags and descriptions. It can't check thumbnails, audio or video.
- YouTube's embedded player can show other videos, for example when paused. The page closes the player when a video ends.
- Tested with simulated YouTube responses, not with a real API key or a live deployment.
