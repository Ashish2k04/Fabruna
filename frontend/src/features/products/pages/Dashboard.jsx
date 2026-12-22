import React from 'react'
import { useEffect } from 'react'
import { useProduct } from '../hooks/useProduct.hook'

const Dashboard = () => {
    const { handleGetSellerProduct } = useProduct();
  return (
    <div>Dashboard</div>
  )
}

export default Dashboard