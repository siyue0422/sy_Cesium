import areaImage from '../../assets/measure/area.webp';
import bearingImage from '../../assets/measure/bearing.webp';
import distanceImage from '../../assets/measure/distance.webp';
import heightImage from '../../assets/measure/height.webp';
import triangleImage from '../../assets/measure/triangle.webp';

export interface MeasurementCase {
  id: string;
  title: string;
  description: string;
  image: string;
  path?: string;
  completedAt?: string;
}

export const measurementCases: MeasurementCase[] = [
  {
    id: 'area',
    title: '空间测量-面积量测',
    description:
      '空间/地表/投影面积量测，含地形与三维模型，实时显示填充面与重心结果',
    image: areaImage,
    path: '/measurement/area',
    completedAt: '2026-12-04',
  },
  {
    id: 'bearing',
    title: '空间测量-方位角量测',
    description:
      '两点方位角与方向象限量测，带箭头指北/垂直参考线，含地形与三维模型',
    image: bearingImage,
  },
  {
    id: 'distance',
    title: '空间测量-距离量测',
    description: '空间/地表/投影距离量测，含地形与三维模型，实时鼠标提示',
    image: distanceImage,
  },
  {
    id: 'height',
    title: '空间测量-高度量测',
    description: '两点高度与高差量测，含地形与三维模型，实时鼠标提示',
    image: heightImage,
  },
  {
    id: 'triangle',
    title: '空间测量-三角量测',
    description: '两点直角三角形水平/垂直距离与斜边夹角量测，含地形与三维模型',
    image: triangleImage,
  },
];
