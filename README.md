# Percy — Full Screen Music Player

Percy is a music player for Windows that plays local audio files and opens music links in one library. Browse tracks in a 3D cover carousel, or switch to full screen to see the clock, album artwork, and background slideshow. Percy also runs in a browser.

## How to use

### Open Percy

**Windows desktop:** Double-click [Percy.exe](./DesktopApp/Percy.exe) to open Percy in its own window. This version uses the Microsoft Edge WebView2 Runtime and does not require Node.js.

**Browser:** With Node.js installed, double-click [Start Player.cmd](<./ibaila/Start Player.cmd>). It starts a local server and opens [Percy in your browser](http://127.0.0.1:8176/). Keep the server running while you listen.

### Play and manage music

1. Click the center cover to play or pause. Click a side cover to switch tracks.
2. Open **•••** in the upper-left corner to manage your library:
   - **Layouts ? Backgrounds:** Choose **Add pictures** to import photos. Click ? on a thumbnail to remove it from Percy, not your computer. **Restore defaults** brings back the original pictures without removing your imports. Keep one picture for a fixed background or remove all for a plain background.
   - **Layouts ? Clock:** Choose a font and color, then select a date and time preview. Percy saves the style automatically. **Reset** restores the original white clock.
   - **Layouts ? Albums:** Select an album preview to change the carousel without interrupting playback. Percy remembers your choice. Choose **Classic** to restore the original carousel.
   - **Add link:** Paste an HTTPS music URL and select **Add link**. Percy looks up the title automatically. If the service does not provide one, the link is saved with a service label and identifier. Existing titles are preserved.
   - **Local files:** Choose one or more audio files. Percy saves a copy on this device so you can play them after reopening the app.
   - **Remove:** Remove the selected track from the library without deleting the original file.
   - **Undo:** Restore the most recently removed track, even after restarting Percy. Use Undo again to restore earlier removals.
3. Use the bottom controls to skip tracks, seek, adjust volume, mute, shuffle, or repeat. For embedded services, use the controls inside the embedded player when needed.

Percy accepts links from YouTube, YouTube Music, Spotify, Apple Music, SoundCloud, and Amazon Music. Online playback requires an internet connection. Each service determines whether a link plays in full, offers a preview, or requires sign-in.

**Library storage:** The desktop app and browser keep separate libraries. Use the same app or browser profile to access your saved songs. Percy stores local audio in IndexedDB and keeps removed tracks available for Undo, so removing a song does not free its storage. Clearing app or browser site data erases saved copies, links, and undo history. Keep your original files. Songs added with older session-only versions need to be imported once more.

### Keyboard shortcuts

When a button or input has focus, click the background first.

| Key | Action |
| --- | --- |
| Space | Play or pause |
| Left arrow | Previous track |
| Right arrow | Next track |
| Esc | Close the library menu or Add link dialog |

## Key features

- **Album visibility:** Click the eye icon in the top toolbar to hide or show the album covers without interrupting playback. Percy remembers your choice.

- **YouTube video toggle:** Click the camera beside Fullscreen to hide the video and show the photo slideshow while the song continues. Click again to restore video. Percy remembers your preference. This changes the display, not the stream or its data usage.

- **Animated cover carousel:** The current track stays centered. Shuffle rearranges the surrounding covers to show the new playback order.
- **Background slideshow:** In **Layouts → Backgrounds**, set **Change every** to an interval from 5 seconds to 10 minutes. Percy remembers your choice. The default is 10 seconds. Pausing a YouTube video reveals the slideshow; resuming brings the video back.
- **Clock and battery:** The clock shows local time, weekday, day, and month. On supported devices, the battery icon shows the charge level and a lightning bolt when plugged in.
- **Full-screen mode:** Expand the player without leaving the playback screen.

## Technologies used

| Technology | Role |
| --- | --- |
| HTML, CSS, and JavaScript | Player interface, 3D cover transitions, slideshow, and controls |
| HTML Audio and browser APIs | Local audio playback, library storage, full screen, and battery status |
| YouTube IFrame Player API and embedded music players | Online playback |
| C# and Windows Forms with WebView2 | Windows application window and embedded web interface |
| Node.js | Local HTTP server for the browser version |
| PowerShell and the .NET Framework C# compiler | Package the desktop executable and its icon |
