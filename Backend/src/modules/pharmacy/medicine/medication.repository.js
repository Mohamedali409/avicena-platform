import MedicationSchedule from "./medication-schedule.model.js";

const create = (data) => MedicationSchedule.create(data);

const findByUser = (userId) =>
  MedicationSchedule.find({ userId }).sort({ createdAt: -1 });

const findById = (id) => MedicationSchedule.findById(id);

const findActiveById = (id) =>
  MedicationSchedule.findOne({ _id: id, active: true });

const setActive = (id, userId, active) =>
  MedicationSchedule.findOneAndUpdate(
    { _id: id, userId },
    { active },
    { new: true },
  );

// Record (or update) whether a specific dose was taken.
const logDose = async (id, userId, { date, medName, time, taken }) => {
  const schedule = await MedicationSchedule.findOne({ _id: id, userId });
  if (!schedule) return null;
  const existing = schedule.intake.find(
    (x) => x.date === date && x.medName === medName && x.time === time,
  );
  if (existing) {
    existing.taken = taken;
    existing.at = new Date();
  } else {
    schedule.intake.push({ date, medName, time, taken });
  }
  await schedule.save();
  return schedule;
};

export { create, findByUser, findById, findActiveById, setActive, logDose };
