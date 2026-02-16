const Mesa = require("../models/mesa.js");
const Pedido = require("../models/pedido.js");
const Evento = require("../models/evento.js");

async function estadisticaRoutes(fastify, options) {

  fastify.get("/mesas-mas-usadas", async (request, reply) => {
    try {
      const mesas = await Mesa.find()
        .sort({ totalOcupaciones: -1 })
        .limit(5);

      reply.send(mesas);
    } catch (error) {
      reply.code(500).send({ mensaje: error.message });
    }
  });


  fastify.get("/ocupacion-actual", async (request, reply) => {
    try {
      const totalMesas = await Mesa.countDocuments();
      const mesasOcupadas = await Mesa.countDocuments({ estadoActual: "ocupada" });

      const porcentaje = totalMesas === 0
        ? 0
        : ((mesasOcupadas / totalMesas) * 100).toFixed(2);

      reply.send({
        totalMesas,
        mesasOcupadas,
        porcentajeOcupacion: porcentaje + "%"
      });

    } catch (error) {
      reply.code(500).send({ mensaje: error.message });
    }
  });


  fastify.get("/pedidos-por-dia", async (request, reply) => {
    try {

      const pedidos = await Pedido.aggregate([
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
              day: { $dayOfMonth: "$createdAt" }
            },
            totalPedidos: { $sum: 1 }
          }
        },
        { $sort: { "_id.year": -1, "_id.month": -1, "_id.day": -1 } }
      ]);

      reply.send(pedidos);

    } catch (error) {
      reply.code(500).send({ mensaje: error.message });
    }
  });


  fastify.get("/eventos-por-mes", async (request, reply) => {
    try {

      const eventos = await Evento.aggregate([
        {
          $group: {
            _id: {
              year: { $year: "$fechaInicio" },
              month: { $month: "$fechaInicio" }
            },
            totalEventos: { $sum: 1 }
          }
        },
        { $sort: { "_id.year": -1, "_id.month": -1 } }
      ]);

      reply.send(eventos);

    } catch (error) {
      reply.code(500).send({ mensaje: error.message });
    }
  });


  fastify.get("/personas-por-mes", async (request, reply) => {
    try {

      const personas = await Evento.aggregate([
        {
          $group: {
            _id: {
              year: { $year: "$fechaInicio" },
              month: { $month: "$fechaInicio" }
            },
            totalPersonas: { $sum: "$cantidadPersonas" }
          }
        },
        { $sort: { "_id.year": -1, "_id.month": -1 } }
      ]);

      reply.send(personas);

    } catch (error) {
      reply.code(500).send({ mensaje: error.message });
    }
  });

fastify.get("/dashboard", async (request, reply) => {
  try {

    const hoy = new Date();
    const inicioDia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

    const totalMesas = await Mesa.countDocuments();
    const mesasOcupadas = await Mesa.countDocuments({ estadoActual: "ocupada" });

    const porcentajeOcupacion = totalMesas === 0
      ? 0
      : ((mesasOcupadas / totalMesas) * 100).toFixed(2);

    const pedidosHoy = await Pedido.countDocuments({
      createdAt: { $gte: inicioDia }
    });

    const eventosMes = await Evento.countDocuments({
      fechaInicio: { $gte: inicioMes }
    });

    const personasMes = await Evento.aggregate([
      {
        $match: {
          fechaInicio: { $gte: inicioMes }
        }
      },
      {
        $group: {
          _id: null,
          totalPersonas: { $sum: "$cantidadPersonas" }
        }
      }
    ]);

    const topMesas = await Mesa.find()
      .sort({ totalOcupaciones: -1 })
      .limit(5);

    reply.send({
      ocupacion: {
        totalMesas,
        mesasOcupadas,
        porcentaje: porcentajeOcupacion + "%"
      },
      pedidosHoy,
      eventosMes,
      personasMes: personasMes[0]?.totalPersonas || 0,
      topMesas
    });

  } catch (error) {
    reply.code(500).send({ mensaje: error.message });
  }
});


}

module.exports = estadisticaRoutes;
