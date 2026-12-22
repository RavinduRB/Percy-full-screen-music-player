# Percy — Full Screen Music Player

<img width="2069" height="1082" alt="percy1" src="https://github.com/user-attachments/assets/c25885bd-bb35-47d5-b383-2b01d2cbad95" />
<br>
Percy brings local audio files and online music links together in a Windows music player. Browse album covers, play music in full screen, or hide the covers and enjoy a photo slideshow with a customizable clock.

## Quick start

1. Double-click [Percy.exe](./DesktopApp/Percy.exe). The desktop app uses Microsoft Edge WebView2 Runtime and does not require Node.js.
2. Click the center album cover to play or pause. Click a side cover to switch tracks.
3. To add your own music, open **•••** in the upper-left corner and choose **Local files** or **Add link**. Adding music does not interrupt the current song.

**Browser alternative:** With Node.js installed, double-click [Start Player.cmd](./percy/Start%20Player.cmd). It starts a local server and opens Percy in an Edge app window or your default browser. If the window does not open, visit [Percy on this computer](http://127.0.0.1:8176/). Leave the server running while you listen.

## Manage your library

Open **•••** to access these actions:

| Action | What it does |
| --- | --- |
| **Add link** | Paste an HTTPS music link. Percy looks up the title automatically. If the lookup fails, it saves the link with the service name and an identifier. |
| **Local files** | Choose one or more audio files. Percy saves copies on this device so you can play them after restarting. |
| **Remove** | Remove the selected song from the library without deleting the original file. |
| **Undo** | Restore the last removed song, even after restarting. Repeat to recover earlier removals. |

Percy accepts links from **YouTube, YouTube Music, Spotify, Apple Music, SoundCloud, and Amazon Music**. Online playback requires internet access. Some services offer previews, require sign-in, or use their own embedded controls.

## Playback controls

- **Playback bar:** Play, pause, skip tracks, drag the progress slider to seek, or adjust the volume. Click the speaker to mute and click again to restore the previous volume.
- **Shuffle:** Reorder the tracks and their covers together. The center cover stays on the current track.
- **Repeat:** Replay the current track when it ends.
- **Fullscreen:** Expand the player to fill the screen.
- **Eye:** Hide or show the album carousel without stopping the music.
- **Camera:** On YouTube tracks, switch between the video and your photo slideshow. Hiding the video does not stop the video stream or reduce data usage.

## Customize the screen

Open **••• → Layouts**. Percy saves your display preferences on this device.

| Tab | Options |
| --- | --- |
| **Albums** | Choose from 11 carousel layouts. Select **Classic** to restore the original arrangement. |
| **Clock** | Choose from 11 clock layouts, 7 font styles, and a custom color. **Reset** restores the original white clock. |
| **Backgrounds** | Add pictures, remove individual photos, restore the original five backgrounds, or change the slideshow interval. |

### Set up a slideshow

1. In **Backgrounds**, select **Add pictures** and choose one or more photos.
2. Set **Change every** to **5, 10, 15, or 30 seconds** or **1, 2, 5, or 10 minutes**. The default is 10 seconds.
3. Click **×** on a thumbnail to remove that picture from Percy. **Restore defaults** brings back missing built-in pictures without removing your imports.

Keep one picture for a fixed background or remove all pictures for a plain background. If a YouTube video covers the slideshow, click the camera icon or pause the video.

The clock shows your local time and date. On supported devices, the bottom-right battery icon shows the charge level and a lightning bolt when plugged in.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| Space | Play or pause |
| Left arrow | Previous track |
| Right arrow | Next track |
| Esc | Close the open menu or dialog |

If a button or input has focus, click the background before using playback shortcuts.

## Where your music and settings are saved

The desktop app and browser keep **separate libraries**. If a song appears to be missing, reopen the same app or browser profile you used to add it.

Percy stores imported audio and photos locally using IndexedDB. Removed songs remain available for **Undo**, so removing them does not free storage. Clearing app or site data can erase saved copies, links, settings, and undo history. Keep your original files.

## Technologies used

| Technology | Role |
| --- | --- |
| HTML, CSS, and JavaScript | Player interface, 3D cover transitions, slideshow, and controls |
| HTML Audio and browser APIs | Local audio playback, library storage, full screen, and battery status |
| YouTube IFrame Player API and embedded music players | Online playback |
| C# and Windows Forms with WebView2 | Windows application window and embedded web interface |
| Node.js | Local HTTP server for the browser version |
| PowerShell and the .NET Framework C# compiler | Package the desktop executable and its icon |
