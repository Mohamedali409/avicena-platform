import mongoose from "mongoose";
import { customAlphabet } from "nanoid";

const genOrderNumber = customAlphabet("0123456789ABCDEFGHJKLMNPQRSTUVWXYZ", 10);

const testItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true },
    duration: { type: String, default: "" },
  },
  { _id: false },
);

const labOrderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
      default: () => `LB-${genOrderNumber()}`,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    labId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lab",
      required: true,
      index: true,
    },

    tests: [testItemSchema],

    subtotal: { type: Number, required: true },
    total: { type: Number, required: true },

    fulfillment: {
      // visit = patient goes to the lab; home = home sample collection.
      method: { type: String, enum: ["visit", "home"], default: "visit" },
      address: {
        line1: { type: String, default: "" },
        line2: { type: String, default: "" },
        city: { type: String, default: "" },
        phone: { type: String, default: "" },
      },
      scheduledDate: { type: String, default: "" },
      scheduledTime: { type: String, default: "" },
    },

    payment: {
      method: { type: String, enum: ["cod"], default: "cod" },
      status: {
        type: String,
        enum: ["pending", "paid"],
        default: "pending",
      },
    },

    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "sample_collected",
        "completed",
        "cancelled",
        "rejected",
      ],
      default: "pending",
      index: true,
    },
    // Uploaded results (URL/path). Filled when the lab completes the order.
    resultUrl: { type: String, default: "" },

    statusHistory: [
      {
        status: String,
        at: { type: Date, default: Date.now },
        note: String,
      },
    ],
    cancelReason: { type: String, default: "" },

    // Snapshots for display without extra populates.
    userData: { type: Object },
    labData: { type: Object },
  },
  { timestamps: true },
);

const LabOrder =
  mongoose.models.LabOrder || mongoose.model("LabOrder", labOrderSchema);

export default LabOrder;
