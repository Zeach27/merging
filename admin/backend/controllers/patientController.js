const Patient = require("../models/patient");

exports.getPatients = async (req, res) => {
    try {
        const patients = await Patient.find().sort({ createdAt: -1 });
        res.json(patients);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getPatientById = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id);
        if (!patient) {
            return res.status(404).json({ message: "Patient not found" });
        }
        res.json(patient);
    } catch (err) {
        res.status(404).json({ message: err.message });
    }
};

exports.addPatient = async (req, res) => {
    try {
        const patientData = { ...req.body };
        
        if (!patientData.patientId) {
            const year = new Date().getFullYear();
            const rand = Math.floor(10000 + Math.random() * 90000);
            patientData.patientId = `PAT-${year}-${rand}`;
        }
        
        if (patientData.birthdate && typeof patientData.birthdate === 'string') {
            patientData.birthdate = new Date(patientData.birthdate);
        }
        
        if (patientData.lastVisit && typeof patientData.lastVisit === 'string') {
            patientData.lastVisit = new Date(patientData.lastVisit);
        }
        
        // Convert prenatal data dates
        if (patientData.prenatalData) {
            if (patientData.prenatalData.dueDate && typeof patientData.prenatalData.dueDate === 'string') {
                patientData.prenatalData.dueDate = new Date(patientData.prenatalData.dueDate);
            }
            if (patientData.prenatalData.nextVisitDate && typeof patientData.prenatalData.nextVisitDate === 'string') {
                patientData.prenatalData.nextVisitDate = new Date(patientData.prenatalData.nextVisitDate);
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
        
        if (patientData.age && typeof patientData.age === 'string') {
            patientData.age = parseInt(patientData.age, 10);
        }

        const errors = [];
        if (!patientData.name || patientData.name.trim() === "") {
            errors.push("Patient name is required");
        }
        
        if (errors.length > 0) {
            return res.status(400).json({ message: errors.join(", ") });
        }

        const newPatient = new Patient(patientData);
        await newPatient.save();
        res.status(201).json(newPatient);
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
        res.json(updatedPatient);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.deletePatient = async (req, res) => {
    try {
        const existing = await Patient.findById(req.params.id);
        if (!existing) {
            return res.status(404).json({ message: "Patient not found" });
        }
        await Patient.findByIdAndDelete(req.params.id);
        res.json({ message: "Patient deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};