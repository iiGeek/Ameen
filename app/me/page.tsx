import type { Metadata } from "next";

import { MineView } from "@/components/MineView";
import { Scene } from "@/components/Scene";
import { getDict } from "@/lib/locale-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDict();
  return { title: t.mine.title };
}

export default function MePage() {
  return (
    <Scene name="night">
      <div className="text-start">
        <MineView />
      </div>
    </Scene>
  );
}
