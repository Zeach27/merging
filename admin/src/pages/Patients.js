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
  
  // Toggle states for medical sections (hidden by default)
  const [showMedicalHistory, setShowMedicalHistory] = useState(false);
  const [showAllergies, setShowAllergies] = useState(false);
  const [showSurgeries, setShowSurgeries] = useState(false);
  const [showMedications, setShowMedications] = useState(false);
  
  const [formData, setFormData] = useState({
    patientId: `PAT-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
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
    medications: []
  });

  const [newCondition, setNewCondition] = useState({ condition: "", diagnosedDate: "", notes: "", status: "Active" });
  const [newAllergy, setNewAllergy] = useState({ allergen: "", reaction: "", severity: "Moderate" });
  const [newSurgery, setNewSurgery] = useState({ procedure: "", date: "", hospital: "", notes: "" });
  const [newMedication, setNewMedication] = useState({ name: "", dosage: "", frequency: "", startDate: "", prescribedBy: "", status: "Active" });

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
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const openAddModal = () => {
    setIsEditing(false);
    setFormData({
      patientId: `PAT-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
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
      lastVisit: ""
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
      patientId: patient.patientId || `PAT-${new Date().getFullYear()}-00000`,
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
      medications: Array.isArray(patient.medications) ? patient.medications : []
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
    
    // Format payload to match backend schema
    const payload = {
      patientId: formData.patientId,
      name: formData.name,
      birthdate: formData.birthdate || null,
      age: formData.age,
      gender: formData.gender,
      civilStatus: formData.civilStatus,
      address: formData.address,
      barangay: formData.barangay,
      purok: formData.purok,
      contact: formData.contact,
      category: formData.category,
      bp: formData.bp,
      bloodSugar: formData.bloodSugar,
      weight: formData.weight,
      height: formData.height,
      lastVisit: formData.lastVisit || null,
      bloodType: formData.bloodType,
      status: formData.status,
      emergencyContact: {
        name: formData.emergencyContactName,
        relation: formData.emergencyContactRelation,
        phone: formData.emergencyContactPhone
      },
      medicalHistory: formData.medicalHistory,
      allergies: formData.allergies,
      surgeries: formData.surgeries,
      medications: formData.medications
    };

    try {
      if (isEditing) {
        await axios.put(`${API_URL}/${currentPatientId}`, payload);
      } else {
        console.log("Sending payload:", JSON.stringify(payload, null, 2));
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

                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>SYSTEM ID (AUTO)</label>
                  <input readOnly value={formData.patientId} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', background: '#F8FAFC', outline: 'none', fontWeight: 800, color: '#4169E1' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748B', display: 'block', marginBottom: '8px' }}>LEGAL FULL NAME *</label>
                  <input required name="name" value={formData.name} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontWeight: 600 }} placeholder="e.g. Juan Dela Cruz" />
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
