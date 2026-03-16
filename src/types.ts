export interface MorphTargetControl {
  name: string;
  index: number;
  min: number;
  max: number;
  defaultValue: number;
  rangeSource?: string;
}

export interface RangeMetadata {
  min: number;
  max: number;
  defaultValue?: number;
  source: string;
}

export interface DebugLogEntry {
  timestamp: string;
  message: string;
  data?: unknown;
}

export interface ViewerMeshDebugSnapshot {
  name: string;
  type: string;
  morphTargetNames: string[];
  morphTargetDictionary: Record<string, number>;
  morphTargetInfluencesLength: number;
  geometryMorphTargetCounts: Record<string, number>;
  rangeMetadata: Record<string, RangeMetadata>;
}

export interface ViewerDebugSnapshot {
  fileLabel: string;
  detectedTargets: MorphTargetControl[];
  meshes: ViewerMeshDebugSnapshot[];
}
