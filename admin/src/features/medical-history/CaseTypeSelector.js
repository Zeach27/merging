import React, { useState } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { 
  faTimes,
  faCheck,
  faStethoscope,
  faBaby,
  faLungs,
  faSyringe,
  faClipboardList,
  faHeartPulse,
  faTeeth,
  faUsers,
  faHeart,
  faMicroscope,
  faLungsVirus,
  faPlus
} from "@fortawesome/free-solid-svg-icons"
import NewCaseForm from "./NewCaseForm"

const caseTypes = [
  { 
    id: 'opd', 
    label: 'OPD', 
    name: 'General OPD',
    icon: faStethoscope, 
    color: '#4169E1', 
    bg: '#EEF2FF',
    defaultCase: true
  },
  { 
    id: 'prenatal', 
    label: 'Prenatal', 
    name: 'Prenatal Care',
    icon: faBaby, 
    color: '#DB2777', 
    bg: '#FCE7F3'
  },
  { 
    id: 'tb', 
    label: 'TB DOTS', 
    name: 'Tuberculosis DOTS',
    icon: faLungs, 
    color: '#4F46E5', 
    bg: '#E0E7FF'
  },
  { 
    id: 'childcare', 
    label: 'Child Care', 
    name: 'Child Care Services',
    icon: faUsers, 
    color: '#059669', 
    bg: '#D1FAE5'
  },
  { 
    id: 'vaccination', 
    label: 'Vaccination', 
    name: 'Immunization Services',
    icon: faSyringe, 
    color: '#7C3AED', 
    bg: '#EDE9FE'
  },
  { 
    id: 'ncd', 
    label: 'NCD', 
    name: 'Non-Communicable Disease',
    icon: faHeartPulse, 
    color: '#DC2626', 
    bg: '#FEE2E2'
  },
  { 
    id: 'dental', 
    label: 'Dental', 
    name: 'Dental Care',
    icon: faTeeth, 
    color: '#D97706', 
    bg: '#FEF3C7'
  },
  { 
    id: 'familyplanning', 
    label: 'Family Planning', 
    name: 'Family Planning Services',
    icon: faUsers, 
    color: '#0891B2', 
    bg: '#CFFAFE'
  },
  { 
    id: 'hypertension', 
    label: 'Hypertension', 
    name: 'Hypertension Management',
    icon: faHeart, 
    color: '#DC2626', 
    bg: '#FEE2E2'
  },
  { 
    id: 'diabetes', 
    label: 'Diabetes', 
    name: 'Diabetes Management',
    icon: faMicroscope, 
    color: '#7C3AED', 
    bg: '#EDE9FE'
  },
  { 
    id: 'asthma', 
    label: 'Asthma', 
    name: 'Asthma Management',
    icon: faLungsVirus, 
    color: '#059669', 
    bg: '#D1FAE5'
  },
  { 
    id: 'consultation', 
    label: 'Consultation', 
    name: 'General Consultation',
    icon: faClipboardList, 
    color: '#4169E1', 
    bg: '#EEF2FF'
  }
]

export default function CaseTypeSelector({ isOpen, onClose, onSelect, existingCases = [] }) {
  const [selectedTypeForForm, setSelectedTypeForForm] = useState(null)

  if (!isOpen) return null

  const availableCases = caseTypes.filter(type => !existingCases.includes(type.id))
  const existingCaseDetails = caseTypes.filter(type => existingCases.includes(type.id))

  const handleTypeClick = (typeId) => {
    // open modal form instead of immediately calling onSelect
    setSelectedTypeForForm(typeId)
  }

  const handleFormSave = async (data) => {
    if (onSelect) {
      await onSelect(selectedTypeForForm, data)
    }
    setSelectedTypeForForm(null)
    if (onClose) onClose()
  }

  const handleFormClose = () => {
    setSelectedTypeForForm(null)
  }

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(15, 23, 42, 0.6)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 5000,
      padding: '1rem'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '20px',
        width: '100%',
        maxWidth: '600px',
        maxHeight: '85vh',
        overflow: 'hidden',
        boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #10B981, #059669)',
          padding: '1.25rem 1.5rem',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FontAwesomeIcon icon={faClipboardList} />
              Add New Cases
            </h2>
            <p style={{ margin: '3px 0 0', opacity: 0.9, fontSize: '0.8rem' }}>
              Select case type to add for this patient
            </p>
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
            <FontAwesomeIcon icon={faTimes} style={{ fontSize: '1rem' }} />
          </button>
        </div>

        <div style={{ padding: '1rem', maxHeight: 'calc(85vh - 100px)', overflowY: 'auto' }}>
          {existingCaseDetails.length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.75rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Current Cases ({existingCaseDetails.length})
              </h4>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {existingCaseDetails.map(type => (
                  <span
                    key={type.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 12px',
                      background: type.bg,
                      color: type.color,
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      fontWeight: 700
                    }}
                  >
                    <FontAwesomeIcon icon={faCheck} style={{ fontSize: '0.7rem' }} />
                    {type.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.75rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Available Cases to Add ({availableCases.length})
          </h4>
          
          {availableCases.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              padding: '2rem',
              background: '#F8FAFC',
              borderRadius: '12px'
            }}>
              <div style={{ 
                width: '60px', 
                height: '60px', 
                borderRadius: '50%', 
                background: '#D1FAE5', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                margin: '0 auto 1rem'
              }}>
                <FontAwesomeIcon icon={faCheck} size="lg" style={{ color: '#059669' }} />
              </div>
              <p style={{ margin: 0, color: '#64748B', fontSize: '0.9rem' }}>
                All case types have been added for this patient.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
              {availableCases.map(type => (
                <button
                  key={type.id}
                  onClick={() => handleTypeClick(type.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '1rem',
                    background: 'white',
                    border: `2px solid ${type.bg}`,
                    borderRadius: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    textAlign: 'left',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = type.color
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow = `0 4px 12px ${type.color}30`
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = type.bg
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '10px',
                    background: type.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <FontAwesomeIcon icon={type.icon} style={{ fontSize: '1.2rem', color: type.color }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0F172A', display: 'block' }}>{type.label}</span>
                    <span style={{ fontSize: '0.7rem', color: '#64748B', display: 'block', marginTop: '2px' }}>{type.name}</span>
                  </div>
                  <FontAwesomeIcon icon={faPlus} style={{ color: type.color, fontSize: '0.9rem' }} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {/* NewCaseForm modal overlay */}
      {selectedTypeForForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 6000, padding: '1rem', overflowY: 'auto' }}>
          <div style={{ width: '100%', maxWidth: '680px', margin: 'auto 0' }}>
            <NewCaseForm caseType={selectedTypeForForm} onClose={handleFormClose} onSave={handleFormSave} />
          </div>
        </div>
      )}
    </div>
  )
}

export { caseTypes }
