import {Suspense} from "react";
import ResourcePage from "@/components/ResourcePage";

export default function Page() {
  return <Suspense fallback={<div className="loading-table">Loading wallets…</div>}>
    <ResourcePage slug="wallets"/>
  </Suspense>;
}
