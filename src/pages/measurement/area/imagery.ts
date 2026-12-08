import { Credit, UrlTemplateImageryProvider } from 'cesium';

const SUBDOMAINS = ['0', '1', '2', '3', '4', '5', '6', '7'];
const CREDIT = new Credit('© 天地图');

function createLayer(
  layer: 'img' | 'cia',
  token: string,
): UrlTemplateImageryProvider {
  return new UrlTemplateImageryProvider({
    url: `https://t{s}.tianditu.gov.cn/${layer}_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${layer}&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=${encodeURIComponent(token)}`,
    subdomains: SUBDOMAINS,
    maximumLevel: 18,
    credit: CREDIT,
  });
}

export function createTiandituLayers(
  token: string,
): UrlTemplateImageryProvider[] {
  return [createLayer('img', token), createLayer('cia', token)];
}
