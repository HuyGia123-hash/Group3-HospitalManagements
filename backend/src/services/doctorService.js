import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import Medicine from '../models/Medicine.js';
import Prescription from '../models/Prescription.js';
import VitalSigns from '../models/VitalSigns.js';
import Review from '../models/Review.js';
import History from '../models/History.js';
import mongoose from 'mongoose';

const doctorService = {
    getAllDoctors: async () => {
        return await User.find({ role: 'doctor' }, 'name department experience email user');
    },

    getDoctorProfile: async (email) => {
        return await User.findOne({ email, role: 'doctor' });
    },

    updateDoctorProfile: async (email, updateData) => {
        return await User.findOneAndUpdate({ email, role: 'doctor' }, updateData, { new: true });
    },

    getDoctorSchedule: async (doctorName) => {
        const cleanName = String(doctorName).trim().replace(/^BS\.\s*/i, '');
        const nameRegex = new RegExp(`${cleanName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');

        const appointments = await Appointment.find({
            $or: [
                { doctorName: nameRegex },
                { bac_si: nameRegex }
            ]
        }).lean();

        return appointments.map(apt => {
            let displayStatus = apt.status;
            if (['Đã khám', 'completed'].includes(apt.status)) {
                displayStatus = 'Đã khám';
            } else if (['Đã hủy', 'cancelled'].includes(apt.status)) {
                displayStatus = 'Đã hủy';
            } else {
                const now = new Date();
                const options = { timeZone: 'Asia/Ho_Chi_Minh', hour12: false };
                const todayStr = now.toLocaleDateString('sv-SE', options);
                const timeStr = now.toLocaleTimeString('en-GB', options);
                const [h, m] = timeStr.split(':').map(Number);
                const currentTime = h * 60 + m;

                if (apt.date < todayStr) {
                    displayStatus = 'Đã hủy';
                } else if (apt.date > todayStr) {
                    displayStatus = 'Khám bệnh';
                } else {
                    let isMorning = false;
                    if (apt.timeSlot) {
                        const startHour = parseInt(apt.timeSlot.split(':')[0]);
                        isMorning = startHour < 12;
                    } else {
                        isMorning = apt.session === 'Sáng';
                    }
                    const deadline = isMorning ? 12 * 60 : 21 * 60;
                    displayStatus = currentTime > deadline ? 'Đã hủy' : 'Khám bệnh';
                }
            }
            return { ...apt, displayStatus };
        });
    },

    getAppointmentById: async (id) => {
        return await Appointment.findById(id);
    },

    searchMedicines: async (query) => {
        let medicines;
        if (!query || query.trim() === "") {
            medicines = await Medicine.find({})
                .select('tenThuoc lieuLuong dang gia ghiChuMacDinh phatDoGoiY')
                .limit(10)
                .lean();
        } else {
            const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            medicines = await Medicine.find({
                tenThuoc: { $regex: safeQuery, $options: 'i' }
            })
                .select('tenThuoc lieuLuong dang gia ghiChuMacDinh phatDoGoiY')
                .limit(10)
                .lean();
        }
        return medicines;
    },

    savePrescription: async (data) => {
        const newPrescription = new Prescription(data);
        return await newPrescription.save();
    },

    addMedicine: async (medicineData) => {
        const { tenThuoc, gia, lieuLuong, dang } = medicineData;
        const docToInsert = {
            tenThuoc, gia, lieuLuong, dang,
            ghiChuMacDinh: "",
            phatDoGoiY: { sang: 0, trua: 0, chieu: 0, toi: 0 },
            isMedicine: true
        };
        const result = await mongoose.connection.db.collection('Prescription').insertOne(docToInsert);
        return { ...docToInsert, _id: result.insertedId };
    },

    getPatientHistory: async (patientName) => {
        return await Prescription.find({ patientName: new RegExp(patientName, 'i') }).sort({ createdAt: -1 });
    },

    getVitalsByAppointment: async (appointmentId) => {
        return await VitalSigns.find({ appointmentId })
            .sort({ createdAt: -1 })
            .limit(1)
            .lean();
    },

    completeAppointment: async (id) => {
        return await Appointment.findByIdAndUpdate(id, {
            $set: { status: 'Đã khám', completedAt: new Date() }
        }, { new: true });
    },

    getDoctorReviews: async (doctorEmail) => {
        const user = await User.findOne({ email: doctorEmail });
        let query = { doctorEmail };
        if (user) {
            const nameRegex = new RegExp(`^${user.name.trim()}$`, 'i');
            query = { $or: [{ doctorEmail }, { bac_si: nameRegex }] };
        }
        const reviews = await Review.find(query).sort({ createdAt: -1 });
        return reviews.map(r => ({
            ...r._doc,
            rating: r.rating || r.sao || 0,
            comment: r.comment || r.binh_luan || "Không có bình luận",
            reviewerName: "Bệnh nhân ẩn danh"
        }));
    },

    replyToReview: async (id, reply) => {
        return await Review.findByIdAndUpdate(id, { reply, repliedAt: new Date() }, { new: true });
    },

    getFullHistory: async (searchTerm) => {
        let query = {};
        if (searchTerm) {
            const regex = new RegExp(searchTerm, 'i');
            query = { $or: [{ benh_nhan: regex }, { chan_doan: regex }, { bac_si: regex }] };
        }
        return await History.find(query).sort({ ngay: -1 });
    }
};

export default doctorService;
