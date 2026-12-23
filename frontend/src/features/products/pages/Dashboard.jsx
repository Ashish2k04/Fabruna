import React from 'react'
import { useEffect } from 'react'
import { useProduct } from '../hooks/useProduct.hook'
import { useSelector } from 'react-redux'

const Dashboard = () => {
    const { handleGetSellerProduct } = useProduct();
    const sellerProducts = useSelector(state => state.product.sellerProducts);

    useEffect(()=> {
      handleGetSellerProduct();
      console.log("SellerProducts for useSelector", sellerProducts)
    }, [])

  return (
    <div>Dashboard</div>
  )
}

export default Dashboard