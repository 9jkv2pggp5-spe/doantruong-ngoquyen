# Website thi đua Đoàn trường THPT Ngô Quyền

Gồm 2 phần:
- `index.html`: trang web, đặt trên GitHub Pages.
- `apps-script/Code.gs`: nơi lưu dữ liệu, chạy trong Google Sheets của Đoàn trường.

## Bước 1: Tạo nơi lưu dữ liệu (Google Sheets)
1. Vào sheets.google.com và tạo bảng tính mới, ví dụ đặt tên "Dữ liệu thi đua Đoàn trường".
2. Chọn **Tiện ích mở rộng > Apps Script**. Xoá hết mã có sẵn, rồi dán toàn bộ tệp `Code.gs` (bản có sẵn dữ liệu tháng 9–12).
3. Ở đầu tệp, đổi `MAT_KHAU` thành mật khẩu cán bộ, là mật khẩu được xem và thêm, sửa, xoá.
   Muốn có mật khẩu chỉ để xem thì điền thêm `MAT_KHAU_XEM`. Bấm 💾 Lưu.
4. Bấm **Triển khai > Tuỳ chọn triển khai mới**, chọn loại **Ứng dụng web**:
   - Thực thi dưới dạng: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
   Bấm Triển khai, cho phép quyền truy cập, rồi sao chép **URL ứng dụng web** (có đuôi `/exec`).
5. Gửi URL đó cho Claude để gắn vào trang.

## Đổi mật khẩu về sau
Sửa `MAT_KHAU` trong Apps Script, bấm Lưu.
Sau đó chọn **Triển khai > Quản lý triển khai > ✏️ > Phiên bản: Phiên bản mới > Triển khai**.
Người dùng cũ sẽ phải đăng nhập lại.

## Ghi chú
- Ai cũng mở được trang, nhưng phải có mật khẩu mới xem được dữ liệu.
- Chỉ mật khẩu cán bộ mới thêm, sửa, xoá được.
- Dữ liệu nằm trong bảng tính, mỗi hoạt động là một dòng. Không sửa tay cột `du_lieu`.
