import { GithubOutlined } from '@ant-design/icons';
import './index.less';

function Header() {
  return (
    <header className="layout-header">
      <div className="header-left">
        <div className="header-brand-mark">
          <span aria-hidden="true">月</span>
        </div>
        <h1 className="header-brand-name">GIS 肆月</h1>
      </div>
      <nav className="header-right" aria-label="顶部导航">
        <a
          className="header-action"
          href="https://github.com/siyue0422/sy_Cesium"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Git 地址"
          title="Git 地址"
        >
          <GithubOutlined />
        </a>
      </nav>
    </header>
  );
}

export default Header;
