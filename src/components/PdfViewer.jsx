import { useState, useEffect, useMemo, useRef } from 'react'
import { useApp } from '../context/AppContext'
import {
  Download,
  LayoutGrid,
  Lock,
  Minimize2,
} from './icons'

/**
 * Chuẩn hóa URL xem thử Google Drive / Google Docs / Sheets / Slides về dạng /preview
 */
export function formatGooglePreviewUrl(rawUrl = '') {
  let url = String(rawUrl).trim()
  if (!url || url === '#' || url === 'undefined') {
    return ''
  }

  if (url.includes('drive.google.com') || url.includes('docs.google.com')) {
    // 1. Chuyển đổi các link chứa query param id=ID (dạng /open?id=ID hay /uc?id=ID)
    if (url.includes('id=')) {
      const match = url.match(/id=([a-zA-Z0-9_-]+)/)
      if (match && match[1]) {
        return `https://drive.google.com/file/d/${match[1]}/preview`
      }
    }

    // 2. Chuyển /edit, /view hoặc tham số query ở cuối thành /preview
    url = url.replace(/\/(edit|view)(\?.*)?$/, '/preview')

    // 3. Đảm bảo các link chứa ID file/doc có đuôi /preview
    if (url.includes('/file/d/') && !url.includes('/preview')) {
      url = url.replace(/(\/file\/d\/[^/?#]+)(\/.*)?$/, '$1/preview')
    } else if (url.includes('/document/d/') && !url.includes('/preview')) {
      url = url.replace(/(\/document\/d\/[^/?#]+)(\/.*)?$/, '$1/preview')
    } else if (url.includes('/spreadsheets/d/') && !url.includes('/preview')) {
      url = url.replace(/(\/spreadsheets\/d\/[^/?#]+)(\/.*)?$/, '$1/preview')
    } else if (url.includes('/presentation/d/') && !url.includes('/preview')) {
      url = url.replace(/(\/presentation\/d\/[^/?#]+)(\/.*)?$/, '$1/preview')
    }
    return url
  }

  // Nếu là URL HTTP/HTTPS trực tiếp khác -> Nhúng qua Google Docs Viewer iframe
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`
  }

  return url
}

/**
 * Component PdfViewer nhúng Google Viewer qua Iframe:
 * - Tự động chuyển link về dạng /preview
 * - Hỗ trợ Chế độ mở rộng (Expanded View) khi bấm nút 4 ô nhỏ (LayoutGrid)
 * - Đóng chế độ mở rộng bằng phím ESC hoặc click bên ngoài
 */
export default function PdfViewer({
  file,
  title = 'Tài liệu',
  docType = 'Tài liệu',
  isGated = true,
  quickDownloadMode = false,
  onQuickDownload = null,
  onOpenAuth,
  onDownload,
}) {
  const iframeRef = useRef(null)
  const { user } = useApp()
  const [isExpanded, setIsExpanded] = useState(false)

  // Lắng nghe phím ESC để đóng chế độ mở rộng
  useEffect(() => {
    if (!isExpanded) return undefined

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.code === 'Escape') {
        setIsExpanded(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isExpanded])

  const formattedGoogleUrl = useMemo(() => {
    return formatGooglePreviewUrl(file)
  }, [file])

  if (!formattedGoogleUrl) {
    return (
      <div className="pdf-viewer-root">
        <div className="pdf-error-box" style={{ padding: '2.5rem 1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>⚠️</div>
          <h3 style={{ fontSize: '1.15rem', color: '#1e293b', marginBottom: '0.5rem', fontWeight: 600 }}>
            Tài liệu không khả dụng. Vui lòng liên hệ quản trị viên.
          </h3>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            Liên kết xem thử của tài liệu này hiện chưa sẵn sàng hoặc đang được cập nhật.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="pdf-viewer-root">
      <div className="office-viewer-wrapper">
        <div className="office-header-bar">
          <div className="office-header-left">
            <span
              className="chip doc-category-chip"
              style={{
                background: isGated ? '#fff7ed' : '#eaf2fb',
                color: isGated ? '#c2410c' : '#004aad',
              }}
            >
              {isGated ? 'Xem thử (3 trang)' : 'Bản đầy đủ'}
            </span>
            <span className="office-header-title" title={title}>{title}</span>
          </div>

          <div className="office-header-right" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {/* Nút Mở rộng (icon có 4 ô nhỏ) */}
            <button
              type="button"
              className="office-header-action"
              onClick={() => setIsExpanded(true)}
              title="Chế độ xem mở rộng"
            >
              <LayoutGrid size={15} />
              <span>Mở rộng</span>
            </button>

          </div>
        </div>

        <div className="office-iframe-box" style={{ position: 'relative' }}>
          <iframe
            ref={iframeRef}
            title={`Xem thử Google ${title}`}
            src={formattedGoogleUrl}
            className="office-iframe"
            loading="lazy"
            allow="autoplay; fullscreen"
            allowFullScreen
          />

          {/* Khi CHƯA ĐĂNG NHẬP: Overlay khóa 3 trang xem thử */}
          {isGated && (
            <div
              className="google-popout-overlay"
              title={quickDownloadMode ? 'Tải xuống nhanh bản đầy đủ' : 'Đăng nhập để xem đầy đủ'}
              onClick={(e) => {
                e.stopPropagation()
                if (quickDownloadMode && onQuickDownload) {
                  onQuickDownload()
                } else {
                  onOpenAuth?.('login')
                }
              }}
            >
              <Lock size={13} />
              <span>Xem thử 3 trang</span>
            </div>
          )}
        </div>

        {/* Thanh bên dưới khung xem */}
        {isGated ? (
          quickDownloadMode && onQuickDownload ? (
            <div
              className="office-gated-bar"
              style={{
                background: '#FFF7ED',
                borderTop: '2px solid #FDBA74',
                padding: '1.1rem 1rem',
                gap: '0.9rem',
                flexWrap: 'wrap',
              }}
            >
              <div className="office-gated-text" style={{ color: '#7C2D12', flex: '1 1 260px' }}>
                <Download size={20} style={{ color: '#EA580C', flexShrink: 0 }} />
                <span>
                  Bạn đang xem thử 3 trang đầu. Bấm nút bên dưới để{' '}
                  <strong>tải xuống nhanh trọn bộ 14 trang + Hình nền 4K + Lịch tự nhắc 48 mốc</strong>{' '}
                  (miễn phí, không cần tạo mật khẩu).
                </span>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={onQuickDownload}
                style={{
                  padding: '0.85rem 1.25rem',
                  fontSize: '0.98rem',
                  fontWeight: 800,
                  lineHeight: 1.35,
                  whiteSpace: 'normal',
                  textAlign: 'center',
                  maxWidth: '100%',
                  boxSizing: 'border-box',
                  background: 'linear-gradient(90deg, #F37021 0%, #EA580C 100%)',
                  borderColor: '#EA580C',
                  color: '#ffffff',
                  boxShadow: '0 6px 18px rgba(243, 112, 33, 0.35)',
                  borderRadius: '10px',
                }}
              >
                <Download size={18} style={{ flexShrink: 0 }} /> Tải xuống nhanh bản đầy đủ (Miễn phí)
              </button>
            </div>
          ) : (
            <div className="office-gated-bar">
              <div className="office-gated-text">
                <Lock size={18} />
                <span>
                  Bạn đang xem bản xem thử 3 trang. <strong>Đăng nhập hoặc đăng ký</strong> tài khoản miễn phí để xem bản đầy đủ và tải file gốc.
                </span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onOpenAuth?.('login')}
              >
                Đăng nhập để mở bản đầy đủ
              </button>
            </div>
          )
        ) : (
          onDownload && (
            <div className="office-download-bar">
              <span>Bạn đang xem bản đầy đủ online. Có thể tải file gốc về máy.</span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onDownload}
              >
                <Download size={16} /> Tải file gốc ({docType || 'Biểu mẫu'})
              </button>
            </div>
          )
        )}
      </div>

      {/* CHẾ ĐỘ MỞ RỘNG (EXPANDED VIEW MODAL) */}
      {isExpanded && (
        <div
          className="office-viewer-expanded-overlay"
          onClick={() => setIsExpanded(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="office-viewer-expanded-container"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pdf-expanded-toolbar">
              <div className="pdf-expanded-toolbar-left">
                <span className="chip doc-category-chip" style={{ background: '#eaf2fb', color: '#004aad' }}>
                  {isGated ? 'Xem thử' : 'Bản đầy đủ'}
                </span>
                <h3 className="pdf-expanded-title">{title}</h3>
              </div>

              <div className="pdf-expanded-toolbar-right">
                {/* Nút Tải xuống (Hiển thị nếu có handler) */}
                {onDownload && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm pdf-toolbar-btn"
                    onClick={onDownload}
                    title="Tải file gốc"
                  >
                    <Download size={15} />
                    <span>Tải xuống</span>
                  </button>
                )}

                {/* 3. Nút Thu nhỏ / Đóng chế độ mở rộng */}
                <button
                  type="button"
                  className="pdf-expanded-close-btn"
                  onClick={() => setIsExpanded(false)}
                  title="Đóng chế độ mở rộng"
                  aria-label="Đóng mở rộng"
                >
                  <Minimize2 size={18} />
                </button>
              </div>
            </div>

            <div className="pdf-expanded-iframe-box">
              <iframe
                title={`Xem mở rộng Google ${title}`}
                src={formattedGoogleUrl}
                className="office-iframe"
                allow="autoplay; fullscreen"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
