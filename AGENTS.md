# AGENTS.md

Static site for embra.cloud, served by GitHub Pages from `main`: a push to `main` is live.

## Terminology

Run before committing any copy change:

```sh
python3 -I tools/check-glossary.py
```

Rules:

- Technical terms stay English: rehearsal, snapshot, rollback, restore, fork, export, health check, backup offsite. Business words are Vietnamese: gói, dùng thử, nạp tiền, duyệt.
- One concept, one word. "gói" is the pricing plan; "plan deploy" is the deploy plan.
- A–F are risk classes: "loại rủi ro A–F", "loại C".
- Status chips, in Vietnamese and English alike: Online, Deploying, Building, Creating, Failed, Stopped, Unhealthy, Unknown, Paused, Suspended, Live, Running, Chờ duyệt.
- Service kinds: Frontend, Backend, Web, Worker, Cron, Database, Bucket. Roles: Owner, Admin, Developer, Viewer.

| Do not write | Write |
|---|---|
| diễn tập, chạy thử (migration) | rehearsal |
| diễn tập (restore) | restore thử (EN: restore test) |
| bản sao dữ liệu, bản copy, bản clone | snapshot |
| bản sao (other meanings) | backup offsite / fork / export |
| khoẻ, sức khoẻ, kiểm tra sức khoẻ | Online / health check |
| giao diện web (service kind) | Frontend |
| lưu file (service name) | Bucket |
| quay về bản trước, quay về bản cũ | rollback |
| khôi phục | restore ("restore theo thời điểm", "mốc restore") |
| thất bại | Failed (chip), fail / "Không … được" (sentence) |
| mức A–F, lớp A–F | loại A–F |
| plan on its own (Vietnamese pages) | gói / plan deploy |

Legal pages (`terms/`, `privacy/`, `chinh-sach-du-lieu.html`) keep their legal wording and are not checked. The full glossary is kept in the founder's private workspace.

## Engineering blog

The index and the header, table of contents and "Đọc tiếp" cards of every post are generated. To add a post:

1. Write `engineering/<slug>/index.html` with `<body class="pg-post">` and a byline containing "Khoảng N phút đọc".
2. Draw its scene in `tools/engineering/art.py` (`SCENES`), no text inside the drawing.
3. Add the entry at the top of `tools/engineering/posts.json`: the first entry is the featured one. Kinds: Khái niệm, Hướng dẫn, So sánh, Đo đạc, Kiến trúc.
4. Run `python3 -I tools/engineering/build.py` from the repo root. It is safe to run again. Do not edit `engineering/index.html` or `engineering/art/` by hand.

Styles and behaviour live in `engineering/ui.css` and `engineering/ui.js`; bump `V` in `build.py` after changing them.

## Home page

`index.html` and `en/index.html` are generated. Do not edit them by hand:

1. Page content is `tools/home/body.html`, `home.css` and `home.js`. Head, nav and footer come from `tools/home/live-source.html` (English: `live-source.en.html`).
2. Every Vietnamese string of the page needs its English in `tools/home/en.py`; the English build fails on a missing one.
3. Build both: `python3 -I tools/home/build.py --live` and `python3 -I tools/home/build.py --live --lang en`. Without `--live` the draft goes to `v/home/`, which git ignores.
4. After changing `samples.json`, run `python3 -I tools/home/bake.py`: it asks the production classifier (`POST https://console.embra.cloud/v1/migrations/classify`) and stores the answers. The editor on the page calls the same endpoint.
