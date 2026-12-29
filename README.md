# LỚP HỌC SỐ - SINH HỌC TẾ BÀO VÀ SKSS

Trang web dạy học cá nhân hóa chủ đề "Sinh học tế bào" gắn với giáo dục sức khỏe vị thành niên, dùng cho học viên Trung tâm GDNN–GDTX KV3, Phân hiệu 5.

- `index.html`: toàn bộ trang web (học viên + bảng điều khiển giáo viên), chạy trên GitHub Pages.
- `Code.gs`: mã Google Apps Script, lưu dữ liệu và tài khoản vào Google Sheets (miễn phí).
- `images/`: thư mục đặt logo và ảnh trang chủ (xem `images/HUONG_DAN_ANH.txt`).

## Chức năng

**Học viên** (đăng nhập bằng mã học viên + mật khẩu do giáo viên cấp)
1. Khảo sát đầu kì: hứng thú học tập (8 câu) và năng lực tự học (10 câu), thang Likert 1–5.
2. Kiểm tra và chẩn đoán đầu vào: 15 câu trắc nghiệm, khảo sát phong cách học, thiết bị, thời gian tự học, chủ đề sức khỏe quan tâm. Hệ thống tự xếp mức **Nền tảng / Vận dụng / Mở rộng**.
3. Lộ trình 6 bài (chỉ lớp thực nghiệm). Mỗi bài gồm:
   - Khởi động bằng câu hỏi sức khỏe vị thành niên
   - Học liệu theo 3 mức (có thể chèn video)
   - Kiểm tra nhanh 5 câu, tự chấm, **tự điều chỉnh mức** theo kết quả
   - Bảng lựa chọn 6 nhiệm vụ và nộp sản phẩm bằng link
   - Nhật kí tự học
4. Hỏi đáp sức khỏe vị thành niên **ẩn danh**.
5. Hồ sơ học tập cá nhân.
6. Kiểm tra cuối chủ đề (cùng 15 câu, đảo thứ tự) và khảo sát cuối kì.

Lớp đối chứng chỉ làm khảo sát và kiểm tra đầu/cuối để so sánh.

**Giáo viên – Quản trị** (thẻ "Giáo viên – Quản trị" ở trang đăng nhập, hoặc đường dẫn `.../#gv`; đăng nhập bằng tên đăng nhập và mật khẩu khai báo trong `Code.gs`)
- Tổng quan, phân bố mức học, tiến độ từng bài
- Bảng học viên (tô màu học viên cần hỗ trợ)
- **Kết quả thực nghiệm tự động:** trung bình, độ lệch chuẩn, t-test độc lập (kiểm chứng tương đương trước tác động, so sánh sau tác động), t-test phụ thuộc (trước – sau), mức ảnh hưởng SMD; tính cho kiến thức, hứng thú và tự học; điểm trung bình từng câu khảo sát
- Xem sản phẩm, nhật kí, ý kiến học viên; trả lời câu hỏi ẩn danh
- **Quản lý tài khoản học viên:** thêm từng tài khoản, dán cả danh sách từ Excel, tự tạo mật khẩu ngẫu nhiên, cấp lại mật khẩu, xóa, tải danh sách để in phát cho học viên
- Xuất CSV từng bảng và bảng tổng hợp để đưa vào phụ lục sáng kiến

## Chạy thử ngay (không cần cài đặt)

Mở `index.html` bằng trình duyệt. Khi `API_URL` để trống, trang chạy ở **chế độ thử**: dữ liệu chỉ lưu trên trình duyệt đó. Tài khoản thử: học viên **HV001 / 123456**, quản trị **admin / admin123**. Vào `#gv` → tab **Xuất dữ liệu** → **Tạo dữ liệu mẫu** để xem bảng điều khiển có số liệu.

## Triển khai thật

### Bước 1. Tạo nơi lưu dữ liệu (Google Sheets + Apps Script)
1. Tạo một Google Sheets mới, đặt tên ví dụ `DuLieu_LopHocSo`.
2. Vào **Tiện ích mở rộng → Apps Script**. Xóa nội dung có sẵn, dán toàn bộ `Code.gs`.
3. Sửa phần đầu file:
   - `ADMINS`: tên đăng nhập, mật khẩu, tên hiển thị của từng người quản trị (có thể thêm nhiều người, ví dụ cán bộ y tế trả lời hỏi đáp).
   - `SECRET`: gõ một chuỗi dài bất kì, không chia sẻ (dùng để tạo mã phiên đăng nhập).
4. Nhấn **Triển khai → Tùy chọn triển khai mới**, chọn loại **Ứng dụng web**:
   - Thực thi dưới dạng: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
5. Cấp quyền khi được hỏi, sao chép **URL ứng dụng web** (kết thúc bằng `/exec`).

> Khi sửa `Code.gs` sau này: **Triển khai → Quản lý các lần triển khai → Chỉnh sửa → Phiên bản mới** để giữ nguyên URL.

### Bước 2. Cấu hình trang web
Mở `index.html`, sửa phần `CONFIG` ở đầu thẻ `<script>`:
- `API_URL`: dán URL ở Bước 1.
- `LOP`: danh sách lớp và nhóm (`TN` thực nghiệm, `DC` đối chứng).
- `VIDEO`: dán link YouTube hoặc Google Drive cho từng bài, từng mức.
- `TAI_LIEU_THEM`: thêm tài liệu cho từng bài.
- `MO_GIAI_DOAN_CUOI`: đổi thành `true` khi kết thúc thực nghiệm để học viên làm kiểm tra và khảo sát cuối.

### Bước 3. Đưa lên GitHub Pages
1. Tạo repository mới trên GitHub (ví dụ `lop-hoc-so-sinh-hoc`), chế độ Public.
2. Tải lên `index.html`, `README.md` và thư mục `images/` (kèm logo, ảnh nếu đã có). **Không** tải `Code.gs` lên GitHub vì file này chứa mật khẩu quản trị.
3. Vào **Settings → Pages → Source: Deploy from a branch → main / (root) → Save**.
4. Sau 1–2 phút, trang có địa chỉ `https://<tên-tài-khoản>.github.io/<tên-repo>/`.
5. Tạo mã QR từ địa chỉ này để học viên quét.

### Bước 4. Tạo tài khoản học viên
1. Ở trang đăng nhập chọn thẻ **Giáo viên – Quản trị**, đăng nhập, chọn tab **Tài khoản học viên**.
2. Dán danh sách từ Excel (4 cột: Mã học viên, Họ và tên, Lớp, Mật khẩu; bỏ trống mật khẩu để tự tạo) → **Lưu danh sách**.
3. Bấm **Tải danh sách để in, phát cho học viên** để có file CSV gồm mã, mật khẩu và địa chỉ lớp học.
4. Cũng có thể nhập trực tiếp vào trang tính `TaiKhoan` trong Google Sheets (cột MaHV, MatKhau, HoTen, Lop).

### Bước 5. Vận hành
- Học viên đăng nhập bằng mã + mật khẩu, học tiếp được trên mọi thiết bị.
- Quên mật khẩu: giáo viên bấm **Cấp lại mật khẩu** trong tab Tài khoản.
- Giáo viên mở `https://.../#gv` để theo dõi và lấy số liệu.
- Dữ liệu gốc nằm trong Google Sheets, mỗi loại một trang tính: `HocVien, ChanDoan, KiemTra, KhaoSat, Quiz, NhiemVu, NhatKy, HoiDap, HoatDong`.

## Lưu ý về bảo vệ thông tin học viên
- Học viên là người chưa thành niên: chỉ thu họ tên, mã học viên, lớp; không thu số điện thoại, địa chỉ.
- Câu hỏi hỏi đáp không lưu tên hay mã học viên.
- Mỗi lần ghi dữ liệu, máy chủ kiểm tra mã phiên cấp lúc đăng nhập, nên không ai ghi hay tải dữ liệu thay học viên khác được nếu không có mật khẩu.
- Mật khẩu được lưu dạng chữ thường trong trang tính `TaiKhoan` để giáo viên tra cứu, phát lại; không chia sẻ file Google Sheets cho người khác.
- Nội dung sức khỏe sinh sản nên được cán bộ y tế xem lại trước khi triển khai.

## Cấu trúc dữ liệu chính
| Trang tính | Nội dung |
|---|---|
| HocVien | Mã, họ tên, lớp, nhóm |
| ChanDoan | Phong cách học, thiết bị, thời gian tự học, chủ đề quan tâm, mức xếp đầu vào |
| KiemTra | Loai = TRUOC/SAU, điểm thang 10, số câu đúng, chi tiết đúng/sai từng câu (chuỗi 0/1) |
| KhaoSat | Loai = TRUOC/SAU, HT1–HT8, TH1–TH10, điểm TB HT, TH, ý kiến |
| Quiz | Bài, mức trước, điểm, mức sau (điều chỉnh tự động) |
| NhiemVu | Bài, nhiệm vụ đã chọn, mức của nhiệm vụ, link sản phẩm |
| NhatKy | Mục tiêu, điều đã học, khó khăn, tự đánh giá 1–5, kế hoạch |
| HoiDap | Chủ đề, câu hỏi (ẩn danh), câu trả lời |
| HoatDong | Lượt xem học liệu theo bài và mức |
