import { useEffect, useState } from 'react';
import { PrimitiveType, RequestScheduler, type Viewer } from 'cesium';

export type SceneMetrics = {
  fps: number;
  frameMs: number;
  heapMb: number | null;
  inpMs: number | null;
  triangles: number | null;
  tileQueue: number | null;
  domNodes: number;
  requests: number | null;
  fpsHistory: number[];
};

const INITIAL_METRICS: SceneMetrics = {
  fps: 0,
  frameMs: 0,
  heapMb: null,
  inpMs: null,
  triangles: null,
  tileQueue: null,
  domNodes: 0,
  requests: null,
  fpsHistory: [],
};

type DrawCommandLike = {
  count?: number;
  primitiveType?: number;
  vertexArray?: { numberOfIndices?: number; numberOfVertices?: number };
};

function getTriangles(viewer: Viewer): number | null {
  const scene = viewer.scene as unknown as {
    frameState?: { commandList?: DrawCommandLike[] };
  };
  const commands = scene.frameState?.commandList;
  if (!commands) return null;
  const vertices = commands.reduce((total, command) => {
    if (command.primitiveType !== PrimitiveType.TRIANGLES) return total;
    const count =
      command.count ??
      command.vertexArray?.numberOfIndices ??
      command.vertexArray?.numberOfVertices ??
      0;
    return total + count;
  }, 0);
  return Math.round(vertices / 3);
}

function getTileQueue(viewer: Viewer): number | null {
  const globe = viewer.scene.globe as unknown as {
    _surface?: {
      _tileLoadQueueHigh?: unknown[];
      _tileLoadQueueMedium?: unknown[];
      _tileLoadQueueLow?: unknown[];
    };
  };
  const surface = globe._surface;
  if (!surface) return null;
  return (
    (surface._tileLoadQueueHigh?.length ?? 0) +
    (surface._tileLoadQueueMedium?.length ?? 0) +
    (surface._tileLoadQueueLow?.length ?? 0)
  );
}

function getActiveRequests(): number | null {
  const scheduler = RequestScheduler as typeof RequestScheduler & {
    statistics?: { numberOfActiveRequests?: number };
  };
  return scheduler.statistics?.numberOfActiveRequests ?? null;
}

export function useSceneMetrics(viewer: Viewer | null): SceneMetrics {
  const [metrics, setMetrics] = useState<SceneMetrics>(INITIAL_METRICS);

  useEffect(() => {
    if (!viewer) return;

    let frameCount = 0;
    let frameDuration = 0;
    let lastFrameAt = 0;
    let sampleStarted = performance.now();
    let inpMs: number | null = null;

    const removePostRender = viewer.scene.postRender.addEventListener(() => {
      const now = performance.now();
      if (lastFrameAt > 0) frameDuration += now - lastFrameAt;
      lastFrameAt = now;
      frameCount += 1;
    });

    let interactionObserver: PerformanceObserver | null = null;
    if (typeof PerformanceObserver !== 'undefined') {
      try {
        interactionObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const event = entry as PerformanceEntry & {
              interactionId?: number;
            };
            if (event.interactionId && event.interactionId > 0) {
              inpMs = Math.max(inpMs ?? 0, Math.round(event.duration));
            }
          }
        });
        interactionObserver.observe({ type: 'event', buffered: true });
      } catch {
        interactionObserver?.disconnect();
        interactionObserver = null;
      }
    }

    const timer = window.setInterval(() => {
      const now = performance.now();
      const elapsed = now - sampleStarted;
      const fps = elapsed > 0 ? Math.round((frameCount * 1000) / elapsed) : 0;
      const frameMs =
        frameCount > 1 ? Math.round(frameDuration / (frameCount - 1)) : 0;
      const memory = performance as Performance & {
        memory?: { usedJSHeapSize: number };
      };

      setMetrics((previous) => ({
        fps,
        frameMs,
        heapMb: memory.memory
          ? Math.round(memory.memory.usedJSHeapSize / 1048576)
          : null,
        inpMs,
        triangles: getTriangles(viewer),
        tileQueue: getTileQueue(viewer),
        domNodes: document.getElementsByTagName('*').length,
        requests: getActiveRequests(),
        fpsHistory: [...previous.fpsHistory.slice(-59), fps],
      }));

      frameCount = 0;
      frameDuration = 0;
      lastFrameAt = 0;
      sampleStarted = now;
    }, 500);

    return () => {
      window.clearInterval(timer);
      interactionObserver?.disconnect();
      removePostRender();
    };
  }, [viewer]);

  return metrics;
}
