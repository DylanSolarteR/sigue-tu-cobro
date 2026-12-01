import { redirect } from "next/navigation";
export default function UpdateBillingStatement(_props: { params: Promise<{ id: string }> }) {
  redirect("/dashboard/cuentas-cobro");
}
