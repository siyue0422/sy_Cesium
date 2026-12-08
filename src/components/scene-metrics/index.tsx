import type { Viewer } from 'cesium';
import { useSceneMetrics } from './useSceneMetrics';
import './index.less';

type SceneMetricsProps = {
  viewer: Viewer | null;
};

function displayNumber(value: number | null): string {
  return value === null ? '--' : value.toLocaleString();
}

function SceneMetrics({ viewer }: SceneMetricsProps) {
  const metrics = useSceneMetrics(viewer);
  const fpsTone = metrics.fps >= 45 ? 'good' : metrics.fps >= 30 ? 'ok' : 'bad';
  const fpsMin = Math.min(...metrics.fpsHistory);
  const fpsMax = Math.max(...metrics.fpsHistory);
  const graphMax = Math.max(60, fpsMax);

  return (
    <div className="scene-metrics" aria-label="场景性能指标">
      <div className="metric-list">
        <span className={`metric ${fpsTone}`}>
          <b>FPS</b>
          {metrics.fps}
        </span>
        <span className="metric">
          <b>Frame</b>
          {metrics.frameMs}
          <i>ms</i>
        </span>
        <span className="metric">
          <b>JS</b>
          {displayNumber(metrics.heapMb)}
          <i>MB</i>
        </span>
        <span className="metric">
          <b>INP</b>
          {displayNumber(metrics.inpMs)}
          <i>ms</i>
        </span>
        <span className="metric" title="依据当前绘制命令估算">
          <b>Tri</b>
          {displayNumber(metrics.triangles)}
        </span>
        <span className="metric">
          <b>Queue</b>
          {displayNumber(metrics.tileQueue)}
        </span>
        <span className="metric">
          <b>DOM</b>
          {metrics.domNodes.toLocaleString()}
        </span>
        <span className="metric">
          <b>Req</b>
          {displayNumber(metrics.requests)}
        </span>
      </div>
      <div className="fps-panel" aria-label="帧率曲线">
        <span className="fps-value">{metrics.fps} FPS</span>
        <span className="fps-range">
          {metrics.fpsHistory.length ? `${fpsMin}-${fpsMax}` : '--'}
        </span>
        <div className="fps-graph" aria-hidden="true">
          {metrics.fpsHistory.map((fps, index) => (
            <span
              className="fps-bar"
              key={index}
              style={{ height: `${Math.max(2, (fps / graphMax) * 100)}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default SceneMetrics;
