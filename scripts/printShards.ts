import "dotenv/config";
import { ring } from "../src/db.js";

const ids = ["1", "2", "3"];
for (const id of ids) {
  console.log(`${id} -> ${ring.getNode(id)}`);
}
