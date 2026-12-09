# Embra · Production không phải chỗ để chạy thử

Embra là hosting app và PostgreSQL cho developer và team nhỏ tại Việt Nam: build, deploy và theo dõi app trong cùng một project, với review thay đổi database và chuẩn bị phục hồi.

## Có phù hợp với dự án của bạn?

Bạn đang xây website, web app hoặc API; người viết code cũng là người cấu hình server và deploy. Embra hướng tới việc giảm phần vận hành bạn phải tự nối giữa app và database. Có thể bắt đầu từ frontend rồi thêm backend.

**Cập nhật 09/12/2026:** beta trả phí, nhận app production trong giới hạn tài nguyên của beta; tự đăng ký được: đăng nhập console bằng GitHub (tài khoản từ 30 ngày tuổi) là có workspace dùng thử miễn phí 14 ngày. Giá theo usage: phí tài khoản 49.000đ, mỗi database production 79.000đ, RAM 260.000đ mỗi GiB dùng thật: [bảng giá](https://embra.cloud/bang-gia/).

[Bắt đầu ở đây](https://docs.embra.cloud/bat-dau/bat-dau-nhanh/) · [Tài liệu](https://docs.embra.cloud/) · [Trạng thái hệ thống](https://status.embra.cloud/) · [Đăng nhập console](https://console.embra.cloud/) · [Engineering](https://embra.cloud/engineering/) · [Bảng giá](https://embra.cloud/bang-gia/) · [Đăng ký](https://embra.cloud/#join) · [Hỗ trợ](https://github.com/embra-labs/.github/blob/main/SUPPORT.md)

## Có gì trong beta (cập nhật 09/12/2026)

Deploy từ GitHub qua dashboard, Embra tự build từ source. PostgreSQL riêng, review migration trước khi chạy, backup liên tục và restore theo thời điểm. Worker, cron và bucket lưu file. Domain riêng + HTTPS, log và metrics, CLI và MCP (`embra mcp`: agent đề xuất và đọc trạng thái, chỉ owner duyệt production; agent chạy trong terminal đã `embra login` thì dùng quyền của người dùng trong 12 giờ), tự xuất app và dữ liệu trên dashboard (Cài đặt → Export). Máy chủ tại TP.HCM.

Beta tập trung vào frontend, Node.js / Next.js và PostgreSQL. Chưa có: queue, auth, email, realtime (roadmap).

## Có thể kiểm chứng ngay

| Nội dung | Phạm vi bằng chứng |
| :--- | :--- |
| [So sánh nơi chạy app có Postgres](https://embra.cloud/so-sanh/) | Vercel, Supabase, Neon, Railway, Render, Mắt Bão Vibe Host, VPS và Embra; đối chiếu trang chính thức 21/10/2026 (Render, Supabase, Neon 24/10/2026) |
| [Độ trễ từ Việt Nam tới các region gần](https://embra.cloud/engineering/do-tre-viet-nam/) | Đo 22/10/2026 từ một máy, ngoài giờ cao điểm; có giới hạn phép đo |
| [Chuyển app Next.js có Postgres khỏi Vercel](https://embra.cloud/engineering/chuyen-khoi-vercel/) | Hướng dẫn thực hành: kiểm kê, build, chuyển database có diễn tập, đổi DNS; dùng được khi tự host |
| [Deploy app có Postgres](https://embra.cloud/engineering/deploy-with-postgres/) | Hướng dẫn thực hành: migration, rollback, restore và checklist tải về; dùng được khi tự host |
| [Một lần deploy ở Embra đi qua những đâu?](https://embra.cloud/engineering/how-embra-works/) | Kiến trúc đối chiếu ngày 09/10/2026: kế hoạch, migration, chuyển traffic và giới hạn phục hồi |
| [Backfill 8 triệu dòng](https://embra.cloud/engineering/backfill-8m/) | Lab 28–30/09/2026: toàn vẹn đạt trong fixture; mục tiêu latency chưa đạt |
| [backfill-demo](https://github.com/embra-labs/backfill-demo) | Fixture riêng 1.000 dòng, code + CI, kill trước/sau commit và đối chứng sai; không tái lập benchmark cũ |
| [Flow sản phẩm](https://embra.cloud/#stage) | Minh hoạ flow sản phẩm; chưa phải giao diện phát hành, không chạy trên app thật |

Các thử nghiệm dùng dữ liệu tổng hợp. Số thời gian và chi phí trong minh hoạ là ví dụ. Restore về mốc cũ có thể bỏ các lần ghi sau mốc đó; kết quả lab không phải SLA hoặc cam kết phục hồi không mất dữ liệu.

## Hoàng Xuân / Founder

Mình từng phá hỏng database của công ty.

Khi xây Embra, mình luôn nghĩ về tình huống đó: app đang lỗi, mọi người chờ hệ thống hoạt động lại, còn người xử lý phải tìm xem dữ liệu nào đã mất, backup có dùng được không và restore sẽ mất bao lâu.

Với một team nhỏ, người viết code thường cũng là người deploy và xử lý sự cố. Bạn cần đưa tính năng mới lên, nhưng mỗi thay đổi database lại có thể ảnh hưởng tới dữ liệu đang chạy thật.

Đó là vấn đề mình muốn giải quyết với Embra: thấy rủi ro trước khi chạy migration, có bước review rõ ràng và chuẩn bị đường restore trước khi cần đến nó.

Mình kiểm tra riêng tính toàn vẹn dữ liệu và ảnh hưởng đến app. Trong [lab backfill 8 triệu dòng](https://embra.cloud/engineering/backfill-8m/), toàn vẹn đạt trong fixture nhưng latency chưa đạt mục tiêu. Kết quả và giới hạn phép đo được công bố để người đọc đối chiếu.

Mình trực tiếp xây dựng và support. Embra hiện là dự án cá nhân, chưa có pháp nhân. [GitHub](https://github.com/hxuan190) · [LinkedIn](https://www.linkedin.com/in/hxuan190)

## Quyền kiểm soát và hỗ trợ

Rollback code và restore database là hai việc khác nhau. Restore về mốc cũ có thể bỏ các lần ghi sau mốc đó.

Owner tự xuất app và dữ liệu trên dashboard (Cài đặt → Export): image, manifest, pg_dump và danh sách object, không kèm giá trị secret. Mỗi lần đội Embra truy cập log, metrics hay database của bạn để hỗ trợ đều được ghi lại kèm lý do.

Bạn chịu trách nhiệm code và logic ứng dụng. Hoàng Xuân trực tiếp support; hỗ trợ qua hello@embra.cloud; beta chưa có SLA. [Hỗ trợ / báo lỗi](https://github.com/embra-labs/.github/blob/main/SUPPORT.md).

## Bắt đầu với beta

1. Đăng nhập [console](https://console.embra.cloud/) bằng GitHub; workspace dùng thử 14 ngày được tạo ngay.
2. Deploy theo [Bắt đầu nhanh](https://docs.embra.cloud/bat-dau/bat-dau-nhanh/).
3. Nạp tiền bằng VietQR trước khi hết dùng thử nếu muốn giữ app ([bảng giá](https://embra.cloud/bang-gia/)). Chưa từng nạp thì hết dùng thử app tạm dừng, dữ liệu giữ 30 ngày rồi bị xoá.

Backup PostgreSQL có bản sao ngoài máy chủ, trên object storage tại Hà Nội. Beta nhận app production trong giới hạn tài nguyên của beta. Giá theo usage: phí tài khoản 49.000đ, mỗi database production 79.000đ, RAM 260.000đ mỗi GiB dùng thật, nạp trước bằng VietQR ([bảng giá](https://embra.cloud/bang-gia/)); chưa xuất hoá đơn VAT vì chưa có pháp nhân. Máy chủ đặt tại Việt Nam.

[Changelog](https://github.com/embra-labs/.github/blob/main/docs/changelog.md) · [Hỗ trợ / báo lỗi](https://github.com/embra-labs/.github/blob/main/SUPPORT.md) · [hello@embra.cloud](mailto:hello@embra.cloud) · [Thông báo xử lý dữ liệu](https://embra.cloud/chinh-sach-du-lieu.html) · [Thông tin cho agent](https://embra.cloud/llms.txt)
