<div align="center">

# 🌅 آمين · Ameen

**ادعُ لغريبٍ عند كلّ غروب**<br>
*Pray for a stranger at every sunset.*

[**🌐 Try the live app**](https://ameen-saad-84e1.vercel.app/) &nbsp;·&nbsp; [🎬 Demo video](https://ameen-saad-84e1.vercel.app/ameen-buildgood-demo.mp4) &nbsp;·&nbsp; [🌙 Ramadan preview](https://ameen-saad-84e1.vercel.app/?ramadan=1) &nbsp;·&nbsp; [BuildGood Ramadan 2026](https://build.launchgood.com/)

[![Ameen’s illustrated sunset homepage](docs/screenshots/home-en.webp)](https://ameen-saad-84e1.vercel.app/)

</div>

## 🤲 The idea

For someone going through a difficult time, even asking a friend to pray for them can feel hard. Ameen lets them write a short request and leave their name blank. At iftar, someone else can spend a quiet moment reading their request and making dua for them.

Ameen estimates your city automatically and shows its sunset countdown. You can change the city from the homepage or prayer page. When an approximate network location is unavailable, Ameen can use your device location with permission to choose a nearby city. Device coordinates stay in your browser. Around sunset, Ameen offers one personal request that is still waiting for its first prayer. Through the rest of the day, the regular queue is available. When someone records a prayer near sunset, the requester can see it on their request page and send a private thank-you.

> في «آمين»، يمكنك طلب الدعاء دون ذكر اسمك، أو الدعاء لشخصٍ لا تعرفه. وتُظهر الخريطة أين تغرب الشمس حول العالم.

## 📱 Ameen on mobile

<div align="center">
<table>
  <tr>
    <td align="center" valign="top" width="33%"><img src="docs/screenshots/home-ar.webp" width="250" alt="Arabic homepage with sunset artwork and the Start praying button"><br><strong>🌅 الرئيسية</strong><br>Home</td>
    <td align="center" valign="top" width="33%"><img src="docs/screenshots/ask-ar.webp" width="250" alt="Arabic dua request form showing a Quran verse linked to healing"><br><strong>🤲 اطلب دعاءً</strong><br>Request a dua</td>
    <td align="center" valign="top" width="33%"><img src="docs/screenshots/map-ar.webp" width="250" alt="Live sunset map in Arabic focused on Riyadh"><br><strong>🌍 خريطة الغروب</strong><br>Sunset map</td>
  </tr>
</table>
</div>

## ✨ Try it in a minute

Open the **dua journey** from the homepage or visit `/demo`. The interactive demo uses sample data from Riyadh and London and lets you move the clock forward to try the sunset flow. It keeps all demo activity in the page.

1. **Pray for someone.** Open **Start praying**, read a request, and hold the button after making dua.
2. **Try the request form.** Pick a category and play the recitation or open the source for its Quran verse. Submitted requests are visible to other visitors. To see a request you’ve submitted, open **My duas** in the same browser.
3. **Explore the sunset.** Open the map icon, pick a city, and move the time slider. The gold line marks sunset. Switch to **Prayers** to see approximate activity from the last 48 hours when available.

The language control switches between English and Arabic, including right-to-left navigation and the map controls.

## 🛠️ Run locally

Use Node.js 24 and pnpm.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). The default configuration connects to the shared live database. To test submissions or other writes locally, use a separate Supabase project. Fill in [`.env.example`](.env.example) as `.env.local` and apply the [migrations](supabase/migrations) in order. Deployments upgrading from the original release should apply `20261212142700_sunset_requests.sql` and `20261212142800_gratitude.sql` to enable sunset matching and thank-you notes.

```sh
pnpm test
pnpm build
pnpm typecheck
```

**Stack** · Next.js · React · Tailwind CSS · Motion · Lucide · Supabase · SunCalc

## 📚 Sources and credits

- **Quran and hadith** · Uthmani text and Saheeh International translation from [QuranEnc](https://quranenc.com/). Mishary Alafasy recitations via [Quran.com](https://quran.com/). Hadith from [Sahih Muslim 2733](https://hadeethenc.com/en/browse/hadith/3219).
- **Map** · [Natural Earth](https://www.naturalearthdata.com/) relief and places with [world-atlas](https://github.com/topojson/world-atlas) geometry. [Map credits](public/art/world-atlas-LICENSE.txt)
- **Art and development** · Sunset and moonlight illustrations created with OpenAI image generation. Development assistance from OpenAI Codex.
- **Typography** · Readex Pro, Amiri, Amiri Quran, Instrument Serif, and Playfair Display. Optional Thmanyah originals are kept outside the repository.
- **License** · Project code is [MIT licensed](LICENSE). Third-party assets retain their own terms.
