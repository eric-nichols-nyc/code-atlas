import { createPlaygroundFilesHandlers } from "@/features/catalog/server/playground-files-handlers";

export const runtime = "nodejs";
const { read, update } = createPlaygroundFilesHandlers();

export { read as GET, update as PUT };
