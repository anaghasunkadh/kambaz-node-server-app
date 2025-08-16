import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
    {
        _id: String,
        title: { type: String, required: true },
        course: { type: String, required: true, ref: "CourseModel" },
        subtitle: { type: String, default: "Multiple Modules" },
        notAvailable: { type: Date }, // ❅ Changed to Date and removed required
        due: { type: Date },          // ❅ Changed to Date and removed required
        points: { type: Number, default: 100 },
        description: { type: String, default: "" },
        instructions: { type: String, default: "" },
        attachments: [{ type: String }],
        submissions: [{ type: String }]
    },
    { 
        collection: "assignments",
        timestamps: true  // ❅ This will automatically add createdAt and updatedAt
    }
);

export default assignmentSchema;