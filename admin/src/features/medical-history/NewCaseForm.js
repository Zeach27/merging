import React, { useState } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { 
  faTimes,
  faCalendarCheck,
  faUserInjured,
  faBaby,
  faLungs,
  faSyringe,
  faHeartPulse,
  faTeeth,
  faUsers,
  faClipboardList,
  faNotesMedical,
  faBabyCarriage,
  faUserCheck,
  faVial,
  faWeight,
  faTemperatureHigh,
  faHeart,
  faMicroscope,
} from "@fortawesome/free-solid-svg-icons"

const caseTypeConfig = {
  prenatal: { label: 'Prenatal', icon: faBabyCarriage, color: '#DB2777', bg: '#FCE7F3' },
  tb: { label: 'TB DOTS', icon: faLungs, color: '#4F46E5', bg: '#E0E7FF' },
  childcare: { label: 'Child Care', icon: faBaby, color: '#059669', bg: '#D1FAE5' },
  vaccination: { label: 'Vaccination', icon: faSyringe, color: '#7C3AED', bg: '#EDE9FE' },
  consultation: { label: 'Consultation', icon: faClipboardList, color: '#4169E1', bg: '#EEF2FF' },
  ncd: { label: 'NCD', icon: faHeartPulse, color: '#DC2626', bg: '#FEE2E2' },
  dental: { label: 'Dental', icon: faTeeth, color: '#D97706', bg: '#FEF3C7' },
  familyplanning: { label: 'Family Planning', icon: faUsers, color: '#0891B2', bg: '#CFFAFE' }
}

const fieldGroups = {
  prenatal: [
    {
      title: 'Prenatal Care Details',
      fields: [
        { name: 'prenatalStatus', label: 'Status', type: 'select', required: true, options: ['Active', 'Delivered'] },
        { name: 'prenatalGestationalWeek', label: 'Gestational Week', type: 'number', required: true },
        { name: 'prenatalTrimester', label: 'Trimester', type: 'select', required: true, options: ['1st Trimester', '2nd Trimester', '3rd Trimester'] },
        { name: 'prenatalDueDate', label: 'Due Date (EDC)', type: 'date', required: true },
        { name: 'prenatalRiskLevel', label: 'Risk Level', type: 'select', required: false, options: ['Low Risk', 'Moderate Risk', 'High Risk'] },
        { name: 'prenatalNextVisitDate', label: 'Next Visit Date', type: 'date', required: true },
      ]
    }
  ],
  tb: [
    {
      title: 'TB DOTS Program Details',
      fields: [
        { name: 'tbTreatmentStartDate', label: 'Start Date', type: 'date', required: true },
        { name: 'tbTreatmentPhase', label: 'Phase', type: 'select', required: true, options: ['Intensive', 'Continuation'] },
        { name: 'tbRegimen', label: 'Regimen', type: 'text', required: false, placeholder: 'Regimen type' },
        { name: 'tbAdherencePercent', label: 'Adherence (%)', type: 'number', required: false, placeholder: '0-100' },
        { name: 'tbNextVisitDate', label: 'Next Visit Date', type: 'date', required: true },
        { name: 'tbNextVisitTime', label: 'Next Visit Time', type: 'text', required: false, placeholder: '08:00 AM' },
        { name: 'tbNextVisitLocation', label: 'Next Visit Location', type: 'text', required: false, placeholder: 'TB clinic / barangay health center' },
      ]
    }
  ],
  familyplanning: [
    {
      title: 'Family Planning Details',
      fields: [
        { name: 'fpMethod', label: 'Method', type: 'select', required: true, options: ['Pills', 'Injectable', 'IUD', 'Condom', 'Implant', 'Natural'] },
        { name: 'fpLastCheckup', label: 'Last Checkup', type: 'date', required: true },
        { name: 'fpNextFollowUp', label: 'Next Follow-Up', type: 'date', required: false },
        { name: 'fpSideEffects', label: 'Side Effects', type: 'text', required: false, placeholder: 'Any reported side effects' },
        { name: 'fpPartnerInvolved', label: 'Partner Involved', type: 'select', required: false, options: ['Yes', 'No'] },
      ]
    }
  ],
  ncd: [
    {
      title: 'NCD Monitoring Details',
      fields: [
        { name: 'ncdHypertensionStage', label: 'Hypertension Stage', type: 'select', required: false, options: ['Normal', 'Elevated', 'Stage 1', 'Stage 2'] },
        { name: 'ncdDiabetesType', label: 'Diabetes Type', type: 'select', required: false, options: ['None', 'Type 1', 'Type 2', 'Gestational'] },
        { name: 'bloodSugar', label: 'Blood Sugar (mg/dL)', type: 'text', required: false, placeholder: 'e.g. 110' },
      ]
    }
  ]
}

const deliveredPrenatalGroups = [
  {
    title: 'Basic Baby Information',
    fields: [
      { name: 'babyFullName', label: 'Baby Full Name', type: 'text', required: true, placeholder: 'Enter baby full name' },
      { name: 'babyDateOfBirth', label: 'Date of Birth', type: 'date', required: true },
      { name: 'babyTimeOfBirth', label: 'Time of Birth', type: 'text', required: false, placeholder: 'e.g. 08:30 AM' },
      { name: 'babySex', label: 'Sex', type: 'select', required: true, options: ['Male', 'Female'] },
      { name: 'babyPlaceOfBirth', label: 'Place of Birth', type: 'select', required: true, options: ['Home', 'Hospital', 'Lying-in clinic'] },
    ]
  },
  {
    title: 'Birth Details',
    fields: [
      { name: 'babyBirthWeight', label: 'Birth Weight', type: 'text', required: true, placeholder: 'e.g. 3.2 kg' },
      { name: 'babyBirthLength', label: 'Birth Length (cm)', type: 'text', required: false, placeholder: 'Optional' },
      { name: 'babyDeliveryType', label: 'Type of Delivery', type: 'select', required: true, options: ['Normal (NSD)', 'Cesarean (CS)', 'Assisted'] },
      { name: 'babyBirthOutcome', label: 'Was the baby', type: 'select', required: true, options: ['Alive at birth', 'Stillbirth'] },
      { name: 'babyComplications', label: 'Any complications?', type: 'select', required: true, options: ['No', 'Yes'] },
      { name: 'babyComplicationsNotes', label: 'Complications Notes', type: 'textarea', required: false, placeholder: 'Add notes if there were complications' },
    ]
  },
  {
    title: 'Newborn Health & Interventions',
    fields: [
      { name: 'babyVitaminK', label: 'Vitamin K Given?', type: 'select', required: true, options: ['Yes', 'No'] },
      { name: 'babyEyeOintment', label: 'Eye Ointment Given?', type: 'select', required: true, options: ['Yes', 'No'] },
      { name: 'babyBreastfeeding', label: 'Breastfeeding Started?', type: 'select', required: true, options: ['Yes', 'No'] },
      { name: 'babyNewbornScreening', label: 'Newborn Screening Done?', type: 'select', required: true, options: ['Yes', 'No', 'Planned'] },
    ]
  },
  {
    title: 'Immunization',
    fields: [
      { name: 'babyBcgGiven', label: 'BCG Given?', type: 'select', required: true, options: ['Yes', 'No'] },
      { name: 'babyBcgDate', label: 'BCG Date', type: 'date', required: false },
      { name: 'babyHepBGiven', label: 'Hepatitis B Given?', type: 'select', required: true, options: ['Yes', 'No'] },
      { name: 'babyHepBDate', label: 'Hepatitis B Date', type: 'date', required: false },
    ]
  },
  {
    title: 'Follow-Up / Tracking Info',
    fields: [
      { name: 'babyFirstCheckupDate', label: 'First Check-up Date', type: 'date', required: true },
      { name: 'babyAssignedWorker', label: 'Assigned Health Worker / Barangay', type: 'text', required: true, placeholder: 'Name or barangay' },
      { name: 'babyRemarks', label: 'Remarks', type: 'textarea', required: false, placeholder: 'Add monitoring notes' },
    ]
  }
]

fieldGroups.childcare = deliveredPrenatalGroups

export default function NewCaseForm({ caseType, onClose, onSave }) {
  const config = caseTypeConfig[caseType] || caseTypeConfig.consultation
  const today = new Date().toISOString().split('T')[0]

  const caseSpecificDefaults = {
    prenatal: {
      prenatalStatus: 'Active',
      prenatalGestationalWeek: '',
      prenatalTrimester: '2nd Trimester',
      prenatalDueDate: '',
      prenatalRiskLevel: 'Low Risk',
      prenatalNextVisitDate: '',
      babyFullName: '',
      babyDateOfBirth: '',
      babyTimeOfBirth: '',
      babySex: 'Male',
      babyPlaceOfBirth: 'Hospital',
      babyBirthWeight: '',
      babyBirthLength: '',
      babyDeliveryType: 'Normal (NSD)',
      babyBirthOutcome: 'Alive at birth',
      babyComplications: 'No',
      babyComplicationsNotes: '',
      babyVitaminK: 'Yes',
      babyEyeOintment: 'Yes',
      babyBreastfeeding: 'Yes',
      babyNewbornScreening: 'Planned',
      babyBcgGiven: 'Yes',
      babyBcgDate: '',
      babyHepBGiven: 'Yes',
      babyHepBDate: '',
      babyFirstCheckupDate: '',
      babyAssignedWorker: '',
      babyRemarks: '',
    },
    childcare: {
      babyFullName: '',
      babyDateOfBirth: '',
      babyTimeOfBirth: '',
      babySex: 'Male',
      babyPlaceOfBirth: 'Hospital',
      babyBirthWeight: '',
      babyBirthLength: '',
      babyDeliveryType: 'Normal (NSD)',
      babyBirthOutcome: 'Alive at birth',
      babyComplications: 'No',
      babyComplicationsNotes: '',
      babyVitaminK: 'Yes',
      babyEyeOintment: 'Yes',
      babyBreastfeeding: 'Yes',
      babyNewbornScreening: 'Planned',
      babyBcgGiven: 'Yes',
      babyBcgDate: '',
      babyHepBGiven: 'Yes',
      babyHepBDate: '',
      babyFirstCheckupDate: '',
      babyAssignedWorker: '',
      babyRemarks: '',
    },
    tb: {
      tbTreatmentStartDate: '',
      tbTreatmentPhase: 'Intensive',
      tbRegimen: '',
      tbAdherencePercent: '',
      tbNextVisitDate: '',
      tbNextVisitTime: '',
      tbNextVisitLocation: '',
    },
    familyplanning: {
      fpMethod: '',
      fpLastCheckup: '',
      fpNextFollowUp: '',
      fpSideEffects: '',
      fpPartnerInvolved: 'No',
    },
    ncd: {
      ncdHypertensionStage: 'Normal',
      ncdDiabetesType: 'Type 2',
      bloodSugar: '',
    }
  }

  const [formData, setFormData] = useState({
    date: today,
    chiefComplaint: '',
    diagnosis: '',
    treatment: '',
    notes: '',
    bloodPressure: '',
    temperature: '',
    weight: '',
    ...caseSpecificDefaults[caseType]
  })

  const [errors, setErrors] = useState({})

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value })
    if (errors[field]) {
      setErrors({ ...errors, [field]: null })
    }
  }

  const validateForm = () => {
    const newErrors = {}
    if (!formData.date) newErrors.date = 'Date is required'
    
    // Only validate consultation fields for consultation/OPD case types
    if (['consultation', 'opd'].includes(caseType)) {
      if (!formData.chiefComplaint.trim()) newErrors.chiefComplaint = 'Chief complaint is required'
      if (!formData.diagnosis.trim()) newErrors.diagnosis = 'Diagnosis is required'
    }

    const validateDeliveryFields = () => {
      const requiredBabyFields = [
        'babyFullName',
        'babyDateOfBirth',
        'babySex',
        'babyPlaceOfBirth',
        'babyBirthWeight',
        'babyDeliveryType',
        'babyBirthOutcome',
        'babyVitaminK',
        'babyEyeOintment',
        'babyBreastfeeding',
        'babyNewbornScreening',
        'babyBcgGiven',
        'babyHepBGiven',
        'babyFirstCheckupDate',
        'babyAssignedWorker'
      ]

      requiredBabyFields.forEach((field) => {
        if (!formData[field] || !formData[field].toString().trim()) {
          const labelMap = {
            babyFullName: 'Baby full name is required',
            babyDateOfBirth: 'Baby date of birth is required',
            babySex: 'Baby sex is required',
            babyPlaceOfBirth: 'Baby place of birth is required',
            babyBirthWeight: 'Baby birth weight is required',
            babyDeliveryType: 'Baby delivery type is required',
            babyBirthOutcome: 'Baby outcome is required',
            babyVitaminK: 'Vitamin K status is required',
            babyEyeOintment: 'Eye ointment status is required',
            babyBreastfeeding: 'Breastfeeding status is required',
            babyNewbornScreening: 'Newborn screening status is required',
            babyBcgGiven: 'BCG status is required',
            babyHepBGiven: 'Hepatitis B status is required',
            babyFirstCheckupDate: 'First check-up date is required',
            babyAssignedWorker: 'Assigned health worker / barangay is required'
          }
          newErrors[field] = labelMap[field]
        }
      })

      if (formData.babyComplications === 'Yes' && !formData.babyComplicationsNotes.trim()) {
        newErrors.babyComplicationsNotes = 'Please add complication notes'
      }
      if (formData.babyBcgGiven === 'Yes' && !formData.babyBcgDate) {
        newErrors.babyBcgDate = 'BCG date is required when BCG was given'
      }
      if (formData.babyHepBGiven === 'Yes' && !formData.babyHepBDate) {
        newErrors.babyHepBDate = 'Hepatitis B date is required when vaccine was given'
      }
    }

    if (caseType === 'prenatal') {
      if (!formData.prenatalStatus) newErrors.prenatalStatus = 'Status is required'
      if (!formData.prenatalGestationalWeek) newErrors.prenatalGestationalWeek = 'Gestational week is required'
      if (!formData.prenatalTrimester) newErrors.prenatalTrimester = 'Trimester is required'
      if (!formData.prenatalDueDate) newErrors.prenatalDueDate = 'Due date is required'
      if (!formData.prenatalNextVisitDate) newErrors.prenatalNextVisitDate = 'Next visit date is required'

      if (formData.prenatalStatus === 'Delivered') {
        validateDeliveryFields()
      }
    }

    if (caseType === 'childcare') {
      validateDeliveryFields()
    }

    if (caseType === 'tb') {
      if (!formData.tbTreatmentStartDate) newErrors.tbTreatmentStartDate = 'Start date is required'
      if (!formData.tbTreatmentPhase) newErrors.tbTreatmentPhase = 'Phase is required'
      if (!formData.tbNextVisitDate) newErrors.tbNextVisitDate = 'Next visit date is required'
    }

    if (caseType === 'familyplanning') {
      if (!formData.fpMethod) newErrors.fpMethod = 'Method is required'
      if (!formData.fpLastCheckup) newErrors.fpLastCheckup = 'Last checkup is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    // Extract only relevant fields for this case type to avoid data pollution
    const extractRelevantFields = () => {
      const relevant = { date: formData.date }
      
      // Add all fields from the case-specific field groups
      const groups = fieldGroups[caseType] || []
      groups.forEach(group => {
        if (group.fields && Array.isArray(group.fields)) {
          group.fields.forEach(field => {
            if (formData[field.name] !== undefined) {
              relevant[field.name] = formData[field.name]
            }
          })
        }
      })
      
      return relevant
    }

    const dataToSave = {
      ...extractRelevantFields(),
      caseType: caseType,
      createdAt: new Date().toISOString()
    }

    if (onSave) {
      await onSave(dataToSave)
    }
  }

  return (
    <div style={{
      background: 'white',
      borderRadius: '16px',
      border: '1px solid #E2E8F0',
      boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
      overflow: 'hidden',
      maxHeight: 'calc(100vh - 2rem)'
    }}>
      <div style={{
        padding: '1.25rem 1.5rem',
        background: `linear-gradient(135deg, ${config.color}, ${config.color}CC)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'white' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            background: 'rgba(255,255,255,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <FontAwesomeIcon icon={config.icon} style={{ fontSize: '1.25rem' }} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>
              New {config.label} Record
            </h3>
            <p style={{ margin: 0, fontSize: '0.75rem', opacity: 0.9 }}>
              Add a new {config.label.toLowerCase()} case for this patient
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'rgba(255,255,255,0.2)',
            border: 'none',
            color: 'white',
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <FontAwesomeIcon icon={faTimes} />
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ padding: '1.5rem', maxHeight: 'calc(100vh - 10rem)', overflowY: 'auto' }}>
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                DATE OF VISIT *
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => handleChange('date', e.target.value)}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    borderRadius: '10px',
                    border: `2px solid ${errors.date ? '#EF4444' : '#E2E8F0'}`,
                    fontWeight: 600,
                    outline: 'none',
                    fontSize: '0.85rem'
                  }}
                />
                <button
                  type="button"
                  onClick={() => handleChange('date', today)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '0 12px',
                    background: config.bg,
                    border: `2px solid ${config.color}30`,
                    borderRadius: '10px',
                    color: config.color,
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    cursor: 'pointer'
                  }}
                >
                  <FontAwesomeIcon icon={faCalendarCheck} style={{ fontSize: '0.8rem' }} />
                  Today
                </button>
              </div>
              {errors.date && <p style={{ color: '#EF4444', fontSize: '0.7rem', margin: '4px 0 0' }}>{errors.date}</p>}
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                CASE TYPE
              </label>
              <div style={{
                padding: '0.75rem',
                borderRadius: '10px',
                border: `2px solid ${config.color}30`,
                background: config.bg,
                fontWeight: 700,
                fontSize: '0.85rem',
                color: config.color,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <FontAwesomeIcon icon={config.icon} style={{ fontSize: '0.9rem' }} />
                {config.label}
              </div>
            </div>
          </div>

          {fieldGroups[caseType]?.map((group) => (
            <div key={group.title} style={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', background: '#F8FAFC', padding: '1.5rem', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
              <div style={{ gridColumn: '1 / -1', fontSize: '0.8rem', fontWeight: 700, color: '#4169E1', marginBottom: '0.25rem' }}>{group.title.toUpperCase()}</div>
              {group.fields.map((field) => (
                <div key={field.name} style={field.name === 'tbNextVisitLocation' ? { gridColumn: '1 / -1' } : undefined}>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {field.label} {field.required ? '*' : ''}
                  </label>
                  {field.type === 'select' ? (
                    <select
                      value={formData[field.name]}
                      onChange={(e) => handleChange(field.name, e.target.value)}
                      style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: `1px solid ${errors[field.name] ? '#EF4444' : '#E2E8F0'}`, fontWeight: 600, fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                    >
                      {field.options?.map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : field.type === 'date' ? (
                    <input
                      type="date"
                      value={formData[field.name]}
                      onChange={(e) => handleChange(field.name, e.target.value)}
                      style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: `1px solid ${errors[field.name] ? '#EF4444' : '#E2E8F0'}`, fontWeight: 600, fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                    />
                  ) : field.type === 'textarea' ? (
                    <textarea
                      value={formData[field.name]}
                      onChange={(e) => handleChange(field.name, e.target.value)}
                      placeholder={field.placeholder || ''}
                      rows={4}
                      style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: `1px solid ${errors[field.name] ? '#EF4444' : '#E2E8F0'}`, fontWeight: 600, fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box', resize: 'vertical' }}
                    />
                  ) : (
                    <input
                      type={field.type === 'number' ? 'number' : 'text'}
                      value={formData[field.name]}
                      onChange={(e) => handleChange(field.name, e.target.value)}
                      placeholder={field.placeholder || ''}
                      style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: `1px solid ${errors[field.name] ? '#EF4444' : '#E2E8F0'}`, fontWeight: 600, fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                    />
                  )}
                  {errors[field.name] && <p style={{ color: '#EF4444', fontSize: '0.7rem', margin: '4px 0 0' }}>{errors[field.name]}</p>}
                </div>
              ))}
            </div>
          ))}

          {caseType === 'prenatal' && formData.prenatalStatus === 'Delivered' && (
            <>
              {deliveredPrenatalGroups.map((group) => (
                <div key={group.title} style={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', background: '#FFF7ED', padding: '1.5rem', borderRadius: '16px', border: '1px solid #FED7AA' }}>
                  <div style={{ gridColumn: '1 / -1', fontSize: '0.8rem', fontWeight: 700, color: '#C2410C', marginBottom: '0.25rem' }}>{group.title.toUpperCase()}</div>
                  {group.fields.map((field) => (
                    <div key={field.name} style={field.name === 'babyRemarks' || field.name === 'babyComplicationsNotes' ? { gridColumn: '1 / -1' } : undefined}>
                      <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {field.label} {field.required ? '*' : ''}
                      </label>
                      {field.type === 'select' ? (
                        <select
                          value={formData[field.name]}
                          onChange={(e) => handleChange(field.name, e.target.value)}
                          style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: `1px solid ${errors[field.name] ? '#EF4444' : '#E2E8F0'}`, fontWeight: 600, fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                        >
                          {field.options?.map((option) => (
                            <option key={option} value={option}>{option}</option>
                          ))}
                        </select>
                      ) : field.type === 'date' ? (
                        <input
                          type="date"
                          value={formData[field.name]}
                          onChange={(e) => handleChange(field.name, e.target.value)}
                          style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: `1px solid ${errors[field.name] ? '#EF4444' : '#E2E8F0'}`, fontWeight: 600, fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                        />
                      ) : field.type === 'textarea' ? (
                        <textarea
                          value={formData[field.name]}
                          onChange={(e) => handleChange(field.name, e.target.value)}
                          placeholder={field.placeholder || ''}
                          rows={4}
                          style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: `1px solid ${errors[field.name] ? '#EF4444' : '#E2E8F0'}`, fontWeight: 600, fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box', resize: 'vertical' }}
                        />
                      ) : (
                        <input
                          type={field.type === 'number' ? 'number' : 'text'}
                          value={formData[field.name]}
                          onChange={(e) => handleChange(field.name, e.target.value)}
                          placeholder={field.placeholder || ''}
                          style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: `1px solid ${errors[field.name] ? '#EF4444' : '#E2E8F0'}`, fontWeight: 600, fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                        />
                      )}
                      {errors[field.name] && <p style={{ color: '#EF4444', fontSize: '0.7rem', margin: '4px 0 0' }}>{errors[field.name]}</p>}
                    </div>
                  ))}
                </div>
              ))}
            </>
          )}

          {['consultation', 'opd'].includes(caseType) && (
            <>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              CHIEF COMPLAINT *
            </label>
            <input
              type="text"
              value={formData.chiefComplaint}
              onChange={(e) => handleChange('chiefComplaint', e.target.value)}
              placeholder="Enter chief complaint"
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '10px',
                border: `1px solid ${errors.chiefComplaint ? '#EF4444' : '#E2E8F0'}`,
                fontWeight: 600,
                fontSize: '0.85rem',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
            {errors.chiefComplaint && <p style={{ color: '#EF4444', fontSize: '0.7rem', margin: '4px 0 0' }}>{errors.chiefComplaint}</p>}
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              DIAGNOSIS *
            </label>
            <input
              type="text"
              value={formData.diagnosis}
              onChange={(e) => handleChange('diagnosis', e.target.value)}
              placeholder="Enter diagnosis"
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '10px',
                border: `1px solid ${errors.diagnosis ? '#EF4444' : '#E2E8F0'}`,
                fontWeight: 600,
                fontSize: '0.85rem',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
            {errors.diagnosis && <p style={{ color: '#EF4444', fontSize: '0.7rem', margin: '4px 0 0' }}>{errors.diagnosis}</p>}
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              TREATMENT / ACTION TAKEN
            </label>
            <textarea
              value={formData.treatment}
              onChange={(e) => handleChange('treatment', e.target.value)}
              placeholder="Enter treatment or action taken"
              rows={2}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                fontWeight: 600,
                fontSize: '0.85rem',
                outline: 'none',
                resize: 'vertical',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              CLINICAL NOTES
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              placeholder="Additional notes or remarks"
              rows={2}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                fontWeight: 600,
                fontSize: '0.85rem',
                outline: 'none',
                resize: 'vertical',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                BLOOD PRESSURE
              </label>
              <input
                type="text"
                value={formData.bloodPressure}
                onChange={(e) => handleChange('bloodPressure', e.target.value)}
                placeholder="120/80"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                TEMPERATURE
              </label>
              <input
                type="text"
                value={formData.temperature}
                onChange={(e) => handleChange('temperature', e.target.value)}
                placeholder="36.5°C"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                WEIGHT
              </label>
              <input
                type="text"
                value={formData.weight}
                onChange={(e) => handleChange('weight', e.target.value)}
                placeholder="60 kg"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>
            </>
          )}

          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                padding: '0.875rem',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                background: 'white',
                color: '#64748B',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                flex: 2,
                padding: '0.875rem',
                borderRadius: '12px',
                border: 'none',
                background: `linear-gradient(135deg, ${config.color}, ${config.color}CC)`,
                color: 'white',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                boxShadow: `0 4px 12px ${config.color}30`,
                transition: 'all 0.2s'
              }}
            >
              Save {config.label} Record
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
