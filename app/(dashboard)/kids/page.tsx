import KidsView from "../../_components/KidsView";
import { kids } from "../../data/kids";

export default function KidsPage() {
  return (
    <div className="mx-auto w-full max-w-[880px] px-10 pt-[34px] pb-20">
      <KidsView kids={kids} />
    </div>
  );
}
