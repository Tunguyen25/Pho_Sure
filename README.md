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

## Bật thanh toán online (sau này)
Hiện tại `payments.provider = "demo"`: khách thấy toàn bộ quy trình đặt món nhưng chưa có tiền nào được trừ và bếp chưa nhận đơn.
- **Stripe:** xem `api/create-checkout-session.example.js` (cần host có serverless như Netlify/Vercel).
- **Square / Clover / Toast:** nếu quán dùng POS này, có thể nối thẳng đơn hàng vào máy POS.
- Gửi đơn cho bếp: có thể dùng Google Apps Script ghi đơn vào Google Sheet + gửi SMS/email.
