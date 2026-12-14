import React, { useEffect, useState } from 'react'
import './list.css'
import axios from 'axios'
import { toast } from 'react-toastify'
import { formatPrice } from '../../utils/price.js'

function List({ url }) {
  const [list, setList] = useState([])
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let active = true
    axios.get(url + '/api/food/list')
      .then(({ data }) => {
        if (!active) return
        if (data.success) setList(data.data)
        else toast.error('Could not load list')
      })
      .catch(() => {
        if (active) toast.error('Could not load list')
      })
    return () => { active = false }
  }, [url, refresh])

  const removeFood = async (foodId) => {
    const response = await axios.post(`${url}/api/food/remove`, { id: foodId })
    setRefresh(value => value + 1)
    if (response.data.success) {
      toast.success(response.data.message)
    } else {
      toast.error('error')
    }
  }

  const toggleAvailability = async (item) => {
    const nextAvailable = item.available === false
    try {
      const response = await axios.post(`${url}/api/food/availability`, {
        id: item._id,
        available: nextAvailable,
      })
      if (response.data.success) {
        setList(prev => prev.map(row => row._id === item._id ? { ...row, available: nextAvailable } : row))
        toast.success(response.data.message)
      } else {
        toast.error(response.data.message || 'Could not update availability')
      }
    } catch {
      toast.error('Could not update availability')
    }
  }

  return (
    <div className="list add flex-col">
      <p>All food lists</p>
      <div className="list-table">
        <div className="list-table-format title">
          <b>Image</b>
          <b>Name</b>
          <b>Category</b>
          <b>Price</b>
          <b>Status</b>
          <b>Action</b>
        </div>
        {list.map((item) => {
          const isAvailable = item.available !== false
          return (
            <div key={item._id} className="list-table-format">
              <img src={item.image?.startsWith('http') ? item.image : `${url}/images/${item.image}`} alt="" />
              <p>{item.name}</p>
              <p>{item.category}</p>
              <p>{formatPrice(item.price)}</p>
              <button
                type="button"
                className={`avail-pill ${isAvailable ? 'on' : 'off'}`}
                onClick={() => toggleAvailability(item)}
              >
                {isAvailable ? 'Available' : 'Unavailable'}
              </button>
              <p className="cursor" onClick={() => removeFood(item._id)}>X</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default List
