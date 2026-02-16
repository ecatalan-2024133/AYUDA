const mongoose = require("mongoose");

const mesaSchema = new mongoose.Schema(
    {
        numero: {
            type: Number,
            required: true,
            unique: true
        },

        estadoActual: {
            type: String,
            enum: ["libre", "ocupada"],
            default: "libre"
        },

        totalOcupaciones: {
            type: Number,
            default: 0
        },

        pedidosActivos: {
            type: Number,
            default: 0
        },

        ultimoCambioEstado: {
            type: Date,
            default: Date.now
        }
    },

    {
        timestamps: true
    });

module.exports = mongoose.model("Mesa", mesaSchema);
