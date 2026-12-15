# YANKI sürüm notları

Kullanıcıya dönük tanıtım için README.md dosyasına bak. Bu dosya geliştirme geçmişidir.


## What changed in v0.9.30

- In-app update. `Updater` reads `version.json` from the fixed `update` release of the public repo (`code`, `name`, `url`, `sha256`, `size`, `notes`), at most twice a day at start (quiet) or from Settings > "Güncellemeyi denetle". The APK link must sit under `github.com/<repo>/releases/download/`; the file is checked for size and SHA-256 and then handed to `PackageInstaller` (result in `UpdateReceiver`). The system installs it only when it carries the same signing key as the installed app. Needs the "install unknown apps" switch once (`REQUEST_INSTALL_PACKAGES`).
- Release builds are now signed with one fixed key supplied by the CI through `-PyankiStore/-PyankiPass`; without those properties (Android Studio) the debug key is used. Phones that have a build signed with a random CI debug key must be uninstalled once before the first fixed-key build.
- Source in the public repo is shipped encrypted (`kaynak/src.enc`, AES-256, key in the `SRC_KEY` secret); the workflow reads versionName/versionCode from the source and publishes `vX.Y.Z` plus the `update` pointer release.

## What changed in v0.9.29

- Help-call notes now also reach people who are not saved contacts. The note rides in the public advert as `<id>|<name>|#<note>|!<payload>` (before the payload, so older versions still read the beacon). Room is tight (120 bytes): the name is cut to 12 bytes when a note exists and the note gets the rest, about 18 letters, cut on character boundaries. `Beacon.advert(id, name, beacon, note)`, `Beacon.noteOf(advert)`; the note shows in the nearby-call sheet, list, notification and map pin (`MainActivity.noteBlock`). For a saved contact the full note from the encrypted copy wins when it belongs to the same call. The send sheet says who gets how much.
- Voice recording in chat ends with a tick: "✓ Bitir · dinle" stops the recording and opens a review sheet (player, "Sil" / "Gönder"); nothing is sent before "Gönder".
- Radio (Telsiz): new switch "Göndermeden önce dinle" (on by default, remembered). On release the clip opens a review sheet with "▶ Dinle", "Sil" and "✓ Gönder". Off keeps the old release-to-send behaviour.

## What changed in v0.9.28

- Help-call notes now reach the receiver. The note a sender types is shown (as "Not: …") in the alert sheet, the notification, the Home list and the map pin label, via `HomeUi.noteOf` / `HomeUi.withNote`. The note travels only in the encrypted copy for saved contacts; the public beacon has no room for it, and the send sheet now says so.
- Photos are shrunk before sending. `MainActivity.shrinkImage` re-encodes JPEG/HEIC/WebP photos over 250 KB to at most 1600 px, quality 82, keeping the EXIF rotation. The confirm sheet shows "Küçült · çok daha hızlı gider" (on by default) with the before/after size. `MediaTransfer` window 6→8 and burst 3→4.
- Camera fixed. `CAMERA` was declared but never requested, so the capture intent threw. It is now requested at runtime (code 108) and the photo is taken at full size through `CamProvider` (private cache file) instead of the tiny thumbnail.
- Gallery opens the phone's own gallery app (`ACTION_PICK`, separate photo and video entries); the system file picker is the fallback.
- Voice messages play in the chat (`VoicePlayer`): play/pause, tappable wave bar, elapsed/total time; one plays at a time, served from memory.
- New recording sheet: running time, live level bars, 1:00 limit, "İptal" / "Gönder".

## What changed in v0.9.27

- Chat attachments now show a preview before anything is sent (`MainActivity.confirmSend`). A photo or a file picked from the picker, or taken with the camera, opens a sheet with the picture (or the first frame of a video, or a file card), name, size and recipient, and goes out only after "Gönder". Voice recordings keep their own "Bitir ve gönder" step.
- Help calls from people nearby can be ignored. A "Görmezden gel" link on every call card and a button in the call sheet move the call to a folded "Görmezden gelinenler" list at the bottom of the Destek tab, where "Geri al" brings it back. An ignored call does not ring, vibrate, show a badge or appear on the home screen. The ignore is per call (sender + start minute), kept for 48 hours, and survives restarts. Calls from saved family cannot be ignored. Rescue tools still see every call.

## What changed in v0.9.26

- Fix: the "Yardım SMS'i" row in Settings did nothing. Settings is itself an overlay and only one overlay can be open, so the row now closes Settings before opening the SMS page.

## What changed in v0.9.25

- Optional help SMS (`SmsAlert`, `SmsUi`). Off by default; turned on in Settings > Yardım SMS'i, which asks for the SEND_SMS permission. When a help call is sent, each saved number gets one SMS with the situation, the place (Google Maps link plus accuracy and time) and a line to call 112. The text uses plain ASCII letters so it fits one or two SMS parts.
- Delivery: the phone tries at once; if Android reports no signal the SMS is queued (kept on disk, 12 hours) and retried every 30 seconds. The home screen shows a note while one is waiting.
- A second help call within 10 minutes does not send another SMS to the same number unless the first is still waiting. "Güvendeyim" sends one "safe" SMS only to numbers that got a help SMS in the last 72 hours; stopping the call drops queued help SMS.
- Numbers: Settings page lists Yakınlarım with an "add number" row, plus "Numara ekle" for relatives who do not use YANKI. A contact's menu also has "Telefon numarası (SMS)". Numbers are removed when the contact is deleted.
- Limits: SMS is sent only from the phone that sends the call. Relaying SMS through other people's phones is not built (it would put phone numbers on the mesh).

## What changed in v0.9.24

- Simple screen for older people. Turning on "Büyük yazı" in settings (now "Büyük yazı ve basit ekran") also switches the app to a reduced layout. It is the same `big_text` preference; `MainActivity.simple` carries it.
- Home: one status line ("Yardım hazır" / "Yardım kapalı", with a single "Aç" button; no stop button), the help button, then large 112, Güvendeyim, Fener, Düdük and Deprem rehberi buttons. Network counters, battery and location chips, tool grids, people list and map packs are left out. A red card appears when someone nearby asks for help.
- Bottom navigation shows only Ana ekran, Mesajlar and Yakınlarım. Harita and Destek are hidden; the top bar no longer shows network state.
- Help call and Güvendeyim sheets: larger choices, no note or location switches (location is always sent with a help call; live sharing is on when the user has saved contacts).
- Waiting page: no device/location counters and no map button.
- Settings: short list (appearance, Güvendeyim, Deprem rehberi, hakkında).
- Messages: search field hidden. Yakınlarım: simpler text, no ID code and no network button.

## What changed in v0.9.23

- Repository is now `boragorkemsel/YANKI`. Province map packs are downloaded from this repository's `maps` release; the build writes the repository name into `MapConfig`, so builds must use `boragorkemsel/YANKI`.
- Workflow files renamed: `.github/workflows/yanki.yml` builds the APK and publishes it as a release; `.github/workflows/yanki-maps.yml` builds the map packs (run once by hand).

## What changed in v0.9.22

- New logo: a location pin with a three-phone mesh inside, signal rings around it and mountains below, on navy with orange. Files: `ic_yanki_bg.xml` and `ic_yanki_fg.xml` (adaptive icon), `ic_yanki.xml` (in-app tile), `ic_yanki_mono.xml` (themed icon), `ic_stat_yanki.xml` (notification icon, thicker strokes). The launcher icon now uses `ic_yanki_bg` instead of the flat colour.
- Welcome animation redrawn: it is driven by the display frame clock (it used a fixed 33 ms timer, which looked uneven), the logo is drawn from a cached bitmap, packets glide with easing and each phone lights up when one arrives, phones float slightly and are linked to each other as a mesh.
- Welcome pages 2 to 4: content is centred vertically and horizontally in one column (capped on wide screens), sizes scale with screen height, every page opens with a badge, title and short lead, items are cards, and blocks ease in one after another.

## What changed in v0.9.21

- Home: the help button is back to its full size. The status strip (nearby, battery, location) moved below the tool tiles, so it no longer takes room from the button.

## What changed in v0.9.20

- Top bar: a status dot beside the network state (grey off, yellow starting, green and breathing while the network is on).
- Tabs fade in when you switch; the selected tab pill widens with a short motion.
- Chat list: unread chats show the preview text brighter and bolder, attachments show a paperclip, empty state has an icon.
- Earthquake guide: each section has its own colour (yellow, red, green, blue), an icon badge and dotted points.
- Nearby places: each row has an icon in the colour of its kind, the Git button grows with big text, designed empty and loading states.
- `SheetDialog` unwraps a ScrollView passed to `setView` so tall content scrolls inside the sheet.

## What changed in v0.9.19

- Range for help calls (`BeaconRelay`): a phone signs its own help / safe advert and sends it to every linked phone, which passes it on for up to 6 hops. Only the owner can make a frame (the id in the advert must match the signing keys), the time is signed, and a receiver keeps only the newest frame per sender, so copies and loops die out. A call that ended travels the same way, so remote screens clear it. At most 40 new frames per minute are accepted. The call detail says how many phones it passed through. Both the sender and the relays need v0.9.19.
- Connect failures: "already connected" (8003) drops the stale link before the next try, "endpoint unknown" (8011) triggers a new scan, and every failed try adds to the back-off.
- Scan restarts no longer empty the list of nearby devices first; endpoints that are not reported again within 25 s are removed, so the people list does not flicker.

## What changed in v0.9.18

- Chat: history limit is now 1000 messages in total (was 200). When over the limit, the oldest message of the busiest conversation goes first, so one busy chat cannot erase the others. Saving to disk shrinks the oldest part and retries if the file would be too large.
- Chat screen (`ChatUi`): a new message adds one bubble and a delivery mark changes one line; the whole list is only redrawn when the conversation changes.
- Silent errors are written to an error log (`Errs`) and shown under "Son hatalar" in diagnostics.
- All dialogs use the dark sheet look (`SheetDialog`, same calls as `AlertDialog.Builder`). The help call form ("Yardım çağrısı") was redesigned.
- Toasts show a success, error or warning mark chosen from the wording.
- Buttons are at least 48 dp tall and wrap with big text; tool tiles grow with big text.
- People and Map screens polished (profile card, counts, designed empty states, share card icon).
- TalkBack: descriptions for the heat gauge, talk button and search tiles; the talk button starts and stops with a double tap.
- Help calls heard from the air are saved on the phone and restored after a restart (until they expire).

## What changed in v0.9.17

- Arama haritası (Destek tab and Ayarlar): the map is cut into cells of about 22 m. Mark the cell under the crosshair as searched, a sound or sign, a person, or a danger; "Yürüyerek tara" marks the cells you walk through. Marks go to every linked phone over the encrypted link, are passed on four hops and are given to a phone that links up later. The same rule decides the winner on every phone (core/SearchBoard, with tests). Marks are kept for 4 days.
- Sıcak-soğuk bul: a phone with an open help call sends a small Bluetooth LE signal (a short id tag only). A rescuer's phone shows a gauge (cold, warm, hot, very close), whether it is getting warmer, a rough distance, and pulses by vibration and beep. Works without GPS. Strength is only a rough guide.
- Home: a status strip (people near, battery, location, rescue signal).
- First run: a four-step guide with the permissions explained in plain words.
- Ayarlar: one page with groups, plus "Büyük yazı" and "Yüksek kontrast" (the app restarts once to apply).
- Chat: grouped bubbles, coloured delivery marks, new messages slide in, designed empty state.
- Small motions: a check pops when a help call or "Güvendeyim" goes out, a quiet buzz when someone links.
- "Güvendeyim" form is a dark sheet like the others.

## What changed in v0.9.16

- Home: the "Yakın yerler" tile has its card background back.
- Düdük: tapping it now asks first ("Düdük çalsın mı?"), because it is very loud. Stopping is still one tap.
- Telsiz: new round push-to-talk button (rings and a time-limit arc while talking), clearer empty state.
- Kayıp kişi: new list cards and empty state; the notice form, the notice page and the "Gördüm" form are dark sheets with labelled fields, a photo tile and a location switch.
- Destek: new header, a real switch for call alerts, and a designed empty state.
- System dialogs (Android 10+) now use the dark app theme instead of flat grey.

## What changed in v0.9.15
- Acil page: the four "YAKIN ÇEVRE VE İLETİŞİM" tiles (Yakın yerler, Telsiz, Kayıp kişi, Pil tasarrufu) now use the same compact 62 dp tile as the rescue tools (`buildGrid`); their hints are one short line (`Power.shortStatus()`).

## What changed in v0.9.14 (Android Studio)
- Added `gradle/wrapper/gradle-wrapper.properties` (Gradle 8.13), so Android Studio uses the same Gradle as the CI build. Without it Studio used its own newer Gradle and the AGP 8.13.2 plugin was not found when syncing.

## What changed in v0.9.13 (build only)
- Build failed with HTTP 429 from repo.maven.apache.org (Maven Central rate-limits shared runner addresses). `settings.gradle` now tries Google's Maven Central mirror before Maven Central and the plugin portal.
- Workflow keeps Gradle downloads between attempts and runs (`actions/cache` restore + save with `if: always()`), retries 4 times with 30/60/90 s waits and longer Gradle HTTP timeouts, treats 429 as a retryable download error, and the error summary no longer prints "Broken pipe".

## What changed in v0.9.12
- New logo: a "Y" drawn as a three-node mesh (arm tips and base) with a glowing junction, inside echo rings ("yankı" = echo). Files: `ic_yanki.xml` (in-app tile), `ic_yanki_fg.xml` (adaptive foreground), `ic_yanki_mono.xml` (themed icon and notification icon); launcher and splash background is now #0B1220.
- Acil page fits the screen: `HomeUi.fit()` sizes the help button (120-260 dp) from the height that is left so the button, 112 and all four rescue tools are visible without scrolling; below 560 dp the hint line is hidden. Rescue tiles are compact (icon left, name and one-line hint right, 62 dp high), also on the "Yardım bekleniyor" page.

## What changed in v0.9.11
- Bluetooth off at start: the system "turn on Bluetooth" prompt opens (one tap) and the network starts as soon as it is on. Wi-Fi off: the system Wi-Fi panel opens once per launch (API 29+). Android does not allow silent switching, so the person still taps once.

## What changed in v0.9.10
- The "Yardım bekleniyor" page now also shows the four rescue tools (düdük, fener SOS, ekran ışığı, deprem rehberi) as a 2 x 2 grid under the call details. The grid is shared with the idle page (`buildToolGrid`) and both copies show the on/off state of whistle and torch.

## What changed in v0.9.9 (stability)
- A link that drops is looked for again after 3 s (forced discovery restart) instead of waiting for the next scheduled scan.
- A verified link that sends nothing for 60 s is treated as dead and dropped (probes go out every 15 s, so a healthy link is never silent); the phone then reconnects.
- Advertising failures are retried (up to 6 times) instead of stopping the whole network; only Bluetooth/Wi-Fi/permission errors stop it. The tick loop also re-advertises if advertising is not up.
- Bluetooth turned off while the mesh runs: the network stops cleanly and starts again (with location sharing) when Bluetooth comes back.
- When all 8 link slots are used, a family member (or a family member calling in) frees a slot by dropping a stranger's link (never one in a call).
- Errors inside Nearby callbacks, the network tick, calls and beacon expiry are caught and noted in the diagnostics page instead of crashing the app; a real crash is also recorded ("Son çökme" in diagnostics).
- A saved contact's new name is picked up over the sealed link (never from open advertisements).
- Foreground service wake lock now lasts 24 h instead of 6 h.

## What changed in v0.9.8
- Help call state is now also sent over the links ("B|" message with the advertisement, `beaconSync`). Phones that are already linked do not see each other's advertisement changes, so a call that was stopped (or started, or changed to "Güvendeyim") stayed stale on the other phone. The other phone now drops the call, closes its dialog, cancels its notification and shows a short note. State is re-sent when a phone links and once a minute while a call is on.
- Telsiz: the "auto play" option is gone; incoming talks wait in the person's list, with a note / notification and a highlighted tile.
- Help dialog: "Kapat" now has a button background like "Haritada göster".

## What changed in v0.9.7
- No connecting step: every YANKI phone in range is linked automatically (except people the user cut off). Before, only saved family and recent chat partners were linked, so Telsiz and chat found nobody. With the battery saver on, non-family links are limited to 3. Texts in Kişiler, Telsiz and Acil updated.

## What changed in v0.9.6
- Build workflow retries up to 3 times when a dependency download fails (transient Maven Central errors).

## What changed in v0.9.5
- Build workflow prints a short error summary (first errors only) and uploads the full log as an artifact when the build fails.

## What changed in v0.9.4
- Help button is solid red again: the body was drawn with a translucent paint so it pulsed; the pulse is gone.
- Buttons: "Güvendeyim" and "112'yi ara" are tonal (tinted dark fill, thin line, soft text) instead of neon / plain outline. "Yardım bekleniyor" has equal 2x2 buttons plus one wide "Yardımı durdur".
- "Güvendeyim" is no longer on the idle Acil page. It shows on the help-waiting page and in Ayarlar -> Güvendeyim bildir.
- New "Destek" tab: the only place that lists nearby help calls (nearest first) with an on/off switch for sound and vibration. Acil no longer shows other people's calls; someone waiting for help is not interrupted by new calls.
- Telsiz groups clips by person (name, clip count, tap to open that person's clips); own clips are under "Gönderdiklerim". Back goes from a person to the list first.
- Map pin card: one equal-width row (Mesaj / Yön bul / Ortala). "Yön bul" and "Yol tarifi" are merged: it opens the route with turns when a province map is installed, otherwise the arrow.

## What changed in v0.9.3
- Microphone and camera permissions are no longer asked at launch. They are asked only when used: voice message, Telsiz, answering or starting a call (camera only for video).

## What changed in v0.9.2
- Acil tab: tools sit above "Yakınlarım" so a long contact list does not bury them; tiles in a row have equal height; Telsiz / Kayıp kişi / Pil tasarrufu tiles show live counts (new talks, new notices, how many phones a talk reaches) and light up when something is new.
- Small text is one size larger across the app (11-12 sp became 12-13 sp).
- Yakın yerler: chips show how many places each kind has and the list jumps to the nearest kind when the chosen one is empty.
- Telsiz keeps the screen on while open.
- Back on the home tab asks once more before leaving the app.

## What changed in v0.9.1
- Sarsıntı algılama ("İyi misin?" alarmı) removed completely.

## What changed in v0.9.0
- Yakın yerler (Acil tab): nearest hospital, pharmacy, fire station, police and open areas from the downloaded province map (3 km, offline). "Git" opens the walking route.
- Telsiz: hold a button to talk (up to about 17 s); the clip (8 kHz ADPCM, `RadioClip`) goes to every directly connected, verified contact and plays on their phone. No multi-hop.
- Kayıp kişi: a notice with a tiny photo (at most 2400 bytes JPEG) is sent sealed to all saved contacts and passed on with a hop limit of 3 (`Notice`, `NoticeBoard`). "Gördüm" notes travel back the same way (hop limit 4). Stored on the phone for 7 days.
- Pil tasarrufu (Otomatik / Açık / Kapalı, `PowerPolicy`): at 20 % or less the app searches and updates location less often.
- New core tests: `FeatureTest` (66 checks). New permission use: microphone for Telsiz (asked on first use).

## What changed in v0.8.0
- Voice and video calls (phone / camera buttons in a chat header). Only between directly connected, verified phones, app in front. Invite and answer are sealed messages carrying one-time keys; audio / video frames are AES-GCM encrypted with a call key (`CallCrypto`, `AdpcmCodec`, tested in `CallTest`). Audio: 8 kHz IMA ADPCM, 40 ms frames, about 4.7 KB/s. Video: small JPEG frames, rate and quality adapt to how fast the link drains; camera on/off and front/back switch.
- Permissions (nearby devices, location, notifications, microphone, camera) are asked at launch and every time the app comes forward until all are granted. When Android stops asking, a window opens the app settings. "Şimdilik geç" hides it until the app is reopened.

## What changed in v0.7.9
- Map: the share-location card is one slim row (text + small button) and hides while a pin is selected; the pin card is more compact, so more of the map shows.
- All permissions (nearby devices, location, notifications) are asked once at launch on every device, so nothing pops up when the help button is held. First run: network starts right after they are granted.

## What changed in v0.7.8
- Yol tarifi (turn-by-turn walking guide): pin card on the map has a new "Yol tarifi" button; long press on the map drops your own destination. A big arrow follows the way the phone points and the text says "40 m sonra sağa dön". Routes are computed on the phone from the downloaded province map (`RoutePlanner`, tested in `RouteTest`), re-planned when you leave the route or the target moves, optional Turkish voice. Without road data it falls back to a straight arrow.
- Connection: if the other side never calls, the higher id now calls after 12 s; discovery restarts every 12 s while nothing is connected; reconnect back-off 8 / 16 / 30 s after failures; chat header shows connection quality from the ping.

## What changed in v0.7.7
- Pano tab and file library entry removed from the UI (the social engine stays: it relays the encrypted help call to family).
- Chat photos: picture only with the time on it, tap for full-screen zoomable preview with a Kaydet button. Other files: one compact tappable card.
- Every new help press alerts again (old per-person 5 min mute removed; only a 20 s duplicate guard between beacon and relay).
- Background help notification expands to name, need, distance/accuracy, time.
- Dark themed dialogs (global AlertDialog theme) and icon sheets for Ayarlar, chat and person menus; help call popup is a card with actions.

## What changed in v0.7.6
- Background service (`NetService`, foreground service type connectedDevice|location + partial wake lock): the mesh keeps running with the screen off or another app in front. Falls back to the old stop-on-background behaviour if the system refuses the service.
- Notifications (POST_NOTIFICATIONS requested once): help calls and chat messages that arrive while the app is not in front now raise heads-up notifications on their own channels.
- Help call now stays live 24 h (was 60 min); relayed SOS entry also 24 h. Time left shows in hours.
- Reconnect automatically to family and to anyone chatted with in the last 15 min or with queued messages.
- Clear errors: Bluetooth off check before start, plain-Turkish Nearby error mapping, "already advertising/discovering" treated as success.
- Screen no longer forced on while the service runs (battery).
- Kişiler tab flattened (no card around profile or how-to), "Yakınlarım" naming, delete-person dialog no longer stops the network for good.
- Chat menu: "Yakınlarıma ekle" for chat-only contacts.

## What changed in v0.7.5
- People met on the spot (rescuer, neighbour) are saved as chat-only contacts ("casual"). They are NOT in Yakınlarım: no live location, no relayed help call, no Pano content. "Yakınlarıma ekle" in the connected-person menu promotes them.
- "Yardım bekleniyor" screen: smaller pulse, centred numbers, fixed action bar (Mesajlaş / Haritada gör + 112 / Güvendeyim + Yardımı durdur) with even gaps.

## What changed in v0.7.4
- Acil tab: after the help button is held and sent, a full "Yardım bekleniyor" screen replaces the page: pulsing siren, devices in range, location accuracy, minutes left, connected people with a "Mesaj" button, and buttons Mesajlaş / Haritada gör / 112'yi ara / Güvendeyim / Yardımı durdur.
- No more pairing code screen. Tapping "Bağlan" or the chat icon on a help call connects directly and opens the chat when the link is up. The link stays end-to-end encrypted; the contact is saved on first connect (trust on first use). "Bağlantıyı kes" still blocks a device.
- System Toast replaced by an in-app notice (the system one showed a broken app icon on some phones).
- Acil tab flattened: no card inside a card; network row is one slim line, the help button sits directly on the page.

## What changed in v0.7.3

- Offline province maps: pick a province in the app (Harita > katmanlar > "İl haritası indir", the Acil card, or the label under "Harita") and download its vector pack (OpenMapTiles schema, MBTiles, zoom 8-14, overzoom to 19). Streets, buildings, water, parks, street names, house numbers (z17+) and named places/POIs (hospitals, pharmacies, police, mosques, museums...) are drawn on the phone (`VectorTiles`, core `Mvt` protobuf decoder) in a light Google-like style. Works with no internet. Resumable download (`MapPacks`), list/search UI (`PackUi`).
- The pin card, "Yakınında yardım" dialog and "Yön bul" screen now say where someone is: nearest named place ("Mevlana Müzesi · burada"), street + house number, neighbourhood. Plain buildings have no names in OpenStreetMap vector data; names come from POIs, streets and house numbers.
- Packs are built by the second workflow `yanki-maps.yml` (Planetiler on Turkey + Natural Earth provinces, `tools/split_provinces.py`) and published as GitHub release `maps`. The repository must be public. `MapConfig.REPO` is replaced with `owner/repo` during the APK build.
- Fixed: after stopping location sharing you could still appear on others' maps. "Stop" is now repeated (immediately, after 2.5 s / 6 s / 15 s, and on every reconnect for 30 minutes, also after an app restart); receivers also hide the help-call pin that carried your coordinates. If a help call still broadcasts your location, "Paylaşımı durdur" asks whether to remove only the location or end the call; the map card says honestly when the call exposes your location ("Konumu gizle").
- Memory: tile cache is a third of the heap, `largeHeap` enabled, 3 tile threads.

## What changed in v0.7.2

- Screenshots and screen recording allowed (FLAG_SECURE removed).
- Map tiles: downloads use any network with validated internet (Network.openConnection), because Nearby may move Wi-Fi to a phone-to-phone link without internet. Fixed a race that could drop tile loads during animated redraws.
- "Yön bul": full-screen compass arrow (rotation vector sensor) pointing to the selected person, with distance and direction; says "çok yakınındasın" inside combined GPS error. Long-press the pin card to copy coordinates.
- Disabled OEM forced dark mode (forceDarkAllowed=false), which recoloured button text.

## What changed in v0.7.1

- Help call and "Güvendeyim" now reach every nearby YANKI device without pairing. The call (kind, situation flags, start time, optional coordinates) rides inside the Nearby advertising name (core `Beacon`, max 120 bytes; Nearby allows 131 bytes without a connection). Receivers get it during discovery, raise an alarm, list it under "Yakınında yardım isteyenler" and show it on the map.
- The public beacon is plaintext and unauthenticated: anyone in range can read it, and anyone can forge one. Strangers' calls are labelled "doğrulanmamış". "İletişime geç" starts the normal code-verified pairing.
- Saved contacts still also get the encrypted, mesh-relayed copy. Duplicate alarms from both paths within 5 minutes are suppressed.
- Help beacon lasts 60 minutes (safe: 15), survives app restart, updates its coordinates when the sender moves, and can be stopped from the Acil screen.
- Discovery restarts at least every 60 s so changed beacons are picked up.

## What changed in v0.7.0

- New name, launcher icon (adaptive + monochrome), splash, orange/charcoal emergency theme and welcome page.
- New bottom navigation: Acil, Mesajlar, Harita, Kişiler, Pano.
- Acil screen: hold-to-send help call (YARDIM) with situation chips and location, "Güvendeyim" status, 112 dial shortcut, list of loved ones sorted by need, emergency tools.
- Emergency tools: loud alarm whistle (alarm stream), flashlight Morse SOS, full-screen white light with SOS blink, offline earthquake guide.
- Incoming help calls: vibration, sound, alert dialog with "show on map" and message.
- Map rewritten: Google-Maps-like slippy map with pinch / fling / double-tap, own blue location dot with accuracy circle (visible without sharing), peers' pins with distance and direction, route line, selected-pin card, follow-me, fit-all, night mode.
- Street map tiles from OpenStreetMap, loaded only for the visible viewport and cached on disk (300 MB cap) for reuse offline. No bulk / area pre-download (OSM tile policy). Raster MBTiles import and the bundled Natural Earth basic map still work fully offline.
- Received locations stay on the map as "last seen" up to 30 minutes, even after the peer disconnects.
- Network auto-starts on next launch after the user has started it once.

## Permissions

New: INTERNET and ACCESS_NETWORK_STATE (map tiles only — messages never go to the internet), VIBRATE. Camera flash feature is optional.

## Limits

- No foreground service: the app must stay open with the screen on for the network to run.
- Requires Google Play services (Nearby). Not available on Huawei devices without GMS.
- YANKI does not replace 112 or official emergency services. Delivery is not guaranteed.

## Build

Core tests: `bash test-core.sh`. APK: GitHub Actions workflow `.github/workflows/yanki.yml` (`gradle :app:assembleDebug`). Debug signature changes between CI runs; updating may need uninstall, which deletes app data and identity.

Map data © OpenStreetMap contributors (ODbL). Basic map: Natural Earth.
