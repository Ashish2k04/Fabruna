import { useProduct } from "../hooks/useProduct.hook"

const CreateProduct = () => {
    
    const { handleCreateProduct } = useProduct();

  return (
    <div>
        Hello from create Product
    </div>
  )
}

export default CreateProduct