import doctorService from '../services/doctorService.js';
import mongoose from 'mongoose';

export const getAllDoctors = async (req, res) => {
    try {
        const doctors = await doctorService.getAllDoctors();
        res.json(doctors);
    } catch (error) {
        res.status(500).json({ message: "Lỗi khi lấy danh sách bác sĩ", error: error.message });
    }
};

export const getDoctorProfile = async (req, res) => {
    try {
        const user = await doctorService.getDoctorProfile(req.params.email);
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: "Không tìm thấy bác sĩ" });
        }
    } catch (error) {
        res.status(500).json({ message: "Lỗi server", error: error.message });
    }
};

export const updateDoctorProfile = async (req, res) => {
    try {
        const { email, ...updateData } = req.body;
        const user = await doctorService.updateDoctorProfile(email, updateData);
        if (user) {
            res.json({ message: "Cập nhật thành công!", user });
        } else {
            res.status(404).json({ message: "Không tìm thấy bác sĩ để cập nhật" });
        }
    } catch (error) {
        res.status(500).json({ message: "Lỗi server khi cập nhật profile bác sĩ", error: error.message });
    }
};

export const getDoctorSchedule = async (req, res) => {
    try {
        const { doctorName } = req.query;
        if (!doctorName) return res.status(400).json({ message: "Thiếu tên bác sĩ" });
        const appointments = await doctorService.getDoctorSchedule(doctorName);
        res.json(appointments);
    } catch (error) {
        console.error("Lỗi lấy lịch bác sĩ:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
};

export const getAppointmentById = async (req, res) => {
    try {
        const appointment = await doctorService.getAppointmentById(req.params.id);
        if (!appointment) {
            return res.status(404).json({ message: "Không tìm thấy lịch hẹn" });
        }
        res.json(appointment);
    } catch (error) {
        res.status(500).json({ message: "Lỗi khi lấy thông tin lịch hẹn", error: error.message });
    }
};

export const searchMedicines = async (req, res) => {
    try {
        const medicines = await doctorService.searchMedicines(req.query.name);
        res.json(medicines);
    } catch (err) {
        res.status(500).json({ message: "Lỗi khi truy xuất kho thuốc" });
    }
};

export const savePrescription = async (req, res) => {
    try {
        const savedData = await doctorService.savePrescription(req.body);
        res.status(201).json({
            success: true,
            message: "Lưu đơn thuốc thành công!",
            data: savedData
        });
    } catch (err) {
        res.status(500).json({ success: false, message: "Không thể lưu đơn thuốc." });
    }
};

export const addMedicine = async (req, res) => {
    try {
        const { tenThuoc, gia } = req.body;
        if (!tenThuoc || !gia) {
            return res.status(400).json({ success: false, message: "Thiếu tên thuốc hoặc giá" });
        }
        const medicine = await doctorService.addMedicine(req.body);
        res.status(201).json({
            success: true,
            message: "Thêm thuốc mới thành công!",
            medicine
        });
    } catch (err) {
        res.status(500).json({ success: false, message: "Lỗi hệ thống: " + (err.message || "Không thể thêm thuốc mới.") });
    }
};

export const getPatientHistory = async (req, res) => {
    try {
        const history = await doctorService.getPatientHistory(req.query.patientName);
        res.json(history);
    } catch (err) {
        res.status(500).json({ message: "Lỗi hệ thống khi lấy lịch sử khám." });
    }
};

export const getVitalsByAppointment = async (req, res) => {
    try {
        const { appointmentId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(appointmentId)) {
            return res.status(400).json({ error: 'Id không hợp lệ' });
        }
        const vitals = await doctorService.getVitalsByAppointment(appointmentId);
        res.json(vitals);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const completeAppointment = async (req, res) => {
    try {
        const { id } = req.body;
        const updated = await doctorService.completeAppointment(id);
        if (!updated) return res.status(404).json({ message: "Không tìm thấy lịch hẹn" });
        res.json({ success: true, message: "Đã hoàn thành buổi khám!", appointment: updated });
    } catch (err) {
        res.status(500).json({ message: "Lỗi khi cập nhật trạng thái lịch hẹn", error: err.message });
    }
};

export const getDoctorReviews = async (req, res) => {
    try {
        if (!req.query.doctorEmail) return res.status(400).json({ message: "Thiếu email bác sĩ" });
        const reviews = await doctorService.getDoctorReviews(req.query.doctorEmail);
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: "Lỗi server khi lấy đánh giá" });
    }
};

export const replyToReview = async (req, res) => {
    try {
        const updated = await doctorService.replyToReview(req.params.id, req.body.reply);
        if (!updated) return res.status(404).json({ message: "Không tìm thấy đánh giá" });
        res.json({ success: true, review: updated });
    } catch (error) {
        res.status(500).json({ message: "Lỗi phản hồi đánh giá" });
    }
};

export const getFullHistory = async (req, res) => {
    try {
        const histories = await doctorService.getFullHistory(req.query.searchTerm);
        res.json(histories);
    } catch (error) {
        res.status(500).json({ message: "Lỗi server khi lấy lịch sử khám" });
    }
};
