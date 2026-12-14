import { Link } from 'react-router-dom'
import './footer.css'

export default function Footer({ signUp }) {
  return <footer className="site-footer">
    <div className="wrap">
      <Link className="brand" to="/">Tomato.</Link>
      <button type="button" onClick={signUp}>Partner with us</button>
      <Link to="/myorders">My orders</Link>
      <Link to="/cart">Cart</Link>
    </div>
  </footer>
}
