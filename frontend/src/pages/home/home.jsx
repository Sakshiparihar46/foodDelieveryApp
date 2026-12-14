import { useState } from 'react'
import Header from '../../components/header/header'
import ExploreMenu from '../../components/ExploreMenu/ExploreMenu'
import FoodDisplay from '../../components/foodDisplay/foodDisplay'

export default function Home() {
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  function search(value) {
    setQuery(value)
    setCategory('All')
  }
  return <>
    <Header query={query} search={search} />
    <div className="wrap">
      <ExploreMenu category={category} select={value => { setCategory(value); setQuery('') }} />
      <FoodDisplay category={category} query={query} clear={() => search('')} />
    </div>
  </>
}
