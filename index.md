# Embra Cloud · Hosting app và PostgreSQL tại Việt Nam

Embra là hosting app và PostgreSQL cho developer và team nhỏ tại Việt Nam: build, deploy và theo dõi app trong cùng một project, với review thay đổi database và chuẩn bị phục hồi.

## Có phù hợp với dự án của bạn?

Bạn đang xây website, web app hoặc API; người viết code cũng là người cấu hình server và deploy. Embra hướng tới việc giảm phần vận hành bạn phải tự nối giữa app và database. Có thể bắt đầu từ frontend rồi thêm backend.

**Cập nhật 14/12/2026:** agent build và deploy qua MCP, production mặc định chờ bạn duyệt; cam kết uptime 99,9% mỗi tháng cho app và database production. Tự đăng ký được: đăng nhập console bằng GitHub (tài khoản từ 30 ngày tuổi) là có workspace miễn phí, không hết hạn (3 app, mỗi app một PostgreSQL 500 MB, 500 giờ chạy và 5 GB băng thông mỗi tháng). Giá theo usage: phí tài khoản 49.000đ, mỗi database production 79.000đ, RAM 260.000đ mỗi GiB dùng thật: [bảng giá](https://embra.cloud/bang-gia/).

[Bắt đầu ở đây](https://docs.embra.cloud/bat-dau/bat-dau-nhanh/) · [Hỏi đáp](https://embra.cloud/hoi-dap/) · [Kết nối agent qua MCP](https://docs.embra.cloud/huong-dan/ket-noi-app/) · [Tài liệu](https://docs.embra.cloud/) · [Trạng thái hệ thống](https://status.embra.cloud/) · [Đăng nhập console](https://console.embra.cloud/) · [Engineering](https://embra.cloud/engineering/) · [Bảng giá](https://embra.cloud/bang-gia/) · [Về Embra](https://embra.cloud/ve-embra/) · [Hỗ trợ](https://github.com/embra-labs/.github/blob/main/SUPPORT.md)

## Đang có (cập nhật 14/12/2026)

Deploy từ GitHub qua dashboard, Embra tự build từ source. PostgreSQL riêng, review migration trước khi chạy, backup liên tục và restore theo thời điểm. Worker, cron và bucket. Domain riêng + HTTPS, log và metrics, CLI và MCP (`embra mcp`: agent đề xuất và đọc trạng thái, production mặc định chờ owner hoặc admin duyệt; agent chạy CLI trong terminal đã `embra login` cũng không approve hay export được), tự xuất app và dữ liệu trên dashboard (Cài đặt → Export). Máy chủ tại TP.HCM.

Stack: Embra tự build từ source bằng Railpack hoặc Dockerfile. Có hướng dẫn riêng cho Next.js, NestJS, Astro, Express, FastAPI (https://docs.embra.cloud/); trang chủ còn liệt kê React, Vite, Nuxt, Remix, Django, Laravel, các stack này chưa có hướng dẫn riêng. Client MCP: Claude Code và Claude.ai đã kiểm; ChatGPT, Cursor, VS Code, Codex có hướng dẫn kết nối nhưng chưa kiểm.

Migration được chấm theo lớp, từ nhẹ tới nặng: A an toàn, C khoá bảng lâu, D không chạy trong transaction, B đổi hoặc xoá data; E (không đọc được) và F (bị cấm) thì Embra không chạy.

App kiểu Supabase (có từ 29/12/2026, cần gói trả tiền theo usage): Auth, REST, Storage và Realtime của Supabase chạy cạnh PostgreSQL của app, code `supabase-js` giữ nguyên, chỉ đổi địa chỉ API và key; chưa có Edge Functions, GraphQL, Vault, Studio: https://docs.embra.cloud/chuyen-nha/tu-supabase/. Extension dùng được: citext, pg_trgm, pgcrypto, unaccent, uuid-ossp. Chưa có: pgvector (đang làm), PostGIS, Redis/queue, dịch vụ gửi email.

## Có thể kiểm chứng ngay

| Nội dung | Phạm vi bằng chứng |
| :--- | :--- |
| [So sánh nơi chạy app có Postgres](https://embra.cloud/so-sanh/) | Vercel, Supabase, Neon, Railway, Render, Mắt Bão Vibe Host, VPS và Embra; chỗ thuê PostgreSQL trong nước và lựa chọn thay Vercel; đối chiếu trang chính thức 21/10/2026 (Render, Supabase, Neon 24/10/2026; Mắt Bão 23/12/2026) |
| [Deploy là gì? Đưa app code bằng AI lên mạng](https://embra.cloud/engineering/deploy-la-gi/) | Đưa một app viết bằng Claude Code lên mạng, có lỗi thật và cách sửa |
| [Coolify hay Dokploy cho VPS 2 GB (2026): cài cả hai rồi restore thử](https://embra.cloud/engineering/coolify-hay-dokploy/) | Cài Coolify 4.7.13 và Dokploy 0.32.0 lên hai máy 2 GB RAM: thời gian cài, RAM, deploy, request rớt, backup và restore; bảng chọn theo tình huống |
| [Supabase self-host trên VPS: cách cài và 4 chỗ dễ sai](https://embra.cloud/engineering/supabase-self-host/) | Lệnh cài, RAM từng container, đóng cổng database mà ufw không chặn được, đổi key mẫu hết hạn 10/01/2027, backup không thiếu luật và trigger |
| [Webhook là gì? Khách chuyển 500.000đ, ví cộng 4 triệu](https://embra.cloud/engineering/webhook-la-gi/) | Tiệm bánh nhận báo chuyển khoản theo luật gửi lại của SePay: tin tới 8 lần, app sập 20 lần, tin giả, và chỗ nhận 69 dòng chặn được cả ba |
| [PostgreSQL là gì? Ngắt điện giữa lúc ghi đơn, xem còn lại gì](https://embra.cloud/engineering/postgresql-la-gi/) | App tiệm bánh cất đơn trong file JSON so với PostgreSQL 19: 200 đơn cùng lúc, ngắt điện 13 lần, bán quá số bánh, tìm trong 1 triệu đơn |
| [MCP là gì? Đọc từng message giữa Claude và một MCP server 29 dòng](https://embra.cloud/engineering/mcp-la-gi/) | Server 29 dòng chạy thật với Claude Code, message JSON-RPC nguyên văn, spec 2026-07-28, token của danh sách tool, thử prompt injection |
| [Postmortem là gì? Cách viết postmortem cho sự cố phần mềm, kèm một bản thật](https://embra.cloud/engineering/postmortem-la-gi/) | Mẫu postmortem tiếng Việt, blameless, bản thật của Embra: giới hạn IOPS nằm nhầm ổ suốt 22 ngày |
| [AI SRE là gì? Agent trực sự cố làm được gì, và lần nó đoán sai ở Embra](https://embra.cloud/engineering/ai-sre-la-gi/) | Cách agent điều tra alert, benchmark độc lập, ca thật 17/12 agent đoán sai 3 lần |
| [Vercel là gì? Gói miễn phí dùng được tới đâu](https://embra.cloud/engineering/vercel-la-gi/) | Deploy thật một app có PostgreSQL, lỗi 500 lần đầu, số đo trước và sau khi đổi region |
| [Supabase là gì? Gói free dùng được tới đâu](https://embra.cloud/engineering/supabase-la-gi/) | Tạm dừng rồi bật lại một project Free, giới hạn gói, độ trễ từ TP.HCM, so với Firebase, tự cài bằng Docker |
| [Độ trễ từ Việt Nam tới các region gần](https://embra.cloud/engineering/do-tre-viet-nam/) | Đo 22/10/2026 từ một máy, ngoài giờ cao điểm; có giới hạn phép đo |
| [Chuyển app Next.js có Postgres khỏi Vercel](https://embra.cloud/engineering/chuyen-khoi-vercel/) | Hướng dẫn thực hành: kiểm kê, build, chuyển database có rehearsal, đổi DNS; dùng được khi tự host |
| [Deploy app có Postgres](https://embra.cloud/engineering/deploy-with-postgres/) | Hướng dẫn thực hành: migration, rollback, restore và checklist tải về; dùng được khi tự host |
| [Một lần deploy ở Embra đi qua những đâu?](https://embra.cloud/engineering/how-embra-works/) | Kiến trúc đối chiếu ngày 09/10/2026: kế hoạch, migration, chuyển traffic và giới hạn phục hồi |
| [Backfill 8 triệu dòng](https://embra.cloud/engineering/backfill-8m/) | Lab 28–30/09/2026: toàn vẹn đạt trong fixture; mục tiêu latency chưa đạt |
| [backfill-demo](https://github.com/embra-labs/backfill-demo) | Fixture riêng 1.000 dòng, code + CI, kill trước/sau commit và đối chứng sai; không tái lập benchmark cũ |
| [Hosting Node.js có sẵn PostgreSQL](https://embra.cloud/hosting-nodejs/) | Giá tính từ RAM đo trên một app thật, độ trễ và giới hạn |
| [Máy tính phí](https://embra.cloud/may-tinh-phi/) | Vercel, Supabase, Railway và Embra ra tiền Việt, công thức và nguồn giá 22/12/2026 |

Các thử nghiệm dùng dữ liệu tổng hợp. Số thời gian và chi phí trong minh hoạ là ví dụ. Restore về mốc cũ có thể bỏ các lần ghi sau mốc đó; kết quả lab không phải SLA hoặc cam kết phục hồi không mất dữ liệu.

## Quyền kiểm soát và hỗ trợ

Rollback code và restore database là hai việc khác nhau. Restore về mốc cũ có thể bỏ các lần ghi sau mốc đó.

Owner hoặc admin tự xuất app và dữ liệu trên dashboard (Cài đặt → Export): image, manifest, pg_dump và danh sách object, không kèm giá trị secret. Các lần đọc log, metrics, database bằng token vận hành được ghi lại kèm lý do trong lịch sử hoạt động; truy cập thẳng máy chủ khi xử lý sự cố thì không ([Quyền riêng tư](https://embra.cloud/privacy/#truy-cap-van-hanh)).

Bạn chịu trách nhiệm code và logic ứng dụng. Hoàng Xuân trực tiếp support; hỗ trợ qua hello@embra.cloud; cam kết uptime 99,9% ở [Điều khoản mục 1.1](https://embra.cloud/terms/#uptime). [Hỗ trợ / báo lỗi](https://github.com/embra-labs/.github/blob/main/SUPPORT.md).

## Bắt đầu

1. Đăng nhập [console](https://console.embra.cloud/) bằng GitHub; workspace miễn phí được tạo ngay, không cần thẻ.
2. Deploy theo [Bắt đầu nhanh](https://docs.embra.cloud/bat-dau/bat-dau-nhanh/).
3. Cần nhiều hơn [hạn mức miễn phí](https://embra.cloud/bang-gia/) thì nạp tiền bằng VietQR, workspace chuyển sang tính theo usage từ ngày nạp.

PostgreSQL có backup offsite, trên object storage tại Hà Nội. File trong bucket chưa có backup. Giá theo usage: phí tài khoản 49.000đ, mỗi database production 79.000đ, RAM 260.000đ mỗi GiB dùng thật, nạp trước bằng VietQR ([bảng giá](https://embra.cloud/bang-gia/)). Máy chủ đặt tại TP.HCM.

[Changelog](https://github.com/embra-labs/.github/blob/main/docs/changelog.md) · [Hỗ trợ / báo lỗi](https://github.com/embra-labs/.github/blob/main/SUPPORT.md) · [hello@embra.cloud](mailto:hello@embra.cloud) · [Thông báo xử lý dữ liệu](https://embra.cloud/chinh-sach-du-lieu.html) · [Thông tin cho agent](https://embra.cloud/llms.txt)
