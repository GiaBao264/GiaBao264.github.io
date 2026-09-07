# selfweb

Trang cá nhân của Bân. HTML/CSS/JS viết tay, **không framework, không bước build,
không cài gì cả**. Nhấp đúp `index.html` là chạy.

## Sửa nội dung: chỉ một file

Mọi thứ bạn muốn đổi đều nằm trong **`content.js`**. Bốn trang `.html` chỉ là
khung rỗng, không chứa chữ nào.

| Muốn đổi | Sửa chỗ nào trong `content.js` |
|---|---|
| Ảnh chân dung | `photo` |
| Dòng chữ lớn ngoài trang chủ | `hello` |
| Tên hiện trên tab trình duyệt | `name` và `pages.<trang>.title` |
| Bốn dòng where / doing / stack / now | mảng `rows` |
| Github, email | mảng `links` |
| Dòng cuối trang | `footer` |
| Thêm, bớt, sửa mục Note / Project / Lab | `pages.note.items`, `pages.project.items`, `pages.lab.items` |
| Câu hiện khi danh sách rỗng | `pages.<trang>.empty` |

Thêm một mục thì chép nguyên khối `{ ... }` của mục có sẵn rồi sửa. Bỏ một mục
thì xoá nguyên khối kèm dấu phẩy. Bỏ dòng `url` đi thì mục đó thành chữ thường,
không bấm được.

Đổi ảnh: bỏ file ảnh vào cùng thư mục rồi ghi tên nó vào `photo`, ví dụ
`photo: "toi.jpg"`. Ảnh dọc khoảng 600x760 là vừa.

**Một chỗ vẫn phải sửa ở HTML:** thẻ `<title>` và `<meta name="description">`
trong mỗi file `.html`. `content.js` có ghi đè hai thứ này lúc trang chạy, nhưng
mấy con bọ quét link của Facebook, Zalo, Google đọc HTML thô chứ không chạy
JavaScript, nên phần hiện trong ô xem trước lúc gửi link vẫn lấy từ HTML. Nếu
không quan tâm tới ô xem trước thì kệ nó.

## Cấu trúc

```
index.html     trang chủ
note.html      ghi chú
project.html   dự án
lab.html       thí nghiệm nhỏ
404.html       trang không tồn tại
content.js  ← TOÀN BỘ NỘI DUNG, chỉ cần sửa file này
style.css   ← giao diện, dùng chung cho cả 5 trang
app.js      ← dựng trang + chủ đề sáng tối + hiệu ứng, không chứa chữ
```

`content.js` phải nạp trước `app.js`, thứ tự đó đã đặt sẵn ở cuối mỗi file HTML.

Thứ duy nhất còn bị chép lặp là **10 dòng thanh điều hướng** trong mỗi file
`.html`, có đánh dấu `▼ THANH ĐIỀU HƯỚNG ▼`. Thêm một trang mới thì sửa 5 chỗ.

**Đánh đổi:** vì nội dung do JavaScript dựng ra, ai tắt JavaScript sẽ chỉ thấy
một dòng thay thế trong `<noscript>` chứ không thấy nội dung. Google có chạy
JavaScript nên vẫn đọc được trang.

## Đưa lên mạng (GitHub Pages, miễn phí)

1. Tạo repo tên **`GiaBao264.github.io`**, đúng y hệt.
2. ```bash
   git init && git add . && git commit -m "first"
   git branch -M main
   git remote add origin https://github.com/GiaBao264/GiaBao264.github.io.git
   git push -u origin main
   ```
3. Repo → **Settings → Pages** → Source `Deploy from a branch`, branch `main`,
   folder `/ (root)` → Save.
4. Đợi 1-2 phút → `https://giabao264.github.io`. Trang 404 tự được dùng.

Nhớ xoá thư mục `_to_delete/` trước khi đẩy lên.

## Ghi chú kỹ thuật

- **Lưới số 0/1** chỉ vẽ mấy số nằm trong vòng sáng quanh con trỏ, và tự tắt khi
  con trỏ nằm trên nội dung. Bán kính đo bằng một thước ẩn rộng đúng 1cm chứ
  không đoán pixel, nên màn hình nào cũng ra đúng chừng đó.
- **Chuyển trang mượt** dùng `@view-transition`. Nó chỉ chạy khi trang được phục
  vụ qua http/https, tức là trên GitHub Pages thì có, còn nhấp đúp mở file thẳng
  từ ổ đĩa thì không. Trình duyệt cũ bỏ qua, trang vẫn nhảy như thường.
- **Font** Be Vietnam Pro đang gọi từ Google Fonts. Muốn bỏ hẳn phụ thuộc bên
  ngoài thì làm theo ba bước ghi trong `style.css`, ngay đầu file.
- Tôn trọng `prefers-reduced-motion`: ai bật chế độ giảm chuyển động sẽ thấy bản
  tĩnh, không có lưới số, không có chuyển trang.
- Tương phản chữ đã kiểm: chỗ thấp nhất là 4.81:1, trên ngưỡng 4.5:1 của WCAG AA
  ở cả hai chủ đề.

## Kiểm trước khi coi là xong

Mở trên **điện thoại, tắt WiFi, dùng 4G**. Bấm thử cả 4 link dự án xem có mở
đúng repo không.
