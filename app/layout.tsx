import type { Metadata, Viewport } from "next";
import { SITE_URL, SITE_DESCRIPTION } from "../lib/seo";
import "./globals.css";
import "./storefront-polish.css";
import "./checkout-polish.css";
import "./premium-storefront.css";
import "./mobile-premium.css";
import "./storefront-compact.css";
import "./nova-style.css";
import "./product-page-polish.css";
import "./checkout-copy-fix.css";
import "./checkout-layout-stability.css";
import "./admin-products-fix.css";
import "./admin-professional.css";
import "./cart-professional.css";
import "./mobile-ux-final.css";
import "./mobile-contrast-fix.css";
import "./finance-meta-calendar.css";
import { CartProvider,Header,WhatsAppButton,TopBanner,SiteFooter,MobileCustomerNav } from "./ui";
import PwaUpdate from "./pwa-update";
import MetaPixelRuntime from "./meta-pixel-runtime";
import PaymentDeliveryFix from "./checkout/payment-delivery-fix";
import Clarity from "./clarity";

export const metadata:Metadata={metadataBase:new URL(SITE_URL),title:"DF Store PY | Tienda online en Paraguay",description:SITE_DESCRIPTION,openGraph:{type:"website",siteName:"DF Store PY",locale:"es_PY",title:"DF Store PY | Tienda online en Paraguay",description:SITE_DESCRIPTION},manifest:"/manifest.webmanifest",appleWebApp:{capable:true,statusBarStyle:"default",title:"DF Store PY"},icons:{icon:"/icons/icon-192.png",apple:"/icons/icon-192.png"}};
export const viewport:Viewport={themeColor:"#98234d"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="es"><body><a className="skip-link" href="#contenido-principal">Saltar al contenido principal</a><MetaPixelRuntime/><PwaUpdate version={process.env.VERCEL_GIT_COMMIT_SHA || "local"}/><CartProvider><TopBanner/><Header/><main id="contenido-principal" tabIndex={-1}>{children}</main><PaymentDeliveryFix/><WhatsAppButton/><MobileCustomerNav/><SiteFooter/></CartProvider><Clarity/></body></html>}
