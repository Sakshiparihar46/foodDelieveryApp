import { Link } from 'react-router-dom'
import './footer.css'

export default function Footer() {
  return <footer className="site-footer">
    <div className="wrap">
      <Link className="brand" to="/">Tomato.</Link>
      <Link to="/partner">Partner with us</Link>
      <Link to="/myorders">My orders</Link>
      <Link to="/cart">Cart</Link>
    </div>
  </footer>
}
