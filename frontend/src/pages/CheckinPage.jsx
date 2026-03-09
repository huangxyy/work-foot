import React, { useState, useEffect, useRef } from 'react'
import { checkinAPI } from '../api'
import { Camera, CheckCircle2, Upload, X, Clock, ImagePlus, FileText } from 'lucide-react'
import dayjs from 'dayjs'

export default function CheckinPage() {
  const [todayStatus, setTodayStatus] = useState(null)
  const [screenshots, setScreenshots] = useState([])
  const [selectedFiles, setSelectedFiles] = useState([])
  const [previews, setPreviews] = useState([])
  const [uploading, setUploading] = useState(false)
  const [punching, setPunching] = useState(false)
  const [message, setMessage] = useState('')
  const [taskDesc, setTaskDesc] = useState('')
  const fileInputRef = useRef(null)

  useEffect(() => {
    loadToday()
  }, [])

  const loadToday = async () => {
    try {
      const { data } = await checkinAPI.getToday()
      setTodayStatus(data.checkin)
      setScreenshots(data.screenshots)
      if (data.checkin?.task_desc) setTaskDesc(data.checkin.task_desc)
    } catch (err) {
      console.error('获取今日状态失败', err)
    }
  }

  const handlePunch = async () => {
    setPunching(true)
    try {
      const { data } = await checkinAPI.punch(taskDesc)
      setMessage(data.message)
      loadToday()
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      setMessage('打卡失败: ' + (err.response?.data?.error || '网络错误'))
    } finally {
      setPunching(false)
    }
  }

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return

    setSelectedFiles((prev) => [...prev, ...files])

    // 生成预览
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
      setMessage('截图上传成功！')
      setSelectedFiles([])
      setPreviews([])
      loadToday()
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      setMessage('上传失败: ' + (err.response?.data?.error || '网络错误'))
    } finally {
      setUploading(false)
    }
  }

  const now = dayjs()
  const isCheckedIn = !!todayStatus

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      {/* 日期显示 */}
      <div className="text-center py-4">
        <p className="text-gray-400 text-sm">{now.format('YYYY年M月D日 dddd')}</p>
        <p className="text-4xl font-light text-gray-800 mt-1">{now.format('HH:mm')}</p>
      </div>

      {/* 提示消息 */}
      {message && (
        <div className="bg-green-50 text-green-700 text-sm px-4 py-3 rounded-xl text-center animate-pulse">
          {message}
        </div>
      )}

      {/* 打卡按钮 */}
      <div className="flex justify-center py-4">
        <button
          onClick={handlePunch}
          disabled={punching || isCheckedIn}
          className={`w-36 h-36 rounded-full flex flex-col items-center justify-center gap-2 shadow-lg transition-all active:scale-95 ${
            isCheckedIn
              ? 'bg-green-500 text-white shadow-green-200'
              : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200'
          }`}
        >
          {isCheckedIn ? (
            <>
              <CheckCircle2 size={36} />
              <span className="text-sm font-medium">已打卡</span>
              <span className="text-xs opacity-80">
                {todayStatus.checkin_time?.split(' ')[1]?.slice(0, 5)}
              </span>
            </>
          ) : punching ? (
            <span className="w-8 h-8 border-3 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Clock size={36} />
              <span className="text-sm font-medium">点击打卡</span>
            </>
          )}
        </button>
      </div>

      {/* 任务描述 */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h3 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
          <FileText size={18} />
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
          className="w-full min-h-[80px] p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          maxLength={500}
        />
      </div>

      {/* 上传截图区域 */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h3 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
          <Camera size={18} />
          上传任务截图
        </h3>

        {/* 已选文件预览 */}
        {previews.length > 0 && (
          <div className="grid grid-cols-3 gap-2 mb-3">
            {previews.map((p, i) => (
              <div key={i} className="relative group aspect-square rounded-xl overflow-hidden bg-gray-100">
                <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                <button
                  onClick={() => removePreview(i)}
                  className="absolute top-1 right-1 w-6 h-6 bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors flex items-center justify-center gap-2 text-sm"
          >
            <ImagePlus size={20} />
            选择图片
          </button>
          {selectedFiles.length > 0 && (
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-xl text-sm font-medium transition-colors flex items-center gap-2"
            >
              {uploading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Upload size={16} />
              )}
              上传 ({selectedFiles.length})
            </button>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* 今日已上传截图 */}
      {screenshots.length > 0 && (
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="font-medium text-gray-700 mb-3">
            今日已上传 ({screenshots.length} 张)
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {screenshots.map((s) => (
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
        </div>
      )}
    </div>
  )
}
