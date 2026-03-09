import React, { useState, useEffect } from 'react'
import { checkinAPI } from '../api'
import { Calendar, Image, ChevronRight, ChevronDown } from 'lucide-react'

export default function HistoryPage() {
  const [checkins, setCheckins] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [expandedDate, setExpandedDate] = useState(null)
  const [screenshots, setScreenshots] = useState({})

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
      console.error('获取历史记录失败', err)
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
        console.error('获取截图失败', err)
      }
    }
  }

  const totalPages = Math.ceil(total / 20)

  return (
    <div className="p-4 max-w-lg mx-auto">
      <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <Calendar size={20} />
        打卡记录
      </h2>

      {loading ? (
        <div className="text-center py-12 text-gray-400">
          <span className="w-6 h-6 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin inline-block" />
          <p className="mt-2 text-sm">加载中...</p>
        </div>
      ) : checkins.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <Calendar size={48} className="mx-auto mb-3 opacity-50" />
          <p>暂无打卡记录</p>
        </div>
      ) : (
        <div className="space-y-2">
          {checkins.map((c) => (
            <div key={c.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
              <button
                onClick={() => toggleDate(c.date)}
                className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                    <Calendar size={18} className="text-blue-500" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-gray-800">{c.date}</p>
                    <p className="text-xs text-gray-400">
                      {c.checkin_time?.split(' ')[1]?.slice(0, 5)} 打卡
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {c.screenshot_count > 0 && (
                    <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full flex items-center gap-1">
                      <Image size={12} />
                      {c.screenshot_count}
                    </span>
                  )}
                  {expandedDate === c.date ? (
                    <ChevronDown size={16} className="text-gray-400" />
                  ) : (
                    <ChevronRight size={16} className="text-gray-400" />
                  )}
                </div>
              </button>

              {expandedDate === c.date && screenshots[c.date] && (
                <div className="px-4 pb-4">
                  {screenshots[c.date].length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-3">暂无截图</p>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      {screenshots[c.date].map((s) => (
                        <div key={s.id} className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                          <img
                            src={`/uploads/${s.filename}`}
                            alt={s.original_name}
                            className="w-full h-full object-cover cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() => window.open(`/uploads/${s.filename}`, '_blank')}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 分页 */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 text-sm bg-white rounded-lg shadow-sm disabled:opacity-50"
          >
            上一页
          </button>
          <span className="px-4 py-2 text-sm text-gray-500">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 text-sm bg-white rounded-lg shadow-sm disabled:opacity-50"
          >
            下一页
          </button>
        </div>
      )}
    </div>
  )
}
