import { httpRouter } from "convex/server";
import { auth } from "./auth.js";
import { listModels } from "./models.js";

const http = httpRouter();
auth.addHttpRoutes(http);

http.route({
  path: "/api/models",
  method: "GET",
  handler: listModels,
});

export default http;
