import Header from './components/header';
import './index.less';

function Layout() {
  return (
    <div className="main-layout">
      <Header />
      <main className="main-container" aria-label="首页内容" />
    </div>
  );
}

export default Layout;
