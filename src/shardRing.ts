import crypto from "crypto";

function hashU32(input: string): number {
  const h = crypto.createHash("md5").update(input).digest();
  return h.readUInt32BE(0);
}

export class ConsistentHashRing {
  private ring = new Map<number, string>();
  private positions: number[] = [];

  constructor(private replicas = 200) {}

  addNode(node: string) {
    for (let r = 0; r < this.replicas; r++) {
      const pos = hashU32(`${node}#${r}`);
      this.ring.set(pos, node);
      this.positions.push(pos);
    }
    this.positions.sort((a, b) => a - b);
  }

  getNode(key: string): string {
    if (this.positions.length === 0) throw new Error("Ring is empty");
    const keyPos = hashU32(key);

    // lower_bound (binary search)
    let lo = 0, hi = this.positions.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (this.positions[mid] < keyPos) lo = mid + 1;
      else hi = mid - 1;
    }

    const idx = lo === this.positions.length ? 0 : lo; // wrap
    const pos = this.positions[idx];
    return this.ring.get(pos)!;
  }
}
