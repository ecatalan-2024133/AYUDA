const moongose = require("mongoose");

const eventoSchema = new moongose.Schema(
    {
        nombre: {
            type: String,
            required: true,
            trim: true
        },
        tipo: {
            type: String,
            enum: ["CUMPLEAÑOS", "CORPORATIVO", "ANIVERSARIO", "OTRO"],
            required: true
        },
        fechaInicio: {
            type: Date,
            required: true
        },
        fechaFin: {
            type: Date,
            required: true
        },
        cantidadPersonas: {
            type: Number,
            required: true,
            min: 1
        },
        estado: {
            type: String,
            enum: ["PENDIENTE", "CONFIRMADO", "CANCELADO"],
            default: "PENDIENTE"
        },
        notas: {
            type: String,
            default: ""
        }
    },

    {
        timestamps: true
    }
);

eventoSchema.pre("save", async function() {
    if (this.fechaFin <= this.fechaInicio) {
        throw new Error("La fecha de fin no puede ser anterior a la fecha de inicio");
    }
    console.log(`Evento "${this.nombre}" programado del ${this.fechaInicio.toLocaleDateString()} al ${this.fechaFin.toLocaleDateString()}`);
});

module.exports = moongose.model("Evento", eventoSchema);
