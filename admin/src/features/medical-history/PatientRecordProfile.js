import React, { useState } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { 
  faArrowLeft, 
  faStethoscope, 
  faPills, 
  faVial,
  faSyringe,
  faPlus,
  faTrash,
  faThermometer,
  faWeight,
  faHeartPulse,
  faUserInjured,
  faCalendarAlt,
  faLocationArrow,
  faClipboardList,
  faFlask,
  faNotesMedical,
  faUserCheck
} from "@fortawesome/free-solid-svg-icons"
import ConsultationForm from "./ConsultationForm"
import PrescriptionForm from "./PrescriptionForm"
import LabResultForm from "./LabResultForm"
import ImmunizationForm from "./ImmunizationForm"

const categoryColors = {
  OPD: { bg: '#DBEAFE', text: '#1D4ED8', gradient: 'linear-gradient(135deg, #4169E1, #1E40AF)', accent: '#3B82F6' },
  Prenatal: { bg: '#FCE7F3', text: '#DB2777', gradient: 'linear-gradient(135deg, #EC4899, #BE185D)', accent: '#DB2777' },
  Pediatric: { bg: '#D1FAE5', text: '#059669', gradient: 'linear-gradient(135deg, #10B981, #059669)', accent: '#10B981' },
  Senior: { bg: '#FEF3C7', text: '#D97706', gradient: 'linear-gradient(135deg, #F59E0B, #D97706)', accent: '#F59E0B' },
  Emergency: { bg: '#FEE2E2', text: '#DC2626', gradient: 'linear-gradient(135deg, #EF4444, #DC2626)', accent: '#EF4444' }
}

export default function PatientRecordProfile({ 
  patientId, 
  record,
  onBack, 
  onAddConsultation, 
  showConsultationForm, 
  prefillData, 
  onConsultationSaved,
  onAddConsultationSave,
  onAddPrescription,
  onAddLabResult,
  onAddImmunization,
  onDeletePrescription,
  onDeleteLabResult,
  onDeleteImmunization
}) {
  const [activeTab, setActiveTab] = useState('consultations')
  const [showForms, setShowForms] = useState({ consultation: false, prescription: false, labResult: false, immunization: false })

  if (!record) {
    return (
      <div style={{ padding: '4rem 2rem', textAlign: 'center', background: '#F8FAFC', minHeight: '100vh' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
          <FontAwesomeIcon icon={faUserInjured} size="2x" style={{ color: '#EF4444' }} />
        </div>
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.5rem', fontWeight: 800, color: '#1E293B' }}>Patient record not found</h2>
        <p style={{ margin: '0 0 1.5rem', color: '#64748B' }}>The patient record you're looking for doesn't exist.</p>
        <button onClick={onBack} style={{ padding: '12px 24px', background: '#4169E1', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 700, cursor: 'pointer' }}>Go Back</button>
      </div>
    )
  }

  const categoryStyle = categoryColors[record.category] || { bg: '#F1F5F9', text: '#64748B', gradient: 'linear-gradient(135deg, #64748B, #475569)', accent: '#64748B' }

  const tabs = [
    { id: 'consultations', label: 'Consultations', icon: faStethoscope, count: record.consultations?.length || 0, color: '#4169E1', bg: '#EEF2FF' },
    { id: 'prescriptions', label: 'Prescriptions', icon: faPills, count: record.prescriptions?.length || 0, color: '#8B5CF6', bg: '#F3E8FF' },
    { id: 'labResults', label: 'Lab Results', icon: faVial, count: record.labResults?.length || 0, color: '#10B981', bg: '#D1FAE5' },
    { id: 'immunizations', label: 'Immunizations', icon: faSyringe, count: record.immunizations?.length || 0, color: '#F59E0B', bg: '#FEF3C7' }
  ]

  const handleFormSubmit = (formType) => {
    setShowForms({ ...showForms, [formType]: false })
  }

  const handleConsultationSave = async (data) => {
    if (onAddConsultationSave) {
      await onAddConsultationSave(patientId, data)
    }
    if (onConsultationSaved) {
      onConsultationSaved()
    }
  }

  const handlePrescriptionSave = async (data) => {
    if (onAddPrescription) {
      await onAddPrescription(patientId, data)
    }
    handleFormSubmit('prescription')
  }

  const handleLabResultSave = async (data) => {
    if (onAddLabResult) {
      await onAddLabResult(patientId, data)
    }
    handleFormSubmit('labResult')
  }

  const handleImmunizationSave = async (data) => {
    if (onAddImmunization) {
      await onAddImmunization(patientId, data)
    }
    handleFormSubmit('immunization')
  }

  const handleDeletePrescription = (id) => {
    if (onDeletePrescription) {
      onDeletePrescription(patientId, id)
    }
  }

  const handleDeleteLabResult = (id) => {
    if (onDeleteLabResult) {
      onDeleteLabResult(patientId, id)
    }
  }

  const handleDeleteImmunization = (id) => {
    if (onDeleteImmunization) {
      onDeleteImmunization(patientId, id)
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A'
    const d = new Date(dateStr)
    const day = String(d.getDate()).padStart(2, '0')
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const year = String(d.getFullYear()).slice(-2)
    return `${day}/${month}/${year}`
  }

  return (
    <div style={{ padding: '2rem', minHeight: '100vh', background: '#F8FAFC' }}>
      <style>{`
        @media print { .sidebar, .header, .no-print { display: none !important; } }
        .tab-btn-mr { display: flex; align-items: center; gap: 8px; padding: 10px 16px; border-radius: 10px; border: none; background: transparent; color: #64748B; font-weight: 700; font-size: 0.8rem; cursor: pointer; transition: all 0.2s; white-space: nowrap; }
        .tab-btn-mr:hover { background: #F1F5F9; transform: translateY(-1px); }
        .tab-btn-mr.active { background: #4169E1; color: white; box-shadow: 0 4px 12px rgba(65,105,225,0.3); }
        .data-card-mr { background: white; border-radius: 16px; border: 1px solid #E2E8F0; padding: 1.5rem; transition: all 0.3s; position: relative; overflow: hidden; }
        .data-card-mr:hover { box-shadow: 0 8px 24px rgba(0,0,0,0.08); transform: translateY(-2px); }
        .data-card-mr::before { content: ''; position: absolute; top: 0; left: 0; width: 4px; height: 100%; }
        .add-btn-mr { display: flex; align-items: center; gap: 8px; padding: 10px 18px; border-radius: 10px; border: none; background: #4169E1; color: white; font-weight: 700; font-size: 0.8rem; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 12px rgba(65,105,225,0.3); }
        .add-btn-mr:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(65,105,225,0.4); }
        .add-btn-outline { display: flex; align-items: center; gap: 8px; padding: 10px 18px; border-radius: 10px; border: 2px solid #E2E8F0; background: white; color: #64748B; font-weight: 700; font-size: 0.8rem; cursor: pointer; transition: all 0.2s; }
        .add-btn-outline:hover { border-color: #4169E1; color: #4169E1; background: #EEF2FF; }
        .empty-state-mr { text-align: center; padding: 4rem 2rem; }
        .empty-icon-mr { width: 72px; height: 72px; border-radius: 50%; background: #F1F5F9; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.25rem; }
        .table-row-mr:hover { background: #F8FAFC; }
        .table-row-mr { transition: background 0.2s; }
        .stat-mini-card { background: white; border-radius: 12px; border: 1px solid #E2E8F0; padding: 1rem; text-align: center; transition: all 0.2s; }
        .stat-mini-card:hover { border-color: #CBD5E1; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
        .consultation-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; }
        .vitals-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; }
        .vital-item { display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 8px; font-size: 0.8rem; }
      `}</style>

      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Back Button */}
        <button 
          onClick={onBack} 
          className="no-print"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'white', border: '1px solid #E2E8F0', padding: '10px 18px', borderRadius: '10px', color: '#64748B', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', marginBottom: '1.5rem', boxShadow: '0 2px 4px rgba(0,0,0,0.04)', transition: 'all 0.2s' }}
        >
          <FontAwesomeIcon icon={faArrowLeft} />
          Back to List
        </button>

        {/* Patient Header Card - Enhanced */}
        <div style={{ 
          background: 'white', 
          borderRadius: '20px', 
          border: '1px solid #E2E8F0',
          overflow: 'hidden',
          marginBottom: '1.5rem',
          boxShadow: '0 4px 16px rgba(0,0,0,0.06)'
        }}>
          <div style={{ height: '6px', background: categoryStyle.gradient }}></div>
          
          <div style={{ padding: '1.75rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
            {/* Left: Avatar & Basic Info */}
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
              <div style={{
                width: '80px',
                height: '80px',
                borderRadius: '20px',
                background: categoryStyle.gradient,
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.75rem',
                fontWeight: 900,
                boxShadow: `0 8px 24px ${categoryStyle.text}30`,
                flexShrink: 0
              }}>
                {record.patientAvatar}
              </div>
              
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px', flexWrap: 'wrap' }}>
                  <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 900, color: '#0F172A' }}>
                    {record.patientName}
                  </h1>
                  <span style={{
                    padding: '5px 12px',
                    borderRadius: '999px',
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    background: categoryStyle.bg,
                    color: categoryStyle.text,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    {record.category}
                  </span>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', fontWeight: 700, color: '#4169E1', background: '#EEF2FF', padding: '4px 10px', borderRadius: '6px' }}>
                    {record.patientId}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#64748B' }}>
                    <FontAwesomeIcon icon={faUserInjured} style={{ fontSize: '0.75rem', color: categoryStyle.accent }} /> {record.age} yrs, {record.sex}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#64748B' }}>
                    <FontAwesomeIcon icon={faHeartPulse} style={{ fontSize: '0.75rem', color: '#EF4444' }} /> {record.bloodType || 'N/A'}
                  </span>
                </div>
                
                <div style={{ display: 'flex', gap: '20px', fontSize: '0.8rem', color: '#64748B', flexWrap: 'wrap' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <FontAwesomeIcon icon={faLocationArrow} style={{ fontSize: '0.75rem' }} /> {record.address || 'No address'}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <FontAwesomeIcon icon={faCalendarAlt} style={{ fontSize: '0.75rem' }} /> {record.contact || 'No contact'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Alerts */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                {record.knownConditions && record.knownConditions !== 'None' && (
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, background: '#FEF3C7', color: '#92400E', padding: '5px 10px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <FontAwesomeIcon icon={faNotesMedical} style={{ fontSize: '0.65rem' }} /> {record.knownConditions}
                  </span>
                )}
                {record.allergies && record.allergies !== 'None known' && record.allergies !== 'None' && (
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, background: '#FEE2E2', color: '#DC2626', padding: '5px 10px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <FontAwesomeIcon icon={faUserCheck} style={{ fontSize: '0.65rem' }} /> {record.allergies}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats Row - Enhanced */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(4, 1fr)', 
          gap: '1rem', 
          marginBottom: '1.5rem' 
        }}>
          <div className="stat-mini-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '4px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FontAwesomeIcon icon={faStethoscope} style={{ color: '#4169E1', fontSize: '0.85rem' }} />
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#4169E1' }}>{record.consultations?.length || 0}</div>
            </div>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Consultations</div>
          </div>
          <div className="stat-mini-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '4px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#F3E8FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FontAwesomeIcon icon={faPills} style={{ color: '#8B5CF6', fontSize: '0.85rem' }} />
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#8B5CF6' }}>{record.prescriptions?.length || 0}</div>
            </div>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Prescriptions</div>
          </div>
          <div className="stat-mini-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '4px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#D1FAE5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FontAwesomeIcon icon={faVial} style={{ color: '#10B981', fontSize: '0.85rem' }} />
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#10B981' }}>{record.labResults?.length || 0}</div>
            </div>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Lab Results</div>
          </div>
          <div className="stat-mini-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '4px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FontAwesomeIcon icon={faSyringe} style={{ color: '#F59E0B', fontSize: '0.85rem' }} />
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#F59E0B' }}>{record.immunizations?.length || 0}</div>
            </div>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Immunizations</div>
          </div>
        </div>

        {/* Tab Navigation - Enhanced */}
        <div 
          className="no-print"
          style={{ 
            display: 'flex', 
            gap: '6px', 
            marginBottom: '1.5rem', 
            background: 'white', 
            padding: '10px 12px',
            borderRadius: '16px',
            border: '1px solid #E2E8F0',
            overflowX: 'auto',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
          }}
        >
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`tab-btn-mr ${activeTab === tab.id ? 'active' : ''}`}
              style={activeTab === tab.id ? { background: tab.color, color: 'white' } : {}}
            >
              <FontAwesomeIcon icon={tab.icon} style={{ fontSize: '0.85rem' }} />
              {tab.label}
              <span style={{
                padding: '2px 8px',
                borderRadius: '999px',
                background: activeTab === tab.id ? 'rgba(255,255,255,0.2)' : tab.bg,
                color: activeTab === tab.id ? 'white' : tab.color,
                fontSize: '0.7rem',
                fontWeight: 800
              }}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Content Area - Enhanced */}
        <div style={{ background: 'white', borderRadius: '20px', border: '1px solid #E2E8F0', padding: '2rem', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          {activeTab === 'consultations' && (
            <div>
              <div className="consultation-header">
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FontAwesomeIcon icon={faClipboardList} style={{ color: '#4169E1', fontSize: '1rem' }} />
                  </span>
                  <span>Consultation History</span>
                </h3>
                <button onClick={() => setShowForms({ ...showForms, consultation: true })} className="add-btn-mr">
                  <FontAwesomeIcon icon={faPlus} /> New Consultation
                </button>
              </div>

              {showForms.consultation && (
                <ConsultationForm 
                  patientId={patientId} 
                  onClose={() => setShowForms({ ...showForms, consultation: false })}
                  onSuccess={() => handleFormSubmit('consultation')}
                  onSave={handleConsultationSave}
                  prefillData={prefillData}
                />
              )}

              {!record.consultations || record.consultations.length === 0 ? (
                <div className="empty-state-mr">
                  <div className="empty-icon-mr"><FontAwesomeIcon icon={faClipboardList} size="2x" style={{ color: '#94A3B8' }} /></div>
                  <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>No consultations recorded</h4>
                  <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Start by adding the first consultation for this patient</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {record.consultations.map((consultation, index) => (
                    <div key={consultation.id} className="data-card-mr" style={{ borderLeft: `4px solid ${categoryStyle.accent}` }}>
                      {/* Header */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ fontSize: '0.9rem', fontWeight: 900, color: '#4169E1' }}>#{index + 1}</span>
                          </div>
                          <div>
                            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#4169E1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <FontAwesomeIcon icon={faCalendarAlt} style={{ fontSize: '0.8rem' }} />
                              {formatDate(consultation.date)}
                            </span>
                          </div>
                        </div>
                        <button onClick={() => { alert('Delete consultation?') }} style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: '8px', borderRadius: '8px', transition: 'all 0.2s' }}>
                          <FontAwesomeIcon icon={faTrash} />
                        </button>
                      </div>
                      
                      {/* Main Content Grid */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                        <div style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FEF2F2, #FEE2E2)', borderRadius: '12px', border: '1px solid #FECACA' }}>
                          <p style={{ margin: '0 0 6px', fontSize: '0.65rem', fontWeight: 800, color: '#DC2626', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Chief Complaint</p>
                          <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', color: '#7F1D1D' }}>{consultation.chiefComplaint}</p>
                        </div>
                        <div style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #EEF2FF, #DBEAFE)', borderRadius: '12px', border: '1px solid #BFDBFE' }}>
                          <p style={{ margin: '0 0 6px', fontSize: '0.65rem', fontWeight: 800, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Diagnosis</p>
                          <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', color: '#1E40AF' }}>{consultation.diagnosis}</p>
                        </div>
                        <div style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #D1FAE5, #A7F3D0)', borderRadius: '12px', border: '1px solid #6EE7B7' }}>
                          <p style={{ margin: '0 0 6px', fontSize: '0.65rem', fontWeight: 800, color: '#059669', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Treatment</p>
                          <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', color: '#047857' }}>{consultation.treatment}</p>
                        </div>
                      </div>
                      
                      {/* Notes */}
                      {consultation.notes && (
                        <div style={{ padding: '14px 16px', background: '#F8FAFC', borderRadius: '12px', marginBottom: '1rem', border: '1px solid #E2E8F0' }}>
                          <p style={{ margin: '0 0 4px', fontSize: '0.65rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Clinical Notes</p>
                          <p style={{ margin: 0, fontWeight: 500, fontSize: '0.9rem', color: '#475569', lineHeight: 1.5 }}>{consultation.notes}</p>
                        </div>
                      )}
                      
                      {/* Vitals */}
                      <div className="vitals-grid">
                        {consultation.bloodPressure && (
                          <div className="vital-item" style={{ background: '#FEF2F2' }}>
                            <FontAwesomeIcon icon={faHeartPulse} style={{ color: '#EF4444', fontSize: '0.85rem' }} />
                            <span style={{ fontWeight: 700, color: '#7F1D1D' }}>{consultation.bloodPressure}</span>
                            <span style={{ fontSize: '0.7rem', color: '#64748B' }}>BP</span>
                          </div>
                        )}
                        {consultation.temperature && (
                          <div className="vital-item" style={{ background: '#FEF3C7' }}>
                            <FontAwesomeIcon icon={faThermometer} style={{ color: '#D97706', fontSize: '0.85rem' }} />
                            <span style={{ fontWeight: 700, color: '#92400E' }}>{consultation.temperature}</span>
                            <span style={{ fontSize: '0.7rem', color: '#64748B' }}>Temp</span>
                          </div>
                        )}
                        {consultation.weight && (
                          <div className="vital-item" style={{ background: '#DBEAFE' }}>
                            <FontAwesomeIcon icon={faWeight} style={{ color: '#2563EB', fontSize: '0.85rem' }} />
                            <span style={{ fontWeight: 700, color: '#1E40AF' }}>{consultation.weight}</span>
                            <span style={{ fontSize: '0.7rem', color: '#64748B' }}>Weight</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'prescriptions' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#F3E8FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FontAwesomeIcon icon={faPills} style={{ color: '#8B5CF6', fontSize: '1rem' }} />
                  </span>
                  <span>Prescription Records</span>
                </h3>
                <button onClick={() => setShowForms({ ...showForms, prescription: true })} className="add-btn-mr">
                  <FontAwesomeIcon icon={faPlus} /> Add Prescription
                </button>
              </div>

              {showForms.prescription && (
                <PrescriptionForm 
                  patientId={patientId} 
                  onClose={() => setShowForms({ ...showForms, prescription: false })}
                  onSuccess={() => handleFormSubmit('prescription')}
                  onSave={handlePrescriptionSave}
                />
              )}

              {!record.prescriptions || record.prescriptions.length === 0 ? (
                <div className="empty-state-mr">
                  <div className="empty-icon-mr"><FontAwesomeIcon icon={faPills} size="2x" style={{ color: '#94A3B8' }} /></div>
                  <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>No prescriptions recorded</h4>
                  <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Add the first prescription for this patient</p>
                </div>
              ) : (
                <div style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid #E2E8F0' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC' }}>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Medicine</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Dosage</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Frequency</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Duration</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date</th>
                        <th style={{ textAlign: 'center', padding: '14px 16px', width: '60px' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {record.prescriptions.map(rx => (
                        <tr key={rx.id} className="table-row-mr" style={{ borderTop: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '14px 16px', fontWeight: 700, color: '#1E293B' }}>{rx.medicine}</td>
                          <td style={{ padding: '14px 16px', color: '#64748B' }}>{rx.dosage}</td>
                          <td style={{ padding: '14px 16px', color: '#64748B' }}>{rx.frequency}</td>
                          <td style={{ padding: '14px 16px', color: '#64748B' }}>{rx.duration}</td>
                          <td style={{ padding: '14px 16px', color: '#64748B' }}>{formatDate(rx.datePrescribed)}</td>
                          <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                            <button onClick={() => { handleDeletePrescription(rx.id); alert('Prescription deleted') }} style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: '6px', borderRadius: '6px' }}>
                              <FontAwesomeIcon icon={faTrash} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'labResults' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#D1FAE5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FontAwesomeIcon icon={faFlask} style={{ color: '#10B981', fontSize: '1rem' }} />
                  </span>
                  <span>Laboratory Results</span>
                </h3>
                <button onClick={() => setShowForms({ ...showForms, labResult: true })} className="add-btn-mr">
                  <FontAwesomeIcon icon={faPlus} /> Add Result
                </button>
              </div>

              {showForms.labResult && (
                <LabResultForm 
                  patientId={patientId} 
                  onClose={() => setShowForms({ ...showForms, labResult: false })}
                  onSuccess={() => handleFormSubmit('labResult')}
                  onSave={handleLabResultSave}
                />
              )}

              {!record.labResults || record.labResults.length === 0 ? (
                <div className="empty-state-mr">
                  <div className="empty-icon-mr"><FontAwesomeIcon icon={faFlask} size="2x" style={{ color: '#94A3B8' }} /></div>
                  <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>No lab results recorded</h4>
                  <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Add the first laboratory result for this patient</p>
                </div>
              ) : (
                <div style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid #E2E8F0' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC' }}>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Test Name</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Result</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Normal Range</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Remarks</th>
                        <th style={{ textAlign: 'center', padding: '14px 16px', width: '60px' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {record.labResults.map(lab => (
                        <tr key={lab.id} className="table-row-mr" style={{ borderTop: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '14px 16px', fontWeight: 700, color: '#1E293B' }}>{lab.testName}</td>
                          <td style={{ padding: '14px 16px', fontWeight: 600, color: '#475569' }}>{lab.result}</td>
                          <td style={{ padding: '14px 16px', color: '#64748B', fontSize: '0.85rem' }}>{lab.normalRange || 'N/A'}</td>
                          <td style={{ padding: '14px 16px', color: '#64748B' }}>{formatDate(lab.dateOfTest)}</td>
                          <td style={{ padding: '14px 16px' }}>
                            <span style={{
                              padding: '4px 10px',
                              borderRadius: '999px',
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              background: lab.remarks === 'Normal' ? '#D1FAE5' : lab.remarks === 'Abnormal' ? '#FEE2E2' : '#FEF3C7',
                              color: lab.remarks === 'Normal' ? '#059669' : lab.remarks === 'Abnormal' ? '#DC2626' : '#D97706'
                            }}>
                              {lab.remarks}
                            </span>
                          </td>
                          <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                            <button onClick={() => { handleDeleteLabResult(lab.id); alert('Lab result deleted') }} style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: '6px', borderRadius: '6px' }}>
                              <FontAwesomeIcon icon={faTrash} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'immunizations' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FontAwesomeIcon icon={faSyringe} style={{ color: '#F59E0B', fontSize: '1rem' }} />
                  </span>
                  <span>Immunization Records</span>
                </h3>
                <button onClick={() => setShowForms({ ...showForms, immunization: true })} className="add-btn-mr">
                  <FontAwesomeIcon icon={faPlus} /> Add Immunization
                </button>
              </div>

              {showForms.immunization && (
                <ImmunizationForm 
                  patientId={patientId} 
                  onClose={() => setShowForms({ ...showForms, immunization: false })}
                  onSuccess={() => handleFormSubmit('immunization')}
                  onSave={handleImmunizationSave}
                />
              )}

              {!record.immunizations || record.immunizations.length === 0 ? (
                <div className="empty-state-mr">
                  <div className="empty-icon-mr"><FontAwesomeIcon icon={faSyringe} size="2x" style={{ color: '#94A3B8' }} /></div>
                  <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>No immunizations recorded</h4>
                  <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Add the first immunization record for this patient</p>
                </div>
              ) : (
                <div style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid #E2E8F0' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC' }}>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Vaccine</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date Given</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Next Due</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                        <th style={{ textAlign: 'center', padding: '14px 16px', width: '60px' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {record.immunizations.map(imm => {
                        let status = 'Given', statusColor = '#059669', statusBg = '#D1FAE5'
                        if (imm.nextDueDate) {
                          const dueDate = new Date(imm.nextDueDate), today = new Date()
                          const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24))
                          if (diffDays < 0) { status = 'Overdue'; statusColor = '#DC2626'; statusBg = '#FEE2E2' }
                          else if (diffDays <= 7) { status = 'Due Soon'; statusColor = '#D97706'; statusBg = '#FEF3C7' }
                        }
                        return (
                          <tr key={imm.id} className="table-row-mr" style={{ borderTop: '1px solid #F1F5F9' }}>
                            <td style={{ padding: '14px 16px', fontWeight: 700, color: '#1E293B' }}>{imm.vaccineName}</td>
                            <td style={{ padding: '14px 16px', color: '#64748B' }}>{formatDate(imm.dateGiven)}</td>
                            <td style={{ padding: '14px 16px', color: '#64748B' }}>{imm.nextDueDate ? formatDate(imm.nextDueDate) : 'N/A'}</td>
                            <td style={{ padding: '14px 16px' }}>
                              <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 700, background: statusBg, color: statusColor }}>{status}</span>
                            </td>
                            <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                              <button onClick={() => { handleDeleteImmunization(imm.id); alert('Immunization deleted') }} style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: '6px', borderRadius: '6px' }}>
                                <FontAwesomeIcon icon={faTrash} />
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
