import React, { useState, useEffect } from 'react'
import { adminAPI } from '../api'
import { Users, CheckCircle, XCircle, Image, ChevronLeft, ChevronRight, Eye } from 'lucide-react'
import dayjs from 'dayjs'

export default function AdminPage() {
  const [date, setDate] = useState(dayjs().format('YYYY-MM-DD'))
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [viewingScreenshots, setViewingScreenshots] = useState(null)
  const [screenshotList, setScreenshotList] = useState([])
  const [screenshotLoading, setScreenshotLoading] = useState(false)

  useEffect(() => {
    loadSummary()
  }, [date])

  const loadSummary = async () => {
    setLoading(true)
    try {
      const { data } = await adminAPI.getDailySummary(date)
      setSummary(data)
    } catch (err) {
      console.error('获取概览失败', err)
    } finally {
      setLoading(false)
    }
  }

  const viewScreenshots = async (checkinId, userName) => {
    if (!checkinId) return
    setScreenshotLoading(true)
    setViewingScreenshots(userName)
    try {
      const { data } = await adminAPI.getScreenshots(checkinId)
      setScreenshotList(data.screenshots)
    } catch (err) {
      console.error('获取截图失败', err)
    } finally {
      setScreenshotLoading(false)
    }
  }

  const changeDate = (offset) => {
    setDate(dayjs(date).add(offset, 'day').format('YYYY-MM-DD'))
  }

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      {/* 日期选择 */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <button
            onClick={() => changeDate(-1)}
            className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft size={20} className="text-gray-600" />
          </button>
          <div className="text-center">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="text-lg font-semibold text-gray-800 bg-transparent border-none outline-none text-center cursor-pointer"
            />
          </div>
          <button
            onClick={() => changeDate(1)}
            className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center hover:bg-gray-100 transition-colors"
          >
            <ChevronRight size={20} className="text-gray-600" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">
          <span className="w-6 h-6 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin inline-block" />
        </div>
      ) : summary && (
        <>
          {/* 统计卡片 */}
          <div className="grid grid-cols-3 gap-3">
            <StatCard label="总人数" value={summary.total_employees} color="blue" icon={<Users size={18} />} />
            <StatCard label="已打卡" value={summary.checked_in} color="green" icon={<CheckCircle size={18} />} />
            <StatCard label="未打卡" value={summary.not_checked_in} color="red" icon={<XCircle size={18} />} />
          </div>

          {/* 员工列表 */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <h3 className="font-medium text-gray-700">员工详情</h3>
            </div>
            <div className="divide-y divide-gray-50">
              {summary.details.map((emp) => (
                <div key={emp.id} className="px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      emp.checkin_id ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                    }`}>
                      {emp.name[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{emp.name}</p>
                      <p className="text-xs text-gray-400">
                        {emp.checkin_id
                          ? `${emp.checkin_time?.split(' ')[1]?.slice(0, 5)} 打卡`
                          : '未打卡'
                        }
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {emp.screenshot_count > 0 && (
                      <button
                        onClick={() => viewScreenshots(emp.checkin_id, emp.name)}
                        className="flex items-center gap-1 text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors"
                      >
                        <Eye size={12} />
                        {emp.screenshot_count} 张
                      </button>
                    )}
                    {emp.checkin_id ? (
                      <CheckCircle size={16} className="text-green-500" />
                    ) : (
                      <XCircle size={16} className="text-gray-300" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 截图查看弹窗 */}
      {viewingScreenshots && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center" onClick={() => setViewingScreenshots(null)}>
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md max-h-[80vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white px-4 py-3 border-b border-gray-100 flex items-center justify-between rounded-t-2xl">
              <h3 className="font-medium text-gray-800">{viewingScreenshots} 的截图</h3>
              <button
                onClick={() => setViewingScreenshots(null)}
                className="text-gray-400 hover:text-gray-600 text-sm"
              >
                关闭
              </button>
            </div>
            <div className="p-4">
              {screenshotLoading ? (
                <div className="text-center py-8 text-gray-400">
                  <span className="w-6 h-6 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin inline-block" />
                </div>
              ) : screenshotList.length === 0 ? (
                <p className="text-center text-gray-400 py-8">暂无截图</p>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {screenshotList.map((s) => (
                    <div key={s.id} className="aspect-square rounded-xl overflow-hidden bg-gray-100">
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
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, color, icon }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    red: 'bg-red-50 text-red-600',
  }

  return (
    <div className="bg-white rounded-xl p-3 shadow-sm text-center">
      <div className={`w-8 h-8 rounded-lg ${colors[color]} flex items-center justify-center mx-auto mb-2`}>
        {icon}
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-xs text-gray-400 mt-1">{label}</p>
    </div>
  )
}
