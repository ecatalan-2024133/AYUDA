const Mesa = require("../models/mesa.js");

async function mesaRoutes(fastify, options) {

    fastify.post("/", async (request, reply) => {
    try {
        const nuevaMesa = new Mesa(request.body);
        const mesaGuardada = await nuevaMesa.save();
        reply.code(201).send(mesaGuardada);
    } catch (error) {
        reply.code(400).send({ mensaje: error.message });
    }
});

    fastify.get("/", async (request, reply) => {
    try {
        const mesas = await Mesa.find().sort({ numero: 1 });
        reply.send(mesas);
    } catch (error) {
        reply.code(500).send({ mensaje: error.message });
    }
});

    fastify.get("/:numero", async (request, reply) => {
    try {
        const mesa = await Mesa.findOne({ numero: request.params.numero });

        if (!mesa) {
            return reply.code(404).send({ mensaje: "Mesa no encontrada" });
        }

        reply.send(mesa);
    } catch (error) {
        reply.code(500).send({ mensaje: error.message });
    }
});

    fastify.put("/:numero", async (request, reply) => {
    try {
        const mesaActualizada = await Mesa.findOneAndUpdate(
        { numero: request.params.numero },
        request.body,
        { new: true, runValidators: true }
    );

        if (!mesaActualizada) {
            return reply.code(404).send({ mensaje: "Mesa no encontrada" });
        }

        reply.send(mesaActualizada);
    } catch (error) {
        reply.code(400).send({ mensaje: error.message });
    }
});

  fastify.delete("/:numero", async (request, reply) => {
    try {
        const mesaEliminada = await Mesa.findOneAndDelete({
        numero: request.params.numero
    });

        if (!mesaEliminada) {
            return reply.code(404).send({ mensaje: "Mesa no encontrada" });
        }

        reply.send({ mensaje: "Mesa eliminada correctamente" });
    } catch (error) {
        reply.code(500).send({ mensaje: error.message });
    }
});
}

module.exports = mesaRoutes;
