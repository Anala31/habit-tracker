The installed app updates itself from GitHub, and your habits stay where they are.
Each time you change something:

1. **Export a backup** if you're already using real data.
2. In `service-worker.js`, raise the number, for example from `habit-tracker-11` to `habit-tracker-12`. Without this, your phone keeps using its saved copy.
3. In `index.html`, change "Version 11" to "Version 12". Change lines `13`, `14` and `15` ("v=12")
4. Open the app **with Internet on** and leave it open for a few seconds.
5. Close it fully and open it again. Settings should show the new version.

If you **add a new file**, also list it in `FILES` inside `service-worker.js`, or it won't be available offline.

Some exceptions:
- **App name or icon:** Android can take a day or more to show the change, and you might need to reinstall. Export a backup first.
- **A different web address** (such as renaming the repository): your phone treats it as a new, empty app. Export from the old one and import into the new one.
