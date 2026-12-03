import Link from "next/link";
import { ProductForm } from "../ProductForm";
import { allStyles } from "@/lib/styles";

export default async function NewProduct() {
  return (
    <>
      <p className="small"><Link href="/admin/products">← Все товары</Link></p>
      <h1 style={{ marginBottom: 18 }}>Новый товар</h1>
      <ProductForm styles={await allStyles()} />
    </>
  );
}
