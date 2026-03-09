import React, { useState, useEffect } from 'react'
import { adminAPI } from '../api'
import { Users, CheckCircle, XCircle, ChevronLeft, ChevronRight, Eye, UserPlus, Trash2, FileText, X } from 'lucide-react'
import dayjs from 'dayjs'
import Toast from '../components/Toast'
import Lightbox from '../components/Lightbox'

export default function AdminPage() {
  const [tab, setTab] = useState('summary')
  const [date, setDate] = useState(dayjs().format('YYYY-MM-DD'))
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [viewingScreenshots, setViewingScreenshots] = useState(null)
  const [screenshotList, setScreenshotList] = useState([])
  const [screenshotLoading, setScreenshotLoading] = useState(false)
  const [lightbox, setLightbox] = useState(null)
  const [toast, setToast] = useState({ msg: '', type: 'success' })
  const [employees, setEmployees] = useState([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [newEmp, setNewEmp] = useState({ username: '', name: '', password: '123456', phone: '' })

  useEffect(() => { loadSummary() }, [date])
  useEffect(() => { if (tab === 'employees') loadEmployees() }, [tab])

  const loadSummary = async () => {
    setLoading(true)
    try {
      const { data } = await adminAPI.getDailySummary(date)
      setSummary(data)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const loadEmployees = async () => {
    try {
      const { data } = await adminAPI.getEmployees()
      setEmployees(data.employees)
    } catch (err) { console.error(err) }
  }

  const viewScreenshots = async (checkinId, userName) => {
    if (!checkinId) return
    setScreenshotLoading(true)
    setViewingScreenshots(userName)
    try {
      const { data } = await adminAPI.getScreenshots(checkinId)
      setScreenshotList(data.screenshots)
    } catch (err) { console.error(err) }
    finally { setScreenshotLoading(false) }
  }

  const handleAddEmployee = async () => {
    if (!newEmp.username || !newEmp.name) {
      setToast({ msg: '用户名和姓名必填', type: 'error' }); return
    }
    try {
      await adminAPI.addEmployee(newEmp)
      setToast({ msg: '添加成功', type: 'success' })
      setNewEmp({ username: '', name: '', password: '123456', phone: '' })
      setShowAddForm(false)
      loadEmployees()
      loadSummary()
    } catch (err) {
      setToast({ msg: err.response?.data?.error || '添加失败', type: 'error' })
    }
  }

  const handleDeleteEmployee = async (id, name) => {
    if (!confirm(`确定删除员工「${name}」？所有打卡记录也会被删除`)) return
    try {
      await adminAPI.deleteEmployee(id)
      setToast({ msg: '已删除', type: 'info' })
      loadEmployees()
      loadSummary()
    } catch (err) {
      setToast({ msg: '删除失败', type: 'error' })
    }
  }

  const changeDate = (offset) => {
    setDate(dayjs(date).add(offset, 'day').format('YYYY-MM-DD'))
  }

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <Toast message={toast.msg} type={toast.type} onClose={() => setToast({ msg: '', type: 'success' })} />

      {/* Tab切换 */}
      <div className="flex gap-2">
        {[{ key: 'summary', label: '每日概览' }, { key: 'employees', label: '员工管理' }].map(t => (
          <button key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              tab === t.key
                ? 'text-white'
                : 'bg-white text-slate-500'
            }`}
            style={tab === t.key
              ? { background: 'linear-gradient(135deg, #4F6AF6, #3D54D9)', boxShadow: '0 4px 14px rgba(79,106,246,0.3)' }
              : { boxShadow: 'var(--shadow-sm)' }
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'summary' && (
        <>
          {/* 日期选择 */}
          <div className="bg-white rounded-2xl p-3.5" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <div className="flex items-center justify-between">
              <button onClick={() => changeDate(-1)}
                className="w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center hover:bg-slate-100 transition-colors">
                <ChevronLeft size={18} className="text-slate-500" />
              </button>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
                className="text-[15px] font-semibold text-slate-700 bg-transparent border-none outline-none text-center cursor-pointer" />
              <button onClick={() => changeDate(1)}
                className="w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center hover:bg-slate-100 transition-colors">
                <ChevronRight size={18} className="text-slate-500" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <span className="w-6 h-6 border-2 border-slate-200 border-t-[var(--primary)] rounded-full animate-spin inline-block" />
            </div>
          ) : summary && (
            <>
              {/* 统计卡片 */}
              <div className="grid grid-cols-3 gap-3">
                <StatCard label="总人数" value={summary.total_employees} color="primary" icon={<Users size={16} />} />
                <StatCard label="已打卡" value={summary.checked_in} color="success" icon={<CheckCircle size={16} />} />
                <StatCard label="未打卡" value={summary.not_checked_in} color="danger" icon={<XCircle size={16} />} />
              </div>

              {/* 员工列表 */}
              <div className="bg-white rounded-2xl overflow-hidden" style={{ boxShadow: 'var(--shadow-sm)' }}>
                <div className="px-4 py-3 border-b border-slate-100">
                  <h3 className="text-[13px] font-semibold text-slate-600">员工详情</h3>
                </div>
                <div className="divide-y divide-slate-50">
                  {summary.details.map((emp) => (
                    <div key={emp.id} className="px-4 py-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-semibold ${
                            emp.checkin_id ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'
                          }`}>
                            {emp.name[0]}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-700">{emp.name}</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {emp.checkin_id ? `${emp.checkin_time?.split(' ')[1]?.slice(0, 5)} 打卡` : '未打卡'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {emp.screenshot_count > 0 && (
                            <button onClick={() => viewScreenshots(emp.checkin_id, emp.name)}
                              className="flex items-center gap-1 text-[11px] bg-[var(--primary-light)] text-[var(--primary)] px-2.5 py-1.5 rounded-lg hover:opacity-80 transition-opacity font-medium">
                              <Eye size={11} />
                              {emp.screenshot_count}张
                            </button>
                          )}
                          {emp.checkin_id ? (
                            <CheckCircle size={15} className="text-emerald-500" />
                          ) : (
                            <XCircle size={15} className="text-slate-300" />
                          )}
                        </div>
                      </div>
                      {/* 任务描述 */}
                      {emp.task_desc && (
                        <div className="mt-2 ml-12 p-2.5 bg-slate-50 rounded-lg flex gap-2">
                          <FileText size={12} className="text-[var(--primary)] mt-0.5 flex-shrink-0" />
                          <p className="text-[12px] text-slate-500 leading-relaxed">{emp.task_desc}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </>
      )}

      {tab === 'employees' && (
        <>
          {/* 添加员工按钮 */}
          <button onClick={() => setShowAddForm(!showAddForm)}
            className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98] text-white"
            style={{ background: 'linear-gradient(135deg, #4F6AF6, #3D54D9)', boxShadow: '0 4px 14px rgba(79,106,246,0.3)' }}>
            <UserPlus size={16} />
            添加员工
          </button>

          {/* 添加表单 */}
          {showAddForm && (
            <div className="bg-white rounded-2xl p-4 space-y-3 animate-slide-up" style={{ boxShadow: 'var(--shadow-sm)' }}>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">用户名 *</label>
                  <input value={newEmp.username} onChange={e => setNewEmp({...newEmp, username: e.target.value})}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                    placeholder="登录账号" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">姓名 *</label>
                  <input value={newEmp.name} onChange={e => setNewEmp({...newEmp, name: e.target.value})}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                    placeholder="真实姓名" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">密码</label>
                  <input value={newEmp.password} onChange={e => setNewEmp({...newEmp, password: e.target.value})}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                    placeholder="默认123456" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">手机</label>
                  <input value={newEmp.phone} onChange={e => setNewEmp({...newEmp, phone: e.target.value})}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                    placeholder="选填" />
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <button onClick={() => setShowAddForm(false)}
                  className="flex-1 py-2.5 bg-slate-100 text-slate-600 rounded-xl text-sm font-medium">取消</button>
                <button onClick={handleAddEmployee}
                  className="flex-1 py-2.5 text-white rounded-xl text-sm font-semibold"
                  style={{ background: 'linear-gradient(135deg, #4F6AF6, #3D54D9)' }}>确认添加</button>
              </div>
            </div>
          )}

          {/* 员工列表 */}
          <div className="bg-white rounded-2xl overflow-hidden" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-[13px] font-semibold text-slate-600">员工列表</h3>
              <span className="text-[11px] text-slate-400">{employees.length} 人</span>
            </div>
            <div className="divide-y divide-slate-50">
              {employees.map(emp => (
                <div key={emp.id} className="px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[var(--primary-light)] flex items-center justify-center text-xs font-semibold text-[var(--primary)]">
                      {emp.name[0]}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-700">{emp.name}</p>
                      <p className="text-[11px] text-slate-400">{emp.username}{emp.phone ? ` · ${emp.phone}` : ''}</p>
                    </div>
                  </div>
                  <button onClick={() => handleDeleteEmployee(emp.id, emp.name)}
                    className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-100 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 截图弹窗 */}
      {viewingScreenshots && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center animate-fade-in"
          onClick={() => setViewingScreenshots(null)}>
          <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-md max-h-[80vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white px-4 py-3.5 border-b border-slate-100 flex items-center justify-between rounded-t-3xl">
              <h3 className="text-[14px] font-semibold text-slate-700">{viewingScreenshots} 的截图</h3>
              <button onClick={() => setViewingScreenshots(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>
            <div className="p-4">
              {screenshotLoading ? (
                <div className="text-center py-8">
                  <span className="w-6 h-6 border-2 border-slate-200 border-t-[var(--primary)] rounded-full animate-spin inline-block" />
                </div>
              ) : screenshotList.length === 0 ? (
                <p className="text-center text-slate-400 py-8 text-sm">暂无截图</p>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {screenshotList.map((s, i) => (
                    <div key={s.id} className="aspect-square rounded-xl overflow-hidden bg-slate-100">
                      <img src={`/uploads/${s.filename}`} alt={s.original_name}
                        className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform duration-200"
                        onClick={() => setLightbox({
                          images: screenshotList.map(x => `/uploads/${x.filename}`),
                          index: i
                        })} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {lightbox && (
        <Lightbox images={lightbox.images} currentIndex={lightbox.index} onClose={() => setLightbox(null)} />
      )}
    </div>
  )
}

function StatCard({ label, value, color, icon }) {
  const styles = {
    primary: { bg: 'bg-[var(--primary-light)]', text: 'text-[var(--primary)]' },
    success: { bg: 'bg-emerald-50', text: 'text-emerald-500' },
    danger: { bg: 'bg-red-50', text: 'text-red-500' },
  }
  const s = styles[color]
  return (
    <div className="bg-white rounded-2xl p-3 text-center" style={{ boxShadow: 'var(--shadow-sm)' }}>
      <div className={`w-8 h-8 rounded-xl ${s.bg} ${s.text} flex items-center justify-center mx-auto mb-1.5`}>
        {icon}
      </div>
      <p className="text-xl font-bold text-slate-800">{value}</p>
      <p className="text-[11px] text-slate-400 mt-0.5">{label}</p>
    </div>
  )
}
