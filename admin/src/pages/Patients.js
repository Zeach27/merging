import React, { useEffect, useState } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faPlus, 
  faDownload, 
  faFilter, 
  faUserInjured, 
  faEdit, 
  faTrash, 
  faTimes,
  faSearch,
  faSync,
  faTint,
  faPhone,
  faMapMarkerAlt,
  faNotesMedical,
  faHeartbeat,
  faInfoCircle,
  faVenusMars,
  faBirthdayCake,
  faIdCard,
  faPills,
  faAllergies,
  faSyringe,
  faCalendarAlt,
  faStethoscope
} from "@fortawesome/free-solid-svg-icons";

const API_URL = "http://localhost:5000/api/patients";

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterPurok, setFilterPurok] = useState("All");
  const [filterBarangay, setFilterBarangay] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentPatientId, setCurrentPatientId] = useState(null);
  const [viewPatient, setViewPatient] = useState(null);
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // Toggle states for medical sections (hidden by default)
  const [showMedicalHistory, setShowMedicalHistory] = useState(false);
  const [showAllergies, setShowAllergies] = useState(false);
  const [showSurgeries, setShowSurgeries] = useState(false);
  const [showMedications, setShowMedications] = useState(false);
  
  const [formData, setFormData] = useState({
    patientId: `PAT-${new Date().getFullYear()}-0001`,
    name: "",
    birthdate: "",
    age: "",
    gender: "Male",
    civilStatus: "Single",
    address: "",
    barangay: "",
    purok: "",
    contact: "",
    bloodType: "Unknown",
    category: "OPD",
    bp: "",
    bloodSugar: "",
    weight: "",
    height: "",
    lastVisit: "",
    status: "Active",
    emergencyContactName: "",
    emergencyContactRelation: "",
    emergencyContactPhone: "",
    medicalHistory: [],
    allergies: [],
    surgeries: [],
    medications: [],
    prenatalGestationalWeek: "",
    prenatalTrimester: "2nd Trimester",
    prenatalDueDate: "",
    prenatalRiskLevel: "Low Risk",
    prenatalProgressPercent: "",
    prenatalBabyInsight: "",
    prenatalNextVisitDate: "",
    prenatalNextVisitTime: "",
    prenatalNextVisitLocation: "",
    tbTreatmentStartDate: "",
    tbTreatmentPhase: "Intensive",
    tbRegimen: "",
    tbAdherencePercent: "",
    tbNextVisitDate: "",
    tbNextVisitTime: "",
    tbNextVisitLocation: "",
    pediatricSchool: "",
    pediatricGrade: "",
    pediatricGuardianName: "",
    pediatricGuardianRelation: "",
    pediatricGuardianPhone: "",
    pediatricBirthWeight: "",
    pediatricImmunizationStatus: "Complete",
    seniorPhilhealth: "",
    seniorSeniorCitizenId: "",
    seniorPension: "",
    seniorOscaId: "",
    ncdHypertensionStage: "Normal",
    ncdDiabetesType: "Type 2",
    ncdLastHbA1c: "",
    ncdLastFastingGlucose: "",
    ncdLastLDL: "",
    ncdMedication: "",
    ncdComplications: "",
    fpMethod: "",
    fpLastCheckup: "",
    fpNextFollowUp: "",
    fpSideEffects: "",
    fpPartnerInvolved: "No"
  });

  const [newCondition, setNewCondition] = useState({ condition: "", diagnosedDate: "", notes: "", status: "Active" });
  const [newAllergy, setNewAllergy] = useState({ allergen: "", reaction: "", severity: "Moderate" });
  const [newSurgery, setNewSurgery] = useState({ procedure: "", date: "", hospital: "", notes: "" });
  const [newMedication, setNewMedication] = useState({ name: "", dosage: "", frequency: "", startDate: "", prescribedBy: "", status: "Active" });

  const buildPayload = () => {
    const prenatalWeek = formData.prenatalGestationalWeek ? Number(formData.prenatalGestationalWeek) : undefined;
    const prenatalProgress = formData.prenatalProgressPercent
      ? Number(formData.prenatalProgressPercent)
      : (typeof prenatalWeek === "number" ? Math.round((prenatalWeek / 40) * 100) : undefined);

    // Initialize visit history if category requires it
    const prenatalVisitHistory = formData.category === 'Prenatal' ? 
      [{
        date: new Date(),
        week: prenatalWeek?.toString() || 'Unknown',
        staff: 'BHW',
        notes: 'Initial prenatal visit'
      }] : [];

    const tbVisitHistory = formData.category === 'TB DOTS' ?
      [{
        date: new Date(),
        week: 'TB DOTS',
        staff: 'BHW',
        notes: 'Initial TB DOTS visit'
      }] : [];

    return ({
    patientId: formData.patientId,
    name: formData.name.trim(),
    birthdate: formData.birthdate || null,
    age: formData.age ? Number(formData.age) : undefined,
    gender: formData.gender,
    civilStatus: formData.civilStatus,
    address: formData.address.trim(),
    barangay: formData.barangay.trim(),
    purok: formData.purok.trim(),
    contact: formData.contact.trim(),
    bloodType: formData.bloodType,
    category: formData.category,
    bp: formData.bp.trim(),
    bloodSugar: formData.bloodSugar.trim(),
    weight: formData.weight.trim(),
    height: formData.height.trim(),
    lastVisit: formData.lastVisit || null,
    status: formData.status,
    emergencyContact: {
      name: formData.emergencyContactName.trim(),
      relation: formData.emergencyContactRelation.trim(),
      phone: formData.emergencyContactPhone.trim()
    },
    medicalHistory: formData.medicalHistory,
    allergies: formData.allergies,
    surgeries: formData.surgeries,
    medications: formData.medications
      ,
    prenatalData: {
      gestationalWeek: prenatalWeek,
      trimester: formData.prenatalTrimester,
      dueDate: formData.prenatalDueDate || null,
      riskLevel: formData.prenatalRiskLevel,
      progressPercent: typeof prenatalProgress === "number" ? Math.max(0, Math.min(100, prenatalProgress)) : undefined,
      babyInsight: formData.prenatalBabyInsight.trim(),
      nextVisitDate: formData.prenatalNextVisitDate || null,
      nextVisitTime: formData.prenatalNextVisitTime.trim(),
      nextVisitLocation: formData.prenatalNextVisitLocation.trim(),
      visitHistory: prenatalVisitHistory
    },
    tbDotsData: {
      treatmentStartDate: formData.tbTreatmentStartDate || null,
      treatmentPhase: formData.tbTreatmentPhase,
      regimen: formData.tbRegimen.trim(),
      adherencePercent: formData.tbAdherencePercent ? Number(formData.tbAdherencePercent) : undefined,
      nextVisitDate: formData.tbNextVisitDate || null,
      nextVisitTime: formData.tbNextVisitTime.trim(),
      nextVisitLocation: formData.tbNextVisitLocation.trim(),
      visitHistory: tbVisitHistory
    },
    pediatricData: {
      school: formData.pediatricSchool.trim(),
      grade: formData.pediatricGrade.trim(),
      guardianName: formData.pediatricGuardianName.trim(),
      guardianRelation: formData.pediatricGuardianRelation.trim(),
      guardianPhone: formData.pediatricGuardianPhone.trim(),
      birthWeight: formData.pediatricBirthWeight.trim(),
      immunizationStatus: formData.pediatricImmunizationStatus
    },
    seniorData: {
      philhealth: formData.seniorPhilhealth.trim(),
      seniorCitizenId: formData.seniorSeniorCitizenId.trim(),
      pension: formData.seniorPension.trim(),
      oscaId: formData.seniorOscaId.trim()
    },
    ncdData: {
      hypertensionStage: formData.ncdHypertensionStage,
      diabetesType: formData.ncdDiabetesType,
      lastHbA1c: formData.ncdLastHbA1c.trim(),
      lastFastingGlucose: formData.ncdLastFastingGlucose.trim(),
      lastLDL: formData.ncdLastLDL.trim(),
      medication: formData.ncdMedication.trim(),
      complications: formData.ncdComplications.trim()
    },
    familyPlanningData: {
      method: formData.fpMethod,
      lastCheckup: formData.fpLastCheckup || null,
      nextFollowUp: formData.fpNextFollowUp || null,
      sideEffects: formData.fpSideEffects.trim(),
      partnerInvolved: formData.fpPartnerInvolved
    }
    });
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_URL);
      setPatients(res.data);
    } catch (err) {
      console.error("Error fetching patients:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === "name") {
      const query = value.trim();
      setFormData({ ...formData, name: value });
      
      if (query.length >= 2) {
        const suggestions = patients.filter(p => {
          const nameMatch = p.name?.toLowerCase().includes(query.toLowerCase());
          const idMatch = p.patientId?.toLowerCase().includes(query.toLowerCase());
          const addressMatch = p.address?.toLowerCase().includes(query.toLowerCase());
          return nameMatch || idMatch || addressMatch;
        }).slice(0, 5);
        
        setSearchSuggestions(suggestions);
        setShowSuggestions(suggestions.length > 0);
      } else {
        setSearchSuggestions([]);
        setShowSuggestions(false);
      }
    }
    
    // Auto-calculate age from birthdate
    if (name === "birthdate" && value) {
      const birthDate = new Date(value);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      setFormData({ ...formData, birthdate: value, age: age.toString() });
    } else if (name !== "name") {
      setFormData({ ...formData, [name]: value });
    }
  };

  const selectSuggestion = (patient) => {
    let bDate = "";
    if (patient.birthdate) {
      bDate = new Date(patient.birthdate).toISOString().split('T')[0];
    }
    
    setFormData({
      ...formData,
      patientId: patient.patientId || formData.patientId,
      name: patient.name || "",
      birthdate: bDate,
      age: patient.age || "",
      gender: patient.gender || "Male",
      civilStatus: patient.civilStatus || "Single",
      address: patient.address || "",
      barangay: patient.barangay || "",
      purok: patient.purok || "",
      contact: patient.contact || "",
      bloodType: patient.bloodType || "Unknown",
      category: patient.category || "OPD",
      bp: patient.bp || "",
      bloodSugar: patient.bloodSugar || "",
      weight: patient.weight || "",
      height: patient.height || "",
      lastVisit: patient.lastVisit || "",
      status: patient.status || "Active",
      emergencyContactName: patient.emergencyContact?.name || "",
      emergencyContactRelation: patient.emergencyContact?.relation || "",
      emergencyContactPhone: patient.emergencyContact?.phone || "",
      medicalHistory: Array.isArray(patient.medicalHistory) ? patient.medicalHistory : [],
      allergies: Array.isArray(patient.allergies) ? patient.allergies : [],
      surgeries: Array.isArray(patient.surgeries) ? patient.surgeries : [],
      medications: Array.isArray(patient.medications) ? patient.medications : [],
      prenatalGestationalWeek: patient.prenatalData?.gestationalWeek ?? "",
      prenatalTrimester: patient.prenatalData?.trimester || "2nd Trimester",
      prenatalDueDate: patient.prenatalData?.dueDate ? new Date(patient.prenatalData.dueDate).toISOString().split('T')[0] : "",
      prenatalRiskLevel: patient.prenatalData?.riskLevel || "Low Risk",
      prenatalProgressPercent: patient.prenatalData?.progressPercent ?? "",
      prenatalBabyInsight: patient.prenatalData?.babyInsight || "",
      prenatalNextVisitDate: patient.prenatalData?.nextVisitDate ? new Date(patient.prenatalData.nextVisitDate).toISOString().split('T')[0] : "",
      prenatalNextVisitTime: patient.prenatalData?.nextVisitTime || "",
      prenatalNextVisitLocation: patient.prenatalData?.nextVisitLocation || "",
      tbTreatmentStartDate: patient.tbDotsData?.treatmentStartDate ? new Date(patient.tbDotsData.treatmentStartDate).toISOString().split('T')[0] : "",
      tbTreatmentPhase: patient.tbDotsData?.treatmentPhase || "Intensive",
      tbRegimen: patient.tbDotsData?.regimen || "",
      tbAdherencePercent: patient.tbDotsData?.adherencePercent ?? "",
      tbNextVisitDate: patient.tbDotsData?.nextVisitDate ? new Date(patient.tbDotsData.nextVisitDate).toISOString().split('T')[0] : "",
      tbNextVisitTime: patient.tbDotsData?.nextVisitTime || "",
      tbNextVisitLocation: patient.tbDotsData?.nextVisitLocation || "",
      pediatricSchool: patient.pediatricData?.school || "",
      pediatricGrade: patient.pediatricData?.grade || "",
      pediatricGuardianName: patient.pediatricData?.guardianName || "",
      pediatricGuardianRelation: patient.pediatricData?.guardianRelation || "",
      pediatricGuardianPhone: patient.pediatricData?.guardianPhone || "",
      pediatricBirthWeight: patient.pediatricData?.birthWeight || "",
      pediatricImmunizationStatus: patient.pediatricData?.immunizationStatus || "Complete",
      seniorPhilhealth: patient.seniorData?.philhealth || "",
      seniorSeniorCitizenId: patient.seniorData?.seniorCitizenId || "",
      seniorPension: patient.seniorData?.pension || "",
      seniorOscaId: patient.seniorData?.oscaId || "",
      ncdHypertensionStage: patient.ncdData?.hypertensionStage || "Normal",
      ncdDiabetesType: patient.ncdData?.diabetesType || "Type 2",
      ncdLastHbA1c: patient.ncdData?.lastHbA1c || "",
      ncdLastFastingGlucose: patient.ncdData?.lastFastingGlucose || "",
      ncdLastLDL: patient.ncdData?.lastLDL || "",
      ncdMedication: patient.ncdData?.medication || "",
      ncdComplications: patient.ncdData?.complications || "",
      fpMethod: patient.familyPlanningData?.method || "",
      fpLastCheckup: patient.familyPlanningData?.lastCheckup ? new Date(patient.familyPlanningData.lastCheckup).toISOString().split('T')[0] : "",
      fpNextFollowUp: patient.familyPlanningData?.nextFollowUp ? new Date(patient.familyPlanningData.nextFollowUp).toISOString().split('T')[0] : "",
      fpSideEffects: patient.familyPlanningData?.sideEffects || "",
      fpPartnerInvolved: patient.familyPlanningData?.partnerInvolved || "No"
    });
    
    setSearchSuggestions([]);
    setShowSuggestions(false);
  };

  const openAddModal = () => {
    setIsEditing(false);
    
    const year = new Date().getFullYear();
    const yearPrefix = `PAT-${year}-`;
    let nextNumber = 1;
    
    patients.forEach(patient => {
      if (patient.patientId && patient.patientId.startsWith(yearPrefix)) {
        const numStr = patient.patientId.replace(yearPrefix, '');
        const num = parseInt(numStr, 10);
        if (!isNaN(num) && num >= nextNumber) {
          nextNumber = num + 1;
        }
      }
    });
    
    const nextPatientId = `${yearPrefix}${String(nextNumber).padStart(4, '0')}`;
    
    setFormData({
      patientId: nextPatientId,
      name: "",
      birthdate: "",
      age: "",
      gender: "Male",
      civilStatus: "Single",
      address: "",
      barangay: "",
      purok: "",
      category: "OPD",
      bp: "",
      bloodSugar: "",
      weight: "",
      height: "",
      contact: "",
      bloodType: "Unknown",
      status: "Active",
      emergencyContactName: "",
      emergencyContactRelation: "",
      emergencyContactPhone: "",
      medicalHistory: [],
      allergies: [],
      surgeries: [],
      medications: [],
      lastVisit: "",
      prenatalGestationalWeek: "",
      prenatalTrimester: "2nd Trimester",
      prenatalDueDate: "",
      prenatalRiskLevel: "Low Risk",
      prenatalProgressPercent: "",
      prenatalBabyInsight: "",
      prenatalNextVisitDate: "",
      prenatalNextVisitTime: "",
      prenatalNextVisitLocation: "",
      tbTreatmentStartDate: "",
      tbTreatmentPhase: "Intensive",
      tbRegimen: "",
      tbAdherencePercent: "",
      tbNextVisitDate: "",
      tbNextVisitTime: "",
      tbNextVisitLocation: "",
      pediatricSchool: "",
      pediatricGrade: "",
      pediatricGuardianName: "",
      pediatricGuardianRelation: "",
      pediatricGuardianPhone: "",
      pediatricBirthWeight: "",
      pediatricImmunizationStatus: "Complete",
      seniorPhilhealth: "",
      seniorSeniorCitizenId: "",
      seniorPension: "",
      seniorOscaId: "",
      ncdHypertensionStage: "Normal",
      ncdDiabetesType: "Type 2",
      ncdLastHbA1c: "",
      ncdLastFastingGlucose: "",
      ncdLastLDL: "",
      ncdMedication: "",
      ncdComplications: "",
      fpMethod: "",
      fpLastCheckup: "",
      fpNextFollowUp: "",
      fpSideEffects: "",
      fpPartnerInvolved: "No"
    });
    setNewCondition({ condition: "", diagnosedDate: "", notes: "", status: "Active" });
    setNewAllergy({ allergen: "", reaction: "", severity: "Moderate" });
    setNewSurgery({ procedure: "", date: "", hospital: "", notes: "" });
    setNewMedication({ name: "", dosage: "", frequency: "", startDate: "", prescribedBy: "", status: "Active" });
    setIsModalOpen(true);
  };

  const openEditModal = (patient) => {
    setIsEditing(true);
    setCurrentPatientId(patient._id);
    
    let bDate = "";
    if (patient.birthdate) {
      bDate = new Date(patient.birthdate).toISOString().split('T')[0];
    }

    setFormData({
      patientId: patient.patientId || `PAT-${new Date().getFullYear()}-0000`,
      name: patient.name || "",
      birthdate: bDate,
      age: patient.age || "",
      gender: patient.gender || "Male",
      civilStatus: patient.civilStatus || "Single",
      address: patient.address || "",
      barangay: patient.barangay || "",
      purok: patient.purok || "",
      contact: patient.contact || "",
      bloodType: patient.bloodType || "Unknown",
      category: patient.category || "OPD",
      bp: patient.bp || "",
      bloodSugar: patient.bloodSugar || "",
      weight: patient.weight || "",
      height: patient.height || "",
      lastVisit: patient.lastVisit || "",
      status: patient.status || "Active",
      emergencyContactName: patient.emergencyContact?.name || "",
      emergencyContactRelation: patient.emergencyContact?.relation || "",
      emergencyContactPhone: patient.emergencyContact?.phone || "",
      medicalHistory: Array.isArray(patient.medicalHistory) ? patient.medicalHistory : [],
      allergies: Array.isArray(patient.allergies) ? patient.allergies : [],
      surgeries: Array.isArray(patient.surgeries) ? patient.surgeries : [],
      medications: Array.isArray(patient.medications) ? patient.medications : [],
      prenatalGestationalWeek: patient.prenatalData?.gestationalWeek ?? "",
      prenatalTrimester: patient.prenatalData?.trimester || "2nd Trimester",
      prenatalDueDate: patient.prenatalData?.dueDate ? new Date(patient.prenatalData.dueDate).toISOString().split('T')[0] : "",
      prenatalRiskLevel: patient.prenatalData?.riskLevel || "Low Risk",
      prenatalProgressPercent: patient.prenatalData?.progressPercent ?? "",
      prenatalBabyInsight: patient.prenatalData?.babyInsight || "",
      prenatalNextVisitDate: patient.prenatalData?.nextVisitDate ? new Date(patient.prenatalData.nextVisitDate).toISOString().split('T')[0] : "",
      prenatalNextVisitTime: patient.prenatalData?.nextVisitTime || "",
      prenatalNextVisitLocation: patient.prenatalData?.nextVisitLocation || "",
      tbTreatmentStartDate: patient.tbDotsData?.treatmentStartDate ? new Date(patient.tbDotsData.treatmentStartDate).toISOString().split('T')[0] : "",
      tbTreatmentPhase: patient.tbDotsData?.treatmentPhase || "Intensive",
      tbRegimen: patient.tbDotsData?.regimen || "",
      tbAdherencePercent: patient.tbDotsData?.adherencePercent ?? "",
      tbNextVisitDate: patient.tbDotsData?.nextVisitDate ? new Date(patient.tbDotsData.nextVisitDate).toISOString().split('T')[0] : "",
      tbNextVisitTime: patient.tbDotsData?.nextVisitTime || "",
      tbNextVisitLocation: patient.tbDotsData?.nextVisitLocation || "",
      pediatricSchool: patient.pediatricData?.school || "",
      pediatricGrade: patient.pediatricData?.grade || "",
      pediatricGuardianName: patient.pediatricData?.guardianName || "",
      pediatricGuardianRelation: patient.pediatricData?.guardianRelation || "",
      pediatricGuardianPhone: patient.pediatricData?.guardianPhone || "",
      pediatricBirthWeight: patient.pediatricData?.birthWeight || "",
      pediatricImmunizationStatus: patient.pediatricData?.immunizationStatus || "Complete",
      seniorPhilhealth: patient.seniorData?.philhealth || "",
      seniorSeniorCitizenId: patient.seniorData?.seniorCitizenId || "",
      seniorPension: patient.seniorData?.pension || "",
      seniorOscaId: patient.seniorData?.oscaId || "",
      ncdHypertensionStage: patient.ncdData?.hypertensionStage || "Normal",
      ncdDiabetesType: patient.ncdData?.diabetesType || "Type 2",
      ncdLastHbA1c: patient.ncdData?.lastHbA1c || "",
      ncdLastFastingGlucose: patient.ncdData?.lastFastingGlucose || "",
      ncdLastLDL: patient.ncdData?.lastLDL || "",
      ncdMedication: patient.ncdData?.medication || "",
      ncdComplications: patient.ncdData?.complications || "",
      fpMethod: patient.familyPlanningData?.method || "",
      fpLastCheckup: patient.familyPlanningData?.lastCheckup ? new Date(patient.familyPlanningData.lastCheckup).toISOString().split('T')[0] : "",
      fpNextFollowUp: patient.familyPlanningData?.nextFollowUp ? new Date(patient.familyPlanningData.nextFollowUp).toISOString().split('T')[0] : "",
      fpSideEffects: patient.familyPlanningData?.sideEffects || "",
      fpPartnerInvolved: patient.familyPlanningData?.partnerInvolved || "No"
    });
    setNewCondition({ condition: "", diagnosedDate: "", notes: "", status: "Active" });
    setNewAllergy({ allergen: "", reaction: "", severity: "Moderate" });
    setNewSurgery({ procedure: "", date: "", hospital: "", notes: "" });
    setNewMedication({ name: "", dosage: "", frequency: "", startDate: "", prescribedBy: "", status: "Active" });
    setIsModalOpen(true);
  };

  const addMedicalCondition = () => {
    if (newCondition.condition.trim()) {
      setFormData({ ...formData, medicalHistory: [...formData.medicalHistory, { ...newCondition, diagnosedDate: newCondition.diagnosedDate || null }] });
      setNewCondition({ condition: "", diagnosedDate: "", notes: "", status: "Active" });
    }
  };

  const removeMedicalCondition = (index) => {
    setFormData({ ...formData, medicalHistory: formData.medicalHistory.filter((_, i) => i !== index) });
  };

  const addAllergy = () => {
    if (newAllergy.allergen.trim()) {
      setFormData({ ...formData, allergies: [...formData.allergies, { ...newAllergy }] });
      setNewAllergy({ allergen: "", reaction: "", severity: "Moderate" });
    }
  };

  const removeAllergy = (index) => {
    setFormData({ ...formData, allergies: formData.allergies.filter((_, i) => i !== index) });
  };

  const addSurgery = () => {
    if (newSurgery.procedure.trim()) {
      setFormData({ ...formData, surgeries: [...formData.surgeries, { ...newSurgery, date: newSurgery.date || null }] });
      setNewSurgery({ procedure: "", date: "", hospital: "", notes: "" });
    }
  };

  const removeSurgery = (index) => {
    setFormData({ ...formData, surgeries: formData.surgeries.filter((_, i) => i !== index) });
  };

  const addMedication = () => {
    if (newMedication.name.trim()) {
      setFormData({ ...formData, medications: [...formData.medications, { ...newMedication, startDate: newMedication.startDate || null }] });
      setNewMedication({ name: "", dosage: "", frequency: "", startDate: "", prescribedBy: "", status: "Active" });
    }
  };

  const removeMedication = (index) => {
    setFormData({ ...formData, medications: formData.medications.filter((_, i) => i !== index) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.category === "Prenatal") {
      const missingPrenatal = [];
      if (!formData.prenatalGestationalWeek) missingPrenatal.push("Gestational Week");
      if (!formData.prenatalTrimester) missingPrenatal.push("Trimester");
      if (!formData.prenatalDueDate) missingPrenatal.push("Due Date");
      if (!formData.prenatalNextVisitDate) missingPrenatal.push("Next Visit Date");

      if (missingPrenatal.length > 0) {
        alert(`Please complete Prenatal fields: ${missingPrenatal.join(", ")}`);
        return;
      }
    }

    if (formData.category === "TB DOTS") {
      const missingTb = [];
      if (!formData.tbTreatmentStartDate) missingTb.push("Treatment Start Date");
      if (!formData.tbTreatmentPhase) missingTb.push("Treatment Phase");
      if (!formData.tbNextVisitDate) missingTb.push("Next Visit Date");

      if (missingTb.length > 0) {
        alert(`Please complete TB DOTS fields: ${missingTb.join(", ")}`);
        return;
      }
    }

    if (formData.category === "Family Planning") {
      const missingFP = [];
      if (!formData.fpMethod) missingFP.push("Contraceptive Method");
      if (!formData.fpLastCheckup) missingFP.push("Last Checkup Date");

      if (missingFP.length > 0) {
        alert(`Please complete Family Planning fields: ${missingFP.join(", ")}`);
        return;
      }
    }

    const payload = buildPayload();

    try {
      if (isEditing) {
        await axios.put(`${API_URL}/${currentPatientId}`, payload);
      } else {
        await axios.post(`${API_URL}/add`, payload);
      }
      fetchPatients();
      setIsModalOpen(false);
    } catch (err) {
      console.error("Error saving patient:", err);
      const errorMessage = err.response?.data?.message || err.message || "Failed to save patient record.";
      alert("Error: " + errorMessage);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to completely remove this patient record from the database?")) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        fetchPatients();
      } catch (err) {
        console.error("Error deleting patient:", err);
      }
    }
  };

const filteredPatients = patients.filter(p => {
    const matchesSearch = !searchTerm || 
      (p.name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.patientId?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.address?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.barangay?.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesPurok = filterPurok === "All" || p.purok === filterPurok;
    const matchesBarangay = filterBarangay === "All" || (p.barangay && p.barangay.toLowerCase().includes(filterBarangay.toLowerCase()));
    
    return matchesSearch && matchesPurok && matchesBarangay;
  });


  const getBloodTypeColor = (type) => {
    if (!type || type === 'Unknown') return '#94A3B8';
    if (type.includes('-')) return '#8B5CF6'; // Rare types
    return '#EF4444'; // Common positive types
  };

  const handleExport = () => {
    const headers = ['Patient ID', 'Name', 'Birthdate', 'Age', 'Gender', 'Civil Status', 'Purok', 'Barangay', 'Street Address', 'Category', 'BP', 'Blood Sugar', 'Weight', 'Height', 'Contact', 'Blood Type', 'Last Visit'];
    const rows = filteredPatients.map(p => [
      p.patientId || '',
      p.name || '',
      p.birthdate ? new Date(p.birthdate).toLocaleDateString() : '',
      p.age || '',
      p.gender || '',
      p.civilStatus || '',
      p.purok || '',
      p.barangay || '',
      p.address || '',
      p.category || '',
      p.bp || '',
      p.bloodSugar || '',
      p.weight || '',
      p.height || '',
      p.contact || '',
      p.bloodType || '',
      p.lastVisit ? new Date(p.lastVisit).toLocaleDateString() : ''
    ]);
    
    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `patients_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <Layout 
      title="Patient Records" 
      subtitle={`Comprehensive database of ${patients.length} registered patients`}
      actions={
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="icon-button" onClick={fetchPatients} title="Refresh Records" style={{ background: 'white', border: '1px solid #E2E8F0' }}>
            <FontAwesomeIcon icon={faSync} spin={loading} />
          </button>
          <button className="button button--secondary hide-on-mobile" onClick={handleExport}>
            <FontAwesomeIcon icon={faDownload} /> Export Records
          </button>
          <button className="button button--primary" onClick={openAddModal} style={{ borderRadius: '12px' }}>
            <FontAwesomeIcon icon={faPlus} style={{ marginRight: '8px' }} /> Register Patient
          </button>
        </div>
      }
    >
      {/* SEARCH & FILTERS */}
      <section className="animate-fade-in" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', background: 'white', padding: '12px', borderRadius: '20px', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <FontAwesomeIcon icon={faSearch} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
            <input 
              style={{ width: '100%', padding: '0.875rem 1rem 0.875rem 3.25rem', borderRadius: '14px', border: 'none', background: '#F8FAFC', outline: 'none', fontSize: '0.9375rem', fontWeight: 600 }} 
              placeholder="Search by patient name, ID, or address..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            value={filterPurok} 
            onChange={(e) => setFilterPurok(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '0.75rem', fontWeight: 700, background: 'white', color: '#475569' }}
          >
            <option value="All">All Purok</option>
            <option value="1">Purok 1</option>
            <option value="2">Purok 2</option>
            <option value="3">Purok 3</option>
            <option value="4">Purok 4</option>
            <option value="5">Purok 5</option>
            <option value="6">Purok 6</option>
          </select>
          <select 
            value={filterBarangay} 
            onChange={(e) => setFilterBarangay(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '0.75rem', fontWeight: 700, background: 'white', color: '#475569' }}
          >
            <option value="All">All Barangay</option>
            <option value="San Juan">San Juan</option>
            <option value="Santo Niño">Santo Niño</option>
            <option value="San Mateo">San Mateo</option>
            <option value="San Jose">San Jose</option>
            <option value="San Miguel">San Miguel</option>
          </select>
        </div>
      </section>

      {/* PATIENT CARDS GRID */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '10rem 0' }}>
          <FontAwesomeIcon icon={faSync} spin size="3x" style={{ color: '#E2E8F0' }} />
        </div>
      ) : filteredPatients.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '8rem 0', background: 'white', borderRadius: '24px', border: '1px dashed #CBD5E1' }}>
          <FontAwesomeIcon icon={faUserInjured} size="4x" style={{ color: '#E2E8F0', marginBottom: '1.5rem' }} />
          <h3 style={{ margin: '0 0 8px 0', fontSize: '1.25rem', fontWeight: 800, color: '#475569' }}>No patient records found</h3>
          <p style={{ margin: 0, color: '#94A3B8', fontWeight: 500 }}>Try adjusting your search filters or register a new patient.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem', paddingBottom: '2rem' }}>
          {filteredPatients.map(patient => {
            return (
              <div 
                key={patient._id} 
                className="report-card animate-fade-in hover-reveal" 
                style={{ 
                  padding: '0', background: 'white', border: '1px solid #E2E8F0', borderRadius: '14px', overflow: 'hidden', cursor: 'pointer'
                }}
                onClick={() => setViewPatient(patient)}
              >
                <div style={{ padding: '1rem' }}>
                  {/* Header Area */}
                  <div style={{ display: 'flex', gap: '12px', marginBottom: '0.75rem' }}>
                    <div style={{ 
                      width: '36px', height: '36px', borderRadius: '10px', 
                      background: patient.gender === 'Female' ? '#FDF2F8' : (patient.gender === 'Male' ? '#EFF6FF' : '#F8FAFC'), 
                      color: patient.gender === 'Female' ? '#EC4899' : (patient.gender === 'Male' ? '#3B82F6' : '#64748B'), 
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', flexShrink: 0
                    }}>
                      <FontAwesomeIcon icon={faUserInjured} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <h3 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 800, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {patient.name}
                        </h3>
                        <div style={{ display: 'flex', gap: '4px' }} onClick={(e) => e.stopPropagation()}>
                          <button onClick={() => openEditModal(patient)} className="icon-button" style={{ width: '26px', height: '26px', background: '#F1F5F9', color: '#4169E1' }}><FontAwesomeIcon icon={faEdit} size="xs" /></button>
                          <button onClick={() => handleDelete(patient._id)} className="icon-button" style={{ width: '26px', height: '26px', background: '#FEF2F2', color: '#EF4444' }}><FontAwesomeIcon icon={faTrash} size="xs" /></button>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        {patient.barangay && (
                          <span style={{ fontSize: '0.6rem', fontWeight: 800, color: '#059669', background: '#D1FAE5', padding: '2px 8px', borderRadius: '999px' }}>
                            {patient.barangay}
                          </span>
                        )}
                        {patient.purok && (
                          <span style={{ fontSize: '0.6rem', fontWeight: 800, color: '#0891B2', background: '#CFFAFE', padding: '2px 8px', borderRadius: '999px' }}>
                            Purok {patient.purok}
                          </span>
                        )}
                        {patient.category && (
                          <span style={{ fontSize: '0.6rem', fontWeight: 800, color: '#8B5CF6', background: '#EDE9FE', padding: '2px 8px', borderRadius: '999px' }}>
                            {patient.category}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Core Metrics Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.75rem' }}>
                     <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', background: '#F8FAFC', padding: '10px', borderRadius: '12px' }}>
                        <span style={{ fontSize: '0.6rem', fontWeight: 800, color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '4px' }}><FontAwesomeIcon icon={faBirthdayCake} /> AGE</span>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1E293B' }}>{patient.age ? `${patient.age} yrs` : 'N/A'}</span>
                     </div>
                     <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', background: '#F8FAFC', padding: '10px', borderRadius: '12px' }}>
                        <span style={{ fontSize: '0.6rem', fontWeight: 800, color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '4px' }}><FontAwesomeIcon icon={faVenusMars} /> GENDER</span>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1E293B' }}>{patient.gender || 'N/A'}</span>
                     </div>
                     <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', background: '#F8FAFC', padding: '10px', borderRadius: '12px' }}>
                        <span style={{ fontSize: '0.6rem', fontWeight: 800, color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '4px' }}><FontAwesomeIcon icon={faTint} style={{ color: getBloodTypeColor(patient.bloodType) }} /> BLOOD</span>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1E293B' }}>{patient.bloodType || 'Unknown'}</span>
                     </div>
                  </div>

                  {/* Info List */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.75rem', fontWeight: 600, color: '#64748B' }}>
                      <FontAwesomeIcon icon={faMapMarkerAlt} style={{ width: '12px', color: '#94A3B8' }} /> 
                      <span>{patient.address || ''}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.75rem', fontWeight: 600, color: '#64748B' }}>
                      <FontAwesomeIcon icon={faPhone} style={{ width: '12px', color: '#94A3B8' }} /> 
                      <span>{patient.contact || ''}</span>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* REGISTRATION / EDIT MODAL */}
      {isModalOpen && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(15, 23, 42, 0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5000, padding: '1rem' }}>
          <div className="report-card animate-scale-in" style={{ width: '100%', maxWidth: '700px', padding: '0', borderRadius: '28px', overflow: 'hidden', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
            
            <div style={{ background: 'linear-gradient(135deg, #4169E1, #1E40AF)', padding: '2rem', color: 'white', position: 'relative', flexShrink: 0 }}>
               <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 900 }}>{isEditing ? 'Update Patient File' : 'Register New Patient'}</h2>
               <p style={{ margin: '4px 0 0', fontSize: '0.85rem', opacity: 0.8, fontWeight: 600 }}>Comprehensive electronic health record registration</p>
               <button onClick={() => setIsModalOpen(false)} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer' }}><FontAwesomeIcon icon={faTimes} /></button>
            </div>
            
            <div style={{ padding: '2rem', overflowY: 'auto' }}>
              <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                
                {/* SECTION: BASIC INFO */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.85rem', fontWeight: 800, color: '#64748B', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.5rem' }}>
                    <FontAwesomeIcon icon={faIdCard} /> DEMOGRAPHICS
                  </h4>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem', gridColumn: '1 / -1' }}>
                  <div>
                    <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>SYSTEM ID (AUTO)</label>
                    <input readOnly value={formData.patientId} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', background: '#F8FAFC', outline: 'none', fontWeight: 800, color: '#4169E1' }} />
                  </div>
                  <div style={{ position: 'relative' }}>
                    <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>LEGAL FULL NAME *</label>
                    <input 
                      required 
                      name="name" 
                      value={formData.name} 
                      onChange={handleInputChange}
                      onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                      onFocus={() => formData.name.length >= 2 && setShowSuggestions(searchSuggestions.length > 0)}
                      style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600, boxSizing: 'border-box' }} 
                      placeholder="Search or enter name..." 
                    />
                    {showSuggestions && searchSuggestions.length > 0 && (
                    <div style={{ 
                      position: 'absolute', 
                      top: '100%', 
                      left: 0, 
                      right: 0, 
                      background: 'white', 
                      border: '1px solid #E2E8F0', 
                      borderRadius: '12px', 
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)', 
                      zIndex: 100,
                      maxHeight: '300px',
                      overflowY: 'auto',
                      marginTop: '4px'
                    }}>
                      <div style={{ padding: '8px 12px', background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', fontSize: '0.65rem', fontWeight: 800, color: '#64748B' }}>
                        EXISTING PATIENTS FOUND
                      </div>
                      {searchSuggestions.map((patient, index) => (
                        <div 
                          key={patient._id || index}
                          onClick={() => selectSuggestion(patient)}
                          style={{ 
                            padding: '12px 16px', 
                            cursor: 'pointer', 
                            borderBottom: '1px solid #F1F5F9',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = '#F8FAFC'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                        >
                          <div style={{ 
                            width: '36px', height: '36px', borderRadius: '50%', 
                            background: patient.gender === 'Female' ? '#FDF2F8' : '#EFF6FF', 
                            color: patient.gender === 'Female' ? '#EC4899' : '#3B82F6', 
                            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', flexShrink: 0
                          }}>
                            <FontAwesomeIcon icon={faUserInjured} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {patient.name}
                            </div>
                            <div style={{ fontSize: '0.7rem', color: '#64748B', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                              <span style={{ color: '#4169E1', fontWeight: 600 }}>{patient.patientId}</span>
                              <span>•</span>
                              <span>{patient.age} yrs</span>
                              <span>•</span>
                              <span>{patient.category}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>BIRTHDATE</label>
                  <input type="date" name="birthdate" value={formData.birthdate} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>AGE *</label>
                    <input readOnly type="number" name="age" value={formData.age} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', background: '#F8FAFC', outline: 'none', fontWeight: 800, color: '#4169E1' }} placeholder="Auto" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>GENDER</label>
                    <select name="gender" value={formData.gender} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }}>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>CIVIL STATUS</label>
                  <select name="civilStatus" value={formData.civilStatus} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }}>
                    <option value="Single">Single</option>
                    <option value="Married">Married</option>
                    <option value="Widowed">Widowed</option>
                    <option value="Separated">Separated</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>CONTACT NUMBER *</label>
                  <input required name="contact" value={formData.contact} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="09XX XXX XXXX" />
                </div>

                <div style={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>PUROK</label>
                    <input name="purok" value={formData.purok} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="1-6" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>BARANGAY</label>
                    <input name="barangay" value={formData.barangay || ""} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="Barangay Name" />
                  </div>
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>STREET ADDRESS</label>
                  <input name="address" value={formData.address} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="Street, Village, Block" />
                </div>

                {/* SECTION: MEDICAL INFO */}
                <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                  <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.85rem', fontWeight: 800, color: '#64748B', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.5rem' }}>
                    <FontAwesomeIcon icon={faHeartbeat} /> CLINICAL DATA
                  </h4>
                </div>

                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>BLOOD TYPE</label>
                  <select name="bloodType" value={formData.bloodType} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }}>
                    <option value="Unknown">Unknown</option>
                    <option value="A+">A+</option><option value="A-">A-</option>
                    <option value="B+">B+</option><option value="B-">B-</option>
                    <option value="AB+">AB+</option><option value="AB-">AB-</option>
                    <option value="O+">O+</option><option value="O-">O-</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>PATIENT CATEGORY</label>
                  <select name="category" value={formData.category} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }}>
                    <option value="OPD">OPD (General)</option>
                    <option value="Prenatal">Prenatal</option>
                    <option value="Pediatric">Pediatric</option>
                    <option value="Senior">Senior</option>
                    <option value="NCD">NCD (Hypertension/Diabetes)</option>
                    <option value="TB DOTS">TB DOTS</option>
                    <option value="Family Planning">Family Planning</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>BLOOD PRESSURE (mmHg)</label>
                  <input name="bp" value={formData.bp} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="120/80" />
                </div>

                {formData.category === 'Prenatal' && (
                  <>
                    <div style={{ gridColumn: '1 / -1', marginTop: '0.75rem' }}>
                      <h4 style={{ margin: 0, fontSize: '0.8rem', fontWeight: 800, color: '#B45309', background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '10px', padding: '10px 12px' }}>
                        Prenatal Tracking
                      </h4>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>GESTATIONAL WEEK</label>
                      <input type="number" min="1" max="42" name="prenatalGestationalWeek" value={formData.prenatalGestationalWeek} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="24" />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>TRIMESTER</label>
                      <select name="prenatalTrimester" value={formData.prenatalTrimester} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }}>
                        <option value="1st Trimester">1st Trimester</option>
                        <option value="2nd Trimester">2nd Trimester</option>
                        <option value="3rd Trimester">3rd Trimester</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>DUE DATE</label>
                      <input type="date" name="prenatalDueDate" value={formData.prenatalDueDate} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>RISK LEVEL</label>
                      <select name="prenatalRiskLevel" value={formData.prenatalRiskLevel} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }}>
                        <option value="Low Risk">Low Risk</option>
                        <option value="Moderate Risk">Moderate Risk</option>
                        <option value="High Risk">High Risk</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>PREGNANCY PROGRESS (%)</label>
                      <input type="number" min="0" max="100" name="prenatalProgressPercent" value={formData.prenatalProgressPercent} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="50" />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>NEXT VISIT DATE</label>
                      <input type="date" name="prenatalNextVisitDate" value={formData.prenatalNextVisitDate} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>NEXT VISIT TIME</label>
                      <input name="prenatalNextVisitTime" value={formData.prenatalNextVisitTime} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="9:00 AM" />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>VISIT LOCATION</label>
                      <input name="prenatalNextVisitLocation" value={formData.prenatalNextVisitLocation} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="Brgy. Health Center" />
                    </div>

                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>BABY INSIGHT / REMARKS</label>
                      <textarea name="prenatalBabyInsight" value={formData.prenatalBabyInsight} onChange={handleInputChange} rows="3" style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600, resize: 'vertical' }} placeholder="Health advice or weekly baby insight" />
                    </div>
                  </>
                )}

                {formData.category === 'TB DOTS' && (
                  <>
                    <div style={{ gridColumn: '1 / -1', marginTop: '0.75rem' }}>
                      <h4 style={{ margin: 0, fontSize: '0.8rem', fontWeight: 800, color: '#B91C1C', background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '10px', padding: '10px 12px' }}>
                        TB DOTS Tracking
                      </h4>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>TREATMENT START DATE</label>
                      <input type="date" name="tbTreatmentStartDate" value={formData.tbTreatmentStartDate} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>TREATMENT PHASE</label>
                      <select name="tbTreatmentPhase" value={formData.tbTreatmentPhase} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }}>
                        <option value="Intensive">Intensive</option>
                        <option value="Continuation">Continuation</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>REGIMEN</label>
                      <input name="tbRegimen" value={formData.tbRegimen} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="Daily / Alternate / Custom" />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>MEDICATION ADHERENCE (%)</label>
                      <input type="number" min="0" max="100" name="tbAdherencePercent" value={formData.tbAdherencePercent} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="85" />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>NEXT VISIT DATE</label>
                      <input type="date" name="tbNextVisitDate" value={formData.tbNextVisitDate} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>NEXT VISIT TIME</label>
                      <input name="tbNextVisitTime" value={formData.tbNextVisitTime} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="10:00 AM" />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>VISIT LOCATION</label>
                      <input name="tbNextVisitLocation" value={formData.tbNextVisitLocation} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="Brgy. Health Center" />
                    </div>
                  </>
                )}

                {formData.category === 'Pediatric' && (
                  <>
                    <div style={{ gridColumn: '1 / -1', marginTop: '0.75rem' }}>
                      <h4 style={{ margin: 0, fontSize: '0.8rem', fontWeight: 800, color: '#0891B2', background: '#CFFAFE', border: '1px solid #A5F3FC', borderRadius: '10px', padding: '10px 12px' }}>
                        Pediatric Information
                      </h4>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>SCHOOL NAME</label>
                      <input name="pediatricSchool" value={formData.pediatricSchool} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="School or Daycare" />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>GRADE / YEAR LEVEL</label>
                      <input name="pediatricGrade" value={formData.pediatricGrade} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="Nursery, K, 1-6" />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>BIRTH WEIGHT (kg)</label>
                      <input name="pediatricBirthWeight" value={formData.pediatricBirthWeight} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="e.g. 3.2" />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>IMMUNIZATION STATUS</label>
                      <select name="pediatricImmunizationStatus" value={formData.pediatricImmunizationStatus} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }}>
                        <option value="Complete">Complete</option>
                        <option value="Partial">Partial</option>
                        <option value="Not Started">Not Started</option>
                        <option value="Overdue">Overdue</option>
                      </select>
                    </div>

                    <div style={{ gridColumn: '1 / -1', marginTop: '0.5rem' }}>
                      <h5 style={{ margin: '0 0 0.75rem 0', fontSize: '0.75rem', fontWeight: 800, color: '#64748B' }}>PARENT / GUARDIAN INFO</h5>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>GUARDIAN NAME</label>
                      <input name="pediatricGuardianName" value={formData.pediatricGuardianName} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="Parent/Guardian full name" />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>RELATION</label>
                      <input name="pediatricGuardianRelation" value={formData.pediatricGuardianRelation} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="Mother, Father, Guardian" />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>GUARDIAN PHONE</label>
                      <input name="pediatricGuardianPhone" value={formData.pediatricGuardianPhone} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="09XX XXX XXXX" />
                    </div>
                  </>
                )}

                {formData.category === 'Senior' && (
                  <>
                    <div style={{ gridColumn: '1 / -1', marginTop: '0.75rem' }}>
                      <h4 style={{ margin: 0, fontSize: '0.8rem', fontWeight: 800, color: '#6B7280', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '10px', padding: '10px 12px' }}>
                        Senior Citizen Information
                      </h4>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>PHILHEALTH NUMBER</label>
                      <input name="seniorPhilhealth" value={formData.seniorPhilhealth} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="12-digit number" />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>SENIOR CITIZEN ID</label>
                      <input name="seniorSeniorCitizenId" value={formData.seniorSeniorCitizenId} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="SC-XXXX-XXXXX" />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>OSCA ID</label>
                      <input name="seniorOscaId" value={formData.seniorOscaId} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="OSCA registration number" />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>PENSION / BENEFITS</label>
                      <select name="seniorPension" value={formData.seniorPension} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }}>
                        <option value="">Select...</option>
                        <option value="Social Pension">Social Pension</option>
                        <option value="GSIS Pension">GSIS Pension</option>
                        <option value="SSS Pension">SSS Pension</option>
                        <option value="Private Pension">Private Pension</option>
                        <option value="None">None</option>
                      </select>
                    </div>
                  </>
                )}

                {formData.category === 'NCD' && (
                  <>
                    <div style={{ gridColumn: '1 / -1', marginTop: '0.75rem' }}>
                      <h4 style={{ margin: 0, fontSize: '0.8rem', fontWeight: 800, color: '#DC2626', background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '10px', padding: '10px 12px' }}>
                        NCD Monitoring (Hypertension/Diabetes)
                      </h4>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>HYPERTENSION STAGE</label>
                      <select name="ncdHypertensionStage" value={formData.ncdHypertensionStage} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }}>
                        <option value="Normal">Normal</option>
                        <option value="Elevated">Elevated</option>
                        <option value="Stage 1 Hypertension">Stage 1 Hypertension</option>
                        <option value="Stage 2 Hypertension">Stage 2 Hypertension</option>
                        <option value="Hypertensive Crisis">Hypertensive Crisis</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>DIABETES TYPE</label>
                      <select name="ncdDiabetesType" value={formData.ncdDiabetesType} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }}>
                        <option value="Type 1">Type 1</option>
                        <option value="Type 2">Type 2</option>
                        <option value="Gestational">Gestational</option>
                        <option value="Pre-diabetic">Pre-diabetic</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>LAST HbA1c (%)</label>
                      <input name="ncdLastHbA1c" value={formData.ncdLastHbA1c} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="e.g. 6.5" />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>FASTING GLUCOSE (mg/dL)</label>
                      <input name="ncdLastFastingGlucose" value={formData.ncdLastFastingGlucose} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="e.g. 100" />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>LAST LDL (mg/dL)</label>
                      <input name="ncdLastLDL" value={formData.ncdLastLDL} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="e.g. 130" />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>CURRENT MEDICATION</label>
                      <input name="ncdMedication" value={formData.ncdMedication} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="e.g. Metformin 500mg, Amlodipine 5mg" />
                    </div>

                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>COMPLICATIONS / REMARKS</label>
                      <textarea name="ncdComplications" value={formData.ncdComplications} onChange={handleInputChange} rows="2" style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600, resize: 'vertical' }} placeholder="Any complications or monitoring notes" />
                    </div>
                  </>
                )}

                {formData.category === 'Family Planning' && (
                  <>
                    <div style={{ gridColumn: '1 / -1', marginTop: '0.75rem' }}>
                      <h4 style={{ margin: 0, fontSize: '0.8rem', fontWeight: 800, color: '#7C3AED', background: '#F5F3FF', border: '1px solid #DDD6FE', borderRadius: '10px', padding: '10px 12px' }}>
                        Family Planning Information
                      </h4>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>CONTRACEPTIVE METHOD</label>
                      <select name="fpMethod" value={formData.fpMethod} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }}>
                        <option value="">Select method...</option>
                        <option value="Pill">Oral Contraceptive Pill</option>
                        <option value="IUD">Intrauterine Device (IUD)</option>
                        <option value="Injectable">Injectable (DMPA)</option>
                        <option value="Implant">Implant</option>
                        <option value="Condom">Condom</option>
                        <option value="NFP">Natural Family Planning</option>
                        <option value="Ligation">Tubal Ligation</option>
                        <option value="Vasectomy">Vasectomy</option>
                        <option value="Patch">Contraceptive Patch</option>
                        <option value="Ring">Vaginal Ring</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>LAST CHECKUP</label>
                      <input type="date" name="fpLastCheckup" value={formData.fpLastCheckup} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>NEXT FOLLOW-UP</label>
                      <input type="date" name="fpNextFollowUp" value={formData.fpNextFollowUp} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>PARTNER INVOLVED</label>
                      <select name="fpPartnerInvolved" value={formData.fpPartnerInvolved} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }}>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                    </div>

                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>SIDE EFFECTS / REMARKS</label>
                      <textarea name="fpSideEffects" value={formData.fpSideEffects} onChange={handleInputChange} rows="2" style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600, resize: 'vertical' }} placeholder="Any side effects or concerns reported" />
                    </div>
                  </>
                )}

                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>BLOOD SUGAR (mg/dL)</label>
                  <input name="bloodSugar" value={formData.bloodSugar} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="100" />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>WEIGHT (kg)</label>
                    <input name="weight" value={formData.weight} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="kg" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>HEIGHT (cm)</label>
                    <input name="height" value={formData.height} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="cm" />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>LAST VISIT</label>
                  <input type="date" name="lastVisit" value={formData.lastVisit} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} />
                </div>

                {/* MEDICAL CONDITIONS - Collapsible */}
                <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                  <button type="button" onClick={() => setShowMedicalHistory(!showMedicalHistory)} style={{ width: '100%', padding: '0.75rem', background: showMedicalHistory ? '#FEF2F2' : '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                    <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 800, color: '#DC2626', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FontAwesomeIcon icon={faStethoscope} /> MEDICAL CONDITIONS
                    </h4>
                    <span style={{ color: '#DC2626' }}>{showMedicalHistory ? '▲' : '▼'}</span>
                  </button>
                  {showMedicalHistory && (
                    <div style={{ padding: '1rem', background: '#FEF2F2', borderRadius: '0 0 12px 12px', border: '1px solid #FECACA', borderTop: 'none' }}>
                      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
                        <input name="condition" value={newCondition.condition} onChange={(e) => setNewCondition({...newCondition, condition: e.target.value})} style={{ flex: 2, padding: '0.625rem', borderRadius: '8px', border: '1px solid #FECACA', fontWeight: 600, fontSize: '0.8rem' }} placeholder="Condition name" />
                        <input type="date" value={newCondition.diagnosedDate} onChange={(e) => setNewCondition({...newCondition, diagnosedDate: e.target.value})} style={{ flex: 1, padding: '0.625rem', borderRadius: '8px', border: '1px solid #FECACA', fontWeight: 600, fontSize: '0.8rem' }} />
                        <select value={newCondition.status} onChange={(e) => setNewCondition({...newCondition, status: e.target.value})} style={{ flex: 1, padding: '0.625rem', borderRadius: '8px', border: '1px solid #FECACA', fontWeight: 600, fontSize: '0.8rem' }}>
                          <option value="Active">Active</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Ongoing">Ongoing</option>
                        </select>
                        <button type="button" onClick={addMedicalCondition} style={{ padding: '0.625rem 1rem', background: '#DC2626', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>Add</button>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {formData.medicalHistory.map((m, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'white', padding: '6px 10px', borderRadius: '8px', border: '1px solid #FECACA' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1E293B' }}>{m.condition}</span>
                            <span style={{ fontSize: '0.65rem', color: m.status === 'Active' ? '#DC2626' : '#10B981' }}>({m.status})</span>
                            <button type="button" onClick={() => removeMedicalCondition(i)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: 0 }}><FontAwesomeIcon icon={faTimes} size="xs" /></button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* ALLERGIES - Collapsible */}
                <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                  <button type="button" onClick={() => setShowAllergies(!showAllergies)} style={{ width: '100%', padding: '0.75rem', background: showAllergies ? '#FFFBEB' : '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                    <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 800, color: '#D97706', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FontAwesomeIcon icon={faAllergies} /> ALLERGIES
                    </h4>
                    <span style={{ color: '#D97706' }}>{showAllergies ? '▲' : '▼'}</span>
                  </button>
                  {showAllergies && (
                    <div style={{ padding: '1rem', background: '#FFFBEB', borderRadius: '0 0 12px 12px', border: '1px solid #FDE68A', borderTop: 'none' }}>
                      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
                        <input name="allergen" value={newAllergy.allergen} onChange={(e) => setNewAllergy({...newAllergy, allergen: e.target.value})} style={{ flex: 2, padding: '0.625rem', borderRadius: '8px', border: '1px solid #FDE68A', fontWeight: 600, fontSize: '0.8rem' }} placeholder="Allergen" />
                        <input name="reaction" value={newAllergy.reaction} onChange={(e) => setNewAllergy({...newAllergy, reaction: e.target.value})} style={{ flex: 1, padding: '0.625rem', borderRadius: '8px', border: '1px solid #FDE68A', fontWeight: 600, fontSize: '0.8rem' }} placeholder="Reaction" />
                        <select value={newAllergy.severity} onChange={(e) => setNewAllergy({...newAllergy, severity: e.target.value})} style={{ flex: 1, padding: '0.625rem', borderRadius: '8px', border: '1px solid #FDE68A', fontWeight: 600, fontSize: '0.8rem' }}>
                          <option value="Mild">Mild</option>
                          <option value="Moderate">Moderate</option>
                          <option value="Severe">Severe</option>
                        </select>
                        <button type="button" onClick={addAllergy} style={{ padding: '0.625rem 1rem', background: '#D97706', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>Add</button>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {formData.allergies.map((a, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'white', padding: '6px 10px', borderRadius: '8px', border: '1px solid #FDE68A' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1E293B' }}>{a.allergen}</span>
                            <span style={{ fontSize: '0.65rem', color: '#D97706' }}>({a.severity})</span>
                            <button type="button" onClick={() => removeAllergy(i)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: 0 }}><FontAwesomeIcon icon={faTimes} size="xs" /></button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* SURGERIES - Collapsible */}
                <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                  <button type="button" onClick={() => setShowSurgeries(!showSurgeries)} style={{ width: '100%', padding: '0.75rem', background: showSurgeries ? '#EFF6FF' : '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                    <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 800, color: '#2563EB', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FontAwesomeIcon icon={faSyringe} /> SURGERIES / PROCEDURES
                    </h4>
                    <span style={{ color: '#2563EB' }}>{showSurgeries ? '▲' : '▼'}</span>
                  </button>
                  {showSurgeries && (
                    <div style={{ padding: '1rem', background: '#EFF6FF', borderRadius: '0 0 12px 12px', border: '1px solid #BFDBFE', borderTop: 'none' }}>
                      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
                        <input name="procedure" value={newSurgery.procedure} onChange={(e) => setNewSurgery({...newSurgery, procedure: e.target.value})} style={{ flex: 2, padding: '0.625rem', borderRadius: '8px', border: '1px solid #BFDBFE', fontWeight: 600, fontSize: '0.8rem' }} placeholder="Procedure name" />
                        <input type="date" value={newSurgery.date} onChange={(e) => setNewSurgery({...newSurgery, date: e.target.value})} style={{ flex: 1, padding: '0.625rem', borderRadius: '8px', border: '1px solid #BFDBFE', fontWeight: 600, fontSize: '0.8rem' }} />
                        <input name="hospital" value={newSurgery.hospital} onChange={(e) => setNewSurgery({...newSurgery, hospital: e.target.value})} style={{ flex: 1, padding: '0.625rem', borderRadius: '8px', border: '1px solid #BFDBFE', fontWeight: 600, fontSize: '0.8rem' }} placeholder="Hospital" />
                        <button type="button" onClick={addSurgery} style={{ padding: '0.625rem 1rem', background: '#2563EB', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>Add</button>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {formData.surgeries.map((s, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'white', padding: '6px 10px', borderRadius: '8px', border: '1px solid #BFDBFE' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1E293B' }}>{s.procedure}</span>
                            <span style={{ fontSize: '0.65rem', color: '#64748B' }}>{s.date ? new Date(s.date).getFullYear() : ''}</span>
                            <button type="button" onClick={() => removeSurgery(i)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: 0 }}><FontAwesomeIcon icon={faTimes} size="xs" /></button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* MEDICATIONS - Collapsible */}
                <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                  <button type="button" onClick={() => setShowMedications(!showMedications)} style={{ width: '100%', padding: '0.75rem', background: showMedications ? '#F5F3FF' : '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                    <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 800, color: '#7C3AED', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FontAwesomeIcon icon={faPills} /> CURRENT MEDICATIONS
                    </h4>
                    <span style={{ color: '#7C3AED' }}>{showMedications ? '▲' : '▼'}</span>
                  </button>
                  {showMedications && (
                    <div style={{ padding: '1rem', background: '#F5F3FF', borderRadius: '0 0 12px 12px', border: '1px solid #DDD6FE', borderTop: 'none' }}>
                      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
                        <input name="name" value={newMedication.name} onChange={(e) => setNewMedication({...newMedication, name: e.target.value})} style={{ flex: 2, padding: '0.625rem', borderRadius: '8px', border: '1px solid #DDD6FE', fontWeight: 600, fontSize: '0.8rem' }} placeholder="Medication name" />
                        <input name="dosage" value={newMedication.dosage} onChange={(e) => setNewMedication({...newMedication, dosage: e.target.value})} style={{ flex: 1, padding: '0.625rem', borderRadius: '8px', border: '1px solid #DDD6FE', fontWeight: 600, fontSize: '0.8rem' }} placeholder="Dosage" />
                        <input name="frequency" value={newMedication.frequency} onChange={(e) => setNewMedication({...newMedication, frequency: e.target.value})} style={{ flex: 1, padding: '0.625rem', borderRadius: '8px', border: '1px solid #DDD6FE', fontWeight: 600, fontSize: '0.8rem' }} placeholder="Frequency" />
                        <button type="button" onClick={addMedication} style={{ padding: '0.625rem 1rem', background: '#7C3AED', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>Add</button>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {formData.medications.map((m, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'white', padding: '6px 10px', borderRadius: '8px', border: '1px solid #DDD6FE' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1E293B' }}>{m.name}</span>
                            <span style={{ fontSize: '0.65rem', color: '#7C3AED' }}>{m.dosage}</span>
                            <button type="button" onClick={() => removeMedication(i)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: 0 }}><FontAwesomeIcon icon={faTimes} size="xs" /></button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* SECTION: EMERGENCY CONTACT */}
                <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                  <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.85rem', fontWeight: 800, color: '#64748B', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.5rem' }}>
                    <FontAwesomeIcon icon={faPhone} /> EMERGENCY CONTACT
                  </h4>
                </div>

                <div style={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>FULL NAME</label>
                    <input name="emergencyContactName" value={formData.emergencyContactName} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="Contact Person" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>RELATION</label>
                    <input name="emergencyContactRelation" value={formData.emergencyContactRelation} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="E.g. Spouse" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>PHONE</label>
                    <input name="emergencyContactPhone" value={formData.emergencyContactPhone} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="Number" />
                  </div>
                </div>

                <div style={{ gridColumn: '1 / -1', marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
                  <button type="button" onClick={() => setIsModalOpen(false)} className="button button--secondary" style={{ flex: 1, padding: '1.25rem', borderRadius: '16px', fontSize: '0.9rem' }}>Cancel</button>
                  <button type="submit" className="button button--primary" style={{ flex: 2, padding: '1.25rem', borderRadius: '16px', fontSize: '0.9rem' }}>
                    {isEditing ? 'UPDATE PATIENT RECORD' : 'SAVE & REGISTER PATIENT'}
                  </button>
                </div>

              </form>
            </div>
          </div>
        </div>
      )}

      {/* VIEW PATIENT DETAILS MODAL */}
      {viewPatient && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(15, 23, 42, 0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5000, padding: '1rem' }}>
          <div className="report-card animate-scale-in" style={{ width: '100%', maxWidth: '600px', padding: '0', borderRadius: '20px', overflow: 'hidden', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ background: 'linear-gradient(135deg, #4169E1, #1E40AF)', padding: '1.5rem', color: 'white', position: 'relative' }}>
              <button onClick={() => setViewPatient(null)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer' }}><FontAwesomeIcon icon={faTimes} /></button>
              <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 900 }}>{viewPatient.name}</h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.8rem', opacity: 0.8 }}>{viewPatient.patientId}</p>
            </div>
            <div style={{ padding: '1.5rem', overflowY: 'auto' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ background: '#F8FAFC', padding: '1rem', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748B' }}>AGE</span>
                  <p style={{ margin: '4px 0 0', fontSize: '1rem', fontWeight: 800, color: '#1E293B' }}>{viewPatient.age || 'N/A'} years old</p>
                </div>
                <div style={{ background: '#F8FAFC', padding: '1rem', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748B' }}>GENDER</span>
                  <p style={{ margin: '4px 0 0', fontSize: '1rem', fontWeight: 800, color: '#1E293B' }}>{viewPatient.gender || 'N/A'}</p>
                </div>
                <div style={{ background: '#F8FAFC', padding: '1rem', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748B' }}>BARANGAY</span>
                  <p style={{ margin: '4px 0 0', fontSize: '1rem', fontWeight: 800, color: '#1E293B' }}>{viewPatient.barangay || 'N/A'}</p>
                </div>
                <div style={{ background: '#F8FAFC', padding: '1rem', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748B' }}>PUROK</span>
                  <p style={{ margin: '4px 0 0', fontSize: '1rem', fontWeight: 800, color: '#1E293B' }}>{viewPatient.purok || 'N/A'}</p>
                </div>
                <div style={{ background: '#F8FAFC', padding: '1rem', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748B' }}>CATEGORY</span>
                  <p style={{ margin: '4px 0 0', fontSize: '1rem', fontWeight: 800, color: '#8B5CF6' }}>{viewPatient.category || 'N/A'}</p>
                </div>
                <div style={{ background: '#F8FAFC', padding: '1rem', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748B' }}>BLOOD TYPE</span>
                  <p style={{ margin: '4px 0 0', fontSize: '1rem', fontWeight: 800, color: '#EF4444' }}>{viewPatient.bloodType || 'Unknown'}</p>
                </div>
                <div style={{ background: '#F8FAFC', padding: '1rem', borderRadius: '12px', gridColumn: '1 / -1' }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748B' }}>ADDRESS</span>
                  <p style={{ margin: '4px 0 0', fontSize: '1rem', fontWeight: 800, color: '#1E293B' }}>{viewPatient.address || 'N/A'}</p>
                </div>
                <div style={{ background: '#F8FAFC', padding: '1rem', borderRadius: '12px', gridColumn: '1 / -1' }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748B' }}>CONTACT</span>
                  <p style={{ margin: '4px 0 0', fontSize: '1rem', fontWeight: 800, color: '#1E293B' }}>{viewPatient.contact || 'N/A'}</p>
                </div>
              </div>
              <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
                <button onClick={() => { setViewPatient(null); openEditModal(viewPatient); }} className="button button--primary" style={{ flex: 1, padding: '1rem', borderRadius: '12px' }}>
                  <FontAwesomeIcon icon={faEdit} style={{ marginRight: '8px' }} /> Edit Patient
                </button>
                <button onClick={() => setViewPatient(null)} className="button button--secondary" style={{ flex: 1, padding: '1rem', borderRadius: '12px' }}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
