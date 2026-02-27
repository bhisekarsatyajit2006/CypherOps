const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const Hospital = require("../models/Hospital");

/**
 * 🔥 Adaptive Weighted Moving Average
 * Last 5 completed appointments
 * Most recent gets highest weight
 */
const calculateMovingAverage = async (doctorId) => {
  const lastFive = await Appointment.find({
    doctor: doctorId,
    status: "completed",
    completionTime: { $exists: true },
  })
    .sort({ completedAt: -1 })
    .limit(5);

  if (lastFive.length === 0) return 15; // safe fallback

  let totalWeight = 0;
  let weightedSum = 0;

  lastFive.forEach((appt, index) => {
    const weight = 5 - index; // 5,4,3,2,1
    totalWeight += weight;
    weightedSum += Number(appt.completionTime) * weight;
  });

  return Math.round(weightedSum / totalWeight);
};

/**
 * 🔥 Recalculate Waiting Queue After Completion
 */
const recalculateWaitingQueue = async (doctorId) => {
  const averageTime = await calculateMovingAverage(doctorId);

  const waitingAppointments = await Appointment.find({
    doctor: doctorId,
    status: "waiting",
  }).sort({ createdAt: 1 });

  for (let i = 0; i < waitingAppointments.length; i++) {
    waitingAppointments[i].appointmentNumber = i + 1;
    waitingAppointments[i].estimatedTime =
      (i + 1) * averageTime;

    await waitingAppointments[i].save();
  }

  return averageTime;
};

/**
 * 📌 Book Appointment
 */
exports.bookAppointment = async (req, res) => {
  try {
    const { patientId, doctorId } = req.body;

    if (!patientId || !doctorId) {
      return res
        .status(400)
        .json({ message: "patientId and doctorId required" });
    }

    const doctor = await Doctor.findById(doctorId).populate("hospital");

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const waitingCount = await Appointment.countDocuments({
      doctor: doctorId,
      status: "waiting",
    });

    const averageConsultationTime =
      await calculateMovingAverage(doctorId);

    const estimatedTime =
      (waitingCount + 1) * averageConsultationTime;

    const appointment = await Appointment.create({
      patient: patientId,
      doctor: doctorId,
      hospital: doctor.hospital._id,
      appointmentNumber: waitingCount + 1,
      estimatedTime,
      status: "waiting",
    });

    const io = req.app.get("io");
    if (io) {
      io.emit("appointmentBooked", {
        doctorId,
        appointmentNumber: appointment.appointmentNumber,
      });
    }

    res.status(201).json({
      message: "Appointment booked successfully",
      appointmentId: appointment._id,
      appointmentNumber: appointment.appointmentNumber,
      estimatedTime,
      averageConsultationTime,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * 📌 Complete Appointment
 */
exports.completeAppointment = async (req, res) => {
  try {
    const { appointmentId, timeTaken } = req.body;

    if (!appointmentId || !timeTaken) {
      return res
        .status(400)
        .json({ message: "appointmentId and timeTaken required" });
    }

    if (Number(timeTaken) <= 0) {
      return res
        .status(400)
        .json({ message: "timeTaken must be greater than 0" });
    }

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.status === "completed") {
      return res
        .status(400)
        .json({ message: "Appointment already completed" });
    }

    appointment.status = "completed";
    appointment.completionTime = Number(timeTaken);
    appointment.completedAt = new Date();

    await appointment.save();

    // 🔥 Recalculate queue dynamically
    const newAverage = await recalculateWaitingQueue(
      appointment.doctor
    );

    const io = req.app.get("io");
    if (io) {
      io.emit("appointmentCompleted", {
        doctorId: appointment.doctor,
        appointmentId,
        newAverageTime: newAverage,
      });
    }

    res.json({
      message: "Appointment marked as completed",
      completionTime: appointment.completionTime,
      newAverageConsultationTime: newAverage,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * 📌 Get Doctor Waiting Appointments
 */
exports.getDoctorAppointments = async (req, res) => {
  try {
    const { doctorId } = req.params;

    if (!doctorId) {
      return res.status(400).json({ message: "doctorId required" });
    }

    const appointments = await Appointment.find({
      doctor: doctorId,
      status: "waiting",
    })
      .populate("patient", "name mobile email abhaId")
      .sort({ createdAt: 1 });

    res.json({
      totalWaiting: appointments.length,
      appointments,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * 📌 AI-Based Bed Allocation
 */
exports.allocateBed = async (req, res) => {
  try {
    const { appointmentId, severity, emergency, age } =
      req.body;

    if (!appointmentId || severity === undefined || age === undefined) {
      return res
        .status(400)
        .json({ message: "appointmentId, severity and age required" });
    }

    if (severity < 1 || severity > 10) {
      return res
        .status(400)
        .json({ message: "severity must be between 1-10" });
    }

    const appointment = await Appointment.findById(
      appointmentId
    ).populate("hospital");

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.bedAllocated) {
      return res
        .status(400)
        .json({ message: "Bed already allocated" });
    }

    const hospital = await Hospital.findById(
      appointment.hospital._id
    );

    if (!hospital || hospital.availableBeds <= 0) {
      return res
        .status(400)
        .json({ message: "No beds available" });
    }

    const priorityScore =
      severity * 5 +
      (emergency ? 30 : 0) +
      (age > 60 ? 10 : 0);

    appointment.severity = severity;
    appointment.emergency = emergency || false;
    appointment.age = age;
    appointment.priorityScore = priorityScore;
    appointment.bedAllocated = true;

    hospital.availableBeds -= 1;

    await appointment.save();
    await hospital.save();

    const io = req.app.get("io");
    if (io) {
      io.emit("bedAllocated", {
        hospitalId: hospital.hospitalId,
        remainingBeds: hospital.availableBeds,
      });
    }

    res.json({
      message: "Bed allocated successfully",
      priorityScore,
      remainingBeds: hospital.availableBeds,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};