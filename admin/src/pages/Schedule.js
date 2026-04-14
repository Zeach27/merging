import React, { useState, useMemo, useEffect } from "react"
import axios from "axios"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faChevronLeft, faChevronRight, faPlus, faTimes, faCalendarAlt, faUser, faStethoscope, faSyringe, faBaby, faHeartbeat, faTooth, faUsers, faUserPlus, faLungs, faBone, faExclamationTriangle } from "@fortawesome/free-solid-svg-icons"
import { Toaster, toast } from "react-hot-toast"
import Layout from "../components/Layout"
import { CASE_CATEGORIES, PROTOCOLS, TIME_SLOTS, URGENCY_LEVELS, APPOINTMENT_STATUS, LOCATIONS, SCHEDULE_TYPES, SERVICE_DURATION } from "../data/appointmentSchema"

const API_URL = "http://localhost:5000/api/schedules"

const CATEGORY_ICONS = {
  'Prenatal': faBaby,
  'Immunization': faSyringe,
  'Pediatric': faHeartbeat,
  'General': faStethoscope,
  'Dental': faTooth,
  'Family Planning': faUsers,
  'Senior': faUserPlus,
  'NCD': faLungs,
  'TB DOTS': faBone,
  'Nutrition': faHeartbeat
}

export default function Schedule() {
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [residents, setResidents] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [view, setView] = useState('week')
  const [selected, setSelected] = useState(null)
  const [selectedDay, setSelectedDay] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [serviceType, setServiceType] = useState('Scheduled Appointment')
  const [form, setForm] = useState({
    patientId: '', patientName: '', patientModel: 'Patient', category: '', scheduleType: 'Scheduled Appointment', service: '',
    date: new Date().toISOString().split('T')[0], time: '9:00 AM',
    urgency: 'Normal', location: 'Health Center', notes: ''
  })
  
  const [showConflictModal, setShowConflictModal] = useState(false)
  const [conflictData, setConflictData] = useState(null)

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [s, p, r] = await Promise.all([
        axios.get(API_URL),
        axios.get("http://localhost:5000/api/patients"),
        axios.get("http://localhost:5000/api/residents"),
      ])
      setAppointments(s.data)
      setPatients(p.data)
      setResidents(r.data)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const weekDays = useMemo(() => {
    const d = new Date(currentDate), start = new Date(d)
    start.setDate(start.getDate() - start.getDay())
    return Array.from({ length: 7 }, (_, i) => { const x = new Date(start); x.setDate(x.getDate() + i); return x })
  }, [currentDate])

  const monthDays = useMemo(() => {
    const first = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
    const last = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
    const days = Array.from({ length: first.getDay() }, (_, i) => ({ date: new Date(first.getTime() - (first.getDay() - i) * 864e5), cur: false }))
    days.push(...Array.from({ length: last.getDate() }, (_, i) => ({ date: new Date(currentDate.getFullYear(), currentDate.getMonth(), i + 1), cur: true })))
    return [...days, ...Array.from({ length: 42 - days.length }, (_, i) => ({ date: new Date(last.getTime() + (i + 1) * 864e5), cur: false }))]
  }, [currentDate])

  const getAppts = (d) => {
    const s = new Date(d)
    const y = s.getFullYear(), m = s.getMonth(), dt = s.getDate()
    return appointments.filter(a => {
      const ad = new Date(a.date)
      return ad.getFullYear() === y && ad.getMonth() === m && ad.getDate() === dt
    }).sort((a, b) => (a.time || '').localeCompare(b.time || ''))
  }

  const getCaseColor = (cat) => CASE_CATEGORIES[cat]?.color || '#94A3B8'

  const nav = (v) => { const d = new Date(currentDate); view === 'week' ? d.setDate(d.getDate() + v * 7) : d.setMonth(d.getMonth() + v); setCurrentDate(d) }

  const handleCategoryChange = (cat) => {
    const data = CASE_CATEGORIES[cat]
    setForm({ ...form, category: cat, scheduleType: data.cases[0], service: data.cases[0] })
  }

  const getIsConsecutive = (type) => CASE_CATEGORIES[form.category]?.consecutive && PROTOCOLS[type]

  // Conflict Detection Algorithm
  const checkConflict = (patientId, date, time, excludeId = null) => {
    const appointmentDate = new Date(date).toDateString()
    return appointments.find(a => 
      String(a.patient) === String(patientId) &&
      new Date(a.date).toDateString() === appointmentDate &&
      (a.time === time || a.timeSlot === time) &&
      a._id !== excludeId &&
      a.status !== 'Cancelled'
    )
  }

  // Export to CSV Algorithm
  const exportToCSV = () => {
    const headers = ['Patient Name', 'Category', 'Service', 'Date', 'Time', 'Location', 'Urgency', 'Status', 'Notes']
    const rows = appointments.map(a => [
      a.patientName || '',
      a.category || '',
      a.service || '',
      a.date ? new Date(a.date).toLocaleDateString() : '',
      a.time || '',
      a.location || '',
      a.urgency || '',
      a.status || '',
      a.notes || ''
    ])
    
    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `appointments_export_${new Date().toISOString().split('T')[0]}.csv`
    link.click()
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.patientId || !form.category || !form.service) return toast.error('Please select patient, category, and service')
    
    // Conflict Detection
    const conflict = checkConflict(form.patientId, form.date, form.time)
    if (conflict) {
      setConflictData({
        patient: form.patientName,
        existingDate: conflict.date,
        existingTime: conflict.time,
        existingService: conflict.service,
        patientId: form.patientId,
        date: form.date,
        time: form.time
      })
      setShowConflictModal(true)
      return
    }
    
    await createAppointment()
  }

  const createAppointment = async (force = false) => {
    try {
      const payload = {
        patient: form.patientId,
        patientModel: form.patientModel,
        patientName: form.patientName,
        category: form.category,
        scheduleType: form.scheduleType || serviceType,
        service: form.service,
        date: form.date,
        time: form.time,
        urgency: form.urgency,
        location: form.location,
        notes: form.notes,
        status: 'Pending'
      }

      if (getIsConsecutive(form.scheduleType)) {
        const start = new Date(form.date)
        for (const p of PROTOCOLS[form.scheduleType]) {
          const d = new Date(start)
          d.setDate(d.getDate() + p.weeks * 7)
          await axios.post(API_URL, { ...payload, date: d.toISOString().split('T')[0], focus: p.focus })
        }
        toast.success(`Created ${PROTOCOLS[form.scheduleType].length} appointments`)
      } else {
        await axios.post(API_URL, payload)
        toast.success('Appointment created')
      }
      fetchAll()
      setShowModal(false)
      setShowConflictModal(false)
      setForm({ patientId: '', patientName: '', patientModel: 'Patient', category: '', scheduleType: 'Scheduled Appointment', service: '', date: new Date().toISOString().split('T')[0], time: '9:00 AM', urgency: 'Normal', location: 'Health Center', notes: '' })
      setServiceType('Scheduled Appointment')
    } catch { toast.error('Error creating appointment') }
  }

  const updateStatus = async (id, status) => {
    try { await axios.patch(`${API_URL}/${id}/status`, { status }); fetchAll(); setSelected(null); toast.success('Status updated') }
    catch { toast.error('Error updating status') }
  }

  const today = useMemo(() => getAppts(new Date()), [appointments])
  const stats = useMemo(() => ({
    total: appointments.length,
    today: today.length,
    pending: appointments.filter(a => a.status === 'Pending').length,
    completed: appointments.filter(a => a.status === 'Completed').length
  }), [appointments, today])

  const getStatusConfig = (status) => APPOINTMENT_STATUS.find(s => s.value === status) || APPOINTMENT_STATUS[0]

  if (loading) return <Layout title="Schedule" subtitle="Loading..."><div style={{ textAlign: 'center', padding: '3rem', color: '#64748B' }}>Loading schedules...</div></Layout>

  return (
    <Layout title="Schedule" subtitle="Appointment & scheduling management">
      <Toaster position="top-right" />
      
      <style>{`
        .cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); background: #F8FAFC; border-radius: 16px; overflow: hidden; border: 1px solid #E2E8F0; }
        .cal-head { background: linear-gradient(180deg, #F1F5F9 0%, #E2E8F0 100%); padding: 14px 8px; text-align: center; font-weight: 700; font-size: 0.7rem; color: #475569; border-right: 1px solid #E2E8F0; border-bottom: 1px solid #E2E8F0; }
        .cal-head.today { background: linear-gradient(180deg, #1E293B 0%, #0F172A 100%); color: white; border-color: #1E293B; }
        .cal-cell { background: white; min-height: 120px; padding: 6px; transition: background 0.2s; border-right: 1px solid #F1F5F9; border-bottom: 1px solid #F1F5F9; }
        .cal-cell:hover { background: #FAFBFC; }
        .cal-cell.today { border-left: 4px solid #1E293B; background: #F8FAFC; }
        .apt-item { background: white; border-radius: 8px; padding: 6px 8px; margin-bottom: 4px; font-size: 0.65rem; cursor: pointer; border-left: 3px solid; transition: all 0.2s; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
        .apt-item:hover { transform: translateY(-1px); box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .day-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; background: #F1F5F9; padding: 8px; border-radius: 16px; }
        .day-cell { background: white; min-height: 80px; padding: 6px; border-radius: 10px; cursor: pointer; transition: all 0.2s; display: flex; flex-direction: column; }
        .day-cell:hover { transform: scale(1.02); }
        .day-cell.dim { background: #F8FAFC; }
        .day-cell.dim .dn { color: #CBD5E1; }
        .day-cell.today { border: 2px solid #1E293B; }
        .apt-dot { padding: 2px 6px; border-radius: 4px; font-size: 0.55rem; font-weight: 600; margin-bottom: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .apt-dot-more { font-size: 0.55rem; font-weight: 600; color: #64748B; text-align: center; }
        .stat-card { background: white; padding: 16px 20px; border-radius: 14px; border: 1px solid #E2E8F0; transition: all 0.2s; }
        .stat-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
        .type-btn { padding: 8px 14px; border-radius: 8px; font-weight: 600; font-size: 0.75rem; border: 1px solid #E2E8F0; background: white; color: #64748B; cursor: pointer; transition: all 0.2s; }
        .type-btn.active { background: #1E293B; color: white; border-color: #1E293B; }
        .view-toggle-btn { padding: 8px 14px; border-radius: 8px; font-weight: 600; font-size: 0.75rem; border: none; background: transparent; color: #64748B; cursor: pointer; transition: all 0.2s; }
        .view-toggle-btn.active { background: #1E293B; color: white; border-color: #1E293B; }
        .cat-btn { padding: 14px 10px; border-radius: 12px; border: 2px solid #E2E8F0; background: white; cursor: pointer; transition: all 0.2s; text-align: center; }
        .cat-btn:hover { border-color: #CBD5E1; }
        .cat-btn.active { border-color: currentColor; background: currentColor; }
        .cat-btn.active * { color: white !important; }
        .cat-btn.active .cat-label { color: white !important; }
        .status-btn { padding: 8px 12px; border-radius: 8px; font-weight: 700; font-size: 0.7rem; border: none; cursor: pointer; transition: all 0.2s; }
      `}</style>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => setShowModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: 'linear-gradient(135deg, #1E293B, #334155)', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', boxShadow: '0 4px 12px rgba(30,41,59,0.3)' }}>
            <FontAwesomeIcon icon={faPlus} /> New Appointment
          </button>
        </div>
      </div>

      {/* Stats with Category Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' }}>
        <div className="stat-card"><div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#F59E0B' }}>{stats.pending}</div><div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>Pending</div></div>
        <div className="stat-card"><div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#10B981' }}>{stats.completed}</div><div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>Completed</div></div>
        <div className="stat-card"><div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#6366F1' }}>{stats.total}</div><div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>Total</div></div>
        <div className="stat-card"><div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#EC4899' }}>{stats.today}</div><div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>Today</div></div>
      </div>

      {/* Navigation Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px', background: 'white', padding: '16px', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => nav(-1)} style={{ width: '38px', height: '38px', borderRadius: '10px', border: '1px solid #E2E8F0', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FontAwesomeIcon icon={faChevronLeft} size="sm" /></button>
          <span style={{ fontWeight: 800, fontSize: '1.1rem', minWidth: '180px', textAlign: 'center' }}>
            {view === 'week' ? `${weekDays[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekDays[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}` : currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </span>
          <button onClick={() => nav(1)} style={{ width: '38px', height: '38px', borderRadius: '10px', border: '1px solid #E2E8F0', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FontAwesomeIcon icon={faChevronRight} size="sm" /></button>
          <button onClick={() => setCurrentDate(new Date())} style={{ padding: '8px 16px', borderRadius: '10px', border: '1px solid #E2E8F0', background: 'white', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}>Today</button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', background: '#F1F5F9', borderRadius: '10px', padding: '4px' }}>
            <button onClick={() => setView('week')} className={`view-toggle-btn ${view === 'week' ? 'active' : ''}`}>Week</button>
            <button onClick={() => setView('month')} className={`view-toggle-btn ${view === 'month' ? 'active' : ''}`}>Month</button>
          </div>
        </div>
      </div>

      {/* Calendar */}
      {view === 'week' ? (
        <div className="cal-grid" style={{ gridTemplateColumns: 'repeat(7, 1fr)' }}>
          {weekDays.map((d, i) => <div key={i} className={`cal-head ${d.toDateString() === new Date().toDateString() ? 'today' : ''}`}><div>{d.toLocaleDateString('en-US', { weekday: 'short' })}</div><div style={{ fontSize: '1.1rem', fontWeight: 900 }}>{d.getDate()}</div></div>)}
          {weekDays.map((d, i) => (
            <div key={i} className={`cal-cell ${d.toDateString() === new Date().toDateString() ? 'today' : ''}`}>
              {getAppts(d).map(a => (
                <div key={a._id} className="apt-item" style={{ borderLeftColor: getCaseColor(a.category) }} onClick={() => setSelected(a)}>
                  <div style={{ fontWeight: 700, color: '#1E293B' }}>{a.time}</div>
                  <div style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.patientName}</div>
                  <div style={{ color: '#64748B' }}>{a.service}</div>
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="day-grid">
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <div key={d} style={{ textAlign: 'center', fontWeight: 700, fontSize: '0.65rem', color: '#64748B', padding: '8px' }}>{d}</div>)}
          {monthDays.map((item, i) => {
            const as = getAppts(item.date)
            return (
              <div key={i} className={`day-cell ${!item.cur ? 'dim' : ''} ${item.date.toDateString() === new Date().toDateString() ? 'today' : ''}`} onClick={() => as.length > 0 && setSelectedDay({ date: item.date, appointments: as })}>
                <div className="dn" style={{ fontWeight: 700, fontSize: '0.75rem', marginBottom: '4px' }}>{item.date.getDate()}</div>
                <div style={{ flex: 1, overflow: 'auto' }}>
                  {as.map(a => <div key={a._id} className="apt-dot" style={{ background: getCaseColor(a.category), color: 'white' }}>{a.patientName}</div>)}
                </div>
                {as.length > 3 && <div className="apt-dot-more">+{as.length - 3} more</div>}
              </div>
            )
          })}
        </div>
      )}

      {/* Today's List */}
      <div style={{ marginTop: '24px', background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #E2E8F0' }}>
        <h3 style={{ margin: '0 0 16px', fontSize: '1rem', fontWeight: 800, color: '#1E293B', display: 'flex', alignItems: 'center', gap: '8px' }}><FontAwesomeIcon icon={faCalendarAlt} style={{ color: '#1E293B' }} /> Today's Schedule ({today.length})</h3>
        {today.length === 0 ? <div style={{ color: '#94A3B8', textAlign: 'center', padding: '2rem' }}>No appointments scheduled for today</div> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {today.map(a => {
              const sc = getStatusConfig(a.status)
              return (
                <div key={a._id} onClick={() => setSelected(a)} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px', background: '#F8FAFC', borderRadius: '12px', cursor: 'pointer', border: '1px solid #E2E8F0', transition: 'all 0.2s' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: getCaseColor(a.category), display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: '1rem' }}>{a.patientName?.charAt(0)}</div>
                  <div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{a.patientName}</div><div style={{ fontSize: '0.75rem', color: '#64748B' }}>{a.time} • {a.service} • {a.scheduleType}</div></div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 700, background: sc.bg, color: sc.color }}>{a.status}</span></div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }} onClick={() => setSelected(null)}>
          <div style={{ background: 'white', borderRadius: '20px', width: '95%', maxWidth: '420px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.3)' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '24px', background: getCaseColor(selected.category), color: 'white' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div><h3 style={{ margin: 0, fontWeight: 900, fontSize: '1.3rem' }}>{selected.patientName}</h3><p style={{ margin: '4px 0 0', fontSize: '0.9rem', opacity: 0.9 }}>{selected.service}</p></div>
                <button onClick={() => setSelected(null)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '10px', width: '32px', height: '32px', color: 'white', cursor: 'pointer' }}><FontAwesomeIcon icon={faTimes} /></button>
              </div>
            </div>
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px' }}>
                <div style={{ padding: '14px', background: '#F8FAFC', borderRadius: '12px' }}><div style={{ fontSize: '0.65rem', color: '#64748B', fontWeight: 700 }}>DATE</div><div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{new Date(selected.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</div></div>
                <div style={{ padding: '14px', background: '#F8FAFC', borderRadius: '12px' }}><div style={{ fontSize: '0.65rem', color: '#64748B', fontWeight: 700 }}>TIME</div><div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{selected.time}</div></div>
                <div style={{ padding: '14px', background: '#F8FAFC', borderRadius: '12px' }}><div style={{ fontSize: '0.65rem', color: '#64748B', fontWeight: 700 }}>TYPE</div><div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{selected.scheduleType}</div></div>
                <div style={{ padding: '14px', background: '#F8FAFC', borderRadius: '12px' }}><div style={{ fontSize: '0.65rem', color: '#64748B', fontWeight: 700 }}>LOCATION</div><div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{selected.location}</div></div>
              </div>
              {selected.notes && <div style={{ marginBottom: '16px', padding: '12px', background: '#FEFCE8', borderRadius: '10px', fontSize: '0.8rem', color: '#854D0E' }}><b>Notes:</b> {selected.notes}</div>}
              <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 700, marginBottom: '10px' }}>UPDATE STATUS</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {APPOINTMENT_STATUS.slice(0, 3).map(s => {
                  const isActive = selected.status === s.value
                  return <button key={s.value} onClick={() => updateStatus(selected._id, s.value)} className="status-btn" style={{ background: isActive ? s.bg : '#F1F5F9', color: isActive ? s.color : '#64748B', border: `1px solid ${isActive ? s.color : '#E2E8F0'}` }}>{s.label}</button>
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Day List Modal */}
      {selectedDay && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }} onClick={() => setSelectedDay(null)}>
          <div style={{ background: 'white', borderRadius: '20px', width: '95%', maxWidth: '500px', maxHeight: '80vh', overflow: 'auto' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '24px', background: 'linear-gradient(135deg, #1E293B, #334155)', color: 'white', borderRadius: '20px 20px 0 0', position: 'sticky', top: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><h3 style={{ margin: 0, fontWeight: 900, fontSize: '1.3rem' }}>{selectedDay.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</h3><p style={{ margin: '6px 0 0', fontSize: '0.9rem', opacity: 0.85 }}>{selectedDay.appointments.length} Appointments</p></div>
                <button onClick={() => setSelectedDay(null)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '10px', width: '32px', height: '32px', color: 'white', cursor: 'pointer' }}><FontAwesomeIcon icon={faTimes} /></button>
              </div>
            </div>
            <div style={{ padding: '16px' }}>
              {selectedDay.appointments.map(a => {
                const sc = getStatusConfig(a.status)
                return (
                  <div key={a._id} onClick={() => { setSelectedDay(null); setSelected(a) }} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px', background: '#F8FAFC', borderRadius: '12px', cursor: 'pointer', border: '1px solid #E2E8F0', marginBottom: '10px', transition: 'all 0.2s' }}>
                    <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: getCaseColor(a.category), display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: '1rem' }}>{a.patientName?.charAt(0)}</div>
                    <div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{a.patientName}</div><div style={{ fontSize: '0.75rem', color: '#64748B' }}>{a.time} - {a.service}</div></div>
                    <span style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 700, background: sc.bg, color: sc.color }}>{a.status}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }} onClick={() => setShowModal(false)}>
          <div style={{ background: 'white', borderRadius: '24px', width: '95%', maxWidth: '540px', maxHeight: '90vh', overflow: 'auto' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '24px', background: 'linear-gradient(135deg, #1E293B, #334155)', color: 'white', borderRadius: '24px 24px 0 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div><h3 style={{ margin: 0, fontWeight: 900, fontSize: '1.4rem' }}>Book Appointment</h3><p style={{ margin: '6px 0 0', fontSize: '0.85rem', opacity: 0.85 }}>Schedule a patient visit</p></div>
                <button onClick={() => setShowModal(false)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '10px', width: '32px', height: '32px', color: 'white', cursor: 'pointer' }}><FontAwesomeIcon icon={faTimes} /></button>
              </div>
            </div>
            
            <form onSubmit={submit} style={{ padding: '24px' }}>
              {/* Service Type */}
              <div style={{ marginBottom: '18px' }}>
                <label style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748B', display: 'block', marginBottom: '8px' }}>SERVICE TYPE</label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {SCHEDULE_TYPES.map(t => (
                    <button key={t} type="button" onClick={() => setServiceType(t)} className={`type-btn ${serviceType === t ? 'active' : ''}`}>{t}</button>
                  ))}
                </div>
              </div>

              {/* Patient */}
              <div style={{ marginBottom: '18px', position: 'relative' }}>
                <label style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748B', display: 'block', marginBottom: '8px' }}>PATIENT *</label>
                <div style={{ position: 'relative' }}>
                  <FontAwesomeIcon icon={faUser} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                  <input type="text" placeholder="Search patient or resident..." value={form.patientName} onChange={e => setForm({...form, patientName: e.target.value, patientId: ''})} style={{ width: '100%', padding: '14px 14px 14px 40px', borderRadius: '12px', border: '2px solid #E2E8F0', fontWeight: 600, fontSize: '0.9rem', boxSizing: 'border-box' }} />
                </div>
                {form.patientName && !form.patientId && (
                  <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'white', border: '1px solid #E2E8F0', borderRadius: '12px', maxHeight: '150px', overflow: 'auto', zIndex: 20, boxShadow: '0 8px 20px rgba(0,0,0,0.1)', marginTop: '4px' }}>
                    {patients.filter(p => p.name?.toLowerCase().includes(form.patientName.toLowerCase())).map(p => (
                      <div key={p._id} onClick={() => setForm({...form, patientId: p._id, patientName: p.name, patientModel: 'Patient'})} style={{ padding: '12px 16px', borderBottom: '1px solid #F1F5F9', cursor: 'pointer' }}>
                        <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{p.name}</div>
                        <div style={{ fontSize: '0.7rem', color: '#64748B' }}>{p.patientId} • {p.gender} • {p.age} years old</div>
                      </div>
                    ))}
                    {residents
                      .filter(r => `${r.firstName || ''} ${r.lastName || ''}`.toLowerCase().includes(form.patientName.toLowerCase()))
                      .map(r => {
                        const residentName = `${r.firstName || ''} ${r.lastName || ''}`.replace(/\s+/g, ' ').trim()
                        return (
                          <div key={r._id} onClick={() => setForm({...form, patientId: r._id, patientName: residentName, patientModel: 'Resident'})} style={{ padding: '12px 16px', borderBottom: '1px solid #F1F5F9', cursor: 'pointer' }}>
                            <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{residentName}</div>
                            <div style={{ fontSize: '0.7rem', color: '#64748B' }}>{r.residentId || 'Resident'} • {r.gender || 'N/A'} • {r.age || 'N/A'} years old</div>
                          </div>
                        )
                      })}
                  </div>
                )}
              </div>

              {/* Category */}
              <div style={{ marginBottom: '18px' }}>
                <label style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748B', display: 'block', marginBottom: '8px' }}>CATEGORY *</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
                  {Object.entries(CASE_CATEGORIES).map(([cat, data]) => (
                    <div key={cat} onClick={() => handleCategoryChange(cat)} className="cat-btn" style={{ color: data.color, borderColor: form.category === cat ? data.color : '#E2E8F0', background: form.category === cat ? data.bg : 'white' }}>
                      <FontAwesomeIcon icon={CATEGORY_ICONS[cat] || faStethoscope} style={{ fontSize: '1.1rem', marginBottom: '4px' }} />
                      <div className="cat-label" style={{ fontWeight: 700, fontSize: '0.55rem', color: data.color }}>{cat}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Case Type */}
              {form.category && (
                <div style={{ marginBottom: '18px' }}>
                  <label style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748B', display: 'block', marginBottom: '8px' }}>CASE TYPE</label>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {CASE_CATEGORIES[form.category]?.cases.map(c => (
                      <button key={c} type="button" onClick={() => setForm({...form, scheduleType: c, service: c})} style={{ padding: '8px 14px', borderRadius: '8px', border: form.scheduleType === c ? `2px solid ${CASE_CATEGORIES[form.category].color}` : '2px solid #E2E8F0', background: form.scheduleType === c ? CASE_CATEGORIES[form.category].bg : 'white', fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer', color: form.scheduleType === c ? CASE_CATEGORIES[form.category].color : '#64748B' }}>{c}</button>
                    ))}
                  </div>
                </div>
              )}

              {/* Date & Time */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '18px' }}>
                <div><label style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748B', display: 'block', marginBottom: '8px' }}>DATE</label><input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '2px solid #E2E8F0', fontWeight: 600, fontSize: '0.9rem', boxSizing: 'border-box' }} /></div>
                <div><label style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748B', display: 'block', marginBottom: '8px' }}>TIME</label><select value={form.time} onChange={e => setForm({...form, time: e.target.value})} style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '2px solid #E2E8F0', fontWeight: 600, fontSize: '0.9rem', boxSizing: 'border-box' }}>{TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
              </div>

              {/* Urgency & Location */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '18px' }}>
                <div><label style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748B', display: 'block', marginBottom: '8px' }}>URGENCY</label><select value={form.urgency} onChange={e => setForm({...form, urgency: e.target.value})} style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '2px solid #E2E8F0', fontWeight: 600, fontSize: '0.9rem', boxSizing: 'border-box' }}>{URGENCY_LEVELS.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}</select></div>
                <div><label style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748B', display: 'block', marginBottom: '8px' }}>LOCATION</label><select value={form.location} onChange={e => setForm({...form, location: e.target.value})} style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '2px solid #E2E8F0', fontWeight: 600, fontSize: '0.9rem', boxSizing: 'border-box' }}>{LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}</select></div>
              </div>

              {/* Notes */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748B', display: 'block', marginBottom: '8px' }}>NOTES</label>
                <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} placeholder="Additional notes..." style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '2px solid #E2E8F0', fontWeight: 600, fontSize: '0.85rem', minHeight: '80px', resize: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
              </div>

              {/* Protocol Preview */}
              {form.category && form.scheduleType && getIsConsecutive(form.scheduleType) && (
                <div style={{ background: '#F8FAFC', borderRadius: '14px', padding: '16px', marginBottom: '20px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#64748B', marginBottom: '10px' }}>PROTOCOL SCHEDULE ({PROTOCOLS[form.scheduleType].length} VISITS)</div>
                  {PROTOCOLS[form.scheduleType].map((v, i) => { const d = new Date(form.date); d.setDate(d.getDate() + v.weeks * 7); return <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '0.75rem', borderBottom: i < PROTOCOLS[form.scheduleType].length - 1 ? '1px solid #E2E8F0' : 'none' }}><span>{v.focus}</span><span style={{ color: '#64748B' }}>{d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span></div> })}
                </div>
              )}

              <button type="submit" style={{ width: '100%', padding: '16px', background: 'linear-gradient(135deg, #1E293B, #334155)', color: 'white', border: 'none', borderRadius: '14px', fontWeight: 800, fontSize: '1rem', cursor: 'pointer', boxShadow: '0 4px 14px rgba(30,41,59,0.3)' }}>Create Appointment</button>
            </form>
          </div>
        </div>
      )}

      {/* Conflict Detection Modal */}
      {showConflictModal && conflictData && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(15, 23, 42, 0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 6000, padding: '1rem' }}>
          <div style={{ background: 'white', borderRadius: '20px', padding: '2rem', maxWidth: '450px', width: '100%', boxShadow: '0 20px 50px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem', color: '#EF4444' }}>
              <FontAwesomeIcon icon={faExclamationTriangle} size="2x" />
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 900 }}>Scheduling Conflict Detected</h3>
            </div>
            <p style={{ margin: '0 0 1rem', color: '#64748B', fontSize: '0.9rem' }}>
              <strong>{conflictData.patient}</strong> already has an appointment at this date and time.
            </p>
            <div style={{ background: '#FEF2F2', borderRadius: '12px', padding: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
                <span style={{ color: '#64748B' }}>Existing:</span>
                <span style={{ fontWeight: 700, color: '#1E293B' }}>
                  {new Date(conflictData.existingDate).toLocaleDateString()} at {conflictData.existingTime}
                </span>
              </div>
              <div style={{ fontSize: '0.85rem' }}>
                <span style={{ color: '#64748B' }}>Service:</span>
                <span style={{ fontWeight: 700, color: '#1E293B' }}> {conflictData.existingService}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                onClick={() => { setShowConflictModal(false); setConflictData(null); }}
                style={{ flex: 1, padding: '14px', background: '#F1F5F9', color: '#64748B', border: 'none', borderRadius: '12px', fontWeight: 700, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button 
                onClick={() => createAppointment(true)}
                style={{ flex: 1, padding: '14px', background: '#EF4444', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 700, cursor: 'pointer' }}
              >
                Save Anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
