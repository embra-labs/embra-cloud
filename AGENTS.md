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
