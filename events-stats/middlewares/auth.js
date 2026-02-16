const jwt = require("jsonwebtoken");

async function auth(request, reply) {
  const token = request.headers.authorization;

  if (!token) {
    return reply.code(401).send({ error: "Token requerido" });
  }

  try {
    const decoded = jwt.verify(token.replace("Bearer ", ""), process.env.JWT_SECRET);
    request.user = decoded;
  } catch (error) {
    return reply.code(401).send({ error: "Token inválido" });
  }
}

module.exports = auth;
