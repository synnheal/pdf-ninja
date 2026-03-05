export type ToolId = "merge" | "split" | "reorder" | "numbering" | "watermark";

export interface ToolInfo {
  id: ToolId;
  icon: string;
  minFiles: number;
  maxFiles: number;
}

export const TOOLS: Record<ToolId, ToolInfo> = {
  merge: { id: "merge", icon: "Combine", minFiles: 2, maxFiles: 100 },
  split: { id: "split", icon: "Scissors", minFiles: 1, maxFiles: 1 },
  reorder: { id: "reorder", icon: "ArrowUpDown", minFiles: 1, maxFiles: 1 },
  numbering: { id: "numbering", icon: "Hash", minFiles: 1, maxFiles: 1 },
  watermark: { id: "watermark", icon: "Stamp", minFiles: 1, maxFiles: 1 },
};
