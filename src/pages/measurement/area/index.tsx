import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { Button, Switch } from 'antd';
import {
  Cartesian2,
  Cartesian3,
  Cartographic,
  CallbackProperty,
  ClassificationType,
  Color,
  ConstantProperty,
  createWorldTerrainAsync,
  EllipsoidTerrainProvider,
  HeightReference,
  Ion,
  PolygonHierarchy,
  Rectangle,
  ScreenSpaceEventHandler,
  ScreenSpaceEventType,
  Viewer,
  type Entity,
  type Scene,
} from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';
import SceneMetrics from '../../../components/scene-metrics';
import {
  centroid,
  formatArea,
  projectedArea,
  spatialArea,
  surfaceArea,
} from './geometry';
import { createTiandituLayers } from './imagery';
import './index.less';

type Result = { spatial: string; surface: string; projected: string };
type Actions = {
  start: () => void;
  finish: () => void;
  clear: () => void;
  setTerrainLoaded: (loaded: boolean) => void;
};

const EMPTY_RESULT: Result = { spatial: '--', surface: '--', projected: '--' };
const AREA_COLOR = Color.fromCssColorString('#ffb84d');

function pickPosition(
  scene: Scene,
  screenPosition: Cartesian2,
): Cartesian3 | undefined {
  const ray = scene.camera.getPickRay(screenPosition);
  return (
    (ray && scene.globe.pick(ray, scene)) ||
    scene.camera.pickEllipsoid(screenPosition, scene.globe.ellipsoid)
  );
}

function AreaMeasurePage() {
  const mapRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<Viewer | null>(null);
  const [sceneViewer, setSceneViewer] = useState<Viewer | null>(null);
  const actionsRef = useRef<Actions | null>(null);
  const terrainRequestRef = useRef(0);
  const [measuring, setMeasuring] = useState(false);
  const [useTerrain, setUseTerrain] = useState(false);
  const [result, setResult] = useState<Result>(EMPTY_RESULT);
  const [message, setMessage] = useState(
    '单击开始测量，然后在地图上选取至少 3 个点',
  );
  const [status, setStatus] = useState('正在加载地图…');
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;
    let viewer: Viewer;
    try {
      const token = import.meta.env.VITE_CESIUM_ION_TOKEN;
      if (token) Ion.defaultAccessToken = token;
      viewer = new Viewer(mapRef.current, {
        animation: false,
        baseLayer: false,
        baseLayerPicker: false,
        fullscreenButton: false,
        geocoder: false,
        homeButton: false,
        infoBox: false,
        navigationHelpButton: false,
        sceneModePicker: false,
        selectionIndicator: false,
        timeline: false,
        skyAtmosphere: false,
        skyBox: false,
      });
    } catch (error) {
      setStatus(error instanceof Error ? error.message : '地图初始化失败');
      return;
    }

    viewerRef.current = viewer;
    setSceneViewer(viewer);
    viewer.scene.globe.baseColor = Color.fromCssColorString('#152b4c');
    viewer.scene.globe.depthTestAgainstTerrain = true;
    viewer.camera.setView({
      destination: Rectangle.fromDegrees(75, 0, 140, 60),
    });
    viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(
      ScreenSpaceEventType.LEFT_DOUBLE_CLICK,
    );
    const tiandituToken = import.meta.env.VITE_TIANDITU_TOKEN?.trim();
    const imageryLayers = tiandituToken
      ? createTiandituLayers(tiandituToken).map((provider) =>
          viewer.imageryLayers.addImageryProvider(provider),
        )
      : [];
    let imageryErrors = 0;
    const onImageryError = () => {
      imageryErrors += 1;
      if (imageryErrors >= 3) {
        setStatus('天地图瓦片加载失败，请检查 token 和网络连接');
      }
    };
    imageryLayers.forEach((layer) =>
      layer.errorEvent.addEventListener(onImageryError),
    );
    setStatus(tiandituToken ? '' : '请配置 VITE_TIANDITU_TOKEN');

    const points: Cartesian3[] = [];
    let preview: Cartesian3 | null = null;
    let active = false;
    let terrainLoaded = false;
    let polygon: Entity | null = null;
    let outline: Entity | null = null;
    let label: Entity | null = null;

    const getShapePositions = () =>
      preview && active ? [...points, preview] : [...points];

    const getLinePositions = () => {
      const positions = getShapePositions();
      return positions.length > 2 ? [...positions, positions[0]] : positions;
    };

    const updateShape = () => {
      const positions = getShapePositions();
      if (positions.length >= 3) {
        if (!polygon) {
          polygon = viewer.entities.add({
            polygon: {
              hierarchy: new CallbackProperty(
                () => new PolygonHierarchy(getShapePositions()),
                false,
              ),
              material: AREA_COLOR.withAlpha(0.22),
              heightReference: HeightReference.CLAMP_TO_GROUND,
              perPositionHeight: false,
              classificationType: ClassificationType.BOTH,
            },
          });
        }
      }
      if (positions.length >= 2) {
        if (!outline) {
          outline = viewer.entities.add({
            polyline: {
              positions: new CallbackProperty(getLinePositions, false),
              width: 3,
              material: AREA_COLOR,
              clampToGround: true,
            },
          });
        }
      }
    };

    const recalculate = () => {
      if (points.length < 3) return;
      const values = {
        spatial: formatArea(spatialArea(points)),
        surface: formatArea(
          terrainLoaded
            ? surfaceArea(viewer.scene, points)
            : spatialArea(points),
        ),
        projected: formatArea(projectedArea(points)),
      };
      setResult(values);
      if (label) viewer.entities.remove(label);
      label = viewer.entities.add({
        position: centroid(points),
        label: {
          text: `空间面积 ${values.spatial}\n地表面积 ${values.surface}\n投影面积 ${values.projected}`,
          font: '12px sans-serif',
          fillColor: AREA_COLOR,
          outlineColor: Color.BLACK,
          outlineWidth: 4,
          showBackground: true,
          backgroundColor: Color.fromCssColorString('#102b40').withAlpha(0.8),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
      });
    };

    const clear = () => {
      active = false;
      points.length = 0;
      preview = null;
      polygon = null;
      outline = null;
      label = null;
      viewer.entities.removeAll();
      setMeasuring(false);
      setResult(EMPTY_RESULT);
      setTooltip(null);
      setMessage('单击开始测量，然后在地图上选取至少 3 个点');
    };

    const finish = () => {
      if (!active) return;
      active = false;
      preview = null;
      setTooltip(null);
      setMeasuring(false);
      if (points.length < 3) {
        clear();
        setMessage('点数不足，请至少选取 3 个点');
        return;
      }
      updateShape();
      polygon!.polygon!.hierarchy = new ConstantProperty(
        new PolygonHierarchy(points.slice()),
      );
      outline!.polyline!.positions = new ConstantProperty(getLinePositions());
      recalculate();
      setMessage('测量完成，可点击“清除”重新测量');
    };

    actionsRef.current = {
      start: () => {
        clear();
        active = true;
        setMeasuring(true);
        setMessage('单击加点围合区域，双击或右键结束');
      },
      finish,
      clear,
      setTerrainLoaded: (loaded) => {
        terrainLoaded = loaded;
        if (!active) recalculate();
      },
    };

    const handler = new ScreenSpaceEventHandler(viewer.canvas);
    handler.setInputAction((event: { position: Cartesian2 }) => {
      if (!active) return;
      const position = pickPosition(viewer.scene, event.position);
      if (!position) return;
      const previous = points[points.length - 1];
      if (previous && Cartesian3.distance(previous, position) < 0.5) return;
      points.push(position);
      viewer.entities.add({
        position,
        point: {
          color: AREA_COLOR,
          pixelSize: 9,
          outlineColor: Color.WHITE,
          outlineWidth: 1,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
      });
      updateShape();
    }, ScreenSpaceEventType.LEFT_CLICK);
    handler.setInputAction((event: { endPosition: Cartesian2 }) => {
      if (!active) return;
      preview = pickPosition(viewer.scene, event.endPosition) ?? null;
      if (!preview) {
        setTooltip(null);
        return;
      }
      const location = Cartographic.fromCartesian(preview);
      const area =
        points.length >= 2
          ? ` · 围合面积 ${formatArea(spatialArea([...points, preview]))}`
          : '';
      setTooltip({
        x: event.endPosition.x + 14,
        y: event.endPosition.y - 34,
        text: `经度 ${((location.longitude * 180) / Math.PI).toFixed(6)}° · 纬度 ${((location.latitude * 180) / Math.PI).toFixed(6)}°${area}`,
      });
      updateShape();
    }, ScreenSpaceEventType.MOUSE_MOVE);
    handler.setInputAction(finish, ScreenSpaceEventType.LEFT_DOUBLE_CLICK);
    handler.setInputAction(finish, ScreenSpaceEventType.RIGHT_CLICK);

    return () => {
      terrainRequestRef.current += 1;
      actionsRef.current = null;
      viewerRef.current = null;
      handler.destroy();
      imageryLayers.forEach((layer) =>
        layer.errorEvent.removeEventListener(onImageryError),
      );
      if (!viewer.isDestroyed()) viewer.destroy();
    };
  }, []);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    const request = ++terrainRequestRef.current;
    if (!useTerrain) {
      viewer.terrainProvider = new EllipsoidTerrainProvider();
      actionsRef.current?.setTerrainLoaded(false);
      if (import.meta.env.VITE_TIANDITU_TOKEN?.trim()) setStatus('');
      return;
    }
    setStatus('正在加载 Cesium World Terrain…');
    createWorldTerrainAsync({ requestVertexNormals: true })
      .then((provider) => {
        if (request !== terrainRequestRef.current || viewer.isDestroyed())
          return;
        viewer.terrainProvider = provider;
        actionsRef.current?.setTerrainLoaded(true);
        setStatus('');
      })
      .catch((error: unknown) => {
        if (request !== terrainRequestRef.current) return;
        setUseTerrain(false);
        setMessage(
          error instanceof Error
            ? `地形加载失败：${error.message}`
            : '地形加载失败',
        );
      });
  }, [useTerrain]);

  return (
    <div className="area-page">
      <div className="page-bar">
        <Link className="back-link" to="/">
          <ArrowLeftOutlined /> 返回首页
        </Link>
        <p className="page-title">空间测量 · 面积量测</p>
        <SceneMetrics viewer={sceneViewer} />
      </div>
      <div className="map-shell">
        <div className="map-view" ref={mapRef} />
        <div className="result-panel">
          <p className="panel-title">量测结果</p>
          <div className="result-item">
            <span>空间面积</span>
            <strong>{result.spatial}</strong>
          </div>
          <div className="result-item">
            <span>地表面积</span>
            <strong>{result.surface}</strong>
          </div>
          <div className="result-item">
            <span>投影面积</span>
            <strong>{result.projected}</strong>
          </div>
        </div>
        <div className="control-panel">
          <p className="panel-title">面积量测</p>
          <div className="terrain-row">
            <span>启用地形</span>
            <Switch
              size="small"
              checked={useTerrain}
              onChange={setUseTerrain}
            />
          </div>
          <div className="button-row">
            <Button
              type="primary"
              onClick={() =>
                measuring
                  ? actionsRef.current?.finish()
                  : actionsRef.current?.start()
              }
            >
              {measuring ? '结束测量' : '开始测量'}
            </Button>
            <Button danger onClick={() => actionsRef.current?.clear()}>
              清除
            </Button>
          </div>
          <p className="hint">单击加点，双击或右键结束</p>
          <p className="message" role="status">
            {message}
          </p>
        </div>
        {tooltip && (
          <div
            className="measure-tooltip"
            style={{ left: tooltip.x, top: tooltip.y }}
          >
            {tooltip.text}
          </div>
        )}
        {status && (
          <div className="status-mask" role="status">
            {status}
          </div>
        )}
      </div>
    </div>
  );
}

export default AreaMeasurePage;
