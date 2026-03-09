import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authAPI } from '../api'
import { LogIn, User, Lock, ClipboardCheck } from 'lucide-react'

export default function LoginPage() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { data } = await authAPI.login(username, password)
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      navigate(data.user.role === 'admin' ? '/admin' : '/checkin')
    } catch (err) {
      setError(err.response?.data?.error || '登录失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-5 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #4F6AF6 0%, #3D54D9 50%, #2D3A8C 100%)' }}>
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/5" />
        <div className="absolute top-1/3 -left-16 w-48 h-48 rounded-full bg-white/5" />
        <div className="absolute -bottom-10 right-1/4 w-56 h-56 rounded-full bg-white/5" />
      </div>

      <div className="w-full max-w-sm relative z-10 animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="w-[72px] h-[72px] bg-white/15 backdrop-blur-md rounded-3xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-black/10"
            style={{ border: '1px solid rgba(255,255,255,0.2)' }}>
            <ClipboardCheck size={32} className="text-white" />
          </div>
          <h1 className="text-[26px] font-bold text-white tracking-wider">每日打卡</h1>
          <p className="text-white/60 text-sm mt-1.5 font-light">任务截图收集系统</p>
        </div>

        {/* Form card */}
        <form onSubmit={handleSubmit}
          className="bg-white rounded-3xl p-7 space-y-5"
          style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-2xl flex items-center gap-2 animate-slide-up">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">用户名</label>
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all text-sm"
                placeholder="请输入用户名"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">密码</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all text-sm"
                placeholder="请输入密码"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl font-semibold text-sm transition-all flex items-center justify-center gap-2 text-white active:scale-[0.98]"
            style={{ background: loading ? '#93a3f8' : 'linear-gradient(135deg, #4F6AF6, #3D54D9)', boxShadow: '0 4px 14px rgba(79,106,246,0.4)' }}
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <LogIn size={16} />
                登录
              </>
            )}
          </button>

          <div className="text-[11px] text-slate-400 text-center pt-1 leading-relaxed">
            测试账号：zhangsan / 123456<br />
            管理员：admin / admin123
          </div>
        </form>
      </div>
    </div>
  )
}
