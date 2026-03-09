import React, { useState, useEffect, useRef } from 'react'
import { checkinAPI } from '../api'
import { CheckCircle2, Upload, X, Clock, ImagePlus, FileText, Flame, CalendarDays, Trash2 } from 'lucide-react'
import dayjs from 'dayjs'
import Toast from '../components/Toast'
import Lightbox from '../components/Lightbox'

export default function CheckinPage() {
  const [todayStatus, setTodayStatus] = useState(null)
  const [screenshots, setScreenshots] = useState([])
  const [selectedFiles, setSelectedFiles] = useState([])
  const [previews, setPreviews] = useState([])
  const [uploading, setUploading] = useState(false)
  const [punching, setPunching] = useState(false)
  const [toast, setToast] = useState({ msg: '', type: 'success' })
  const [taskDesc, setTaskDesc] = useState('')
  const [stats, setStats] = useState({ month_count: 0, streak: 0, total_count: 0 })
  const [lightbox, setLightbox] = useState(null)
  const [justPunched, setJustPunched] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    loadToday()
    loadStats()
  }, [])

  const loadToday = async () => {
    try {
      const { data } = await checkinAPI.getToday()
      setTodayStatus(data.checkin)
      setScreenshots(data.screenshots)
      if (data.checkin?.task_desc) setTaskDesc(data.checkin.task_desc)
    } catch (err) {
      console.error(err)
    }
  }

  const loadStats = async () => {
    try {
      const { data } = await checkinAPI.getStats()
      setStats(data)
    } catch (err) {
      console.error(err)
    }
  }

  const handlePunch = async () => {
    setPunching(true)
    try {
      const { data } = await checkinAPI.punch(taskDesc)
      setToast({ msg: data.message, type: 'success' })
      setJustPunched(true)
      loadToday()
      loadStats()
    } catch (err) {
      setToast({ msg: err.response?.data?.error || '打卡失败', type: 'error' })
    } finally {
      setPunching(false)
    }
  }

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return
    setSelectedFiles((prev) => [...prev, ...files])
    files.forEach((file) => {
      const reader = new FileReader()
      reader.onload = (ev) => {
        setPreviews((prev) => [...prev, { name: file.name, url: ev.target.result }])
      }
      reader.readAsDataURL(file)
    })
  }

  const removePreview = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index))
    setPreviews((prev) => prev.filter((_, i) => i !== index))
  }

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return
    setUploading(true)
    try {
      const formData = new FormData()
      selectedFiles.forEach((file) => formData.append('screenshots', file))
      await checkinAPI.upload(formData)
      setToast({ msg: '截图上传成功', type: 'success' })
      setSelectedFiles([])
      setPreviews([])
      loadToday()
    } catch (err) {
      setToast({ msg: '上传失败', type: 'error' })
    } finally {
      setUploading(false)
    }
  }

  const handleDeleteScreenshot = async (id) => {
    try {
      await checkinAPI.deleteScreenshot(id)
      setToast({ msg: '已删除', type: 'info' })
      loadToday()
    } catch (err) {
      setToast({ msg: '删除失败', type: 'error' })
    }
  }

  const now = dayjs()
  const isCheckedIn = !!todayStatus

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <Toast message={toast.msg} type={toast.type} onClose={() => setToast({ msg: '', type: 'success' })} />

      {/* 日期时间 */}
      <div className="text-center pt-3 pb-1">
        <p className="text-slate-400 text-[13px] font-medium">{now.format('YYYY年M月D日 dddd')}</p>
        <p className="text-[42px] font-light text-slate-700 mt-0.5 tracking-tight">{now.format('HH:mm')}</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl p-3 text-center" style={{ boxShadow: 'var(--shadow-sm)' }}>
          <div className="w-8 h-8 rounded-xl bg-[var(--primary-light)] flex items-center justify-center mx-auto mb-1.5">
            <CalendarDays size={16} className="text-[var(--primary)]" />
          </div>
          <p className="text-xl font-bold text-slate-800">{stats.month_count}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">本月打卡</p>
        </div>
        <div className="bg-white rounded-2xl p-3 text-center" style={{ boxShadow: 'var(--shadow-sm)' }}>
          <div className="w-8 h-8 rounded-xl bg-orange-50 flex items-center justify-center mx-auto mb-1.5">
            <Flame size={16} className="text-orange-500" />
          </div>
          <p className="text-xl font-bold text-slate-800">{stats.streak}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">连续天数</p>
        </div>
        <div className="bg-white rounded-2xl p-3 text-center" style={{ boxShadow: 'var(--shadow-sm)' }}>
          <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center mx-auto mb-1.5">
            <CheckCircle2 size={16} className="text-emerald-500" />
          </div>
          <p className="text-xl font-bold text-slate-800">{stats.total_count}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">总打卡</p>
        </div>
      </div>

      {/* 打卡按钮 */}
      <div className="flex justify-center py-3">
        <div className="relative">
          {!isCheckedIn && (
            <div className="absolute inset-0 rounded-full bg-[var(--primary)] animate-ping opacity-20" />
          )}
          <button
            onClick={handlePunch}
            disabled={punching || isCheckedIn}
            className={`relative w-[140px] h-[140px] rounded-full flex flex-col items-center justify-center gap-1.5 transition-all active:scale-95 ${
              isCheckedIn
                ? `bg-emerald-500 text-white ${justPunched ? 'animate-bounce-in' : ''}`
                : 'text-white'
            }`}
            style={isCheckedIn ? { boxShadow: '0 8px 30px rgba(16,185,129,0.35)' } : { background: 'linear-gradient(135deg, #4F6AF6, #3D54D9)', boxShadow: '0 8px 30px rgba(79,106,246,0.35)' }}
          >
            {isCheckedIn ? (
              <>
                <CheckCircle2 size={34} strokeWidth={2} />
                <span className="text-[13px] font-semibold">已打卡</span>
                <span className="text-[11px] opacity-75">
                  {todayStatus.checkin_time?.split(' ')[1]?.slice(0, 5)}
                </span>
              </>
            ) : punching ? (
              <span className="w-8 h-8 border-[3px] border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Clock size={34} strokeWidth={1.8} />
                <span className="text-[13px] font-semibold">点击打卡</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 任务描述 */}
      <div className="bg-white rounded-2xl p-4" style={{ boxShadow: 'var(--shadow-sm)' }}>
        <h3 className="text-[13px] font-semibold text-slate-600 mb-2.5 flex items-center gap-2">
          <FileText size={15} className="text-[var(--primary)]" />
          任务描述
        </h3>
        <textarea
          value={taskDesc}
          onChange={(e) => setTaskDesc(e.target.value)}
          onBlur={async () => {
            if (isCheckedIn) {
              try { await checkinAPI.updateTask(taskDesc) } catch(e) {}
            }
          }}
          placeholder="请输入今日任务内容（灵活填写）"
          className="w-full min-h-[76px] p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all leading-relaxed"
          maxLength={500}
        />
      </div>

      {/* 上传截图 */}
      <div className="bg-white rounded-2xl p-4" style={{ boxShadow: 'var(--shadow-sm)' }}>
        <h3 className="text-[13px] font-semibold text-slate-600 mb-2.5 flex items-center gap-2">
          <ImagePlus size={15} className="text-[var(--primary)]" />
          上传任务截图
        </h3>

        {previews.length > 0 && (
          <div className="grid grid-cols-3 gap-2 mb-3">
            {previews.map((p, i) => (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-slate-100">
                <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                <button
                  onClick={() => removePreview(i)}
                  className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/50 text-white rounded-full flex items-center justify-center backdrop-blur-sm"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 py-3 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors flex items-center justify-center gap-2 text-sm"
          >
            <ImagePlus size={18} />
            选择图片
          </button>
          {selectedFiles.length > 0 && (
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="px-5 py-3 text-white rounded-xl text-sm font-semibold transition-all flex items-center gap-2 active:scale-95"
              style={{ background: 'linear-gradient(135deg, #4F6AF6, #3D54D9)' }}
            >
              {uploading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Upload size={15} />
              )}
              上传 ({selectedFiles.length})
            </button>
          )}
        </div>
        <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleFileSelect} className="hidden" />
      </div>

      {/* 今日已上传 */}
      {screenshots.length > 0 && (
        <div className="bg-white rounded-2xl p-4 animate-slide-up" style={{ boxShadow: 'var(--shadow-sm)' }}>
          <h3 className="text-[13px] font-semibold text-slate-600 mb-2.5">
            今日已上传 ({screenshots.length} 张)
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {screenshots.map((s, i) => (
              <div key={s.id} className="relative aspect-square rounded-xl overflow-hidden bg-slate-100 group">
                <img
                  src={`/uploads/${s.filename}`}
                  alt={s.original_name}
                  className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform duration-200"
                  onClick={() => setLightbox({ images: screenshots.map(x => `/uploads/${x.filename}`), index: i })}
                />
                <button
                  onClick={() => handleDeleteScreenshot(s.id)}
                  className="absolute bottom-1.5 right-1.5 w-6 h-6 bg-black/50 text-white rounded-full flex items-center justify-center backdrop-blur-sm opacity-0 group-hover:opacity-100 sm:opacity-100 transition-opacity"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <Lightbox images={lightbox.images} currentIndex={lightbox.index} onClose={() => setLightbox(null)} />
      )}
    </div>
  )
}
