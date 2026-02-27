import OPDQueue from '../models/opdQueue.model.js';

// ================= PATIENT JOINS QUEUE =================
export const joinQueue = async (req, res, next) => {
  try {
    const { doctorId } = req.body;

    if (!doctorId) {
      res.status(400);
      throw new Error('Doctor ID required');
    }

    // Prevent duplicate waiting entry
    const existing = await OPDQueue.findOne({
      doctor: doctorId,
      patient: req.user._id,
      status: { $in: ['waiting', 'in-consultation'] },
    });

    if (existing) {
      res.status(400);
      throw new Error('Already in queue');
    }

    const entry = await OPDQueue.create({
      doctor: doctorId,
      patient: req.user._id,
    });

    // 🔴 Emit real-time update
    const io = req.app.get('io');
    io.emit('opdUpdated', { doctorId });

    res.status(201).json(entry);
  } catch (error) {
    next(error);
  }
};

// ================= DOCTOR START CONSULTATION =================
export const startConsultation = async (req, res, next) => {
  try {
    const { queueId } = req.body;

    const entry = await OPDQueue.findById(queueId);

    if (!entry) {
      res.status(404);
      throw new Error('Queue entry not found');
    }

    // Ensure doctor owns this queue
    if (entry.doctor.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized');
    }

    entry.status = 'in-consultation';
    entry.consultationStart = new Date();
    await entry.save();

    res.json({ message: 'Consultation started' });
  } catch (error) {
    next(error);
  }
};

// ================= DOCTOR COMPLETE CONSULTATION =================
export const completeConsultation = async (req, res, next) => {
  try {
    const { queueId } = req.body;

    const entry = await OPDQueue.findById(queueId);

    if (!entry || !entry.consultationStart) {
      res.status(400);
      throw new Error('Invalid consultation');
    }

    // Ensure doctor owns this queue
    if (entry.doctor.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized');
    }

    entry.consultationEnd = new Date();
    entry.status = 'completed';

    const duration =
      (entry.consultationEnd - entry.consultationStart) / 60000;

    entry.durationMinutes = Math.max(1, duration); // avoid 0 min case
    await entry.save();

    // 🔴 Emit real-time update
    const io = req.app.get('io');
    io.emit('opdUpdated', { doctorId: entry.doctor });

    res.json({
      message: 'Consultation completed',
      durationMinutes: entry.durationMinutes,
    });
  } catch (error) {
    next(error);
  }
};

// ================= MOVING AVERAGE WAITING TIME =================
export const getWaitingTime = async (req, res, next) => {
  try {
    const { doctorId } = req.params;

    const completed = await OPDQueue.find({
      doctor: doctorId,
      status: 'completed',
    })
      .sort({ consultationEnd: -1 })
      .limit(5);

    let averageTime = 10; // fallback default

    if (completed.length > 0) {
      const total = completed.reduce(
        (sum, item) => sum + (item.durationMinutes || 0),
        0
      );

      averageTime = total / completed.length;
    }

    const waitingCount = await OPDQueue.countDocuments({
      doctor: doctorId,
      status: 'waiting',
    });

    const predictedWaitingTime = waitingCount * averageTime;

    res.json({
      doctorId,
      waitingPatients: waitingCount,
      averageConsultationTime: Number(averageTime.toFixed(2)),
      predictedWaitingTimeMinutes: Number(
        predictedWaitingTime.toFixed(2)
      ),
    });
  } catch (error) {
    next(error);
  }
};