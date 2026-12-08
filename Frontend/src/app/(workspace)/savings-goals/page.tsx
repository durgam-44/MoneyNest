import {Suspense} from "react";
import ResourcePage from "@/components/ResourcePage";

export default function Page() {
  return <Suspense fallback={<div className="loading-table">Loading savings goals…</div>}>
    <ResourcePage slug="savings-goals"/>
  </Suspense>;
}
