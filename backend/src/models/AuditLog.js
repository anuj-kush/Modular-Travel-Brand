const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  action: { type: String, required: true, maxlength: 60 },
  target: { type: String, required: true, maxlength: 120 },
  before: { type: mongoose.Schema.Types.Mixed, default: null },
  after: { type: mongoose.Schema.Types.Mixed, default: null }
}, { timestamps: { createdAt: true, updatedAt: false } });

auditLogSchema.pre("findOneAndDelete", function(next) {
  next(new Error("Audit logs are append-only."));
});
module.exports = mongoose.model("AuditLog", auditLogSchema);
