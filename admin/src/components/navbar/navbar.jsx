import React from 'react'
import './navbar.css'
import { assets } from '../../assets/assets.js'

function Navbar({ admin, onLogout }) {
  return (
    <div className="navbar">
      <img className="logo" src={assets.logo} alt="Tomato Admin" />
      <div className="navbar-right">
        {admin?.email && <span className="admin-email-pill">{admin.email}</span>}
        <img className="profile" src={assets.profile_image} alt="Admin" />
        {onLogout && (
          <button type="button" className="admin-logout-btn" onClick={onLogout}>
            Logout
          </button>
        )}
      </div>
    </div>
  )
}

export default Navbar
