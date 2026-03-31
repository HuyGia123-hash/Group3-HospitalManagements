import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  doctorEmail: { type: String },
  doctorName: { type: String },
  reviewerEmail: { type: String },
  reviewerName: { type: String },
  patientName: { type: String },
  rating: { type: Number, min: 1, max: 5 },
  comment: { type: String },
  reply: { type: String },
  repliedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
  // Legacy Vietnamese fields
  bac_si: { type: String },
  sao: { type: Number },
  binh_luan: { type: String }
}, { collection: 'review', strict: false });

const Review = mongoose.model('Review', reviewSchema);
export default Review;