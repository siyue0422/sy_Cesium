import Header from './components/header';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AimOutlined,
  CheckCircleFilled,
  ClockCircleOutlined,
  RightOutlined,
  SearchOutlined,
  StarOutlined,
} from '@ant-design/icons';
import { measurementCases } from './data/measurementCases';
import './index.less';

function Layout() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const visibleCases = useMemo(() => {
    const keyword = searchTerm.trim().toLocaleLowerCase();
    return measurementCases.filter((item) =>
      `${item.title} ${item.description}`.toLocaleLowerCase().includes(keyword),
    );
  }, [searchTerm]);

  return (
    <div className="main-layout">
      <Header />
      <div className="workspace">
        <aside className="sidebar" aria-label="功能导航">
          <div className="sidebar-heading">
            <p className="sidebar-title" role="heading" aria-level={2}>
              功能导航
            </p>
          </div>
          <nav className="category-list" aria-label="内容分类">
            <div className="category-item active" aria-current="page">
              <AimOutlined className="category-icon" />
              <span className="category-label">空间测量</span>
              <span className="category-count">{measurementCases.length}</span>
              <RightOutlined className="category-arrow" />
            </div>
          </nav>
          <div className="sidebar-footer">
            <div className="tip-card">
              <span className="tip-icon">
                <StarOutlined />
              </span>
              <span className="tip-copy">
                <strong>发现更多内容</strong>
                <small>持续更新中 · 2026</small>
              </span>
            </div>
          </div>
        </aside>

        <main className="content-area" aria-label="空间测量内容">
          <div className="content-header">
            <div className="content-heading">
              <div className="breadcrumb">
                <span>内容中心</span>
                <i>/</i>
                <span className="current">空间测量</span>
              </div>
              <p className="content-title" role="heading" aria-level={1}>
                空间测量{' '}
                <span className="title-count">
                  {visibleCases.length} 项内容
                </span>
              </p>
            </div>
            <div className="content-tools">
              <label className="search-box">
                <SearchOutlined />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="搜索名称 / 描述"
                  aria-label="搜索空间测量内容"
                />
              </label>
            </div>
          </div>

          {visibleCases.length ? (
            <div className="demo-grid">
              {visibleCases.map((item) => (
                <article
                  className="demo-card"
                  key={item.id}
                  role={item.path ? 'link' : undefined}
                  tabIndex={item.path ? 0 : undefined}
                  onClick={() => {
                    if (item.path) navigate(item.path);
                  }}
                  onKeyDown={(event) => {
                    if (
                      item.path &&
                      (event.key === 'Enter' || event.key === ' ')
                    ) {
                      event.preventDefault();
                      navigate(item.path);
                    }
                  }}
                >
                  <div className="thumbnail">
                    <div className="thumbnail-flip">
                      <div className="thumbnail-face thumbnail-front">
                        <img
                          src={item.image}
                          alt={item.title}
                          loading="lazy"
                          decoding="async"
                        />
                        <span className="demo-tag">测量</span>
                      </div>
                      <div className="thumbnail-face thumbnail-back">
                        <p className="back-title">{item.title}</p>
                        <p className="back-description">{item.description}</p>
                        <span className="thumbnail-cue">
                          <ClockCircleOutlined />
                          {item.path ? '进入演示' : '演示待接入'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="card-copy">
                    <p className="card-title" title={item.title}>
                      {item.title}
                    </p>
                    <div className="card-footer">
                      <span
                        className={`card-status${item.completedAt ? ' completed' : ''}`}
                      >
                        {item.completedAt ? (
                          <>
                            <CheckCircleFilled />
                            完成时间 {item.completedAt}
                          </>
                        ) : (
                          <>
                            <ClockCircleOutlined />
                            待接入
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <SearchOutlined />
              <p className="empty-title" role="heading" aria-level={2}>
                没有找到相关内容
              </p>
              <p className="empty-description">试试其他关键词</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Layout;
