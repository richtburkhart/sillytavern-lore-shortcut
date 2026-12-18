# SillyTavern Lore Shortcut
A small toolbar launcher for the native Memory Books Topical Clip and Memory Assistance Suggestions dialogs. Requires SillyTavern 1.19, Memory Books 9.6.1, a chat-linked Memory Book, and the Storytelling Lab Director's Note shortcut. Incompatible or unlinked chats fail closed (button disabled). Ordinary native Memory Books navigation is unchanged.

- Click **Lore → Create or update a topic** to open Topical Clip. Keep the book selector on your playthrough book. Native **Generate Draft** is an intentional model request; edit and review before selecting native **Save Topical Clip**.
- Click **Lore → Review suggestions** to open the native review screen. The badge is a count of actual native new topics and proposed Topical Clip updates matching the active chat and its linked book. It is not a background review engine, a freshness guarantee after rewinds, or a count of ordinary memories. No badge means no known pending proposals for that scope.
- Leave automatic Memory Assistance off if no extra background model calls are wanted. Discovery in the stock extension is a separate model request, not part of memory extraction.
- The shortcut itself makes no model requests and writes no memory, story, setting, asset, or canon data. It never promotes a playthrough entry into shared canon. Native dialog actions still have their normal permissions.
- Roll back by disabling Lore Shortcut in Manage Extensions and reloading. Native Memory Books and all saved clips are untouched.
