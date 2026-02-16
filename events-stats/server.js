require("dotenv").config();
const fastify = require("fastify")({ logger: true });
const cors = require("@fastify/cors");
const swagger = require("@fastify/swagger");
const swaggerUI = require("@fastify/swagger-ui");
const connectDB = require("./configs/db.js");
const mongoose = require("mongoose");

connectDB();

fastify.register(require("@fastify/cors"));

fastify.register(swagger, {
    swagger: {
        info: {
            title: "API Eventos y Estadísticas",
            description: "Servicio para gestión de eventos y estadísticas",
            version: "1.0.0"
        }
    }
});

fastify.register(swaggerUI, {
  routePrefix: "/docs"
});

fastify.register(require("./routes/eventos"), { prefix: "/eventos" });
fastify.register(require("./routes/mesas"), { prefix: "/mesas" });
fastify.register(require("./routes/pedidos.js"), { prefix: "/pedidos" });
fastify.register(require("./routes/estadisticas.routes.js"), { prefix: "/estadisticas" });

fastify.listen({ port: process.env.PORT }, (err) => {
    if (err) throw err;
        console.log(`Servidor corriendo en http://localhost:${process.env.PORT}`);
});
