import React from 'react';

export default function WinkitLoader({ label = 'Loading Winkit...', fullscreen = false }) {
  return (
    <div className={fullscreen ? 'wk-loader-fullscreen' : 'wk-loader-box'}>
      <div className="wk-loader-anim">
        <img src="/winkit_bag_loader.png" alt="Winkit" className="wk-loader-img" />
      </div>
      {label && <div className="wk-loader-text">{label}</div>}
    </div>
  );
}
