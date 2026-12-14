import { useRef } from 'react'
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { menu_list } from '../../assets/assets'
import './ExploreMenu.css'

export default function ExploreMenu({ category, select }) {
  const list = useRef(null)
  function scroll(direction) {
    list.current.scrollBy({ left: direction * list.current.clientWidth * 0.7, behavior: 'smooth' })
  }
  return (
    <section className="explore">
      <div className="row">
        <div className="explore-title-wrap">
          <h2>What’s on your mind?</h2>
          {category !== 'All' && (
            <button type="button" className="show-all-pill" onClick={() => select('All')}>
              <RotateCcw size={13} />
              <span>All menu</span>
            </button>
          )}
        </div>
        <div className="arrows">
          <button type="button" aria-label="Previous categories" onClick={() => scroll(-1)}><ArrowLeft size={19} /></button>
          <button type="button" aria-label="More categories" onClick={() => scroll(1)}><ArrowRight size={19} /></button>
        </div>
      </div>
      <div className="categories" ref={list}>
        {menu_list.map(({ menu_name, menu_image }) => (
          <button key={menu_name} type="button" aria-pressed={category === menu_name}
            onClick={() => select(category === menu_name ? 'All' : menu_name)}>
            <img src={menu_image} alt="" />{menu_name === 'Deserts' ? 'Desserts' : menu_name}
          </button>
        ))}
      </div>
    </section>
  )
}
