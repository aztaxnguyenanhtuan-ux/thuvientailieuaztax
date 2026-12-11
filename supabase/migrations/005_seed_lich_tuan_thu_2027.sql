-- ============================================================
-- Thêm 2 trang tài liệu chiến dịch Lịch Tuân Thủ Doanh Nghiệp 2027
-- Link A (Group Kế toán): /tai-lieu/lich-tuan-thu-thue-ke-toan-2027
-- Link B (Group BHXH):    /tai-lieu/lich-dong-bhxh-bao-cao-lao-dong-2027
-- Chạy 1 lần trong: Supabase Dashboard -> SQL Editor -> New query -> Run
-- ============================================================

insert into public.documents (
  id,
  type,
  category,
  tags,
  title,
  description,
  icon,
  view_preview_url,
  direct_download_url,
  year,
  featured,
  popular,
  priority,
  created_at
) values
(
  'lich-tuan-thu-thue-ke-toan-2027',
  'PDF',
  'Kế toán - Thuế',
  array['Hot', 'Mới', '2027'],
  'Bộ Lịch Tuân Thủ Doanh Nghiệp 2027 (Thuế – Kế toán – FDI) + Lịch Tự Nhắc Điện Thoại',
  'Tổng hợp đầy đủ lịch nộp tờ khai Thuế GTGT, TNCN, tạm nộp TNDN, BCTC & Quyết toán thuế 2026–2027, lịch đóng BHXH/KPCĐ 12 tháng, báo cáo FDI, 5 mốc PCCC/ATLĐ & 13 ngày nghỉ lễ chính thức 2027 (kèm Lịch Âm). Tặng kèm Hình nền máy tính Tháng 01/2027 và Link 1 chạm tự động nhắc hạn trên điện thoại.',
  'calendar',
  'https://drive.google.com/file/d/1RR-WyotLsKHlnXc1UJySQaztLDxoNwfb/preview',
  'https://drive.google.com/uc?export=download&id=1RR-WyotLsKHlnXc1UJySQaztLDxoNwfb',
  2027,
  true,
  true,
  1,
  current_date
),
(
  'lich-dong-bhxh-bao-cao-lao-dong-2027',
  'PDF',
  'Nhân sự',
  array['Hot', 'Mới', '2027'],
  'Lịch Đóng BHXH, Kinh Phí Công Đoàn & Báo Cáo Lao Động – PCCC – ATLĐ 2027 (Tự Nhắc Hạn)',
  'Trọn bộ lịch tuân thủ dành riêng cho HR / C&B / Kế toán tiền lương năm 2027: đủ 12 kỳ đóng BHXH – BHYT – BHTN & Kinh phí công đoàn, lịch nộp báo cáo sử dụng lao động, tai nạn lao động, y tế lao động, PCCC & ATLĐ/Quan trắc môi trường, cùng 13 ngày nghỉ lễ 2027 (kèm Lịch Âm). Tặng kèm Hình nền Tháng 01/2027 và Lịch tự nhắc 1 chạm trên điện thoại.',
  'calendar',
  'https://drive.google.com/file/d/1RR-WyotLsKHlnXc1UJySQaztLDxoNwfb/preview',
  'https://drive.google.com/uc?export=download&id=1RR-WyotLsKHlnXc1UJySQaztLDxoNwfb',
  2027,
  true,
  true,
  2,
  current_date
)
on conflict (id) do update set
  category = excluded.category,
  tags = excluded.tags,
  title = excluded.title,
  description = excluded.description,
  view_preview_url = excluded.view_preview_url,
  direct_download_url = excluded.direct_download_url,
  year = excluded.year,
  featured = excluded.featured,
  popular = excluded.popular,
  priority = excluded.priority;
