import { CaseBase } from "./CaseBase"
import {
  faUTensils,
  faClipboardList,
  faPills,
  faUserMd,
  faCalendarCheck,
  faCheckCircle,
  faArrowUp,
  faArrowDown
} from "@fortawesome/free-solid-svg-icons"

export class NutritionCase extends CaseBase {
  constructor(caseData = {}) {
    super(caseData)

    this.nutritionalStatus = caseData.nutritionalStatus || 'Normal'
    this.bmi = caseData.bmi || null
    this.dietType = caseData.dietType || null

    this.id = caseData.id || 'nutrition'
    this.label = 'Nutrition'
    this.name = 'Nutrition Care'
    this.status = caseData.status || 'Active'
  }

  getLabel() {
    return 'Nutrition'
  }

  getName() {
    return 'Nutrition Care'
  }

  getColor() {
    return '#0D9488'
  }

  getBgColor() {
    return '#CCFBF1'
  }

  getGradient() {
    return 'linear-gradient(135deg, #0D9488, #0F766E)'
  }

  getIcon() {
    return faUTensils
  }

  getStages() {
    return [
      { 
        id: 'assessment', 
        label: 'Assessment', 
        icon: faClipboardList,
        order: 1,
        description: 'Nutritional assessment'
      },
      { 
        id: 'counseling', 
        label: 'Counseling', 
        icon: faUserMd,
        order: 2,
        description: 'Diet counseling'
      },
      { 
        id: 'monitoring', 
        label: 'Monitoring', 
        icon: faCheckCircle,
        order: 3,
        description: 'Regular monitoring'
      }
    ]
  }

  getTabs() {
    return [
      { id: 'consultations', label: 'Nutrition Visits', icon: faUTensils },
      { id: 'assessment', label: 'Assessments', icon: faClipboardList },
      { id: 'counseling', label: 'Counseling', icon: faUserMd },
      { id: 'mealPlans', label: 'Meal Plans', icon: faClipboardList },
      { id: 'followup', label: 'Follow-up', icon: faCalendarCheck }
    ]
  }

  getDefaultStage() {
    return 'assessment'
  }

  getNutritionalStatus() {
    return this.nutritionalStatus
  }

  setNutritionalStatus(status) {
    this.nutritionalStatus = status
    return this
  }

  getBMI() {
    return this.bmi
  }

  setBMI(bmi) {
    this.bmi = bmi
    return this
  }

  calculateBMI(weight, heightCm) {
    if (!weight || !heightCm) return null
    const heightM = heightCm / 100
    return (weight / (heightM * heightM)).toFixed(1)
  }

  getBMICategory() {
    if (!this.bmi) return null
    
    const bmi = parseFloat(this.bmi)
    
    if (bmi < 18.5) return 'Underweight'
    if (bmi < 25) return 'Normal'
    if (bmi < 30) return 'Overweight'
    return 'Obese'
  }

  getDietType() {
    return this.dietType
  }

  setDietType(type) {
    this.dietType = type
    return this
  }

  calculateCurrentStage() {
    const assessment = this.getRecords('assessment')
    const counseling = this.getRecords('counseling')

    if (assessment.length >= 1 && counseling.length > 0) {
      return 'monitoring'
    }

    if (counseling.length > 0) {
      return 'counseling'
    }

    return 'assessment'
  }

  calculateStageFromRecord(record) {
    const notes = record.notes?.toLowerCase() || ''
    
    if (notes.includes('follow') || notes.includes('monitor')) {
      return 'monitoring'
    }
    if (notes.includes('counseling') || notes.includes('diet')) {
      return 'counseling'
    }
    
    return 'assessment'
  }

  addAssessment(data) {
    this.addRecord('assessment', {
      ...data,
      date: data.date || new Date().toISOString().split('T')[0],
      weight: data.weight,
      height: data.height,
      bmi: data.bmi || this.calculateBMI(data.weight, data.height),
      status: data.status,
      notes: data.notes
    })
    if (data.bmi) {
      this.bmi = data.bmi
    }
    if (data.status) {
      this.nutritionalStatus = data.status
    }
    return this
  }

  addCounseling(data) {
    this.addRecord('counseling', {
      ...data,
      date: data.date || new Date().toISOString().split('T')[0],
      topic: data.topic,
      recommendations: data.recommendations,
      notes: data.notes
    })
    return this
  }

  toJSON() {
    return {
      ...super.toJSON(),
      nutritionalStatus: this.nutritionalStatus,
      bmi: this.bmi,
      dietType: this.dietType
    }
  }

  static getType() {
    return 'nutrition'
  }

  static getDescription() {
    return 'Nutrition care and diet counseling'
  }

  static getStageLabels() {
    return {
      assessment: 'Assessment',
      counseling: 'Counseling',
      monitoring: 'Monitoring'
    }
  }

  static getDietTypes() {
    return [
      { id: 'balanced', label: 'Balanced Diet' },
      { id: 'low sodium', label: 'Low Sodium' },
      { id: 'low carb', label: 'Low Carbohydrate' },
      { id: 'diabetic', label: 'Diabetic Diet' },
      { id: 'renal', label: 'Renal Diet' },
      { id: 'clear liquid', label: 'Clear Liquid' },
      { id: 'soft', label: 'Soft Diet' },
      { id: 'pweli', label: 'Pureed Diet' }
    ]
  }
}

export default NutritionCase