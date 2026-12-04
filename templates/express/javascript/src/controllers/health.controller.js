import { getHealth } from "../services/health.service.js";

export async function healthController(_req, res) {
  res.json(await getHealth());
}
