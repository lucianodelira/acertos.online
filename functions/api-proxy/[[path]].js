import { handleApiProxy } from "../../worker.js";
export async function onRequest(context) {
  return handleApiProxy(context.request);
}
