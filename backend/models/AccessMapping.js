import mongoose from 'mongoose';

const accessMappingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    datasetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Dataset',
      required: true,
    },
    assignedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

accessMappingSchema.index({ userId: 1, datasetId: 1 }, { unique: true });

export default mongoose.models.AccessMapping || mongoose.model('AccessMapping', accessMappingSchema);