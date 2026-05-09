import './WelcomePage.css';

function WelcomePage({ onEnter }) {
  return (
    <div className="welcome-page">
      <div className="welcome-content">
        <h1 className="death-title">死亡笔记</h1>
        <button className="enter-button" onClick={onEnter}>
          进入
        </button>
      </div>
    </div>
  );
}

export default WelcomePage;
