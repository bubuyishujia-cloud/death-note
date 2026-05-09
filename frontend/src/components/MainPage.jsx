import { useState, useEffect } from 'react';
import './MainPage.css';

const API_URL = 'https://death-note-backend.onrender.com/api';

function MainPage({ isLoggedIn, token, onLoginClick, onLogout }) {
  const [graves, setGraves] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newGrave, setNewGrave] = useState({ name: '', photo: '' });

  useEffect(() => {
    fetchGraves();
  }, [page]);

  const fetchGraves = async () => {
    try {
      const response = await fetch(`${API_URL}/graves?page=${page}&limit=9`);
      const data = await response.json();
      setGraves(data.graves);
      setTotalPages(data.totalPages);
    } catch (error) {
      console.error('获取墓碑失败:', error);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // 转黑白
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);

          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imageData.data;
          for (let i = 0; i < data.length; i += 4) {
            const gray = data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
            data[i] = data[i + 1] = data[i + 2] = gray;
          }
          ctx.putImageData(imageData, 0, 0);
          setNewGrave({ ...newGrave, photo: canvas.toDataURL() });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateGrave = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/graves`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newGrave)
      });
      if (response.ok) {
        setNewGrave({ name: '', photo: '' });
        setShowCreateForm(false);
        fetchGraves();
      }
    } catch (error) {
      console.error('创建墓碑失败:', error);
    }
  };

  const handleIncense = async (graveId) => {
    try {
      await fetch(`${API_URL}/graves/${graveId}/incense`, { method: 'POST' });
      fetchGraves();
    } catch (error) {
      console.error('上香失败:', error);
    }
  };

  return (
    <div className="main-page">
      <header className="header">
        <h1>💀 死亡笔记 💀</h1>
        <div className="header-actions">
          <button onClick={() => setShowCreateForm(true)} className="btn-create">
            创建墓碑
          </button>
          {isLoggedIn ? (
            <button onClick={onLogout} className="btn-logout">退出</button>
          ) : (
            <button onClick={onLoginClick} className="btn-login">管理员</button>
          )}
        </div>
      </header>

      {showCreateForm && (
        <div className="modal-overlay" onClick={() => setShowCreateForm(false)}>
          <div className="create-form" onClick={(e) => e.stopPropagation()}>
            <h2>创建墓碑</h2>
            <form onSubmit={handleCreateGrave}>
              <input
                type="text"
                placeholder="逝者姓名"
                value={newGrave.name}
                onChange={(e) => setNewGrave({ ...newGrave, name: e.target.value })}
                required
              />
              <input type="file" accept="image/*" onChange={handleImageUpload} required />
              {newGrave.photo && <img src={newGrave.photo} alt="预览" className="preview" />}
              <div className="form-actions">
                <button type="submit" className="btn-submit">创建</button>
                <button type="button" onClick={() => setShowCreateForm(false)} className="btn-cancel">取消</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <main className="graves-grid">
        {graves.map(grave => (
          <div key={grave.id} className="grave-card">
            <div className="tombstone">
              <div className="photo-frame">
                {grave.photo && <img src={grave.photo} alt={grave.name} />}
              </div>
              <h3>{grave.name}之墓</h3>
              <div className="grave-actions">
                <button onClick={() => handleIncense(grave.id)} className="btn-incense">
                  🕯️ 上香 ({grave.incense})
                </button>
              </div>
            </div>
          </div>
        ))}
      </main>

      <div className="pagination">
        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
          上一页
        </button>
        <span>第 {page} / {totalPages} 页</span>
        <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
          下一页
        </button>
      </div>
    </div>
  );
}

export default MainPage;
