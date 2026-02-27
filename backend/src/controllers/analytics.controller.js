import Hospital from '../models/hospital.model.js';
import Bed from '../models/bed.model.js';
import OPDQueue from '../models/opdQueue.model.js';
import Admission from '../models/admission.model.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const totalHospitals = await Hospital.countDocuments();

    const totalBeds = await Bed.countDocuments();
    const occupiedBeds = await Bed.countDocuments({ status: 'occupied' });

    const occupancyRate =
      totalBeds === 0
        ? 0
        : ((occupiedBeds / totalBeds) * 100).toFixed(2);

    // Today's stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayAdmissions = await Admission.countDocuments({
      createdAt: { $gte: today },
    });

    const todayOPDPatients = await OPDQueue.countDocuments({
      createdAt: { $gte: today },
    });

    // Moving average consultation time (global)
    const lastConsultations = await OPDQueue.find({
      status: 'completed',
    })
      .sort({ consultationEnd: -1 })
      .limit(5);

    let averageConsultationTime = 0;

    if (lastConsultations.length > 0) {
      const totalTime = lastConsultations.reduce(
        (sum, item) => sum + item.durationMinutes,
        0
      );
      averageConsultationTime =
        totalTime / lastConsultations.length;
    }

    res.json({
      totalHospitals,
      totalBeds,
      occupiedBeds,
      occupancyRate: `${occupancyRate}%`,
      todayAdmissions,
      todayOPDPatients,
      averageConsultationTime: Number(
        averageConsultationTime.toFixed(2)
      ),
    });
  } catch (error) {
    next(error);
  }
};