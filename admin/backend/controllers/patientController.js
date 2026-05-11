const Patient = require("../models/patient");
const MedicalRecord = require("../models/record");
const Appointment = require("../models/appointment");
const { emitPatientRegistered } = require("../utils/realtime");
const { ensureInitialRecord } = require("./recordController");

exports.getPatients = async (req, res) => {
    try {
        const patients = await Patient.find().sort({ lastVisit: -1 });
        res.json(patients);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.checkDuplicate = async (req, res) => {
    try {
        const { name, birthdate, residentId } = req.query;
        let query = {};
        
        if (residentId) {
            query.residentId = residentId;
        } else if (name && birthdate) {
            query.name = { $regex: new RegExp(`^${name}$`, 'i') };
            query.birthdate = new Date(birthdate);
        } else {
            return res.status(400).json({ message: "Missing search parameters" });
        }

        const duplicate = await Patient.findOne(query);
        res.json({ isDuplicate: !!duplicate, patient: duplicate });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.addPatient = async (req, res) => {
    try {
        const patientData = { ...req.body };
        
        // 1. Advanced Duplicate Prevention
        const existing = await Patient.findOne({
            $or: [
                { residentId: patientData.residentId || 'non-existent-id' },
                { 
                    name: { $regex: new RegExp(`^${patientData.name}$`, 'i') },
                    birthdate: patientData.birthdate ? new Date(patientData.birthdate) : null
                }
            ]
        });

        if (existing) {
            return res.status(409).json({ 
                message: "A patient with this name and birthdate (or Resident ID) already exists.",
                patient: existing 
            });
        }

        // 2. ID Generation Logic
        if (!patientData.patientId) {
            const year = new Date().getFullYear();
            const count = await Patient.countDocuments();
            const sequence = (count + 1).toString().padStart(4, '0');
            patientData.patientId = `PAT-${year}-${sequence}`;
        }
        
        // 3. Date Parsing
        if (patientData.birthdate && typeof patientData.birthdate === 'string') {
            patientData.birthdate = new Date(patientData.birthdate);
        }
        
        if (patientData.lastVisit && typeof patientData.lastVisit === 'string') {
            patientData.lastVisit = new Date(patientData.lastVisit);
        } else if (!patientData.lastVisit) {
            patientData.lastVisit = new Date();
        }
        
        if (patientData.age && typeof patientData.age === 'string') {
            patientData.age = parseInt(patientData.age, 10);
        }

        const newPatient = new Patient(patientData);
        await newPatient.save();
        const savedPatient = newPatient.toObject();

        await ensureInitialRecord({
            patientId: savedPatient.patientId,
            patientName: savedPatient.name,
            age: savedPatient.age,
            sex: savedPatient.gender,
            category: savedPatient.category,
            address: savedPatient.address,
            contact: savedPatient.contact,
            bloodType: savedPatient.bloodType,
            lastVisit: savedPatient.lastVisit
        });

        emitPatientRegistered(savedPatient);

        // REMOVED: Automatic Medical Record Initialization
        // We no longer create a record/case here. It will be created 
        // when the user first visits the Medical History page for this patient.

        res.status(201).json(savedPatient);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.updatePatient = async (req, res) => {
    try {
        const existing = await Patient.findById(req.params.id);
        if (!existing) {
            return res.status(404).json({ message: "Patient not found" });
        }
        
        const patientData = { ...req.body };
        if (patientData.birthdate && typeof patientData.birthdate === 'string') {
            patientData.birthdate = new Date(patientData.birthdate);
        }
        
        // Convert prenatal data dates
        if (patientData.prenatalData) {
            if (patientData.prenatalData.dueDate && typeof patientData.prenatalData.dueDate === 'string') {
                patientData.prenatalData.dueDate = new Date(patientData.prenatalData.dueDate);
            }
            if (patientData.prenatalData.nextVisitDate && typeof patientData.prenatalData.nextVisitDate === 'string') {
                patientData.prenatalData.nextVisitDate = new Date(patientData.prenatalData.nextVisitDate);
            }
            if (patientData.prenatalData.deliveryData) {
                if (patientData.prenatalData.deliveryData.babyDateOfBirth && typeof patientData.prenatalData.deliveryData.babyDateOfBirth === 'string') {
                    patientData.prenatalData.deliveryData.babyDateOfBirth = new Date(patientData.prenatalData.deliveryData.babyDateOfBirth);
                }
                if (patientData.prenatalData.deliveryData.babyBcgDate && typeof patientData.prenatalData.deliveryData.babyBcgDate === 'string') {
                    patientData.prenatalData.deliveryData.babyBcgDate = new Date(patientData.prenatalData.deliveryData.babyBcgDate);
                }
                if (patientData.prenatalData.deliveryData.babyHepBDate && typeof patientData.prenatalData.deliveryData.babyHepBDate === 'string') {
                    patientData.prenatalData.deliveryData.babyHepBDate = new Date(patientData.prenatalData.deliveryData.babyHepBDate);
                }
                if (patientData.prenatalData.deliveryData.babyFirstCheckupDate && typeof patientData.prenatalData.deliveryData.babyFirstCheckupDate === 'string') {
                    patientData.prenatalData.deliveryData.babyFirstCheckupDate = new Date(patientData.prenatalData.deliveryData.babyFirstCheckupDate);
                }
            }
            if (patientData.prenatalData.status === 'Delivered') {
                patientData.category = 'Pediatric';
            }
        }
        
        // Convert TB DOTS data dates
        if (patientData.tbDotsData) {
            if (patientData.tbDotsData.treatmentStartDate && typeof patientData.tbDotsData.treatmentStartDate === 'string') {
                patientData.tbDotsData.treatmentStartDate = new Date(patientData.tbDotsData.treatmentStartDate);
            }
            if (patientData.tbDotsData.nextVisitDate && typeof patientData.tbDotsData.nextVisitDate === 'string') {
                patientData.tbDotsData.nextVisitDate = new Date(patientData.tbDotsData.nextVisitDate);
            }
        }
        
        const updatedPatient = await Patient.findByIdAndUpdate(
            req.params.id,
            patientData,
            { new: true, runValidators: true }
        );
        // Ensure the medical record is initialized/updated to reflect patient changes
        try {
            if (updatedPatient && updatedPatient.patientId) {
                await ensureInitialRecord({
                    patientId: updatedPatient.patientId,
                    patientName: updatedPatient.name,
                    age: updatedPatient.age,
                    sex: updatedPatient.gender,
                    category: updatedPatient.category,
                    address: updatedPatient.address,
                    contact: updatedPatient.contact,
                    bloodType: updatedPatient.bloodType,
                    lastVisit: updatedPatient.lastVisit
                });
            }
        } catch (syncErr) {
            console.error('Failed to sync medical record after patient update:', syncErr);
        }

        res.json(updatedPatient);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.deletePatient = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id);
        if (!patient) {
            return res.status(404).json({ message: "Patient not found" });
        }

        const pId = patient.patientId;
        const pName = patient.name;
        const mongoId = req.params.id;

        // 1. Delete the Patient document
        await Patient.findByIdAndDelete(mongoId);

        // 2. Delete associated MedicalRecord document(s)
        if (pId) {
            await MedicalRecord.deleteMany({ patientId: pId });
        } else if (pName) {
            await MedicalRecord.deleteMany({ patientName: pName });
        }

        // 3. Delete associated Appointment(s)
        // Check by both ObjectId reference and name fallback
        await Appointment.deleteMany({
            $or: [
                { patient: mongoId },
                { patientName: pName }
            ]
        });

        res.json({ 
            message: "Patient, medical records, and appointments have been permanently removed.",
            deletedId: pId
        });
    } catch (err) {
        console.error("Delete Error:", err);
        res.status(500).json({ message: "Failed to fully delete record: " + err.message });
    }
};