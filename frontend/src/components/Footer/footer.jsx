import { Link } from 'react-router-dom'
import { Clock, Mail, Phone, Utensils } from 'lucide-react'
import { assets } from '../../assets/assets'
import './footer.css'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer" id="footer">
      <div className="wrap footer-grid">
        <div className="footer-brand-col">
          <Link className="footer-brand" to="/">
            <span className="footer-logo-icon"><Utensils size={20} strokeWidth={2.5} /></span>
            <span>Tomato.</span>
          </Link>
          <p className="footer-about">
            Freshly prepared dishes from trusted local kitchens, delivered hot and on time right to your door.
          </p>
          <div className="footer-socials" aria-label="Social links">
            <a href="#footer" aria-label="Facebook"><img src={assets.facebook_icon} alt="Facebook" /></a>
            <a href="#footer" aria-label="Twitter"><img src={assets.twitter_icon} alt="Twitter" /></a>
            <a href="#footer" aria-label="LinkedIn"><img src={assets.linkedin_icon} alt="LinkedIn" /></a>
          </div>
        </div>

        <div className="footer-col">
          <h3>Explore</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/partner">Partner with us</Link></li>
            <li><Link to="/myorders">My orders</Link></li>
            <li><Link to="/cart">Your bag</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Get in touch</h3>
          <ul className="footer-contact">
            <li><Phone size={15} /><a href="tel:+919992323443">+91 99923 23443</a></li>
            <li><Mail size={15} /><a href="mailto:support@tomato.in">support@tomato.in</a></li>
            <li><Clock size={15} /><span>Daily · 8:00 AM – 11:30 PM</span></li>
          </ul>
          <div className="footer-apps">
            <img src={assets.play_store} alt="Get it on Google Play" />
            <img src={assets.app_store} alt="Download on the App Store" />
          </div>
        </div>
      </div>

      <div className="wrap footer-bottom">
        <p>© {year} Tomato. All rights reserved.</p>
        <p>Fresh food delivery across India</p>
      </div>
    </footer>
  )
}
