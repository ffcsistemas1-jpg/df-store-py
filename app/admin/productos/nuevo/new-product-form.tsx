"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../../lib/supabase/client";
import { formatGs, parseGs } from "../../../../lib/format-gs";

const CATEGORIES = ["Electrónica", "Hogar", "Herramientas", "Vestimenta", "Belleza", "Accesorios", "Tecnología", "Otros"];

export function NewProductForm() {
  const router = useRouter();
  const [name,setName]=useState(""); const [price,setPrice]=useState(""); const [cost,setCost]=useState("0");
  const [stock,setStock]=useState("0"); const [category,setCategory]=useState("Electrónica");
  const [description,setDescription]=useState(""); const [files,setFiles]=useState<File[]>([]);
  const [busy,setBusy]=useState(false); const [message,setMessage]=useState("");

  async function submit(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if(busy)return;
    if(files.filter(f=>f.type.startsWith("image/")).length>5 || files.filter(f=>f.type.startsWith("video/")).length>5) {
      setMessage("Máximo 5 imágenes y 5 videos por producto."); return;
    }
    setBusy(true); setMessage("");
    const supabase=createClient(); const productId=crypto.randomUUID(); const uploadedPaths:string[]=[];
    try {
      const {error:insertError}=await supabase.from("products").insert({
        id:productId,name:name.trim(),price:parseGs(price),cost:parseGs(cost),
        stock:Math.max(0,Math.floor(Number(stock)||0)),category,
        description:description.trim()||null,active:true
      });
      if(insertError) throw insertError;

      const mediaRows:any[]=[];
      for(const [index,file] of files.entries()) {
        if(!file.type.startsWith("image/")&&!file.type.startsWith("video/")) continue;
        const sign=await fetch("/api/admin-product-media",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"include",body:JSON.stringify({
          action:"sign",product_id:productId,file_name:file.name,content_type:file.type,size:file.size
        })});
        const signed=await sign.json().catch(()=>({}));
        if(!sign.ok) throw new Error(signed.error||"No se pudo preparar el archivo.");
        const {error:uploadError}=await supabase.storage.from("product-media").uploadToSignedUrl(signed.path,signed.token,file);
        if(uploadError) throw uploadError;
        uploadedPaths.push(signed.path);
        const register=await fetch("/api/admin-product-media",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"include",body:JSON.stringify({
          action:"register",product_id:productId,path:signed.path,file_name:file.name,content_type:file.type,size:file.size
        })});
        const registered=await register.json().catch(()=>({}));
        if(!register.ok) throw new Error(registered.error||"No se pudo registrar el archivo.");
        mediaRows.push(registered.media);
      }
      const firstImage=mediaRows.find(x=>x.media_type==="image")?.url||null;
      const firstVideo=mediaRows.find(x=>x.media_type==="video")?.url||null;
      const {error:updateError}=await supabase.from("products").update({image_url:firstImage,video_url:firstVideo}).eq("id",productId);
      if(updateError) throw updateError;
      setMessage("Producto agregado correctamente.");
      router.push("/admin/productos"); router.refresh();
    } catch(err:any) {
      if(uploadedPaths.length) await supabase.storage.from("product-media").remove(uploadedPaths);
      await supabase.from("products").delete().eq("id",productId);
      setMessage("No se pudo guardar: "+(err?.message||"Error inesperado."));
    } finally { setBusy(false); }
  }

  return <form onSubmit={submit} className="product-form product-form-pro">
    <div className="form-heading"><span className="form-eyebrow">CATÁLOGO E INVENTARIO</span><h2>Nuevo producto</h2><p>Completá los datos y agregá fotos o videos para publicar el producto.</p></div>
    <section className="form-section"><h3>Información principal</h3>
      <label>Nombre del producto *<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Ej. Cámara para Auto"/></label>
      <div className="twocol">
        <label>Precio de venta *<input required inputMode="numeric" value={formatGs(price)} onChange={e=>setPrice(String(parseGs(e.target.value)))} placeholder="165.000"/></label>
        <label>Costo<input inputMode="numeric" value={formatGs(cost)} onChange={e=>setCost(String(parseGs(e.target.value)))} placeholder="77.000"/></label>
      </div>
      <div className="twocol">
        <label>Stock disponible<input required type="number" min="0" step="1" value={stock} onChange={e=>setStock(e.target.value)}/></label>
        <label>Categoría<select value={category} onChange={e=>setCategory(e.target.value)}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label>
      </div>
      <label>Descripción<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Detalles, características y beneficios del producto."/></label>
    </section>
    <section className="form-section"><h3>Fotos y videos</h3><label className="upload upload-multiple">Seleccionar imágenes o videos
      <input type="file" accept="image/*,video/*" multiple disabled={busy} onChange={e=>setFiles(old=>[...old,...Array.from(e.target.files||[])])}/>
      <span>Máximo 5 imágenes y 5 videos. La primera imagen será la portada.</span>
    </label>
    {files.length>0&&<ul>{files.map((f,i)=><li key={i}>{f.name} · {(f.size/1024/1024).toFixed(1)} MB <button type="button" onClick={()=>setFiles(old=>old.filter((_,n)=>n!==i))}>Quitar</button></li>)}</ul>}
    </section>
    <button className="btn" disabled={busy}>{busy?"Guardando producto…":"Guardar producto"}</button>
    {message&&<p className="product-form-message" role="status">{message}</p>}
  </form>;
}
