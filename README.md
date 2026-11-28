# Pho Sure and Cafe – Website

Static website (HTML/CSS/JS, no build step). Open `index.html` in a browser to view it locally.

## Cấu trúc
```
index.html                 Trang chính (SEO, schema Restaurant)
assets/css/styles.css      Giao diện (màu be/nâu, hiệu ứng)
assets/js/config.js        THÔNG TIN QUÁN: giờ mở cửa, SĐT, link sheet giá, thuế, thanh toán
assets/js/menu-data.js     Menu dự phòng (24 món từ menu in)
assets/js/sheet-sync.js    Đọc giá từ Google Sheets
assets/js/cart.js          Giỏ hàng
assets/js/payments.js      Cổng thanh toán (demo / Stripe / Square)
assets/js/app.js           Hiển thị và tương tác
assets/js/i18n.js          Chữ tiếng Anh / tiếng Việt
assets/img/                Ảnh món cắt từ menu
api/…example.js            Mẫu hàm thanh toán Stripe (chưa bật)
menu-prices.csv            Bản sao menu đã đưa lên Google Sheets
build-preview.py           Tạo bản xem trước cho Claude (không cần cho hosting)
```

## Cập nhật giá (Google Sheets)
Sheet: https://docs.google.com/spreadsheets/d/1yQUoU6UwA5NRKXcdiRINlzrnAWmX-fMZ9ylCS1aiOdQ/edit
1. Lần đầu: File > Chia sẻ > Công bố lên web > tab **Menu** > **CSV** > Công bố. Dán link vào `menuSheetCsvUrl` trong `assets/js/config.js`.
2. Sau đó chỉ cần sửa giá / bỏ tick `con_ban` trong sheet. Website cập nhật sau khoảng 5 phút.

## Đưa lên hosting miễn phí
**Cách nhanh nhất – Netlify Drop:** vào https://app.netlify.com/drop, kéo cả thư mục `pho-sure-website` vào. Có link dạng `pho-sure.netlify.app` ngay.

**Cách bền vững – GitHub Pages hoặc Cloudflare Pages:** tạo repo GitHub, đẩy thư mục này lên, bật Pages (Settings > Pages > Deploy from branch `main`). Mỗi lần sửa code là web tự cập nhật.

**Tên miền riêng (sau này):** mua tên miền (vd. phosure.com, ~$10–15/năm ở Cloudflare/Namecheap), trỏ vào Netlify/GitHub Pages trong phần Custom domain. HTTPS miễn phí.

## Tài khoản, phân quyền và trang quản trị
Dùng **Firebase** (gói Spark miễn phí): đăng ký có xác thực email, đăng nhập, quên mật khẩu, phân quyền và lưu giá món.

**Xem thử ngay (không cần Firebase):** mở web với `?demo=1`, ví dụ `https://tunguyen25.github.io/Pho_Sure/?demo=1`.
Ở chế độ demo, tài khoản đầu tiên tạo trong trình duyệt sẽ là Quản trị, email xác thực được giả lập, và mọi dữ liệu chỉ lưu trong trình duyệt đó.

**Kích hoạt thật (khoảng 10 phút, làm 1 lần):**
1. Vào https://console.firebase.google.com > Add project > đặt tên `pho-sure` (có thể tắt Google Analytics).
2. Build > **Authentication** > Get started > bật **Email/Password**. Mục Settings > Authorized domains: thêm `tunguyen25.github.io`.
3. Build > **Firestore Database** > Create database > chọn vùng `us-central` > Production mode.
4. Firestore > tab **Rules**: dán nội dung file `firestore.rules` > Publish.
5. Project settings (bánh răng) > Your apps > biểu tượng `</>` (Web) > Register app. Copy đoạn `firebaseConfig` và dán vào `firebase:` trong `assets/js/config.js` (hoặc gửi cho Claude).
6. Lên web, tạo tài khoản của anh và xác thực email.
7. Cấp quyền Quản trị đầu tiên: Firestore > collection `users` > mở document có email của anh > sửa `role` thành `admin`. Từ đó trở đi anh đổi quyền người khác ngay trên web (Quản trị > Tài khoản).

Ghi chú: đoạn `firebaseConfig` không phải mật khẩu, được phép công khai. Bảo mật thật nằm ở `firestore.rules`, ví dụ: khách không tự nâng quyền được, chỉ tài khoản đã xác thực email mới tạo đơn được, chỉ admin sửa giá được.

**Phân quyền:**
| Quyền | Làm được |
|---|---|
| Khách hàng | Đặt món (khi Order đang bật và email đã xác thực) |
| Nhân viên | Như khách hàng, thêm xem đơn hàng |
| Quản trị | Mọi thứ: bật/tắt Order, sửa giá, báo hết món, đổi quyền |

**Lưu giá:** mọi thay đổi giá/hết món nằm trong một document `settings/menu` (field `items`), nên mỗi lượt xem web chỉ tốn 2 lượt đọc Firestore (gói free ~25.000 lượt xem/ngày).

**Thứ tự ưu tiên giá:** giá sửa trên trang Quản trị > Google Sheet (nếu có) > `menu-data.js`.

## Bật thanh toán online (sau này)
Hiện tại `payments.provider = "demo"`: khách thấy toàn bộ quy trình đặt món nhưng chưa có tiền nào được trừ và bếp chưa nhận đơn.
- **Stripe:** xem `api/create-checkout-session.example.js` (cần host có serverless như Netlify/Vercel).
- **Square / Clover / Toast:** nếu quán dùng POS này, có thể nối thẳng đơn hàng vào máy POS.
- Gửi đơn cho bếp: có thể dùng Google Apps Script ghi đơn vào Google Sheet + gửi SMS/email.

## Doanh thu và lịch sử đơn (Quản trị)

- Tab **Doanh thu** (chỉ quản trị): tiền món, số đơn, trung bình mỗi đơn, số món đã bán (so với kỳ trước), biểu đồ theo ngày/tháng, món bán chạy, giờ đông khách, theo thứ, và tổng thu (thuế, tip). Ngày giờ tính theo giờ San Antonio.
- Tab **Lịch sử đơn**: quản trị xem mọi khoảng thời gian, tìm theo tên/số điện thoại/mã đơn và tải file CSV (mở bằng Excel/Google Sheets). Nhân viên chỉ thấy đơn hôm nay.
- Đơn đã hủy hoặc chưa thanh toán không được tính vào doanh thu.
- Mỗi lần mở tab Doanh thu, web đọc các đơn trong kỳ đang xem và kỳ trước đó (mỗi đơn = 1 lượt đọc Firestore). Gói miễn phí cho 50.000 lượt đọc/ngày, đủ dùng lúc đầu. Khi quán đông, nên chuyển sang bảng tổng hợp theo ngày bằng Cloud Functions.
- Bản demo (`?demo=1`) có nút **Tạo dữ liệu mẫu** để xem thử biểu đồ.

## Announcement bar, link previews and Google data
- The gold bar at the top reads its text from `opening` in `assets/js/config.js`. On the day the new owner takes over, set `announcement.newOwner: true` to add "Under new ownership". After the grand opening, set `opening.status: "open"` and the bar switches to "Now open".
- Link previews (Facebook, Messenger, Zalo, iMessage) use `assets/img/og.jpg`. If you move to your own domain, change `siteUrl` in config.js and the `og:`/`canonical` URLs in `index.html`.
- Google structured data (restaurant, hours, menu with prices) lives in `index.html`. After editing `config.js` or `menu-data.js`, run `node tools/build-seo.js`. Price changes made in the admin panel also update it live on the page.
