const Pedido = require("../models/pedido.js");
const Mesa = require("../models/mesa.js");

async function pedidoRoutes(fastify, options) {

  fastify.post("/", async (request, reply) => {
    try {

      const { numeroMesa } = request.body;

      const mesa = await Mesa.findOne({ numero: numeroMesa });

      if (!mesa) {
        return reply.code(404).send({ mensaje: "La mesa no existe" });
      }

      const nuevoPedido = new Pedido(request.body);
      const pedidoGuardado = await nuevoPedido.save();

      mesa.pedidosActivos += 1;

      if (mesa.estadoActual === "libre") {
        mesa.estadoActual = "ocupada";
        mesa.totalOcupaciones += 1;
        mesa.ultimoCambioEstado = new Date();
      }

      await mesa.save();

      reply.code(201).send(pedidoGuardado);

    } catch (error) {
      reply.code(400).send({ mensaje: error.message });
    }
  });


  fastify.get("/", async (request, reply) => {
    try {
      const pedidos = await Pedido.find().sort({ createdAt: -1 });
      reply.send(pedidos);
    } catch (error) {
      reply.code(500).send({ mensaje: error.message });
    }
  });


  fastify.get("/:id", async (request, reply) => {
    try {
      const pedido = await Pedido.findById(request.params.id);

      if (!pedido) {
        return reply.code(404).send({ mensaje: "Pedido no encontrado" });
      }

      reply.send(pedido);
    } catch (error) {
      reply.code(500).send({ mensaje: error.message });
    }
  });


  fastify.put("/:id", async (request, reply) => {
    try {

      const pedido = await Pedido.findById(request.params.id);

      if (!pedido) {
        return reply.code(404).send({ mensaje: "Pedido no encontrado" });
      }

      const estadoAnterior = pedido.estado;

      Object.assign(pedido, request.body);
      await pedido.save();

      if (
        estadoAnterior === "pendiente" &&
        (pedido.estado === "entregado" || pedido.estado === "cancelado")
      ) {

        const mesa = await Mesa.findOne({ numero: pedido.numeroMesa });

        if (mesa && mesa.pedidosActivos > 0) {
          mesa.pedidosActivos -= 1;

          if (mesa.pedidosActivos === 0) {
            mesa.estadoActual = "libre";
            mesa.ultimoCambioEstado = new Date();
          }

          await mesa.save();
        }
      }

      reply.send(pedido);

    } catch (error) {
      reply.code(400).send({ mensaje: error.message });
    }
  });


  fastify.delete("/:id", async (request, reply) => {
    try {

      const pedido = await Pedido.findByIdAndDelete(request.params.id);

      if (!pedido) {
        return reply.code(404).send({ mensaje: "Pedido no encontrado" });
      }

      reply.send({ mensaje: "Pedido eliminado correctamente" });

    } catch (error) {
      reply.code(500).send({ mensaje: error.message });
    }
  });

}

module.exports = pedidoRoutes;
