import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import React, { useEffect, useRef } from 'react';
import { UI_TEXT } from '../content';
import type {
  MorphTargetControl,
  RangeMetadata,
  ViewerDebugSnapshot,
  ViewerMeshDebugSnapshot,
} from '../types';

interface GLBViewerProps {
  file: File | string | null;
  morphWeights: { [key: string]: number };
  onMorphTargetsFound: (targets: MorphTargetControl[]) => void;
  onDebugLog: (message: string, data?: unknown) => void;
  onDebugSnapshotChange: (snapshot: ViewerDebugSnapshot | null) => void;
}

const DEFAULT_MORPH_RANGE = { min: 0, max: 1 };

const asNumber = (value: unknown) => {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
};

const extractRangeMetadata = (value: unknown, source: string): RangeMetadata | null => {
  if (Array.isArray(value) && value.length >= 2) {
    const min = asNumber(value[0]);
    const max = asNumber(value[1]);
    if (min !== undefined && max !== undefined) {
      return { min, max, source };
    }
  }

  if (!value || typeof value !== 'object') {
    return null;
  }

  const record = value as Record<string, unknown>;
  const min =
    asNumber(record.min) ??
    asNumber(record.minimum) ??
    (Array.isArray(record.range) ? asNumber(record.range[0]) : undefined) ??
    (Array.isArray(record.limits) ? asNumber(record.limits[0]) : undefined);
  const max =
    asNumber(record.max) ??
    asNumber(record.maximum) ??
    (Array.isArray(record.range) ? asNumber(record.range[1]) : undefined) ??
    (Array.isArray(record.limits) ? asNumber(record.limits[1]) : undefined);

  if (min === undefined || max === undefined) {
    return null;
  }

  return {
    min,
    max,
    defaultValue:
      asNumber(record.defaultValue) ??
      asNumber(record.default) ??
      asNumber(record.value) ??
      asNumber(record.initialValue),
    source,
  };
};

const collectRangeMetadata = (extras: unknown, source: string) => {
  const byName = new Map<string, RangeMetadata>();
  const byIndex = new Map<number, RangeMetadata>();

  const visit = (value: unknown, path: string) => {
    if (!value) {
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item, index) => {
        const metadata = extractRangeMetadata(item, `${source}:${path}[${index}]`);
        if (metadata) {
          if (typeof (item as any)?.name === 'string') {
            byName.set((item as any).name, metadata);
          }
          if (typeof (item as any)?.targetName === 'string') {
            byName.set((item as any).targetName, metadata);
          }
          const itemIndex = asNumber((item as any)?.index) ?? asNumber((item as any)?.targetIndex);
          if (itemIndex !== undefined) {
            byIndex.set(itemIndex, metadata);
          }
        }

        visit(item, `${path}[${index}]`);
      });
      return;
    }

    if (typeof value !== 'object') {
      return;
    }

    const record = value as Record<string, unknown>;

    for (const [key, entry] of Object.entries(record)) {
      const metadata = extractRangeMetadata(entry, `${source}:${path}.${key}`);
      if (metadata) {
        const numericKey = Number(key);
        if (!Number.isNaN(numericKey) && String(numericKey) === key) {
          byIndex.set(numericKey, metadata);
        } else {
          byName.set(key, metadata);
        }
      }

      visit(entry, `${path}.${key}`);
    }
  };

  visit(extras, 'extras');
  return { byName, byIndex };
};

export const GLBViewer: React.FC<GLBViewerProps> = ({
  file,
  morphWeights,
  onMorphTargetsFound,
  onDebugLog,
  onDebugSnapshotChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelRef = useRef<THREE.Group | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const loadIdRef = useRef(0);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a1a);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(5, 5, 5);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 10, 7.5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controlsRef.current = controls;

    scene.add(new THREE.GridHelper(10, 10, 0x444444, 0x222222));

    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };

    const updateRendererSize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    const resizeObserver = new ResizeObserver(() => {
      updateRendererSize();
    });

    resizeObserver.observe(container);
    window.addEventListener('resize', updateRendererSize);

    updateRendererSize();
    animate();

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateRendererSize);

      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      controls.dispose();
      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    if (!sceneRef.current || !cameraRef.current || !controlsRef.current || !file) return;

    loadIdRef.current += 1;
    const currentLoadId = loadIdRef.current;

    const disposeModel = (model: THREE.Object3D) => {
      model.traverse((child: any) => {
        if (child.geometry) {
          child.geometry.dispose();
        }

        if (child.material) {
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          materials.forEach((material) => material.dispose?.());
        }
      });

      if (model.parent) {
        model.parent.remove(model);
      }
    };

    if (modelRef.current) {
      disposeModel(modelRef.current);
      modelRef.current = null;
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    onMorphTargetsFound([]);
    onDebugSnapshotChange(null);
    onDebugLog(UI_TEXT.logs.startingModelLoad, {
      source: typeof file === 'string' ? file : file.name,
      sourceType: typeof file === 'string' ? UI_TEXT.debugSources.url : UI_TEXT.debugSources.localFile,
    });

    const loader = new GLTFLoader();

    const onLoad = (gltf: { scene: THREE.Group; parser?: any }) => {
      if (currentLoadId !== loadIdRef.current) {
        onDebugLog(UI_TEXT.logs.ignoredStaleLoadResult, {
          source: typeof file === 'string' ? file : file.name,
        });
        return;
      }

      const model = gltf.scene;
      modelRef.current = model;
      sceneRef.current?.add(model);

      const parserJson = gltf.parser?.json;
      const parserAssociations = gltf.parser?.associations;
      const targets = new Map<string, MorphTargetControl>();
      const meshes: ViewerMeshDebugSnapshot[] = [];

      model.traverse((child: any) => {
        if (!child.isMesh) {
          return;
        }

        const association = parserAssociations?.get?.(child);
        const meshIndex = association?.meshes;
        const meshJson = meshIndex !== undefined ? parserJson?.meshes?.[meshIndex] : undefined;
        const meshExtras = meshJson?.extras;
        const meshTargetNames = Array.isArray(meshExtras?.targetNames) ? meshExtras.targetNames : [];
        const meshDefaultWeights = Array.isArray(meshExtras?.morphTargetDefaults)
          ? meshExtras.morphTargetDefaults
          : Array.isArray(meshJson?.weights)
            ? meshJson.weights
            : [];

        const rangeLookups = [
          collectRangeMetadata(meshExtras, UI_TEXT.debugSources.meshExtras),
          collectRangeMetadata(child.userData, UI_TEXT.debugSources.meshUserData),
          collectRangeMetadata(child.geometry?.userData, UI_TEXT.debugSources.geometryUserData),
        ];

        const morphTargetDictionary = child.morphTargetDictionary
          ? Object.fromEntries(
              Object.entries(child.morphTargetDictionary).map(([name, index]) => [name, Number(index)])
            )
          : {};

        const geometryMorphTargetCounts = Object.fromEntries(
          Object.entries(child.geometry?.morphAttributes || {}).map(([key, value]) => [
            key,
            Array.isArray(value) ? value.length : 0,
          ])
        );

        const morphTargetNames = Object.keys(morphTargetDictionary).length > 0
          ? Object.keys(morphTargetDictionary)
          : meshTargetNames;
        const rangeMetadata: Record<string, RangeMetadata> = {};

        const entries = Object.entries(morphTargetDictionary);
        if (entries.length === 0 && meshTargetNames.length > 0) {
          meshTargetNames.forEach((name, index) => {
            entries.push([name, index]);
          });
        }

        entries.forEach(([rawName, index]) => {
          const numericIndex = Number(index);
          const name = rawName && rawName.trim().length > 0
            ? rawName
            : meshTargetNames[numericIndex] || `${child.name || UI_TEXT.debugSources.morphFallbackName} ${numericIndex + 1}`;

          const resolvedRange =
            rangeLookups.find((lookup) => lookup.byName.has(name))?.byName.get(name) ??
            rangeLookups.find((lookup) => lookup.byIndex.has(numericIndex))?.byIndex.get(numericIndex);

          const defaultValue =
            resolvedRange?.defaultValue ??
            asNumber(meshDefaultWeights[numericIndex]) ??
            0;

          rangeMetadata[name] = resolvedRange ?? {
            ...DEFAULT_MORPH_RANGE,
            defaultValue,
            source: UI_TEXT.controlPanel.defaultRangeLabel,
          };

          if (!targets.has(name)) {
            targets.set(name, {
              name,
              index: numericIndex,
              min: resolvedRange?.min ?? DEFAULT_MORPH_RANGE.min,
              max: resolvedRange?.max ?? DEFAULT_MORPH_RANGE.max,
              defaultValue,
              rangeSource: resolvedRange?.source ?? UI_TEXT.controlPanel.defaultRangeLabel,
            });
          }
        });

        meshes.push({
          name: child.name || '(unnamed mesh)',
          type: child.type,
          morphTargetNames,
          morphTargetDictionary,
          morphTargetInfluencesLength: child.morphTargetInfluences?.length ?? 0,
          geometryMorphTargetCounts,
          rangeMetadata,
        });
      });
      const detectedTargets = Array.from(targets.values());
      const snapshot: ViewerDebugSnapshot = {
        fileLabel: typeof file === 'string' ? file : file.name,
        detectedTargets,
        meshes,
      };

      onMorphTargetsFound(detectedTargets);
      onDebugSnapshotChange(snapshot);
      onDebugLog(UI_TEXT.logs.modelLoadedSuccessfully, snapshot);

      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());

      model.position.x += model.position.x - center.x;
      model.position.y += model.position.y - center.y;
      model.position.z += model.position.z - center.z;

      const maxDim = Math.max(size.x, size.y, size.z);
      const fov = cameraRef.current!.fov * (Math.PI / 180);
      let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
      cameraZ *= 1.5;

      cameraRef.current!.position.set(cameraZ, cameraZ, cameraZ);
      cameraRef.current!.lookAt(new THREE.Vector3(0, 0, 0));
      controlsRef.current!.target.set(0, 0, 0);
      controlsRef.current!.update();
    };

    if (typeof file === 'string') {
      loader.load(
        file,
        onLoad,
        undefined,
        (error) => {
          if (currentLoadId === loadIdRef.current) {
            onMorphTargetsFound([]);
            onDebugSnapshotChange(null);
            onDebugLog(UI_TEXT.logs.failedToLoadUrlModel, {
              source: file,
              error: String(error),
            });
          }
        }
      );
      return;
    }

    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    loader.load(
      url,
      (gltf) => {
        onLoad(gltf);
      },
      undefined,
      (error) => {
        if (currentLoadId === loadIdRef.current) {
          onMorphTargetsFound([]);
          onDebugSnapshotChange(null);
            onDebugLog(UI_TEXT.logs.failedToLoadLocalModel, {
              source: file.name,
              error: String(error),
            });
        }
      }
    );

    return () => {
      if (objectUrlRef.current === url) {
        URL.revokeObjectURL(url);
        objectUrlRef.current = null;
      }
    };
  }, [file, onDebugLog, onDebugSnapshotChange, onMorphTargetsFound]);

  useEffect(() => {
    if (!modelRef.current) return;

    modelRef.current.traverse((child: any) => {
      if (child.isMesh && child.morphTargetDictionary) {
        Object.entries(morphWeights).forEach(([name, weight]) => {
          const index = child.morphTargetDictionary[name];
          if (index !== undefined) {
            child.morphTargetInfluences[index] = weight;
          }
        });
      }
    });
  }, [morphWeights]);

  return <div ref={containerRef} className="h-full w-full" id="three-container" />;
};
