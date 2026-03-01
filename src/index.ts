import { serve } from "bun";
import index from "./index.html";

// Pre-bundle the diff worker so it can be served as a standalone JS file
const workerBuild = await Bun.build({
  entrypoints: [new URL("./lib/diffWorker.ts", import.meta.url).pathname],
  minify: true,
});
const workerJS = await workerBuild.outputs[0].text();

const server = serve({
  routes: {
    "/diff-worker.js": new Response(workerJS, {
      headers: { "Content-Type": "application/javascript" },
    }),

    // Serve index.html for all unmatched routes.
    "/*": index,

    "/api/hello": {
      async GET(req) {
        return Response.json({
          message: "Hello, world!",
          method: "GET",
        });
      },
      async PUT(req) {
        return Response.json({
          message: "Hello, world!",
          method: "PUT",
        });
      },
    },

    "/api/hello/:name": async req => {
      const name = req.params.name;
      return Response.json({
        message: `Hello, ${name}!`,
      });
    },
  },

  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
