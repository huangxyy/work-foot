import React from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { ClipboardCheck, History, Shield, UserCircle } from 'lucide-react'

export default function Layout() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const navItems = [
    { to: '/checkin', icon: ClipboardCheck, label: '打卡' },
    { to: '/history', icon: History, label: '记录' },
  ]

  if (user.role === 'admin') {
    navItems.push({ to: '/admin', icon: Shield, label: '管理' })
  }

  navItems.push({ to: '/profile', icon: UserCircle, label: '我的' })

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-page)' }}>
      {/* 顶部栏 */}
      <header className="sticky top-0 z-50 px-5 py-3.5 flex items-center justify-between"
        style={{ background: 'linear-gradient(135deg, #4F6AF6 0%, #3D54D9 100%)' }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <ClipboardCheck size={16} className="text-white" />
          </div>
          <h1 className="text-[15px] font-semibold text-white tracking-wide">每日打卡</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white text-xs font-medium">
            {user.name?.[0] || '?'}
          </div>
        </div>
      </header>

      {/* 内容区域 */}
      <main className="flex-1 overflow-auto pb-20">
        <Outlet />
      </main>

      {/* 底部导航 */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200/60 flex justify-around py-1.5 z-50 safe-area-bottom">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl transition-all ${
                isActive
                  ? 'text-[var(--primary)]'
                  : 'text-slate-400 hover:text-slate-600'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`p-1 rounded-lg transition-all ${isActive ? 'bg-[var(--primary-light)]' : ''}`}>
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
                </div>
                <span className={`text-[10px] ${isActive ? 'font-semibold' : 'font-medium'}`}>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
