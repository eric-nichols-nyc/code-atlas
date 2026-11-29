import { createPlaygroundFilesHandlers } from "@/features/catalog/server/playground-files-handlers";

export const runtime = "nodejs";
const { list, create } = createPlaygroundFilesHandlers();

export { create as POST, list as GET };
