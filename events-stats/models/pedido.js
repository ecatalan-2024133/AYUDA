const mongoose = require("mongoose");

const pedidoSchema = new mongoose.Schema(
    {
        numeroMesa: {
            type: Number,
            required: true
        },

        productos: [
        {
            nombre: {
                type: String,
                required: true
            },
            cantidad: {
                type: Number,
                required: true,
                min: 1
            },
            notas: {
                type: String,
                default: ""
            }
        }
        ],

        estado: {
            type: String,
            enum: ["pendiente", "entregado", "cancelado"],
            default: "pendiente"
        },

        totalProductos: {
            type: Number,
            default: 0
        },

            fechaEntrega: {
            type: Date
        }
    },

    {
        timestamps: true
    });

    pedidoSchema.pre("save", async function() {
        this.totalProductos = this.productos.reduce(
            (acc, producto) => acc + producto.cantidad,
            0
        );

        if (this.estado === "entregado" && !this.fechaEntrega) {
            this.fechaEntrega = new Date();
        }
    });

module.exports = mongoose.model("Pedido", pedidoSchema);
