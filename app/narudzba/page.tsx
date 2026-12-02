import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { CheckoutForm } from "@/components/checkout-form"

export default function CheckoutPage() {
  return (
    <>
      <SiteHeader />
      <CheckoutForm />
      <SiteFooter />
    </>
  )
}
