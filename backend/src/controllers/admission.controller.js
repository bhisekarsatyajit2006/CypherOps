import Admission from '../models/admission.model.js';
import Bed from '../models/bed.model.js';
import User from '../models/user.model.js';

// ================= PRIORITY CALCULATION =================
const calculatePriority = (severityLevel, isEmergency, age = 0) => {
  let score = severityLevel * 5;

  if (isEmergency) score += 50;
  if (age > 60) score += 10;

  return score;
};

// ================= REQUEST ADMISSION (PATIENT) =================
export const requestAdmission = async (req, res, next) => {
  try {
    const { hospitalId, severityLevel, isEmergency = false } = req.body;

    if (!hospitalId || !severityLevel) {
      res.status(400);
      throw new Error('Hospital ID and severity level are required');
    }

    if (severityLevel < 1 || severityLevel > 10) {
      res.status(400);
      throw new Error('Severity level must be between 1 and 10');
    }

    const patient = await User.findById(req.user._id);

    if (!patient) {
      res.status(404);
      throw new Error('Patient not found');
    }

    const priorityScore = calculatePriority(
      severityLevel,
      isEmergency,
      patient.age || 0
    );

    const admission = await Admission.create({
      patient: patient._id,
      hospital: hospitalId,
      severityLevel,
      isEmergency,
      priorityScore,
    });

    res.status(201).json({
      message: 'Admission request submitted',
      admission,
    });

  } catch (error) {
    next(error);
  }
};

// ================= ADMIN ALLOCATE BED =================
export const allocateBed = async (req, res, next) => {
  try {
    const { admissionId } = req.body;

    if (!admissionId) {
      res.status(400);
      throw new Error('Admission ID required');
    }

    const admission = await Admission.findById(admissionId);

    if (!admission || admission.status !== 'pending') {
      res.status(400);
      throw new Error('Invalid or already processed admission request');
    }

    const availableBeds = await Bed.find({
      hospital: admission.hospital,
      status: 'available',
    });

    if (!availableBeds.length) {
      res.status(400);
      throw new Error('No beds available');
    }

    let selectedBed = null;

    // High priority ICU preference
    if (admission.priorityScore >= 70) {
      selectedBed = availableBeds.find((b) => b.type === 'icu');
    }

    // Fallback to emergency bed
    if (!selectedBed && admission.priorityScore >= 50) {
      selectedBed = availableBeds.find((b) => b.type === 'emergency');
    }

    // Final fallback: first available
    if (!selectedBed) {
      selectedBed = availableBeds[0];
    }

    selectedBed.status = 'occupied';
    await selectedBed.save();

    admission.bed = selectedBed._id;
    admission.status = 'admitted';
    await admission.save();

    // 🔴 Emit real-time update
    const io = req.app.get('io');
    io.emit('bedUpdated', {
      hospitalId: admission.hospital,
      bedId: selectedBed._id,
      bedType: selectedBed.type,
    });

    res.json({
      message: 'Bed allocated successfully',
      bedId: selectedBed._id,
      bedType: selectedBed.type,
      priorityScore: admission.priorityScore,
    });

  } catch (error) {
    next(error);
  }
};