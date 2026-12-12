import { AskForm } from "@/components/AskForm";
import { Scene } from "@/components/Scene";
import { getDict } from "@/lib/locale-server";

export async function generateMetadata() {
  const { t } = await getDict();
  return { title: t.ask.title };
}

export default async function AskPage() {
  const { t } = await getDict();
  return (
    <Scene name="ask">
      <h1 className="scene-title text-[2.6rem] md:text-[3.4rem]">{t.ask.title}</h1>
      <p className="scene-sub">{t.ask.sub}</p>
      <div className="mt-6 text-start">
        <AskForm />
      </div>
    </Scene>
  );
}
