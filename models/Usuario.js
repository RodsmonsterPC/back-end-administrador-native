import mongoose from "mongoose";

const UsuarioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      lowercase: true
    },
    password: {
      type: String,
      required: true,
      trim: true,
    },
    registro: {
      type: Date,
      default: Date.now,
    },
  },

  {
    timestamps: true,
  }
);

export default mongoose.model("Usuario", UsuarioSchema);
