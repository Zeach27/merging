import React, { useState, useMemo } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { 
  faArrowLeft, 
  faStethoscope, 
  faPills, 
  faVial,
  faPlus,
  faTrash,
  faThermometer,
  faWeight,
  faHeartPulse,
  faUserInjured,
  faCalendarAlt,
  faLocationArrow,
  faClipboardList,
  faNotesMedical,
  faUserCheck,
  faChevronRight,
  faFileCirclePlus,
  faUsers,
  faLungs,
  faBaby,
  faTeeth,
  faLungsVirus,
  faHeart,
  faSyringe as faSyringeAlt,
  faClipboardCheck,
  faXRay,
  
  faBabyCarriage,
  faEye,
  faHospital,
  faMicroscope,
  faCalendarCheck,
  faCheckCircle,
  faExclamationTriangle,
  faArrowUp
} from "@fortawesome/free-solid-svg-icons"
import ConsultationForm from "./ConsultationForm"
import PrescriptionForm from "./PrescriptionForm"
import LabResultForm from "./LabResultForm"
import ImmunizationForm from "./ImmunizationForm"
import CaseTypeSelector from "./CaseTypeSelector"

const categoryColors = {
  OPD: { bg: '#DBEAFE', text: '#1D4ED8', gradient: 'linear-gradient(135deg, #4169E1, #1E40AF)', accent: '#3B82F6' },
  Prenatal: { bg: '#FCE7F3', text: '#DB2777', gradient: 'linear-gradient(135deg, #EC4899, #BE185D)', accent: '#DB2777' },
  Pediatric: { bg: '#D1FAE5', text: '#059669', gradient: 'linear-gradient(135deg, #10B981, #059669)', accent: '#10B981' },
  Senior: { bg: '#FEF3C7', text: '#D97706', gradient: 'linear-gradient(135deg, #F59E0B, #D97706)', accent: '#F59E0B' },
  Emergency: { bg: '#FEE2E2', text: '#DC2626', gradient: 'linear-gradient(135deg, #EF4444, #DC2626)', accent: '#EF4444' }
}

export const CASE_TYPES = {
  opd: { 
    id: 'opd', 
    label: 'OPD', 
    name: 'General OPD',
    icon: faStethoscope, 
    color: '#4169E1', 
    bg: '#EEF2FF',
    defaultCase: true 
  },
  prenatal: { 
    id: 'prenatal', 
    label: 'Prenatal', 
    name: 'Prenatal Care',
    icon: faBabyCarriage, 
    color: '#DB2777', 
    bg: '#FCE7F3' 
  },
  tb: { 
    id: 'tb', 
    label: 'TB DOTS', 
    name: 'Tuberculosis DOTS',
    icon: faLungs, 
    color: '#4F46E5', 
    bg: '#E0E7FF' 
  },
  childcare: { 
    id: 'childcare', 
    label: 'Child Care', 
    name: 'Child Care',
    icon: faBaby, 
    color: '#059669', 
    bg: '#D1FAE5' 
  },
  vaccination: { 
    id: 'vaccination', 
    label: 'Vaccination', 
    name: 'Vaccination',
    icon: faSyringeAlt, 
    color: '#7C3AED', 
    bg: '#EDE9FE' 
  },
  ncd: { 
    id: 'ncd', 
    label: 'NCD', 
    name: 'Non-Communicable Disease',
    icon: faHeartPulse, 
    color: '#DC2626', 
    bg: '#FEE2E2' 
  },
  dental: { 
    id: 'dental', 
    label: 'Dental', 
    name: 'Dental Care',
    icon: faTeeth, 
    color: '#D97706', 
    bg: '#FEF3C7' 
  },
  familyplanning: { 
    id: 'familyplanning', 
    label: 'Family Planning', 
    name: 'Family Planning',
    icon: faUsers, 
    color: '#0891B2', 
    bg: '#CFFAFE' 
  },
  hypertension: { 
    id: 'hypertension', 
    label: 'Hypertension', 
    name: 'Hypertension',
    icon: faHeart, 
    color: '#DC2626', 
    bg: '#FEE2E2' 
  },
  diabetes: { 
    id: 'diabetes', 
    label: 'Diabetes', 
    name: 'Diabetes',
    icon: faMicroscope, 
    color: '#7C3AED', 
    bg: '#EDE9FE' 
  },
  asthma: { 
    id: 'asthma', 
    label: 'Asthma', 
    name: 'Asthma',
    icon: faLungsVirus, 
    color: '#059669', 
    bg: '#D1FAE5' 
  },
  consultation: { 
    id: 'consultation', 
    label: 'Consultation', 
    name: 'General Consultation',
    icon: faClipboardList, 
    color: '#4169E1', 
    bg: '#EEF2FF' 
  }
}

export const CASE_SPECIFIC_TABS = {
  tb: [
    { id: 'consultations', label: 'Consultations', icon: faStethoscope, default: true },
    { id: 'sputum', label: 'Sputum Results', icon: faMicroscope },
    { id: 'xray', label: 'X-Ray Reports', icon: faXRay },
    { id: 'adherence', label: 'Medication Adherence', icon: faCheckCircle },
    { id: 'treatment', label: 'Treatment Plan', icon: faClipboardCheck },
    { id: 'followup', label: 'Follow-up Schedule', icon: faCalendarCheck },
    { id: 'prescriptions', label: 'Prescriptions', icon: faPills },
    { id: 'labResults', label: 'Lab Results', icon: faVial },
  ],
  prenatal: [
    { id: 'consultations', label: 'Prenatal Checkups', icon: faBabyCarriage, default: true },
    { id: 'ultrasound', label: 'Ultrasound', icon: faEye },
    { id: 'trimester', label: 'Trimester Monitoring', icon: faCalendarCheck },
    { id: 'maternal', label: 'Maternal Vitals', icon: faHeartPulse },
    { id: 'prescriptions', label: 'Prescriptions', icon: faPills },
    { id: 'labResults', label: 'Lab Results', icon: faVial },
    { id: 'immunizations', label: 'Immunizations', icon: faSyringeAlt },
  ],
  hypertension: [
    { id: 'consultations', label: 'Consultations', icon: faStethoscope, default: true },
    { id: 'bpMonitoring', label: 'BP Monitoring', icon: faHeartPulse },
    { id: 'medication', label: 'Medication Logs', icon: faPills },
    { id: 'followup', label: 'Follow-up Visits', icon: faCalendarCheck },
    { id: 'labResults', label: 'Lab Results', icon: faVial },
  ],
  diabetes: [
    { id: 'consultations', label: 'Consultations', icon: faStethoscope, default: true },
    { id: 'glucose', label: 'Glucose Monitoring', icon: faMicroscope },
    { id: 'medication', label: 'Medication Logs', icon: faPills },
    { id: 'complications', label: 'Complications', icon: faExclamationTriangle },
    { id: 'labResults', label: 'Lab Results', icon: faVial },
    { id: 'followup', label: 'Follow-up Schedule', icon: faCalendarCheck },
  ],
  childcare: [
    { id: 'consultations', label: 'Checkups', icon: faStethoscope, default: true },
    { id: 'growth', label: 'Growth Monitoring', icon: faArrowUp },
    { id: 'development', label: 'Development', icon: faBaby },
    { id: 'immunizations', label: 'Immunizations', icon: faSyringeAlt },
    { id: 'labResults', label: 'Lab Results', icon: faVial },
    { id: 'prescriptions', label: 'Prescriptions', icon: faPills },
  ],
  default: [
    { id: 'consultations', label: 'Consultations', icon: faStethoscope, default: true },
    { id: 'prescriptions', label: 'Prescriptions', icon: faPills },
    { id: 'labResults', label: 'Lab Results', icon: faVial },
    { id: 'immunizations', label: 'Immunizations', icon: faSyringeAlt },
    { id: 'referrals', label: 'Referrals', icon: faHospital },
  ]
}

const getTabsForCase = (caseId) => {
  if (CASE_SPECIFIC_TABS[caseId]) {
    return CASE_SPECIFIC_TABS[caseId]
  }
  return CASE_SPECIFIC_TABS.default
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
  onDeleteConsultation,
  onDeletePrescription,
  onDeleteLabResult,
  onDeleteImmunization,
  onBackToPatientList,
  onAddCase,
  onDeleteCase
}) {
  const [activeTab, setActiveTab] = useState('consultations')
  const [showForms, setShowForms] = useState({ consultation: false, prescription: false, labResult: false, immunization: false })
  const [showCaseSelector, setShowCaseSelector] = useState(false)
  const [selectedCaseId, setSelectedCaseId] = useState(null)
  const [caseList, setCaseList] = useState([])
  const [showDeliveryModal, setShowDeliveryModal] = useState(false)
  const [deliveryFormData, setDeliveryFormData] = useState({
    babyFullName: '',
    babyDateOfBirth: '',
    babyTimeOfBirth: '',
    babySex: 'Male',
    babyPlaceOfBirth: 'Hospital',
    babyBirthWeight: '',
    babyBirthLength: '',
    babyDeliveryType: 'Normal Spontaneous Delivery',
    babyBirthOutcome: 'Alive',
    babyComplications: 'No',
    babyComplicationsNotes: '',
    babyVitaminK: 'Yes',
    babyEyeOintment: 'Yes',
    babyBreastfeeding: 'Yes',
    babyNewbornScreening: 'Pending',
    babyBcgGiven: 'No',
    babyBcgDate: '',
    babyHepBGiven: 'No',
    babyHepBDate: '',
    babyFirstCheckupDate: '',
    babyAssignedWorker: '',
    babyRemarks: ''
  })

  React.useEffect(() => {
    if (record?.cases && Array.isArray(record.cases)) {
      setCaseList(record.cases)
      if (!selectedCaseId && record.cases.length > 0) {
        const defaultCase = record.cases.find(c => c.isDefault) || record.cases[0]
        setSelectedCaseId(defaultCase?.id || null)
      }
    } else {
      const defaultCaseId = 'opd'
      const existingCases = [
        { id: defaultCaseId, label: CASE_TYPES.opd.label, name: CASE_TYPES.opd.name, isDefault: true, records: {} }
      ]
      setCaseList(existingCases)
      setSelectedCaseId(defaultCaseId)
    }
  }, [record, selectedCaseId])

  const selectedCase = useMemo(() => {
    return caseList.find(c => c.id === selectedCaseId) || caseList[0]
  }, [caseList, selectedCaseId])

  const selectedCaseType = selectedCase ? CASE_TYPES[selectedCase.id] || CASE_TYPES.opd : CASE_TYPES.opd

  const currentTabs = useMemo(() => {
    return getTabsForCase(selectedCaseId)
  }, [selectedCaseId])

  React.useEffect(() => {
    const tabs = getTabsForCase(selectedCaseId)
    if (!tabs.find(t => t.id === activeTab)) {
      setActiveTab(tabs.find(t => t.default)?.id || tabs[0]?.id || 'consultations')
    }
  }, [selectedCaseId, activeTab])

  const handleSelectCase = (caseId) => {
    setSelectedCaseId(caseId)
    const tabs = getTabsForCase(caseId)
    setActiveTab(tabs.find(t => t.default)?.id || tabs[0]?.id || 'consultations')
    setShowForms({ consultation: false, prescription: false, labResult: false, immunization: false })
  }

  const handleAddNewCase = (newCaseType, initialRecord) => {
    const caseType = CASE_TYPES[newCaseType]
    if (!caseType) return

    // Convert delivered prenatal submissions into Child Care so the new baby
    // is tracked under pediatric workflow while preserving the prenatal form data.
    const deliveredPrenatal = newCaseType === 'prenatal' && initialRecord?.prenatalStatus === 'Delivered'
    const resolvedCaseType = deliveredPrenatal ? CASE_TYPES.childcare : caseType
    const resolvedCaseId = deliveredPrenatal ? 'childcare' : newCaseType

    const newbornSummary = deliveredPrenatal ? {
      dateOfBirth: initialRecord.babyDateOfBirth || null,
      timeOfBirth: initialRecord.babyTimeOfBirth || '',
      fullName: initialRecord.babyFullName || '',
      sex: initialRecord.babySex || '',
      placeOfBirth: initialRecord.babyPlaceOfBirth || '',
      birthWeight: initialRecord.babyBirthWeight || '',
      birthLength: initialRecord.babyBirthLength || '',
      deliveryType: initialRecord.babyDeliveryType || '',
      birthOutcome: initialRecord.babyBirthOutcome || '',
      complications: initialRecord.babyComplications || '',
      complicationsNotes: initialRecord.babyComplicationsNotes || '',
      vitaminK: initialRecord.babyVitaminK || '',
      eyeOintment: initialRecord.babyEyeOintment || '',
      breastfeeding: initialRecord.babyBreastfeeding || '',
      newbornScreening: initialRecord.babyNewbornScreening || '',
      bcgGiven: initialRecord.babyBcgGiven || '',
      bcgDate: initialRecord.babyBcgDate || null,
      hepBGiven: initialRecord.babyHepBGiven || '',
      hepBDate: initialRecord.babyHepBDate || null,
      firstCheckupDate: initialRecord.babyFirstCheckupDate || null,
      assignedWorker: initialRecord.babyAssignedWorker || '',
      remarks: initialRecord.babyRemarks || ''
    } : null

    const newCase = {
      id: resolvedCaseId,
      label: resolvedCaseType.label,
      name: resolvedCaseType.name,
      isDefault: false,
      clinicalData: deliveredPrenatal ? newbornSummary : (initialRecord || null),
      prenatalSource: deliveredPrenatal ? initialRecord : null,
      records: {
        consultations: [],
        prescriptions: [],
        labResults: [],
        immunizations: [],
        referrals: [],
        sputum: [],
        xray: [],
        adherence: [],
        treatment: [],
        followup: [],
        ultrasound: [],
        trimester: [],
        maternal: [],
        bpMonitoring: [],
        medication: [],
        glucose: [],
        complications: [],
        growth: [],
        development: []
      }
    }

    // attach initial record (e.g. from the modal form) into the consultations of the new case
    if (initialRecord) {
      const rec = { id: `rec_${Date.now()}`, ...initialRecord }
      newCase.records.consultations = [rec, ...(newCase.records.consultations || [])]
    }

    const updatedCases = [...caseList, newCase]
    setCaseList(updatedCases)
    setSelectedCaseId(resolvedCaseId)
    setShowCaseSelector(false)

    if (onAddCase) {
      onAddCase(patientId, newCase)
    }

    // forward to consultation save handler so backend persistence can occur
    if (initialRecord && onAddConsultationSave) {
      onAddConsultationSave(patientId, resolvedCaseId, {
        ...initialRecord,
        caseType: resolvedCaseId,
        deliveredPrenatal
      })
    }
  }

  const handleDeleteCase = (caseId) => {
    if (caseId === 'opd') return

    const caseToDelete = caseList.find(c => c.id === caseId)
    if (!caseToDelete || caseToDelete.isDefault) return

    const updatedCases = caseList.filter(c => c.id !== caseId)
    setCaseList(updatedCases)
    
    if (selectedCaseId === caseId) {
      setSelectedCaseId(updatedCases[0]?.id || 'opd')
    }

    if (onDeleteCase) {
      onDeleteCase(patientId, caseId)
    }
  }

  const getRecordForTab = (tabId) => {
    if (!selectedCase?.records) return []
    return selectedCase.records[tabId] || []
  }

  const getRecordCounts = () => {
    if (!selectedCase?.records) return { consultations: 0, prescriptions: 0, labResults: 0, immunizations: 0 }
    const records = selectedCase.records
    return {
      consultations: records.consultations?.length || 0,
      prescriptions: records.prescriptions?.length || 0,
      labResults: records.labResults?.length || 0,
      immunizations: records.immunizations?.length || 0
    }
  }

  const getTabCount = (tabId) => {
    const records = getRecordForTab(tabId)
    return records?.length || 0
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A'
    const d = new Date(dateStr)
    const day = String(d.getDate()).padStart(2, '0')
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const year = String(d.getFullYear()).slice(-2)
    return `${day}/${month}/${year}`
  }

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
  const counts = getRecordCounts()

  return (
    <div style={{ padding: '2rem', minHeight: '100vh', background: '#F8FAFC' }}>
      <style>{`
        .tab-btn-mr { display: flex; align-items: center; gap: 8px; padding: 10px 16px; border-radius: 10px; border: none; background: transparent; color: #64748B; font-weight: 700; font-size: 0.8rem; cursor: pointer; transition: all 0.2s; white-space: nowrap; }
        .tab-btn-mr:hover { background: #F1F5F9; transform: translateY(-1px); }
        .tab-btn-mr.active { background: ${selectedCaseType.color}; color: white; box-shadow: 0 4px 12px ${selectedCaseType.color}40; }
        .data-card-mr { background: white; border-radius: 16px; border: 1px solid #E2E8F0; padding: 1.5rem; transition: all 0.3s; position: relative; overflow: hidden; }
        .data-card-mr:hover { box-shadow: 0 8px 24px rgba(0,0,0,0.08); transform: translateY(-2px); }
        .data-card-mr::before { content: ''; position: absolute; top: 0; left: 0; width: 4px; height: 100%; }
        .add-btn-mr { display: flex; align-items: center; gap: 8px; padding: 10px 18px; border-radius: 10px; border: none; background: ${selectedCaseType.color}; color: white; font-weight: 700; font-size: 0.8rem; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 12px ${selectedCaseType.color}40; }
        .add-btn-mr:hover { transform: translateY(-2px); box-shadow: 0 6px 16px ${selectedCaseType.color}50; }
        .empty-state-mr { text-align: center; padding: 4rem 2rem; }
        .empty-icon-mr { width: 72px; height: 72px; border-radius: 50%; background: #F1F5F9; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.25rem; }
        .stat-mini-card { background: white; border-radius: 12px; border: 1px solid #E2E8F0; padding: 1rem; text-align: center; transition: all 0.2s; }
        .stat-mini-card:hover { border-color: #CBD5E1; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
        .case-pill { display: flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: 20px; font-weight: 700; font-size: 0.8rem; cursor: pointer; transition: all 0.2s; border: none; }
        .case-pill:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
        .case-pill.active { color: white; box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
        .case-pill-remove { background: rgba(255,255,255,0.3); border: none; width: 18px; height: 18px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; color: inherit; font-size: 0.7rem; margin-left: 2px; }
        .case-pill-remove:hover { background: rgba(255,255,255,0.5); }
      `}</style>

      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Top Row: Back Button and Add New Cases Button */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <button 
            onClick={onBack} 
            style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'white', border: '1px solid #E2E8F0', padding: '10px 18px', borderRadius: '10px', color: '#64748B', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.04)', transition: 'all 0.2s' }}
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            Back
          </button>

          <button
            onClick={() => setShowCaseSelector(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              background: 'linear-gradient(135deg, #10B981, #059669)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(16,185,129,0.35)',
              transition: 'all 0.3s'
            }}
          >
            <FontAwesomeIcon icon={faFileCirclePlus} />
            Add New Cases
          </button>
        </div>

        {/* Case Type Selector Modal */}
        <CaseTypeSelector 
          isOpen={showCaseSelector}
          onClose={() => setShowCaseSelector(false)}
          onSelect={handleAddNewCase}
          existingCases={caseList.map(c => c.id)}
        />

        {/* Patient Header Card */}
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

        {/* Case Breadcrumb */}
        <div style={{ 
          marginBottom: '1.5rem',
          padding: '16px 20px',
          background: 'white',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: selectedCase ? '12px' : '0' }}>
            <button 
              onClick={onBack}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px', 
                background: 'transparent', 
                border: 'none', 
                padding: '0',
                fontWeight: 600, 
                fontSize: '0.85rem', 
                cursor: 'pointer',
                color: '#64748B'
              }}
            >
              {record.patientName}
            </button>
            
            <FontAwesomeIcon icon={faChevronRight} style={{ fontSize: '0.65rem', color: '#CBD5E1' }} />
            
            {caseList.map((caseItem, index) => {
              const caseType = CASE_TYPES[caseItem.id] || CASE_TYPES.opd
              const isActive = selectedCaseId === caseItem.id
              const canDelete = !caseItem.isDefault && !isActive
              const caseLabel = caseItem.label && caseItem.label !== 'Previous' && caseItem.label !== 'Active'
                ? caseItem.label
                : caseType.label
              
              return (
                <React.Fragment key={caseItem.id}>
                  <button
                    onClick={() => handleSelectCase(caseItem.id)}
                    className={`case-pill ${isActive ? 'active' : ''}`}
                    style={{
                      background: isActive ? caseType.color : caseType.bg,
                      color: isActive ? 'white' : caseType.color,
                    }}
                  >
                    <FontAwesomeIcon icon={caseType.icon} style={{ fontSize: '0.75rem' }} />
                    {caseLabel}
                    {canDelete && (
                      <button 
                        className="case-pill-remove"
                        onClick={(e) => { e.stopPropagation(); handleDeleteCase(caseItem.id) }}
                      >
                        x
                      </button>
                    )}
                  </button>
                  
                  {index < caseList.length - 1 && (
                    <FontAwesomeIcon icon={faChevronRight} style={{ fontSize: '0.65rem', color: '#CBD5E1' }} />
                  )}
                </React.Fragment>
              )
            })}
          </div>
          
          {selectedCase && (
            <div style={{ 
              padding: '12px 16px', 
              background: selectedCaseType.bg,
              borderRadius: '10px',
              border: `1px solid ${selectedCaseType.color}30`
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: selectedCaseType.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    flexShrink: 0
                  }}>
                    <FontAwesomeIcon icon={selectedCaseType.icon} style={{ fontSize: '1rem' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                      <div style={{ fontWeight: 800, fontSize: '0.95rem', color: selectedCaseType.color }}>
                        {selectedCase.name || selectedCaseType.name}
                      </div>
                      {selectedCase.id === 'prenatal' && (
                        <select 
                          value={selectedCase.clinicalData?.prenatalStatus || 'Active'}
                          onChange={(e) => {
                            const newStatus = e.target.value
                            const updatedCases = caseList.map(c => 
                              c.id === 'prenatal' 
                                ? { ...c, clinicalData: { ...c.clinicalData, prenatalStatus: newStatus } }
                                : c
                            )
                            setCaseList(updatedCases)
                            if (newStatus === 'Delivered') {
                              setShowDeliveryModal(true)
                            }
                          }}
                          style={{
                            padding: '4px 8px',
                            borderRadius: '6px',
                            border: `1px solid ${selectedCaseType.color}`,
                            background: 'white',
                            color: selectedCaseType.color,
                            fontWeight: 700,
                            fontSize: '0.75rem',
                            cursor: 'pointer',
                            minWidth: '100px'
                          }}
                        >
                          <option value="Active">Active</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      )}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: selectedCaseType.color, opacity: 0.8 }}>
                      Case ID: {selectedCase.id.toUpperCase()} | Records: {counts.consultations + counts.prescriptions + counts.labResults + counts.immunizations} total
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Summary Cards */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(4, 1fr)', 
          gap: '1rem', 
          marginBottom: '1.5rem' 
        }}>
          <div className="stat-mini-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '4px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: selectedCaseType.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FontAwesomeIcon icon={faStethoscope} style={{ color: selectedCaseType.color, fontSize: '0.85rem' }} />
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: selectedCaseType.color }}>{counts.consultations}</div>
            </div>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Consultations</div>
          </div>
          <div className="stat-mini-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '4px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#F3E8FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FontAwesomeIcon icon={faPills} style={{ color: '#8B5CF6', fontSize: '0.85rem' }} />
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#8B5CF6' }}>{counts.prescriptions}</div>
            </div>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Prescriptions</div>
          </div>
          <div className="stat-mini-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '4px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#D1FAE5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FontAwesomeIcon icon={faVial} style={{ color: '#10B981', fontSize: '0.85rem' }} />
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#10B981' }}>{counts.labResults}</div>
            </div>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Lab Results</div>
          </div>
          <div className="stat-mini-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '4px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FontAwesomeIcon icon={faSyringeAlt} style={{ color: '#F59E0B', fontSize: '0.85rem' }} />
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#F59E0B' }}>{counts.immunizations}</div>
            </div>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Immunizations</div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div 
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
          {currentTabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`tab-btn-mr ${activeTab === tab.id ? 'active' : ''}`}
            >
              <FontAwesomeIcon icon={tab.icon} style={{ fontSize: '0.85rem' }} />
              {tab.label}
              <span style={{
                padding: '2px 8px',
                borderRadius: '999px',
                background: activeTab === tab.id ? 'rgba(255,255,255,0.2)' : selectedCaseType.bg,
                color: activeTab === tab.id ? 'white' : selectedCaseType.color,
                fontSize: '0.7rem',
                fontWeight: 800
              }}>
                {getTabCount(tab.id)}
              </span>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div style={{ background: 'white', borderRadius: '20px', border: '1px solid #E2E8F0', padding: '2rem', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          {/* Consultation Tab */}
          {activeTab === 'consultations' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: selectedCaseType.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FontAwesomeIcon icon={faClipboardList} style={{ color: selectedCaseType.color, fontSize: '1rem' }} />
                  </span>
                  <span>{selectedCaseType.label} Consultations</span>
                </h3>
                <button onClick={() => setShowForms({ ...showForms, consultation: true })} className="add-btn-mr">
                  <FontAwesomeIcon icon={faPlus} /> New Consultation
                </button>
              </div>

              {showForms.consultation && (
                <ConsultationForm 
                  patientId={patientId} 
                  caseType={selectedCaseId}
                  onClose={() => setShowForms({ ...showForms, consultation: false })}
                  onSuccess={() => setShowForms({ ...showForms, consultation: false })}
                  onSave={async (data) => {
                    const dataWithCase = { ...data, caseType: selectedCaseId }
                    if (onAddConsultationSave) {
                      await onAddConsultationSave(patientId, selectedCaseId, dataWithCase)
                    }
                    if (onConsultationSaved) {
                      onConsultationSaved()
                    }
                  }}
                  prefillData={prefillData}
                />
              )}

              {getRecordForTab('consultations').length === 0 ? (
                <div className="empty-state-mr">
                  <div className="empty-icon-mr"><FontAwesomeIcon icon={faClipboardList} size="2x" style={{ color: '#94A3B8' }} /></div>
                  <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>
                    No records available for this case
                  </h4>
                  <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>
                    Add a new {selectedCaseType.label.toLowerCase()} consultation to get started.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {getRecordForTab('consultations').map((consultation, index) => (
                    <div key={consultation.id} className="data-card-mr" style={{ borderLeft: `4px solid ${selectedCaseType.color}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: selectedCaseType.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ fontSize: '0.9rem', fontWeight: 900, color: selectedCaseType.color }}>#{index + 1}</span>
                          </div>
                          <div>
                            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: selectedCaseType.color, display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <FontAwesomeIcon icon={faCalendarAlt} style={{ fontSize: '0.8rem' }} />
                              {formatDate(consultation.date)}
                            </span>
                          </div>
                        </div>
                        <button 
                          onClick={() => onDeleteConsultation && onDeleteConsultation(patientId, consultation.id)} 
                          style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: '8px', borderRadius: '8px' }}
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </button>
                      </div>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                        <div style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #FEF2F2, #FEE2E2)', borderRadius: '12px', border: '1px solid #FECACA' }}>
                          <p style={{ margin: '0 0 6px', fontSize: '0.65rem', fontWeight: 800, color: '#DC2626', textTransform: 'uppercase' }}>Chief Complaint</p>
                          <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', color: '#7F1D1D' }}>{consultation.chiefComplaint}</p>
                        </div>
                        <div style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #EEF2FF, #DBEAFE)', borderRadius: '12px', border: '1px solid #BFDBFE' }}>
                          <p style={{ margin: '0 0 6px', fontSize: '0.65rem', fontWeight: 800, color: '#2563EB', textTransform: 'uppercase' }}>Diagnosis</p>
                          <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', color: '#1E40AF' }}>{consultation.diagnosis}</p>
                        </div>
                        <div style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #D1FAE5, #A7F3D0)', borderRadius: '12px', border: '1px solid #6EE7B7' }}>
                          <p style={{ margin: '0 0 6px', fontSize: '0.65rem', fontWeight: 800, color: '#059669', textTransform: 'uppercase' }}>Treatment</p>
                          <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', color: '#047857' }}>{consultation.treatment}</p>
                        </div>
                      </div>
                      
                      {consultation.notes && (
                        <div style={{ padding: '14px 16px', background: '#F8FAFC', borderRadius: '12px', marginBottom: '1rem', border: '1px solid #E2E8F0' }}>
                          <p style={{ margin: '0 0 4px', fontSize: '0.65rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Clinical Notes</p>
                          <p style={{ margin: 0, fontWeight: 500, fontSize: '0.9rem', color: '#475569', lineHeight: 1.5 }}>{consultation.notes}</p>
                        </div>
                      )}
                      
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px' }}>
                        {consultation.bloodPressure && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', background: '#FEF2F2', borderRadius: '8px' }}>
                            <FontAwesomeIcon icon={faHeartPulse} style={{ color: '#EF4444', fontSize: '0.85rem' }} />
                            <span style={{ fontWeight: 700, color: '#7F1D1D' }}>{consultation.bloodPressure}</span>
                            <span style={{ fontSize: '0.7rem', color: '#64748B' }}>BP</span>
                          </div>
                        )}
                        {consultation.temperature && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', background: '#FEF3C7', borderRadius: '8px' }}>
                            <FontAwesomeIcon icon={faThermometer} style={{ color: '#D97706', fontSize: '0.85rem' }} />
                            <span style={{ fontWeight: 700, color: '#92400E' }}>{consultation.temperature}</span>
                            <span style={{ fontSize: '0.7rem', color: '#64748B' }}>Temp</span>
                          </div>
                        )}
                        {consultation.weight && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', background: '#DBEAFE', borderRadius: '8px' }}>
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

          {/* Prescriptions Tab */}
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
                  caseType={selectedCaseId}
                  onClose={() => setShowForms({ ...showForms, prescription: false })}
                  onSuccess={() => setShowForms({ ...showForms, prescription: false })}
                  onSave={async (data) => {
                    const dataWithCase = { ...data, caseType: selectedCaseId }
                    if (onAddPrescription) {
                      await onAddPrescription(patientId, selectedCaseId, dataWithCase)
                    }
                  }}
                />
              )}

              {getRecordForTab('prescriptions').length === 0 ? (
                <div className="empty-state-mr">
                  <div className="empty-icon-mr"><FontAwesomeIcon icon={faPills} size="2x" style={{ color: '#94A3B8' }} /></div>
                  <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>
                    No records available for this case
                  </h4>
                  <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>
                    Add a prescription for this {selectedCaseType.label.toLowerCase()} case.
                  </p>
                </div>
              ) : (
                <div style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid #E2E8F0' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC' }}>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Medicine</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Dosage</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Frequency</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Duration</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Date</th>
                        <th style={{ textAlign: 'center', padding: '14px 16px', width: '60px' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {getRecordForTab('prescriptions').map(rx => (
                        <tr key={rx.id} style={{ borderTop: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '14px 16px', fontWeight: 700, color: '#1E293B' }}>{rx.medicine}</td>
                          <td style={{ padding: '14px 16px', color: '#64748B' }}>{rx.dosage}</td>
                          <td style={{ padding: '14px 16px', color: '#64748B' }}>{rx.frequency}</td>
                          <td style={{ padding: '14px 16px', color: '#64748B' }}>{rx.duration}</td>
                          <td style={{ padding: '14px 16px', color: '#64748B' }}>{formatDate(rx.datePrescribed)}</td>
                          <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                            <button 
                              onClick={() => onDeletePrescription && onDeletePrescription(patientId, rx.id)}
                              style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: '6px', borderRadius: '6px' }}
                            >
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

          {/* Lab Results Tab */}
          {activeTab === 'labResults' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#D1FAE5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FontAwesomeIcon icon={faVial} style={{ color: '#10B981', fontSize: '1rem' }} />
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
                  caseType={selectedCaseId}
                  onClose={() => setShowForms({ ...showForms, labResult: false })}
                  onSuccess={() => setShowForms({ ...showForms, labResult: false })}
                  onSave={async (data) => {
                    const dataWithCase = { ...data, caseType: selectedCaseId }
                    if (onAddLabResult) {
                      await onAddLabResult(patientId, selectedCaseId, dataWithCase)
                    }
                  }}
                />
              )}

              {getRecordForTab('labResults').length === 0 ? (
                <div className="empty-state-mr">
                  <div className="empty-icon-mr"><FontAwesomeIcon icon={faVial} size="2x" style={{ color: '#94A3B8' }} /></div>
                  <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>
                    No records available for this case
                  </h4>
                  <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>
                    Add laboratory results for this {selectedCaseType.label.toLowerCase()} case.
                  </p>
                </div>
              ) : (
                <div style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid #E2E8F0' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC' }}>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Test Name</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Result</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Normal Range</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Date</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Remarks</th>
                        <th style={{ textAlign: 'center', padding: '14px 16px', width: '60px' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {getRecordForTab('labResults').map(lab => (
                        <tr key={lab.id} style={{ borderTop: '1px solid #F1F5F9' }}>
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
                            <button 
                              onClick={() => onDeleteLabResult && onDeleteLabResult(patientId, lab.id)}
                              style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: '6px', borderRadius: '6px' }}
                            >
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

          {/* Immunizations Tab */}
          {activeTab === 'immunizations' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FontAwesomeIcon icon={faSyringeAlt} style={{ color: '#F59E0B', fontSize: '1rem' }} />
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
                  caseType={selectedCaseId}
                  onClose={() => setShowForms({ ...showForms, immunization: false })}
                  onSuccess={() => setShowForms({ ...showForms, immunization: false })}
                  onSave={async (data) => {
                    const dataWithCase = { ...data, caseType: selectedCaseId }
                    if (onAddImmunization) {
                      await onAddImmunization(patientId, selectedCaseId, dataWithCase)
                    }
                  }}
                />
              )}

              {getRecordForTab('immunizations').length === 0 ? (
                <div className="empty-state-mr">
                  <div className="empty-icon-mr"><FontAwesomeIcon icon={faSyringeAlt} size="2x" style={{ color: '#94A3B8' }} /></div>
                  <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>
                    No records available for this case
                  </h4>
                  <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>
                    Add immunization records for this {selectedCaseType.label.toLowerCase()} case.
                  </p>
                </div>
              ) : (
                <div style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid #E2E8F0' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC' }}>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Vaccine</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Date Given</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Next Due</th>
                        <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Status</th>
                        <th style={{ textAlign: 'center', padding: '14px 16px', width: '60px' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {getRecordForTab('immunizations').map(imm => {
                        let status = 'Given', statusColor = '#059669', statusBg = '#D1FAE5'
                        if (imm.nextDueDate) {
                          const dueDate = new Date(imm.nextDueDate), today = new Date()
                          const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24))
                          if (diffDays < 0) { status = 'Overdue'; statusColor = '#DC2626'; statusBg = '#FEE2E2' }
                          else if (diffDays <= 7) { status = 'Due Soon'; statusColor = '#D97706'; statusBg = '#FEF3C7' }
                        }
                        return (
                          <tr key={imm.id} style={{ borderTop: '1px solid #F1F5F9' }}>
                            <td style={{ padding: '14px 16px', fontWeight: 700, color: '#1E293B' }}>{imm.vaccineName}</td>
                            <td style={{ padding: '14px 16px', color: '#64748B' }}>{formatDate(imm.dateGiven)}</td>
                            <td style={{ padding: '14px 16px', color: '#64748B' }}>{imm.nextDueDate ? formatDate(imm.nextDueDate) : 'N/A'}</td>
                            <td style={{ padding: '14px 16px' }}>
                              <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 700, background: statusBg, color: statusColor }}>{status}</span>
                            </td>
                            <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                              <button 
                                onClick={() => onDeleteImmunization && onDeleteImmunization(patientId, imm.id)}
                                style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: '6px', borderRadius: '6px' }}
                              >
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

          {/* Case-Specific Tabs */}
          {activeTab === 'sputum' && (
            <div className="empty-state-mr">
              <div className="empty-icon-mr"><FontAwesomeIcon icon={faMicroscope} size="2x" style={{ color: '#94A3B8' }} /></div>
              <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>Sputum Results</h4>
              <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Add sputum examination results for this TB case.</p>
            </div>
          )}

          {activeTab === 'xray' && (
            <div className="empty-state-mr">
              <div className="empty-icon-mr"><FontAwesomeIcon icon={faXRay} size="2x" style={{ color: '#94A3B8' }} /></div>
              <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>X-Ray Reports</h4>
              <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Add chest X-ray reports for this TB case.</p>
            </div>
          )}

          {activeTab === 'adherence' && (
            <div className="empty-state-mr">
              <div className="empty-icon-mr"><FontAwesomeIcon icon={faCheckCircle} size="2x" style={{ color: '#94A3B8' }} /></div>
              <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>Medication Adherence</h4>
              <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Track DOTS medication adherence for this TB case.</p>
            </div>
          )}

          {activeTab === 'treatment' && (
            <div className="empty-state-mr">
              <div className="empty-icon-mr"><FontAwesomeIcon icon={faClipboardCheck} size="2x" style={{ color: '#94A3B8' }} /></div>
              <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>Treatment Plan</h4>
              <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>View and manage TB treatment plan.</p>
            </div>
          )}

          {activeTab === 'followup' && (
            <div className="empty-state-mr">
              <div className="empty-icon-mr"><FontAwesomeIcon icon={faCalendarCheck} size="2x" style={{ color: '#94A3B8' }} /></div>
              <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>Follow-up Schedule</h4>
              <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Schedule and track follow-up appointments.</p>
            </div>
          )}

          {activeTab === 'ultrasound' && (
            <div className="empty-state-mr">
              <div className="empty-icon-mr"><FontAwesomeIcon icon={faEye} size="2x" style={{ color: '#94A3B8' }} /></div>
              <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>Ultrasound Results</h4>
              <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Add prenatal ultrasound results.</p>
            </div>
          )}

          {activeTab === 'trimester' && (
            <div className="empty-state-mr">
              <div className="empty-icon-mr"><FontAwesomeIcon icon={faCalendarCheck} size="2x" style={{ color: '#94A3B8' }} /></div>
              <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>Trimester Monitoring</h4>
              <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Track pregnancy progress by trimester.</p>
            </div>
          )}

          {activeTab === 'maternal' && (
            <div className="empty-state-mr">
              <div className="empty-icon-mr"><FontAwesomeIcon icon={faHeartPulse} size="2x" style={{ color: '#94A3B8' }} /></div>
              <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>Maternal Vitals</h4>
              <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Monitor maternal health vitals during pregnancy.</p>
            </div>
          )}

          {activeTab === 'bpMonitoring' && (
            <div className="empty-state-mr">
              <div className="empty-icon-mr"><FontAwesomeIcon icon={faHeartPulse} size="2x" style={{ color: '#94A3B8' }} /></div>
              <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>Blood Pressure Monitoring</h4>
              <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Track blood pressure readings for hypertension management.</p>
            </div>
          )}

          {activeTab === 'medication' && (
            <div className="empty-state-mr">
              <div className="empty-icon-mr"><FontAwesomeIcon icon={faPills} size="2x" style={{ color: '#94A3B8' }} /></div>
              <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>Medication Logs</h4>
              <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Track medication intake and adherence.</p>
            </div>
          )}

          {activeTab === 'glucose' && (
            <div className="empty-state-mr">
              <div className="empty-icon-mr"><FontAwesomeIcon icon={faMicroscope} size="2x" style={{ color: '#94A3B8' }} /></div>
              <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>Glucose Monitoring</h4>
              <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Track blood glucose levels for diabetes management.</p>
            </div>
          )}

          {activeTab === 'complications' && (
            <div className="empty-state-mr">
              <div className="empty-icon-mr"><FontAwesomeIcon icon={faExclamationTriangle} size="2x" style={{ color: '#94A3B8' }} /></div>
              <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>Complications</h4>
              <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Track and manage diabetes complications.</p>
            </div>
          )}

          {activeTab === 'growth' && (
            <div className="empty-state-mr">
              <div className="empty-icon-mr"><FontAwesomeIcon icon={faArrowUp} size="2x" style={{ color: '#94A3B8' }} /></div>
              <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>Growth Monitoring</h4>
              <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Track child's growth metrics.</p>
            </div>
          )}

          {activeTab === 'development' && (
            <div className="empty-state-mr">
              <div className="empty-icon-mr"><FontAwesomeIcon icon={faBaby} size="2x" style={{ color: '#94A3B8' }} /></div>
              <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>Development Milestones</h4>
              <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Track child development milestones.</p>
            </div>
          )}

          {activeTab === 'referrals' && (
            <div className="empty-state-mr">
              <div className="empty-icon-mr"><FontAwesomeIcon icon={faHospital} size="2x" style={{ color: '#94A3B8' }} /></div>
              <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>Referral Records</h4>
              <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Manage referral records for this case.</p>
            </div>
          )}
        </div>

        {/* Delivery Details Modal */}
        {showDeliveryModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div style={{ background: 'white', borderRadius: '16px', padding: '2rem', maxWidth: '600px', width: '90%', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: '#0F172A' }}>Delivery Details</h2>
                <button onClick={() => setShowDeliveryModal(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748B' }}>×</button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>BABY FULL NAME *</label>
                  <input type="text" value={deliveryFormData.babyFullName} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyFullName: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }} placeholder="Enter baby's full name" />
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>DATE OF BIRTH *</label>
                  <input type="date" value={deliveryFormData.babyDateOfBirth} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyDateOfBirth: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>TIME OF BIRTH</label>
                  <input type="time" value={deliveryFormData.babyTimeOfBirth} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyTimeOfBirth: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>SEX</label>
                  <select value={deliveryFormData.babySex} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babySex: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>PLACE OF BIRTH *</label>
                  <select value={deliveryFormData.babyPlaceOfBirth} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyPlaceOfBirth: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }}>
                    <option value="Hospital">Hospital</option>
                    <option value="Home">Home</option>
                    <option value="Lying-in clinic">Lying-in clinic</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>BIRTH WEIGHT *</label>
                  <input type="text" value={deliveryFormData.babyBirthWeight} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyBirthWeight: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }} placeholder="e.g. 3.1 kg" />
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>BIRTH LENGTH</label>
                  <input type="text" value={deliveryFormData.babyBirthLength} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyBirthLength: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }} placeholder="e.g. 49 cm" />
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>DELIVERY TYPE</label>
                  <select value={deliveryFormData.babyDeliveryType} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyDeliveryType: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }}>
                    <option value="Normal Spontaneous Delivery">Normal Spontaneous Delivery</option>
                    <option value="Cesarean Section">Cesarean Section</option>
                    <option value="Assisted Delivery">Assisted Delivery</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>BIRTH OUTCOME</label>
                  <select value={deliveryFormData.babyBirthOutcome} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyBirthOutcome: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }}>
                    <option value="Alive">Alive</option>
                    <option value="Stillborn">Stillborn</option>
                    <option value="Deceased">Deceased</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>COMPLICATIONS</label>
                  <select value={deliveryFormData.babyComplications} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyComplications: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }}>
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>COMPLICATIONS NOTES</label>
                  <input type="text" value={deliveryFormData.babyComplicationsNotes} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyComplicationsNotes: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }} placeholder="Describe complications if any" />
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>VITAMIN K</label>
                  <select value={deliveryFormData.babyVitaminK} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyVitaminK: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }}>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>EYE OINTMENT</label>
                  <select value={deliveryFormData.babyEyeOintment} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyEyeOintment: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }}>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>BREASTFEEDING INITIATED</label>
                  <select value={deliveryFormData.babyBreastfeeding} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyBreastfeeding: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }}>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>NEWBORN SCREENING</label>
                  <select value={deliveryFormData.babyNewbornScreening} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyNewbornScreening: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }}>
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>BCG GIVEN</label>
                  <select value={deliveryFormData.babyBcgGiven} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyBcgGiven: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }}>
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>BCG DATE</label>
                  <input type="date" value={deliveryFormData.babyBcgDate} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyBcgDate: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>HEP B GIVEN</label>
                  <select value={deliveryFormData.babyHepBGiven} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyHepBGiven: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }}>
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>HEP B DATE</label>
                  <input type="date" value={deliveryFormData.babyHepBDate} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyHepBDate: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>FIRST CHECKUP DATE *</label>
                  <input type="date" value={deliveryFormData.babyFirstCheckupDate} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyFirstCheckupDate: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>ASSIGNED WORKER</label>
                  <input type="text" value={deliveryFormData.babyAssignedWorker} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyAssignedWorker: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500 }} placeholder="Midwife / BHW" />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>REMARKS</label>
                  <textarea value={deliveryFormData.babyRemarks} onChange={(e) => setDeliveryFormData({ ...deliveryFormData, babyRemarks: e.target.value })} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem', fontWeight: 500, fontFamily: 'inherit', minHeight: '80px' }} placeholder="Additional remarks" />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button onClick={() => setShowDeliveryModal(false)} style={{ padding: '10px 24px', background: '#F1F5F9', color: '#64748B', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem' }}>Cancel</button>
                <button onClick={async () => {
                  // Build newborn summary for childcare case
                  const newbornSummary = {
                    dateOfBirth: deliveryFormData.babyDateOfBirth || null,
                    timeOfBirth: deliveryFormData.babyTimeOfBirth || '',
                    fullName: deliveryFormData.babyFullName || '',
                    sex: deliveryFormData.babySex || '',
                    placeOfBirth: deliveryFormData.babyPlaceOfBirth || '',
                    birthWeight: deliveryFormData.babyBirthWeight || '',
                    birthLength: deliveryFormData.babyBirthLength || '',
                    deliveryType: deliveryFormData.babyDeliveryType || '',
                    birthOutcome: deliveryFormData.babyBirthOutcome || '',
                    complications: deliveryFormData.babyComplications || '',
                    complicationsNotes: deliveryFormData.babyComplicationsNotes || '',
                    vitaminK: deliveryFormData.babyVitaminK || '',
                    eyeOintment: deliveryFormData.babyEyeOintment || '',
                    breastfeeding: deliveryFormData.babyBreastfeeding || '',
                    newbornScreening: deliveryFormData.babyNewbornScreening || '',
                    bcgGiven: deliveryFormData.babyBcgGiven || '',
                    bcgDate: deliveryFormData.babyBcgDate || null,
                    hepBGiven: deliveryFormData.babyHepBGiven || '',
                    hepBDate: deliveryFormData.babyHepBDate || null,
                    firstCheckupDate: deliveryFormData.babyFirstCheckupDate || null,
                    assignedWorker: deliveryFormData.babyAssignedWorker || '',
                    remarks: deliveryFormData.babyRemarks || ''
                  }

                  const updatedCases = caseList.map(c => {
                    if (c.id === 'prenatal') {
                      // convert prenatal case into childcare case
                      return {
                        id: 'childcare',
                        label: CASE_TYPES.childcare.label,
                        name: CASE_TYPES.childcare.name,
                        isDefault: c.isDefault || false,
                        clinicalData: newbornSummary,
                        prenatalSource: c.clinicalData || null,
                        records: c.records || {
                          consultations: [],
                          prescriptions: [],
                          labResults: [],
                          immunizations: [],
                          referrals: [],
                          sputum: [],
                          xray: [],
                          adherence: [],
                          treatment: [],
                          followup: [],
                          ultrasound: [],
                          trimester: [],
                          maternal: [],
                          bpMonitoring: [],
                          medication: [],
                          glucose: [],
                          complications: [],
                          growth: [],
                          development: []
                        }
                      }
                    }
                    return c
                  })

                  // If there is already a childcare case, preserve updatedCases as-is
                  const finalCases = updatedCases

                  setCaseList(finalCases)
                  setSelectedCaseId('childcare')
                  setShowDeliveryModal(false)

                  if (onAddCase) {
                    await onAddCase(patientId, finalCases)
                  }
                }} style={{ padding: '10px 24px', background: '#DB2777', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem' }}>Save Delivery Details</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
