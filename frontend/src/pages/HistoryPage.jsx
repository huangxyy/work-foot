import React, { useState, useEffect } from 'react'
import { checkinAPI } from '../api'
import { Calendar, Image, ChevronRight, ChevronDown, FileText, Inbox } from 'lucide-react'
import Lightbox from '../components/Lightbox'

export default function HistoryPage() {
  const [checkins, setCheckins] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [expandedDate, setExpandedDate] = useState(null)
  const [screenshots, setScreenshots] = useState({})
  const [lightbox, setLightbox] = useState(null)

  useEffect(() => {
    loadHistory()
  }, [page])

  const loadHistory = async () => {
    setLoading(true)
    try {
      const { data } = await checkinAPI.getHistory(page)
      setCheckins(data.checkins)
      setTotal(data.total)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const toggleDate = async (date) => {
    if (expandedDate === date) {
      setExpandedDate(null)
      return
    }
    setExpandedDate(date)
    if (!screenshots[date]) {
      try {
        const { data } = await checkinAPI.getScreenshots(date)
        setScreenshots((prev) => ({ ...prev, [date]: data.screenshots }))
      } catch (err) {
        console.error(err)
      }
    }
  }

  const totalPages = Math.ceil(total / 20)

  return (
    <div className="p-4 max-w-lg mx-auto">
      <h2 className="text-[15px] font-semibold text-slate-700 mb-4 flex items-center gap-2">
        <Calendar size={18} className="text-[var(--primary)]" />
        打卡记录
      </h2>

      {loading ? (
        <div className="text-center py-16 text-slate-400">
          <span className="w-6 h-6 border-2 border-slate-200 border-t-[var(--primary)] rounded-full animate-spin inline-block" />
          <p className="mt-3 text-sm">加载中...</p>
        </div>
      ) : checkins.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Inbox size={48} className="mx-auto mb-3 opacity-40" />
          <p className="text-sm">暂无打卡记录</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {checkins.map((c, idx) => (
            <div key={c.id}
              className="bg-white rounded-2xl overflow-hidden animate-slide-up"
              style={{ boxShadow: 'var(--shadow-sm)', animationDelay: `${idx * 0.05}s`, animationFillMode: 'both' }}
            >
              <button
                onClick={() => toggleDate(c.date)}
                className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[var(--primary-light)] rounded-xl flex items-center justify-center">
                    <Calendar size={16} className="text-[var(--primary)]" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-semibold text-slate-700">{c.date}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {c.checkin_time?.split(' ')[1]?.slice(0, 5)} 打卡
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {c.screenshot_count > 0 && (
                    <span className="text-[11px] bg-[var(--primary-light)] text-[var(--primary)] px-2 py-1 rounded-lg flex items-center gap-1 font-medium">
                      <Image size={11} />
                      {c.screenshot_count}
                    </span>
                  )}
                  {expandedDate === c.date ? (
                    <ChevronDown size={15} className="text-slate-300" />
                  ) : (
                    <ChevronRight size={15} className="text-slate-300" />
                  )}
                </div>
              </button>

              {expandedDate === c.date && (
                <div className="px-4 pb-4 border-t border-slate-100 animate-slide-up">
                  {/* Task description */}
                  {c.task_desc && (
                    <div className="mt-3 p-3 bg-slate-50 rounded-xl flex gap-2">
                      <FileText size={14} className="text-[var(--primary)] mt-0.5 flex-shrink-0" />
                      <p className="text-[13px] text-slate-600 leading-relaxed">{c.task_desc}</p>
                    </div>
                  )}

                  {/* Screenshots */}
                  {screenshots[c.date] ? (
                    screenshots[c.date].length === 0 ? (
                      <p className="text-[13px] text-slate-400 text-center py-4">暂无截图</p>
                    ) : (
                      <div className="grid grid-cols-3 gap-2 mt-3">
                        {screenshots[c.date].map((s, i) => (
                          <div key={s.id} className="aspect-square rounded-xl overflow-hidden bg-slate-100">
                            <img
                              src={`/uploads/${s.filename}`}
                              alt={s.original_name}
                              className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform duration-200"
                              onClick={() => setLightbox({
                                images: screenshots[c.date].map(x => `/uploads/${x.filename}`),
                                index: i
                              })}
                            />
                          </div>
                        ))}
                      </div>
                    )
                  ) : (
                    <div className="text-center py-4">
                      <span className="w-5 h-5 border-2 border-slate-200 border-t-[var(--primary)] rounded-full animate-spin inline-block" />
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-3 mt-5">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 text-sm bg-white rounded-xl disabled:opacity-40 font-medium text-slate-600 transition-all active:scale-95"
            style={{ boxShadow: 'var(--shadow-sm)' }}
          >
            上一页
          </button>
          <span className="text-sm text-slate-400 font-medium">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 text-sm bg-white rounded-xl disabled:opacity-40 font-medium text-slate-600 transition-all active:scale-95"
            style={{ boxShadow: 'var(--shadow-sm)' }}
          >
            下一页
          </button>
        </div>
      )}

      {lightbox && (
        <Lightbox images={lightbox.images} currentIndex={lightbox.index} onClose={() => setLightbox(null)} />
      )}
    </div>
  )
}
