export const DEFAULT_MODEL_URL = '/models/default-cube.glb';
export const DEFAULT_HUMAN_MODEL_URL = '/models/SMPL_MALE_full.glb';

export const UI_TEXT = {
  app: {
    titlePrefix: 'GLB',
    titleAccent: 'Morph',
    titleSuffix: 'Editor',
    subtitle: 'Real-time 3D Preview',
    activeModelPrefix: 'Active Model:',
  },
  controlPanel: {
    heading: 'Model Controls',
    loadDefault: 'Load Default Cube',
    loadDefaultHumanBody: 'Load Default Human Body',
    uploadTitle: 'Upload GLB File',
    uploadHint: 'Drag & drop or click to browse',
    morphTargetsHeading: 'Morph Targets',
    noMorphTargets: 'No morph targets found in model',
    defaultRangeLabel: 'default range',
    footerLines: [
      'Controls:',
      'Left Click to Rotate',
      'Right Click to Pan',
      'Scroll to Zoom',
    ],
  },
  debugPanel: {
    title: 'Debug Log',
    subtitle: 'Viewer events, morph scan results, and mesh dictionaries',
    downloadTitle: 'Download debug log',
    closeTitle: 'Close debug panel',
    snapshotHeading: 'Current Snapshot',
    eventLogHeading: 'Event Log',
    noEntries: 'No log entries yet.',
    showButton: 'Show Debug',
    hideButton: 'Hide Debug',
    downloadFilePrefix: 'glb-viewer-debug',
  },
  logs: {
    detectedMorphTargets: (count: number) => `Detected ${count} morph target(s)`,
    selectedLocalFile: 'Selected local GLB/GLTF file',
    loadedDefaultModel: 'Loaded default GLB model',
    loadedDefaultHumanModel: 'Loaded default human body GLB model',
    startingModelLoad: 'Starting model load',
    ignoredStaleLoadResult: 'Ignored stale load result',
    modelLoadedSuccessfully: 'Model loaded successfully',
    failedToLoadUrlModel: 'Failed to load model from URL',
    failedToLoadLocalModel: 'Failed to load local model file',
  },
  debugSources: {
    url: 'url',
    localFile: 'local-file',
    meshExtras: 'mesh extras',
    meshUserData: 'mesh userData',
    geometryUserData: 'geometry userData',
    morphFallbackName: 'Morph',
  },
} as const;
