import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";
import { ProductManager } from "./product-manager";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";
export const revalidate = 0;

export default async function ProductosAdmin(){
  const s=await createClient();
  const {data:{user}}=await s.auth.getUser();
  if(!user) redirect("/admin/login");
  const {data:isAdmin}=await s.rpc("is_admin");
  if(!isAdmin) return <section><h1>Acceso denegado</h1></section>;
  const {data:products,error}=await s.from("products").select("id,name,price,cost,stock,category,description,image_url,video_url,active,created_at,updated_at,product_media(id,media_type,url,storage_path,mime_type,original_name,size_bytes,sort_order,is_primary)").order("created_at",{ascending:false});
  return <section>
    <div className="title">
      <div><small>DF STORE PY</small><h1>Productos e inventario</h1></div>
      <div className="actions">
        <Link className="btn" href="/admin/productos/nuevo">+ Agregar producto</Link>
        <Link className="btn secondary" href="/admin">← Administrador</Link>
      </div>
    </div>
    {error ? <div className="panel"><b>No se pudieron cargar los productos.</b><p>{error.message}</p></div> : <ProductManager initialProducts={(products||[]) as any}/>}
  </section>;
}
