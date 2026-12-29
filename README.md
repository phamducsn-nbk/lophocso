# LỚP HỌC SỐ - SINH HỌC TẾ BÀO VÀ SKSS

Trang web dạy học cá nhân hóa chủ đề "Sinh học tế bào" gắn với giáo dục sức khỏe sinh sản (SKSS) vị thành niên, dùng cho học viên Trung tâm GDNN–GDTX KV3, Phân hiệu 5.

- `index.html`: toàn bộ trang web (học viên + bảng điều khiển giáo viên), chạy trên GitHub Pages.
- `Code.gs`: mã Google Apps Script, lưu dữ liệu và tài khoản vào Google Sheets (miễn phí).
- `images/`: thư mục đặt logo và ảnh trang chủ (xem `images/HUONG_DAN_ANH.txt`).

## Chức năng

**Học viên** (đăng nhập bằng mã học viên + mật khẩu do giáo viên cấp)
1. Khảo sát đầu kì: hứng thú học tập (8 câu) và năng lực tự học (10 câu), thang Likert 1–5.
2. Kiểm tra và chẩn đoán đầu vào: 15 câu trắc nghiệm, khảo sát phong cách học, thiết bị, thời gian tự học, chủ đề sức khỏe quan tâm. Hệ thống tự xếp mức **Nền tảng / Vận dụng / Mở rộng**.
3. Lộ trình 6 bài (chỉ lớp thực nghiệm). Mỗi bài gồm:
   - Khởi động bằng câu hỏi về sức khỏe sinh sản
   - Học liệu theo 3 mức (có thể chèn video)
   - Kiểm tra nhanh 5 câu, tự chấm, **tự điều chỉnh mức** theo kết quả
   - Bảng lựa chọn 6 nhiệm vụ và nộp sản phẩm bằng link
   - Nhật kí tự học
4. Hỏi đáp sức khỏe sinh sản **ẩn danh**.
5. Hồ sơ học tập cá nhân.
6. Kiểm tra cuối chủ đề (cùng 15 câu, đảo thứ tự) và khảo sát cuối kì.

Lớp đối chứng chỉ làm khảo sát và kiểm tra đầu/cuối để so sánh.

**Giáo viên – Quản trị**: các thẻ chia 3 nhóm — *Chuẩn bị* (Tài khoản học viên, Ngân hàng câu hỏi, Nội dung bài học, Cài đặt lớp học), *Theo dõi* (Tổng quan, Theo dõi bài học, Học viên, Sản phẩm, Nhật kí tự học, Hỏi đáp), *Kết quả* (Kết quả thực nghiệm, Ý kiến học viên, Xuất dữ liệu). Vào bằng thẻ "Giáo viên – Quản trị" ở trang đăng nhập, hoặc đường dẫn `.../#gv`; đăng nhập bằng tên đăng nhập và mật khẩu khai báo trong `Code.gs`)
- Tổng quan, phân bố mức học, tiến độ từng bài
- Bảng học viên (tô màu học viên cần hỗ trợ)
- **Kết quả thực nghiệm tự động:** trung bình, độ lệch chuẩn, t-test độc lập (kiểm chứng tương đương trước tác động, so sánh sau tác động), t-test phụ thuộc (trước – sau), mức ảnh hưởng SMD; tính cho kiến thức, hứng thú và tự học; điểm trung bình từng câu khảo sát
- Xem sản phẩm, nhật kí, ý kiến học viên; trả lời câu hỏi ẩn danh
- **Cài đặt lớp học:** mở từng bài ngay, đóng, hoặc mở từ một ngày; tạo lịch mỗi tuần 1 bài; bật giai đoạn cuối (kiểm tra cuối chủ đề + khảo sát cuối kì)
- **Theo dõi bài học:** dùng đầu giờ — số học viên đã xem học liệu, làm kiểm tra nhanh, nộp sản phẩm, viết nhật kí; danh sách chia nhóm theo mức; câu kiểm tra nhanh nhiều em làm sai; những điều học viên còn băn khoăn
- **Sản phẩm:** xếp loại (Tốt/Khá/Đạt/Cần hoàn thiện), chấm điểm, nhận xét; học viên xem nhận xét trong bài và hồ sơ học tập
- **Kết quả thực nghiệm** có thêm độ tin cậy thang đo (Cronbach's alpha, KR-20) và phân tích từng câu bài kiểm tra (độ khó, tỉ lệ đúng trước – sau)
- **Ngân hàng câu hỏi:** đăng tải, sửa bộ khảo sát hứng thú (HT), tự học (TH), bài kiểm tra đầu vào/cuối chủ đề và kiểm tra nhanh của 6 bài; dán cả bộ từ Word hoặc Excel; xem trước; khôi phục bộ mặc định; in toàn bộ ngân hàng câu hỏi (kèm đáp án) làm phụ lục
- **Nội dung bài học:** sửa tên bài, chủ đề sức khỏe, câu hỏi khởi động, mục tiêu, học liệu 3 mức, link video từng mức, tài liệu thêm, bảng nhiệm vụ của từng bài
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
- Lịch mở bài và giai đoạn cuối: điều chỉnh ở trang quản trị, thẻ **Cài đặt lớp học** (không cần sửa mã).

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

## Đăng tải câu hỏi và nội dung bài học

Thực hiện ở trang quản trị, thẻ **Ngân hàng câu hỏi** và **Nội dung bài học**. Nội dung lưu trong trang tính `NoiDung` của Google Sheets; học viên mở lại trang sẽ nhận bản mới nhất. Mục nào chưa đăng tải sẽ dùng nội dung mặc định có sẵn.

**Mẫu dán câu trắc nghiệm từ Word:**
```
Câu 1. Bào quan tổng hợp protein là
*A. Ribosome
B. Lysosome
C. Không bào
D. Trung thể
Giải thích: Ribosome lắp ráp amino acid thành protein.
```
Đánh dấu đáp án đúng bằng `*` trước chữ cái, hoặc thêm `(đúng)` cuối phương án, hoặc dòng `Đáp án: A`.

**Mẫu dán từ Excel** (7 cột): `Câu hỏi | A | B | C | D | Đáp án | Giải thích`.

**Khảo sát Likert:** mỗi dòng một câu.

Lưu ý: bộ khảo sát và bài kiểm tra đầu vào dùng chung cho đầu kì và cuối kì. Khi đã có học viên làm bài, trang sẽ cảnh báo; chỉ nên sửa lỗi chính tả để số liệu trước – sau còn so sánh được.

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
| NoiDung | Nội dung đăng tải từ trang quản trị (ngân hàng câu hỏi, bài học), dạng JSON — không sửa tay |
| TaiKhoan | Tài khoản học viên: MaHV, MatKhau, HoTen, Lop |
| DanhGia | Nhận xét, xếp loại, điểm sản phẩm do giáo viên ghi |
