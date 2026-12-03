import Image from "next/image";
import Link from "next/link";
import { DecoImg } from "@/components/Deco";

export const metadata = { title: "О бренде" };

// Черновой текст: заменить на рассказ Тани (см. PDF «что подготовить», раздел «Тексты»).
const VALUES = [
  { t: "Ручная работа", d: "Каждую вещь кроят и шьют вручную, рюш собирают по сантиметру." },
  { t: "Малые тиражи", d: "Многие модели существуют в одном экземпляре — второй такой не будет." },
  { t: "Театральные материалы", d: "Бархат, атлас, вельвет, жемчуг и бусины — фактуры со сцены, а не с конвейера." },
];

export default function About() {
  return (
    <>
      <section className="band phead circus ruffle">
        <small>Знакомство с труппой</small>
        <h1>О бренде</h1>
      </section>
      <section className="band about deco-host">
        <div className="wrap about-in">
          <div className="about-logo" data-reveal>
            <Image src="/brand/logo.png" alt="Театр Абсурда" width={566} height={442} />
            <DecoImg name="charm" className="about-charm" />
          </div>
          <div data-reveal>
            <h2>Театр, где абсурд — это норма</h2>
            <p>«Театр Абсурда» шьёт костюмы, сумки и верхнюю одежду для тех, кому мало просто одеваться. Сердца в рюше, рукава-фонари, бархат со звёздами — вещи, в которых обычный день становится представлением.</p>
            <p>Мы вдохновляемся старым театром и цирком: занавесом, рампой, клоунскими костюмами и афишами. И переводим это на язык одежды, которую можно носить каждый день.</p>
            <p className="small muted">Черновик текста — заменим на ваш рассказ.</p>
          </div>
        </div>
      </section>
      <section className="band brown-band ruffle" style={{ ["--edge" as string]: "var(--brown)" }}>
        <div className="wrap">
          <h2 data-reveal>Три правила труппы</h2>
          <div className="steps three">
            {VALUES.map((v) => (
              <div className="step" key={v.t} data-reveal><h3>{v.t}</h3><p>{v.d}</p></div>
            ))}
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap gallery3">
          {["/products/p7.jpg", "/products/p5.jpg", "/products/p2.jpg"].map((src) => (
            <Image key={src} src={src} alt="" width={700} height={900} data-reveal sizes="(max-width:760px) 90vw, 400px" />
          ))}
        </div>
        <p style={{ textAlign: "center", marginTop: 28 }}><Link className="btn velvet" href="/catalog">Смотреть каталог</Link></p>
      </section>
    </>
  );
}
