import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { authAPI, checkinAPI } from '../api'
import { UserCircle, Lock, LogOut, Flame, CalendarDays, CheckCircle2, ChevronRight } from 'lucide-react'
import Toast from '../components/Toast'

export default function ProfilePage() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const [stats, setStats] = useState({ month_count: 0, streak: 0, total_count: 0 })
  const [showPwd, setShowPwd] = useState(false)
  const [oldPwd, setOldPwd] = useState('')
  const [newPwd, setNewPwd] = useState('')
  const [toast, setToast] = useState({ msg: '', type: 'success' })

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const { data } = await checkinAPI.getStats()
      setStats(data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const handleChangePassword = async () => {
    if (!oldPwd || !newPwd) {
      setToast({ msg: '请填写旧密码和新密码', type: 'error' }); return
    }
    try {
      const { data } = await authAPI.changePassword(oldPwd, newPwd)
      setToast({ msg: data.message, type: 'success' })
      setOldPwd('')
      setNewPwd('')
      setShowPwd(false)
    } catch (err) {
      setToast({ msg: err.response?.data?.error || '修改失败', type: 'error' })
    }
  }

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <Toast message={toast.msg} type={toast.type} onClose={() => setToast({ msg: '', type: 'success' })} />

      {/* 用户信息卡片 */}
      <div className="bg-white rounded-2xl p-5 text-center" style={{ boxShadow: 'var(--shadow-sm)' }}>
        <div className="w-[72px] h-[72px] rounded-2xl mx-auto mb-3 flex items-center justify-center text-white text-2xl font-bold"
          style={{ background: 'linear-gradient(135deg, #4F6AF6, #3D54D9)' }}>
          {user.name?.[0] || '?'}
        </div>
        <h2 className="text-lg font-bold text-slate-800">{user.name}</h2>
        <p className="text-sm text-slate-400 mt-0.5">@{user.username}</p>
        <span className="inline-block mt-2 text-[11px] font-semibold px-3 py-1 rounded-full bg-[var(--primary-light)] text-[var(--primary)]">
          {user.role === 'admin' ? '管理员' : '员工'}
        </span>
      </div>

      {/* 打卡统计 */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl p-3.5 text-center" style={{ boxShadow: 'var(--shadow-sm)' }}>
          <div className="w-8 h-8 rounded-xl bg-[var(--primary-light)] flex items-center justify-center mx-auto mb-1.5">
            <CalendarDays size={16} className="text-[var(--primary)]" />
          </div>
          <p className="text-xl font-bold text-slate-800">{stats.month_count}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">本月打卡</p>
        </div>
        <div className="bg-white rounded-2xl p-3.5 text-center" style={{ boxShadow: 'var(--shadow-sm)' }}>
          <div className="w-8 h-8 rounded-xl bg-orange-50 flex items-center justify-center mx-auto mb-1.5">
            <Flame size={16} className="text-orange-500" />
          </div>
          <p className="text-xl font-bold text-slate-800">{stats.streak}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">连续天数</p>
        </div>
        <div className="bg-white rounded-2xl p-3.5 text-center" style={{ boxShadow: 'var(--shadow-sm)' }}>
          <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center mx-auto mb-1.5">
            <CheckCircle2 size={16} className="text-emerald-500" />
          </div>
          <p className="text-xl font-bold text-slate-800">{stats.total_count}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">总打卡</p>
        </div>
      </div>

      {/* 设置项 */}
      <div className="bg-white rounded-2xl overflow-hidden" style={{ boxShadow: 'var(--shadow-sm)' }}>
        <button onClick={() => setShowPwd(!showPwd)}
          className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center">
              <Lock size={16} className="text-amber-500" />
            </div>
            <span className="text-sm font-medium text-slate-700">修改密码</span>
          </div>
          <ChevronRight size={16} className={`text-slate-300 transition-transform ${showPwd ? 'rotate-90' : ''}`} />
        </button>

        {showPwd && (
          <div className="px-4 pb-4 space-y-3 animate-slide-up border-t border-slate-100 pt-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">旧密码</label>
              <input type="password" value={oldPwd} onChange={e => setOldPwd(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                placeholder="请输入旧密码" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">新密码</label>
              <input type="password" value={newPwd} onChange={e => setNewPwd(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                placeholder="至少6位" />
            </div>
            <button onClick={handleChangePassword}
              className="w-full py-2.5 text-white rounded-xl text-sm font-semibold active:scale-[0.98] transition-all"
              style={{ background: 'linear-gradient(135deg, #4F6AF6, #3D54D9)' }}>
              确认修改
            </button>
          </div>
        )}

        <div className="border-t border-slate-50" />

        <button onClick={handleLogout}
          className="w-full px-4 py-3.5 flex items-center gap-3 hover:bg-red-50/50 transition-colors">
          <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center">
            <LogOut size={16} className="text-red-500" />
          </div>
          <span className="text-sm font-medium text-red-500">退出登录</span>
        </button>
      </div>
    </div>
  )
}
