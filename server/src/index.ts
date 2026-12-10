import "dotenv/config";
import app from "./app";
import { env } from "./lib/env";

app.listen(env.port, () => {
  console.log(`Server running on http://localhost:${env.port}`);
});
