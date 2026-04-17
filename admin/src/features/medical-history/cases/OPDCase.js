import { CaseBase } from "./CaseBase"
import {
  faStethoscope,
  faClipboardList,
  faPills,
  faVial,
  faSyringeAlt,
  faCalendarAlt,
  faNotesMedical
} from "@fortawesome/free-solid-svg-icons"

export class OPDCase extends CaseBase {
  constructor(caseData = {}) {
    super(caseData)

    this.complaint = caseData.complaint || null
    this.diagnosis = caseData.diagnosis || null

    this.id = caseData.id || 'opd'
    this.label = 'OPD'
    this.name = 'General OPD'
    this.status = caseData.status || 'Active'
    this.isDefault = true
  }

  getLabel() {
    return 'OPD'
  }

  getName() {
    return 'General OPD'
  }

  getColor() {
    return '#4169E1'
  }

  getBgColor() {
    return '#EEF2FF'
  }

  getGradient() {
    return 'linear-gradient(135deg, #4169E1, #1E40AF)'
  }

  getIcon() {
    return faStethoscope
  }

  getStages() {
    return [
      { 
        id: 'initial', 
        label: 'Initial Visit', 
        icon: faClipboardList,
        order: 1,
        description: 'First consultation'
      },
      { 
        id: 'followup', 
        label: 'Follow-up', 
        icon: faCalendarAlt,
        order: 2,
        description: 'Return visits'
      },
      { 
        id: 'completed', 
        label: 'Completed', 
        icon: faStethoscope,
        order: 3,
        description: 'Case closed'
      }
    ]
  }

  getTabs() {
    return [
      { id: 'consultations', label: 'Consultations', icon: faClipboardList },
      { id: 'prescriptions', label: 'Prescriptions', icon: faPills },
      { id: 'labResults', label: 'Lab Results', icon: faVial },
      { id: 'immunizations', label: 'Immunizations', icon: faSyringeAlt },
      { id: 'notes', label: 'Notes', icon: faNotesMedical }
    ]
  }

  getDefaultStage() {
    return 'initial'
  }

  getComplaint() {
    return this.complaint
  }

  setComplaint(complaint) {
    this.complaint = complaint
    return this
  }

  getDiagnosis() {
    return this.diagnosis
  }

  setDiagnosis(diagnosis) {
    this.diagnosis = diagnosis
    return this
  }

  calculateCurrentStage() {
    const consultations = this.getRecords('consultations')

    if (consultations.length === 0) {
      return 'initial'
    }

    if (consultations.length === 1) {
      return 'initial'
    }

    if (consultations.length >= 2) {
      return 'followup'
    }

    return 'initial'
  }

  calculateStageFromRecord(record) {
    const diagnosis = record.diagnosis?.toLowerCase() || ''
    const notes = record.notes?.toLowerCase() || ''
    
    if (notes.includes('completed') || notes.includes('discharged') || diagnosis.includes('resolved')) {
      return 'completed'
    }
    if (notes.includes('follow') || notes.includes('return')) {
      return 'followup'
    }
    
    return 'initial'
  }

  toJSON() {
    return {
      ...super.toJSON(),
      complaint: this.complaint,
      diagnosis: this.diagnosis
    }
  }

  static getType() {
    return 'opd'
  }

  static getDescription() {
    return 'General Outpatient Department'
  }

  static getStageLabels() {
    return {
      initial: 'Initial Visit',
      followup: 'Follow-up',
      completed: 'Completed'
    }
  }
}

export default OPDCase