const Evento = require("../models/evento.js");

async function eventoRoutes(fastify, options) {

  fastify.post("/", async (request, reply) => {
    try {
      const nuevoEvento = new Evento(request.body);
      const eventoGuardado = await nuevoEvento.save();
      reply.code(201).send(eventoGuardado);
    } catch (error) {
      reply.code(400).send({ mensaje: error.message });
    }
  });

  fastify.get("/", async (request, reply) => {
    try {
      const eventos = await Evento.find().sort({ fechaInicio: -1 });
      reply.send(eventos);
    } catch (error) {
      reply.code(500).send({ mensaje: error.message });
    }
  });

  fastify.get("/:id", async (request, reply) => {
    try {
      const evento = await Evento.findById(request.params.id);

      if (!evento) {
        return reply.code(404).send({ mensaje: "Evento no encontrado" });
      }

      reply.send(evento);
    } catch (error) {
      reply.code(500).send({ mensaje: error.message });
    }
  });

  fastify.put("/:id", async (request, reply) => {
    try {
      const eventoActualizado = await Evento.findByIdAndUpdate(
        request.params.id,
        request.body,
        { new: true, runValidators: true }
      );

      if (!eventoActualizado) {
        return reply.code(404).send({ mensaje: "Evento no encontrado" });
      }

      reply.send(eventoActualizado);
    } catch (error) {
      reply.code(400).send({ mensaje: error.message });
    }
  });

  fastify.delete("/:id", async (request, reply) => {
    try {
      const eventoEliminado = await Evento.findByIdAndDelete(request.params.id);

      if (!eventoEliminado) {
        return reply.code(404).send({ mensaje: "Evento no encontrado" });
      }

      reply.send({ mensaje: "Evento eliminado correctamente" });
    } catch (error) {
      reply.code(500).send({ mensaje: error.message });
    }
  });
}

module.exports = eventoRoutes;
