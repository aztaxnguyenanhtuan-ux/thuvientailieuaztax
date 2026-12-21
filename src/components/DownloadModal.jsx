import { useEffect, useState } from 'react'
import { POSITIONS } from '../data/constants'
import { useApp } from '../context/AppContext'
import { Download, X } from './icons'

const CALENDAR_2027_IDS = new Set([
  'lich-tuan-thu-thue-ke-toan-2027',
  'lich-dong-bhxh-bao-cao-lao-dong-2027',
])

const CALENDAR_2027_GIFTS = {
  pdfFallbackUrl:
    'https://drive.google.com/uc?export=download&id=1RR-WyotLsKHlnXc1UJySQaztLDxoNwfb',
  wallpaperUrl:
    'https://drive.google.com/uc?export=download&id=1Be_QBd_9UHMtpIfXfUhmP2dXtpdsgEx2',
  googleCalendarUrl:
    'https://calendar.google.com/calendar/r?cid=fd3aa5b9f152f07d7dae1f47230be4f3f1df6d454a159980204df352bab26038%40group.calendar.google.com',
  appleCalendarUrl:
    'webcal://calendar.google.com/calendar/ical/fd3aa5b9f152f07d7dae1f47230be4f3f1df6d454a159980204df352bab26038%40group.calendar.google.com/public/basic.ics',
}

function getCampaignSource() {
  try {
    const params = new URLSearchParams(window.location.search)
    const raw = (params.get('src') || params.get('utm_source') || '').trim().toLowerCase()
    if (raw) {
      sessionStorage.setItem('aztax_campaign_src', raw)
      return raw
    }
    return sessionStorage.getItem('aztax_campaign_src') || ''
  } catch {
    return ''
  }
}

function trackGiftEvent(eventName, docId) {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', eventName, {
        document_id: docId || 'lich-2027',
        campaign_source: getCampaignSource() || 'direct',
      })
    }
  } catch {
    // ignore analytics errors
  }
}

const empty = {
  fullName: '',
  email: '',
  phone: '',
  position: '',
  company: '',
  needConsult: false,
}

export default function DownloadModal() {
  const { downloadDoc, setDownloadDoc, submitDownloadLead, recordLoggedInDownload, user, trackDownload } = useApp()
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const [loggedInRecorded, setLoggedInRecorded] = useState(false)

  useEffect(() => {
    if (!downloadDoc) {
      setDownloaded(false)
      return undefined
    }
    if (user) {
      setForm({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        position: user.position || '',
        company: user.company || '',
        needConsult: false,
      })
    } else {
      setForm(empty)
    }
    setErrors({})
    setDownloaded(false)
    setLoggedInRecorded(false)
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [downloadDoc, user])

  if (!downloadDoc) return null

  const isCalendar2027 = CALENDAR_2027_IDS.has(downloadDoc.id)
  const isHrDoc =
    downloadDoc.id === 'lich-dong-bhxh-bao-cao-lao-dong-2027' ||
    /nhân sự|nhan-su|bhxh/i.test(`${downloadDoc.category || ''} ${downloadDoc.title || ''}`)

  const consultLabel = isHrDoc
    ? 'Tôi quan tâm dịch vụ BHXH / Tính lương Payroll 2027 (nhận báo giá & tư vấn)'
    : 'Tôi quan tâm dịch vụ BCTC / Quyết toán thuế 2026 (nhận báo giá & tư vấn)'

  const validate = () => {
    const e = {}
    if (!form.fullName.trim()) e.fullName = 'Vui lòng nhập họ và tên'
    if (!form.email.trim()) e.email = 'Vui lòng nhập email công ty'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = 'Email không hợp lệ'
    const phoneDigits = form.phone.replace(/[\s.\-()+]/g, '')
    if (!phoneDigits) e.phone = 'Vui lòng nhập số điện thoại / Zalo'
    else if (!/^\d{9,12}$/.test(phoneDigits))
      e.phone = 'Số điện thoại không hợp lệ (9–12 chữ số)'
    if (!form.position) e.position = 'Vui lòng chọn chức vụ'
    if (!form.company.trim()) e.company = 'Vui lòng nhập tên công ty'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSubmit = (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    const src = getCampaignSource()
    const srcLabel = src === 'fanpage' ? 'Fanpage' : src === 'group' ? 'Group' : src
    const srcTag = srcLabel ? ` [Nguồn: ${srcLabel}]` : ''
    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      position: form.position,
      company: `${form.company.trim()}${srcTag}`,
      need: form.needConsult ? consultLabel : '',
    }
    setTimeout(() => {
      submitDownloadLead(payload)
      setSubmitting(false)
    }, 450)
  }

  const ensureLoggedInLeadRecorded = () => {
    if (user && !loggedInRecorded && downloadDoc) {
      setLoggedInRecorded(true)
      recordLoggedInDownload(downloadDoc)
    }
  }

  const handleDirectDownload = () => {
    setDownloaded(true)
    ensureLoggedInLeadRecorded()
    if (downloadDoc?.id) {
      trackDownload(downloadDoc.id, downloadDoc.downloads_count)
    }
    if (!isCalendar2027) {
      // Tự động đóng popup sau 2 giây với tài liệu đơn lẻ
      setTimeout(() => {
        setDownloadDoc(null)
      }, 2000)
    }
  }

  const downloadUrl =
    downloadDoc.direct_download_url && downloadDoc.direct_download_url !== '#'
      ? downloadDoc.direct_download_url
      : null

  return (
    <div className="modal-overlay" onClick={() => setDownloadDoc(null)} role="presentation">
      <div
        className="modal-panel download-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="download-modal-title"
      >
        <button
          type="button"
          className="modal-close"
          onClick={() => setDownloadDoc(null)}
          aria-label="Đóng"
        >
          <X size={20} />
        </button>

        {!downloadDoc.unlocked ? (
          <>
            <div className="modal-head">
              <span className="eyebrow">Nhận tài liệu miễn phí</span>
              <h2 id="download-modal-title">Nhận ngay tài liệu</h2>
              <p className="modal-doc-name">{downloadDoc.title}</p>
              <p className="muted">
                Điền thông tin để nhận tài liệu – miễn phí hoàn toàn
              </p>
            </div>

            <form className="lead-form" onSubmit={onSubmit} noValidate>
              <label>
                <span className="field-label">
                  Họ và tên<span className="req">*</span>
                </span>
                <input
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Nguyễn Văn A"
                />
                {errors.fullName && <em className="field-error">{errors.fullName}</em>}
              </label>

              <label>
                <span className="field-label">
                  Email công ty nhận tài liệu<span className="req">*</span>
                </span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@company.com"
                />
                {errors.email && <em className="field-error">{errors.email}</em>}
              </label>

              <label>
                <span className="field-label">
                  Chức vụ<span className="req">*</span>
                </span>
                <select
                  value={form.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                >
                  <option value="">— Chọn chức vụ —</option>
                  {POSITIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                {errors.position && <em className="field-error">{errors.position}</em>}
              </label>

              <label>
                <span className="field-label">
                  Tên công ty<span className="req">*</span>
                </span>
                <input
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  placeholder="Công ty TNHH ..."
                />
                {errors.company && <em className="field-error">{errors.company}</em>}
              </label>

              <label>
                <span className="field-label">
                  Số điện thoại / Zalo<span className="req">*</span>
                </span>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="09xx xxx xxx"
                />
                {errors.phone && <em className="field-error">{errors.phone}</em>}
              </label>

              <label className="lead-consult-check">
                <input
                  type="checkbox"
                  checked={form.needConsult}
                  onChange={(e) => setForm({ ...form, needConsult: e.target.checked })}
                />
                <span>{consultLabel}</span>
              </label>

              <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                {submitting ? 'Đang xử lý...' : 'Nhận tài liệu ngay'}
              </button>
            </form>
          </>
        ) : isCalendar2027 ? (
          <div
            className="download-success calendar-gift-bundle"
            style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box', overflow: 'hidden' }}
          >
            <div className="success-icon">✓</div>
            <h2>Trọn bộ quà Lịch 2027 đã sẵn sàng!</h2>
            <p className="muted">
              Bạn hãy tải đủ 3 món bên dưới để không bỏ lỡ bất kỳ hạn nộp nào trong năm 2027.
            </p>

            <div
              className="gift-list"
              style={{
                width: '100%',
                maxWidth: '100%',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.7rem',
              }}
            >
              <a
                className="btn btn-primary btn-block gift-btn"
                href={downloadUrl || CALENDAR_2027_GIFTS.pdfFallbackUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  trackGiftEvent('tai_pdf_lich_2027', downloadDoc?.id)
                  handleDirectDownload()
                }}
                style={{
                  width: '100%',
                  maxWidth: '100%',
                  boxSizing: 'border-box',
                  whiteSpace: 'normal',
                  textAlign: 'center',
                  lineHeight: 1.35,
                  padding: '0.82rem 0.9rem',
                  fontSize: '0.92rem',
                }}
              >
                <Download size={17} style={{ flexShrink: 0 }} />
                <span>1. Tải Lịch Tuân Thủ 2027 (PDF 14 trang)</span>
              </a>

              <a
                className="btn btn-outline btn-block gift-btn"
                href={CALENDAR_2027_GIFTS.wallpaperUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  trackGiftEvent('tai_hinh_nen_4k_2027', downloadDoc?.id)
                  ensureLoggedInLeadRecorded()
                }}
                style={{
                  width: '100%',
                  maxWidth: '100%',
                  boxSizing: 'border-box',
                  whiteSpace: 'normal',
                  textAlign: 'center',
                  lineHeight: 1.35,
                  padding: '0.82rem 0.9rem',
                  fontSize: '0.92rem',
                }}
              >
                <Download size={17} style={{ flexShrink: 0 }} />
                <span>2. Tải Hình nền máy tính Tháng 01/2027 (4K)</span>
              </a>

              <div
                className="gift-cal-box"
                style={{
                  width: '100%',
                  maxWidth: '100%',
                  boxSizing: 'border-box',
                  padding: '0.9rem 0.75rem',
                }}
              >
                <div
                  className="gift-cal-title"
                  style={{ whiteSpace: 'normal', lineHeight: 1.35, fontSize: '0.92rem' }}
                >
                  3. Đồng bộ nhắc hạn tự động vào điện thoại (1 chạm)
                </div>
                <div
                  className="gift-cal-actions"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: '0.55rem',
                    width: '100%',
                  }}
                >
                  <a
                    className="btn btn-outline gift-cal-btn"
                    href={CALENDAR_2027_GIFTS.googleCalendarUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => {
                      trackGiftEvent('cai_lich_android_2027', downloadDoc?.id)
                      ensureLoggedInLeadRecorded()
                    }}
                    style={{
                      width: '100%',
                      minWidth: 0,
                      boxSizing: 'border-box',
                      whiteSpace: 'normal',
                      textAlign: 'center',
                      lineHeight: 1.25,
                      padding: '0.7rem 0.45rem',
                      fontSize: '0.85rem',
                    }}
                  >
                    📅 Android / Máy tính
                  </a>
                  <a
                    className="btn btn-outline gift-cal-btn"
                    href={CALENDAR_2027_GIFTS.appleCalendarUrl}
                    onClick={() => {
                      trackGiftEvent('cai_lich_iphone_2027', downloadDoc?.id)
                      ensureLoggedInLeadRecorded()
                    }}
                    style={{
                      width: '100%',
                      minWidth: 0,
                      boxSizing: 'border-box',
                      whiteSpace: 'normal',
                      textAlign: 'center',
                      lineHeight: 1.25,
                      padding: '0.7rem 0.45rem',
                      fontSize: '0.85rem',
                    }}
                  >
                    🍎 iPhone / Mac
                  </a>
                </div>
                <p
                  className="gift-cal-note"
                  style={{ whiteSpace: 'normal', lineHeight: 1.4, fontSize: '0.8rem', marginTop: '0.6rem' }}
                >
                  Android: mở trình duyệt → bấm <strong>Thêm</strong>, lịch tự đồng bộ vào App sau vài giây.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="download-success">
            <div className="success-icon">✓</div>
            <h2>{downloaded ? 'Tài liệu đã được tải xuống thành công!' : 'Sẵn sàng tải xuống!'}</h2>
            <p>
              {downloaded
                ? 'Cửa sổ sẽ tự động đóng sau 2 giây...'
                : 'Bấm nút bên dưới để tải trực tiếp file gốc về máy.'}
            </p>
            <p className="modal-doc-name">{downloadDoc.title}</p>
            {downloadUrl ? (
              <a
                className="btn btn-primary btn-lg btn-block"
                href={downloadUrl}
                target="_blank"
                rel="noreferrer"
                onClick={handleDirectDownload}
              >
                <Download size={18} />
                {downloaded ? 'Đang tải về máy...' : 'Tải xuống trực tiếp'}
              </a>
            ) : (
              <div className="coming-soon-box">
                <strong>COMING SOON</strong>
                <p>TÀI LIỆU ĐANG ĐƯỢC CẬP NHẬT</p>
                <span>
                  AZTAX đang hoàn thiện nội dung để gửi đến bạn phiên bản mới
                  nhất và đầy đủ nhất.
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
