import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "../../../../lib/supabase/server";
import { NewProductForm } from "./new-product-form";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function NuevoProductoAdmin() {
  const s = await createClient();
  const { data: { user } } = await s.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: isAdmin } = await s.rpc("is_admin");
  if (!isAdmin) return <section><h1>Acceso denegado</h1></section>;
  return <section>
    <div className="title"><div><small>DF STORE PY</small><h1>Agregar producto</h1></div><Link className="btn secondary" href="/admin/productos">← Volver a productos</Link></div>
    <NewProductForm />
  </section>;
}
